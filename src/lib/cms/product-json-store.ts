import {access} from "node:fs/promises";
import {join} from "node:path";
import {createHash,createHmac,timingSafeEqual} from "node:crypto";
import {inArray,asc,sql,eq,or} from "drizzle-orm";
import {db} from "@/db";
import {products,cmsRevisions,type ProductRow} from "@/db/schema";
import {PRODUCT_FIELDS,mergeProductRow,productChanges,stableProductJson,type ProductJsonBundle,type ProductJsonIssue,type ProductEditable} from "@/lib/cms/product-json";
export type ImportChange={field:string;before:unknown;after:unknown};
export type ImportPreviewRow={slug:string;name:string;action:"create"|"update"|"unchanged";id?:number;published:boolean;changes:ImportChange[]};
export type ImportCounts={create:number;update:number;unchanged:number;publish:number;unpublish:number};
type Stamp={userId:number;expiresAt:number;digest:string;versions:Record<string,{id:number;updatedAt:string}|null>};
export class ProductImportError extends Error{constructor(message:string,public issues:ProductJsonIssue[]=[],public status=400){super(message);}}
const digest=(bundle:ProductJsonBundle)=>createHash("sha256").update(stableProductJson(bundle)).digest("hex");
function plan(bundle:ProductJsonBundle,current:ProductRow[]){
 const issues:ProductJsonIssue[]=[],rows:ImportPreviewRow[]=[],values=new Map<string,ProductEditable>();const bySlug=new Map(current.map(p=>[p.slug,p]));
 const counts:ImportCounts={create:0,update:0,unchanged:0,publish:0,unpublish:0};
 bundle.products.forEach((input,index)=>{try{
  const old=bySlug.get(input.slug)||null;
  if(old&&!old.family)throw Error("This slug belongs to retired demo data. Choose a new product slug.");
  if(input.updatedAt&&(!old||old.updatedAt.toISOString()!==input.updatedAt))throw Error("This exported product is outdated or no longer exists. Export its latest version before updating it.");
  if(!old&&current.some(p=>p.sku===input.slug.toUpperCase()))throw Error("This slug conflicts with an existing internal catalogue identifier. Choose a different new slug.");
  const next=mergeProductRow(input,old);values.set(input.slug,next);
  const changes=old?productChanges(old,next):PRODUCT_FIELDS.filter(key=>Object.hasOwn(input,key));
  const action=!old?"create":changes.length?"update":"unchanged";
  counts[action]++;if(next.published&&!old?.published)counts.publish++;if(old?.published&&!next.published)counts.unpublish++;
  rows.push({slug:input.slug,name:next.name,action,id:old?.id,published:next.published,changes:changes.map(field=>({field,before:old?old[field]:null,after:next[field]}))});
 }catch(error){issues.push({row:index+1,slug:input.slug,message:error instanceof Error?error.message:"Invalid product."});}});
 if(issues.length)throw new ProductImportError("Fix the listed products before importing. No changes were applied.",issues.slice(0,100));
 return {rows,counts,values};
}
async function checkImages(bundle:ProductJsonBundle,values:Map<string,ProductEditable>){
 const paths=new Set([...values.values()].flatMap(p=>p.images));const missing=new Set<string>();
 await Promise.all([...paths].map(async path=>{const file=path.startsWith("/uploads/")?join(process.cwd(),".local","media",path.slice("/uploads/".length)):join(process.cwd(),"public",path.slice(1));try{await access(file);}catch{missing.add(path);}}));
 if(missing.size)throw new ProductImportError("Upload or correct the missing images before importing.",bundle.products.flatMap((p,index)=>{const absent=values.get(p.slug)!.images.filter(src=>missing.has(src));return absent.length?[{row:index+1,slug:p.slug,message:`Images not found: ${absent.join(", ")}`}]:[]}).slice(0,100));
}
function signStamp(stamp:Stamp,sessionToken:string){const payload=Buffer.from(JSON.stringify(stamp)).toString("base64url"),signature=createHmac("sha256",sessionToken).update(payload).digest("hex");return `${payload}.${signature}`;}
function verifyStamp(token:string,bundle:ProductJsonBundle,userId:number,sessionToken:string):Stamp{
 try{if(token.length>250000)throw Error();const [payload,signature,...extra]=token.split(".");if(extra.length||!payload||!/^[A-Za-z0-9_-]+$/.test(payload)||!signature||!/^[a-f0-9]{64}$/.test(signature))throw Error();const expected=createHmac("sha256",sessionToken).update(payload).digest();if(!timingSafeEqual(expected,Buffer.from(signature,"hex")))throw Error();const stamp=JSON.parse(Buffer.from(payload,"base64url").toString("utf8")) as Stamp;if(stamp.userId!==userId||stamp.expiresAt<Date.now()||stamp.digest!==digest(bundle)||!stamp.versions)throw Error();return stamp;}catch{throw new ProductImportError("The review expired, the JSON changed, or your session changed. Preview the batch again before applying it.",[],409);}
}
export async function previewProductImport(bundle:ProductJsonBundle,userId:number,sessionToken:string){
 const current=await db.select().from(products).where(or(inArray(products.slug,bundle.products.map(p=>p.slug)),inArray(products.sku,bundle.products.map(p=>p.slug.toUpperCase()))));
 const prepared=plan(bundle,current);await checkImages(bundle,prepared.values);
 const bySlug=new Map(current.map(p=>[p.slug,p]));const expiresAt=Date.now()+15*60*1000;
 const versions=Object.fromEntries(bundle.products.map(p=>{const old=bySlug.get(p.slug);return [p.slug,old?{id:old.id,updatedAt:old.updatedAt.toISOString()}:null];}));
 return {rows:prepared.rows,counts:prepared.counts,expiresAt,token:signStamp({userId,expiresAt,digest:digest(bundle),versions},sessionToken)};
}
export async function applyProductImport(bundle:ProductJsonBundle,token:string,userId:number,sessionToken:string){
 const stamp=verifyStamp(token,bundle,userId,sessionToken);
 return db.transaction(async tx=>{
  await tx.execute(sql`select pg_advisory_xact_lock(7738077624)`);
  const current=await tx.select().from(products).where(or(inArray(products.slug,bundle.products.map(p=>p.slug)),inArray(products.sku,bundle.products.map(p=>p.slug.toUpperCase())))).orderBy(asc(products.id)).for("update");const bySlug=new Map(current.map(p=>[p.slug,p]));
  const conflicts=bundle.products.flatMap((p,index)=>{const old=bySlug.get(p.slug),expected=stamp.versions[p.slug];if(!Object.hasOwn(stamp.versions,p.slug)||(!expected&&old)||(expected&&(!old||expected.id!==old.id||expected.updatedAt!==old.updatedAt.toISOString())))return [{row:index+1,slug:p.slug,message:"This product changed after preview. Preview the full batch again."}];return [];});
  if(conflicts.length)throw new ProductImportError("The catalogue changed after preview. No changes were applied.",conflicts.slice(0,100),409);
  const prepared=plan(bundle,current);await checkImages(bundle,prepared.values);
  for(const row of prepared.rows){
   if(row.action==="unchanged")continue;
   const data=prepared.values.get(row.slug)!,derived={tagline:data.specs.slice(0,2).map(s=>s.value).join(" · ")||data.series,sourceDocument:data.sourcePage?"/gana-shakti-catalogue.pdf":null};
   if(row.action==="update"){
    const old=bySlug.get(row.slug)!;await tx.insert(cmsRevisions).values({productId:old.id,userId,snapshot:JSON.parse(JSON.stringify(old))});
    await tx.update(products).set({...data,...derived,updatedAt:new Date()}).where(eq(products.id,old.id));
   }else await tx.insert(products).values({...data,...derived,slug:row.slug,brand:"Gana Shakti",sku:row.slug.toUpperCase(),price:null,compareAt:null,stock:null,leadTime:null,warranty:null,images:data.images,badges:[],rating:0,reviewCount:0,bestSeller:false});
  }
  return {counts:prepared.counts};
 });
}

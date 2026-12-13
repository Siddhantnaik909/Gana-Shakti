"use server";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {eq,lt} from "drizzle-orm";
import {db} from "@/db";
import {cmsUsers,cmsSessions,products,cmsRevisions,enquiries,cmsRateLimits} from "@/db/schema";
import {requireAdmin} from "@/lib/cms/auth";
import {SESSION_COOKIE,digest,newSessionToken,verifyPassword} from "@/lib/cms/security";
import {consumeRateLimit} from "@/lib/cms/rate-limit";
import {parseProduct} from "@/lib/cms/validation";
export async function login(form:FormData):Promise<void>{
 const email=String(form.get("email")||"").trim().toLowerCase().slice(0,160),password=String(form.get("password")||"");
 if(password.length>256||!email||!password)redirect("/admin/login?error=missing");
 if(!await consumeRateLimit(`login:${digest(email)}`,8,15))redirect("/admin/login?error=rate");
 const [user]=await db.select().from(cmsUsers).where(eq(cmsUsers.email,email)).limit(1);
 // Run the password derivation for unknown accounts too.
 const fallback="scrypt:00000000000000000000000000000000:"+"0".repeat(128);
 const valid=await verifyPassword(password,user?.passwordHash||fallback);
 if(!user||!valid)redirect("/admin/login?error=invalid");
 await db.delete(cmsRateLimits).where(eq(cmsRateLimits.key,`login:${digest(email)}`));
 const token=newSessionToken(),expires=new Date(Date.now()+8*60*60*1000);
 await db.delete(cmsSessions).where(lt(cmsSessions.expiresAt,new Date()));
 await db.insert(cmsSessions).values({tokenHash:digest(token),userId:user.id,expiresAt:expires});
 (await cookies()).set(SESSION_COOKIE,token,{httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production",path:"/",expires});
 redirect("/admin");
}
export async function logout(){const jar=await cookies(),token=jar.get(SESSION_COOKIE)?.value;if(token)await db.delete(cmsSessions).where(eq(cmsSessions.tokenHash,digest(token)));jar.delete(SESSION_COOKIE);redirect("/admin/login");}
export async function saveProduct(id:number|null,form:FormData):Promise<void>{
 const user=await requireAdmin();let savedId:number|undefined;
 try{
 const data=parseProduct(form),expected=String(form.get("updatedAt")||"");
 await db.transaction(async tx=>{
 if(id!==null){
  const [old]=await tx.select().from(products).where(eq(products.id,id)).limit(1).for("update");if(!old)throw Error("Product not found.");
  if(expected!==old.updatedAt.toISOString())throw Error("This product changed since you opened it. Reload before saving to avoid overwriting another edit.");
  await tx.insert(cmsRevisions).values({productId:id,userId:user.id,snapshot:JSON.parse(JSON.stringify(old))});
  await tx.update(products).set({...data,updatedAt:new Date()}).where(eq(products.id,id));savedId=id;
 }else{
  const [created]=await tx.insert(products).values({...data,brand:"Gana Shakti",sku:data.slug.toUpperCase(),price:null,stock:null,leadTime:null,warranty:null,badges:[],rating:0,reviewCount:0,bestSeller:false}).returning({id:products.id});savedId=created.id;
 }
 });
 }catch(e){const error=e as Error&{cause?:{code?:string}};const message=error.cause?.code==="23505"?"That URL slug already exists. Choose another slug.":error.cause?"Could not save the product. Please retry.":error.message||"Could not save the product.";redirect(`${id===null?"/admin/products/new":`/admin/products/${id}`}?error=${encodeURIComponent(message)}`);}
 revalidatePath("/");revalidatePath("/products");revalidatePath("/admin");
 redirect(`/admin/products/${savedId}?saved=1`);
}
export async function restoreRevision(id:number,form:FormData):Promise<void>{
 const user=await requireAdmin(),revisionId=Number(form.get("revisionId"));
 if(!Number.isInteger(revisionId))redirect(`/admin/products/${id}?error=Choose%20a%20revision.`);
 const [revision]=await db.select().from(cmsRevisions).where(eq(cmsRevisions.id,revisionId));if(!revision||revision.productId!==id)redirect(`/admin/products/${id}?error=Revision%20not%20found.`);
 try{
 const snapshot=revision.snapshot as Record<string,unknown>,data=new FormData();
 for(const key of ["name","slug","series","family","categorySlug","description","sourcePage"])data.set(key,String(snapshot[key]??""));
 data.set("images",(snapshot.images as string[]).join("\n"));data.set("highlights",(snapshot.highlights as string[]).join("\n"));data.set("specs",(snapshot.specs as {label:string;value:string}[]).map(s=>`${s.label} | ${s.value}`).join("\n"));
 if(snapshot.featured)data.set("featured","on");
 // Restoration is a draft until an editor reviews and republishes it.
 const restored=parseProduct(data);
 await db.transaction(async tx=>{const [old]=await tx.select().from(products).where(eq(products.id,id)).limit(1).for("update");if(!old)throw Error("Product not found.");if(String(form.get("updatedAt"))!==old.updatedAt.toISOString())throw Error("The product changed. Reload before restoring a revision.");await tx.insert(cmsRevisions).values({productId:id,userId:user.id,snapshot:JSON.parse(JSON.stringify(old))});await tx.update(products).set({...restored,updatedAt:new Date()}).where(eq(products.id,id));});
 }catch(e){redirect(`/admin/products/${id}?error=${encodeURIComponent(e instanceof Error?e.message:"Could not restore revision.")}`);}
 revalidatePath("/");revalidatePath("/products");revalidatePath("/admin");redirect(`/admin/products/${id}?restored=1`);
}
export async function updateEnquiry(form:FormData):Promise<void>{await requireAdmin();const id=Number(form.get("id")),status=String(form.get("status")),notes=String(form.get("notes")||"");if(!Number.isInteger(id)||!["new","contacted","quoted","closed"].includes(status)||notes.length>10000)redirect("/admin/enquiries?error=invalid");await db.update(enquiries).set({status,notes}).where(eq(enquiries.id,id));revalidatePath("/admin/enquiries");redirect("/admin/enquiries?saved=1");}

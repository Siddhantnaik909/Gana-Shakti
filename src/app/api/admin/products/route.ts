import {and,ne,eq,or,ilike,asc} from "drizzle-orm";
import {db} from "@/db";
import {products} from "@/db/schema";
import {getAdmin} from "@/lib/cms/auth";
import {PRODUCT_JSON_TEMPLATE,PRODUCT_FIELDS,PRODUCT_JSON_KIND} from "@/lib/cms/product-json";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 if(!await getAdmin())return Response.json({error:"Sign in to export products."},{status:401,headers:{"Cache-Control":"no-store"}});
 const params=new URL(request.url).searchParams,template=params.get("template")==="1";
 let data:unknown=PRODUCT_JSON_TEMPLATE;
 if(!template){const q=(params.get("q")||"").slice(0,150),status=params.get("status");const rows=await db.select().from(products).where(and(ne(products.family,""),status==="published"?eq(products.published,true):status==="draft"?eq(products.published,false):undefined,q?or(ilike(products.name,`%${q}%`),ilike(products.series,`%${q}%`)):undefined)).orderBy(asc(products.id));data={schemaVersion:1,kind:PRODUCT_JSON_KIND,products:rows.map(p=>({slug:p.slug,...Object.fromEntries(PRODUCT_FIELDS.map(k=>[k,p[k]])),updatedAt:p.updatedAt.toISOString()}))};}
 return new Response(JSON.stringify(data,null,2)+"\n",{headers:{"Content-Type":"application/json; charset=utf-8","Content-Disposition":`attachment; filename="gana-shakti-products-${template?"template":"export"}.json"`,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}

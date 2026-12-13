import {cookies} from "next/headers";
import {revalidatePath} from "next/cache";
import {getAdmin} from "@/lib/cms/auth";
import {SESSION_COOKIE} from "@/lib/cms/security";
import {validateProductJson,MAX_PRODUCT_JSON_BYTES} from "@/lib/cms/product-json";
import {previewProductImport,applyProductImport,ProductImportError} from "@/lib/cms/product-json-store";
export const runtime="nodejs";
export const dynamic="force-dynamic";
function reply(body:unknown,status=200){return Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});}
async function readRequest(request:Request){
 const max=MAX_PRODUCT_JSON_BYTES+512000;if(Number(request.headers.get("content-length"))>max)throw new ProductImportError("The import request is too large.",[],413);
 const reader=request.body?.getReader();if(!reader)throw new ProductImportError("Provide a JSON request body.");const chunks:Uint8Array[]=[];let size=0;
 try{while(true){const result=await reader.read();if(result.done)break;size+=result.value.byteLength;if(size>max){await reader.cancel();throw new ProductImportError("The import request is too large.",[],413);}chunks.push(result.value);}}finally{reader.releaseLock();}
 try{return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(chunks))) as Record<string,unknown>;}catch{throw new ProductImportError("Invalid JSON request body.");}
}
export async function POST(request:Request){
 const user=await getAdmin();if(!user)return reply({ok:false,error:"Sign in to manage product imports."},401);
 const origin=process.env.APP_URL?new URL(process.env.APP_URL).origin:new URL(request.url).origin;
 if(request.headers.get("origin")!==origin)return reply({ok:false,error:"Invalid request origin."},403);
 if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return reply({ok:false,error:"Send an application/json request."},415);
 try{
  const body=await readRequest(request);if(!body||typeof body!=="object"||Array.isArray(body)||!["preview","apply"].includes(String(body.action)))throw new ProductImportError("Choose preview or apply.");
  if(Buffer.byteLength(JSON.stringify(body.document)||"","utf8")>MAX_PRODUCT_JSON_BYTES)throw new ProductImportError("Product JSON must be under 2 MB.",[],413);
  const validation=validateProductJson(body.document);if(!validation.ok)return reply({ok:false,error:"Fix the product JSON before importing. No changes were applied.",issues:validation.issues},400);
  const session=(await cookies()).get(SESSION_COOKIE)?.value;if(!session)return reply({ok:false,error:"Sign in again."},401);
  if(body.action==="preview")return reply({ok:true,...await previewProductImport(validation.bundle,user.id,session)});
  if(typeof body.token!=="string")throw new ProductImportError("Preview the batch before applying it.",[],409);
  const result=await applyProductImport(validation.bundle,body.token,user.id,session);
  revalidatePath("/");revalidatePath("/products");revalidatePath("/admin");revalidatePath("/products/[slug]","page");
  return reply({ok:true,...result});
 }catch(error){if(error instanceof ProductImportError)return reply({ok:false,error:error.message,issues:error.issues},error.status);const cause=(error as {cause?:{code?:string}})?.cause;if(cause?.code==="23505"||cause?.code==="40001"||cause?.code==="40P01")return reply({ok:false,error:"A slug or internal catalogue identifier is already in use, or a record changed. No changes were applied. Refresh the preview; choose a different new slug if the conflict remains."},409);console.error("[product import] failed",error);return reply({ok:false,error:"Could not complete the import. No changes were applied."},500);}
}

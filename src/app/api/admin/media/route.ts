import {mkdir,writeFile,unlink,readdir,readFile,access} from "node:fs/promises";
import {join} from "node:path";
import {randomUUID} from "node:crypto";
import {getAdmin} from "@/lib/cms/auth";
import {validImageType} from "@/lib/cms/validation";
import {MAX_IMAGE_BYTES,type UploadedImage} from "@/lib/cms/media-json";
export const runtime="nodejs";
const directory=()=>join(process.cwd(),".local","media");
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
export async function GET(){
 if(!await getAdmin())return Response.json({error:"Sign in to view uploads."},{status:401,headers});
 try{
  let names:string[];try{names=await readdir(directory());}catch(error){if((error as NodeJS.ErrnoException).code==="ENOENT")return Response.json({images:[]},{headers});throw error;}
  const images:UploadedImage[]=[];
  for(const name of names.filter(n=>/^[a-f0-9-]{36}\.(png|jpg|webp)\.json$/.test(n))){
   try{const item=JSON.parse(await readFile(join(directory(),name),"utf8")) as UploadedImage;const filename=name.slice(0,-5);if(item.path!==`/uploads/${filename}`||typeof item.filename!=="string"||!Number.isFinite(item.size)||!Number.isFinite(Date.parse(item.createdAt)))continue;await access(join(directory(),filename));images.push(item);}catch{/* Ignore missing images or interrupted metadata writes. */}
  }
  images.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  return Response.json({images:images.slice(0,1000)},{headers});
 }catch{return Response.json({error:"Could not load uploaded images."},{status:500,headers});}
}
export async function POST(request:Request){
 if(!await getAdmin())return Response.json({error:"Sign in to upload images."},{status:401,headers});
 const expected=new URL(process.env.APP_URL||request.url).origin;
 if(request.headers.get("origin")!==expected)return Response.json({error:"Invalid request origin."},{status:403,headers});
 if(!request.headers.get("content-type")?.startsWith("multipart/form-data;"))return Response.json({error:"Choose an image file."},{status:415,headers});
 const maxRequest=MAX_IMAGE_BYTES+64*1024;
 if(Number(request.headers.get("content-length"))>maxRequest)return Response.json({error:"Maximum image size is 5 MB."},{status:413,headers});
 let saved:string|undefined;
 try{
  const reader=request.body?.getReader();if(!reader)return Response.json({error:"Choose an image file."},{status:400,headers});
  const chunks:Uint8Array[]=[];let size=0;
  while(true){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.byteLength;if(size>maxRequest){await reader.cancel();return Response.json({error:"Maximum image size is 5 MB."},{status:413,headers});}chunks.push(chunk.value);}
  const form=await new Response(Buffer.concat(chunks),{headers:{"Content-Type":request.headers.get("content-type")!}}).formData();
  const files=form.getAll("file"),file=files[0];
  if(files.length!==1||!(file instanceof File)||file.size<12||file.size>MAX_IMAGE_BYTES)return Response.json({error:"Choose one image under 5 MB per upload request."},{status:400,headers});
  const bytes=new Uint8Array(await file.arrayBuffer()),ext=validImageType(bytes);
  if(!ext)return Response.json({error:"Only PNG, JPEG and WebP images are accepted. SVG and executable files are not supported."},{status:400,headers});
  const filename=`${randomUUID()}.${ext}`,dir=directory();await mkdir(dir,{recursive:true});
  saved=join(dir,filename);await writeFile(saved,bytes,{flag:"wx"});
  const image:UploadedImage={filename:file.name.replace(/[\u0000-\u001f\u007f]/g,"").slice(0,255)||"Image",path:`/uploads/${filename}`,size:file.size,createdAt:new Date().toISOString()};
  await writeFile(`${saved}.json`,JSON.stringify(image),{flag:"wx"});
  return Response.json(image,{status:201,headers});
 }catch{if(saved)await Promise.allSettled([unlink(saved),unlink(`${saved}.json`)]);return Response.json({error:"Could not upload the image. Try again."},{status:400,headers});}
}

import {readFile} from "node:fs/promises";
import {join} from "node:path";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{file:string}>}){const file=(await params).file;if(!/^[a-f0-9-]{36}\.(png|jpg|webp)$/.test(file))return new Response("Not found",{status:404});try{const bytes=await readFile(join(process.cwd(),".local","media",file));const type=file.endsWith(".png")?"image/png":file.endsWith(".webp")?"image/webp":"image/jpeg";return new Response(new Uint8Array(bytes),{headers:{"Content-Type":type,"Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"}});}catch{return new Response("Not found",{status:404});}}

import {randomBytes,scrypt,timingSafeEqual,createHash} from "node:crypto";
export const SESSION_COOKIE="gs_cms_session";
export function digest(value:string){return createHash("sha256").update(value).digest("hex");}
export function newSessionToken(){return randomBytes(32).toString("base64url");}
function derive(password:string,salt:string){return new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024},(err,key)=>err?reject(err):resolve(key)));}
export async function hashPassword(password:string){const salt=randomBytes(16).toString("hex");const key=await derive(password,salt);return `scrypt:${salt}:${key.toString("hex")}`;}
export async function verifyPassword(password:string,encoded:string){const [algorithm,salt,key]=encoded.split(":");if(algorithm!=="scrypt"||!salt||!/^[a-f0-9]{128}$/.test(key||""))return false;const actual=await derive(password,salt);return timingSafeEqual(actual,Buffer.from(key,"hex"));}

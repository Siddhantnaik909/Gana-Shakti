import {inArray} from "drizzle-orm";
import {db} from "@/db";
import {enquiries,products} from "@/db/schema";
import {consumeRateLimit} from "@/lib/cms/rate-limit";
import {digest} from "@/lib/cms/security";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 try{
  const origin=request.headers.get("origin");if(origin&&origin!==(process.env.APP_URL||new URL(request.url).origin))return Response.json({ok:false,error:"Invalid request origin."},{status:403});
  const raw=await request.text();if(raw.length>20000)return Response.json({ok:false,error:"Your enquiry is too long."},{status:413});
  let payload:Record<string,unknown>;try{payload=JSON.parse(raw);}catch{return Response.json({ok:false,error:"Invalid enquiry format."},{status:400});}
  if(!payload||typeof payload!=="object"||Array.isArray(payload))return Response.json({ok:false,error:"Invalid enquiry format."},{status:400});
  if(payload.website)return Response.json({ok:true});
  const val=(key:string,max:number,required=false)=>{const v=payload[key];if(v!=null&&typeof v!=="string")throw Error(`Check ${key}.`);const s=typeof v==="string"?v.trim():"";if(s.length>max||(required&&!s))throw Error(`Enter a valid ${key}.`);return s;};
  let name:string,email:string,message:string,company:string,phone:string,topic:string;
  try{name=val("name",120,true);email=val("email",160,true).toLowerCase();message=val("message",4000,true);company=val("company",160);phone=val("phone",40);topic=val("topic",80)||"General enquiry";}catch(e){return Response.json({ok:false,error:e instanceof Error?e.message:"Check your enquiry."},{status:400});}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return Response.json({ok:false,error:"Enter a valid email address."},{status:400});
  if(!await consumeRateLimit(`enquiry:${digest(email)}`,8,15))return Response.json({ok:false,error:"Too many enquiries. Please try again later or call our team."},{status:429});
  const lines=payload.items??[];if(!Array.isArray(lines)||lines.length>50)return Response.json({ok:false,error:"Select up to 50 equipment types."},{status:400});
  const merged=new Map<number,number>();
  for(const line of lines){if(!line||typeof line!=="object"||!Number.isInteger(line.productId)||!Number.isInteger(line.quantity)||line.quantity<1||line.quantity>999)return Response.json({ok:false,error:"Check equipment quantities."},{status:400});const qty=(merged.get(line.productId)||0)+line.quantity;if(qty>999)return Response.json({ok:false,error:"Maximum quantity per product is 999."},{status:400});merged.set(line.productId,qty);}
  const catalogue=merged.size?await db.select().from(products).where(inArray(products.id,[...merged.keys()])):[];
  if(catalogue.length!==merged.size||catalogue.some(p=>!p.published))return Response.json({ok:false,error:"An equipment selection is no longer available. Update your enquiry list."},{status:400});
  const requestedProducts=catalogue.map(p=>({productId:p.id,name:p.name,series:p.series,quantity:merged.get(p.id)!}));
  const [saved]=await db.insert(enquiries).values({name,email,message,company:company||null,phone:phone||null,topic,requestedProducts,status:"new",notes:""}).returning({id:enquiries.id});
  return Response.json({ok:true,reference:`GS-E${String(saved.id).padStart(6,"0")}`},{status:201});
 }catch(error){console.error("[enquiries] storage failed",error);return Response.json({ok:false,error:"Could not save your enquiry. Please retry or contact our team directly."},{status:500});}
}

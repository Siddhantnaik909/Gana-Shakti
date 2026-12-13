import defaults from "../content/site-defaults.json" with {type:"json"};
export type SiteContent=typeof defaults;
export type ContentSection=keyof SiteContent;
export type CompanyContent=SiteContent["company"];
export type FormCopy=SiteContent["contact"]["form"];
export const CONTENT_SECTIONS:ContentSection[]=["company","home","contact","navigation","footer","about"];
export const SECTION_LABELS:Record<ContentSection,string>={company:"Company & contact details",home:"Homepage",contact:"Contact page & enquiry form",navigation:"Navigation",footer:"Footer",about:"About page"};
export const ICON_OPTIONS=["tool","shield","layers","settings","users","phone","mail","file","clipboard","check","arrow","plus"];
export const DEFAULT_CONTENT:SiteContent=defaults;
export function isContentSection(key:string):key is ContentSection{return CONTENT_SECTIONS.includes(key as ContentSection);}
export function safeContentHref(value:string){
 if(!value||/[\\\u0000-\u0020]/.test(value)||/%(?:00|0a|0d|5c)/i.test(value))return false;
 if(/^#[a-zA-Z0-9_-]+$/.test(value))return true;
 try{const url=new URL(value,"https://site.invalid");if(value.startsWith("/")&&!value.startsWith("//"))return url.origin==="https://site.invalid";return /^https:\/\//i.test(value)&&url.protocol==="https:"&&!url.username&&!url.password;}catch{return false;}
}
export function validateDocument<K extends ContentSection>(key:K,input:unknown):SiteContent[K]{
 const check=(value:unknown,template:unknown,path:string):unknown=>{
  if(typeof template==="string"){
   if(typeof value!=="string"||value.length>8000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value))throw Error(`Enter valid text for ${path} (maximum 8,000 characters).`);
   const text=value.trim(),leaf=path.split(".").pop()||"";
   const optional=path.startsWith("company.")&&["address","hours","servicePhone","serviceEmail","gstin","cin"].includes(leaf);
   if(!text&&!optional)throw Error(`${path} cannot be empty.`);
   if(/(?:href)$/i.test(leaf)&&!safeContentHref(text))throw Error(`${path} must be a local website path or an HTTPS link.`);
   if(/(?:image|logo)$/i.test(leaf)&&!/^\/(?:images\/brochure|uploads)\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)$/.test(text))throw Error(`${path} must use a brochure image or an uploaded image path.`);
   if(leaf==="icon"&&!ICON_OPTIONS.includes(text))throw Error(`Choose a supported icon for ${path}.`);
   if(path==="company.email"||(path==="company.serviceEmail"&&text)){if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)||text.length>160)throw Error("Enter a valid contact email address.");}
   if(path==="company.phone"||(path==="company.servicePhone"&&text)){if(!/^\+?[\d\s()-]{7,40}$/.test(text))throw Error("Enter a valid contact phone number.");}
   return text;
  }
  if(typeof template==="boolean"){if(typeof value!=="boolean")throw Error(`${path} must be true or false.`);return value;}
  if(typeof template==="number"){if(typeof value!=="number"||!Number.isInteger(value)||value<1||value>12)throw Error(`${path} must be a whole number between 1 and 12.`);return value;}
  if(Array.isArray(template)){if(!Array.isArray(value)||value.length>40)throw Error(`${path} must be a list with at most 40 items.`);return value.map((item,i)=>check(item,template[0],`${path}.${i}`));}
  if(!value||typeof value!=="object"||Array.isArray(value))throw Error(`${path} must be a JSON object.`);
  const fields=template as Record<string,unknown>,record=value as Record<string,unknown>;
  if(Object.keys(record).some(k=>!Object.hasOwn(fields,k)))throw Error(`Unsupported field in ${path}. Use the exported JSON structure.`);
  return Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,check(record[k],v,`${path}.${k}`)]));
 };
 return check(input,defaults[key],key) as SiteContent[K];
}
export function validateContentBundle(input:unknown):SiteContent{
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Import a JSON object containing all site content sections.");
 const record=input as Record<string,unknown>;if(Object.keys(record).some(k=>!isContentSection(k)))throw Error("Unsupported site content section.");
 return Object.fromEntries(CONTENT_SECTIONS.map(k=>[k,validateDocument(k,record[k])])) as SiteContent;
}
export function phoneHref(phone:string){return `tel:${phone.replace(/[^+\d]/g,"")}`;}

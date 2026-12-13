export const PRODUCT_JSON_VERSION=1;
export const PRODUCT_JSON_KIND="gana-shakti-products";
export const MAX_IMPORT_PRODUCTS=500;
export const MAX_PRODUCT_JSON_BYTES=2*1024*1024;
export const PRODUCT_FIELDS=["name","series","family","categorySlug","description","images","specs","highlights","sourcePage","featured","published"] as const;
export type ProductSpecInput={label:string;value:string};
export type ProductImportRow={slug:string;updatedAt?:string;name?:string;series?:string;family?:string;categorySlug?:string;description?:string;images?:string[];specs?:ProductSpecInput[];highlights?:string[];sourcePage?:number|null;featured?:boolean;published?:boolean};
export type ProductJsonBundle={schemaVersion:1;kind:typeof PRODUCT_JSON_KIND;products:ProductImportRow[]};
export type ProductJsonIssue={row:number;slug:string;message:string};
export type ProductJsonValidation={ok:true;bundle:ProductJsonBundle}|{ok:false;issues:ProductJsonIssue[]};
export const PRODUCT_JSON_TEMPLATE:ProductJsonBundle={schemaVersion:1,kind:PRODUCT_JSON_KIND,products:[{slug:"replace-with-unique-product-slug",name:"",series:"",family:"",categorySlug:"material-handling",description:"",images:[],specs:[],highlights:[],sourcePage:null,featured:false,published:false}]};
const DEPARTMENTS=["material-handling","elevated-work-platform","commercial-floor-cleaning"];
const allowed=new Set<string>(["slug","updatedAt",...PRODUCT_FIELDS]);
const owns=(value:object,key:string)=>Object.hasOwn(value,key);
function singleLine(value:unknown,field:string,max:number){if(typeof value!=="string"||!value.trim()||value.length>max||/[\r\n\u0000]/.test(value))throw Error(`${field} must be non-empty, single-line text up to ${max} characters.`);return value.trim();}
export function validateProductJson(input:unknown):ProductJsonValidation{
 const issues:ProductJsonIssue[]=[];
 if(!input||typeof input!=="object"||Array.isArray(input))return {ok:false,issues:[{row:0,slug:"",message:"Use the exported JSON envelope with schemaVersion, kind and products."}]};
 const root=input as Record<string,unknown>;
 if(root.schemaVersion!==1||root.kind!==PRODUCT_JSON_KIND||Object.keys(root).some(k=>!["schemaVersion","kind","products"].includes(k)))return {ok:false,issues:[{row:0,slug:"",message:"Unsupported product JSON format. Download the current template (schemaVersion 1, kind gana-shakti-products)."}]};
 if(!Array.isArray(root.products)||!root.products.length||root.products.length>MAX_IMPORT_PRODUCTS)return {ok:false,issues:[{row:0,slug:"",message:`Include between 1 and ${MAX_IMPORT_PRODUCTS} products per batch.`}]};
 const rows:ProductImportRow[]=[],seen=new Set<string>();
 root.products.forEach((entry,index)=>{
  let slug="";
  try{
   if(!entry||typeof entry!=="object"||Array.isArray(entry))throw Error("Each product must be a JSON object.");
   const item=entry as Record<string,unknown>;
   const unknown=Object.keys(item).filter(k=>!allowed.has(k));if(unknown.length)throw Error(`Unsupported fields: ${unknown.join(", ")}. Use only the template fields; prices, stock, IDs and ratings are not imported.`);
   slug=singleLine(item.slug,"slug",180);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error("slug must contain lowercase letters, numbers and hyphens.");
   if(seen.has(slug))throw Error("Duplicate slug in this file. Include each product only once.");seen.add(slug);
   const row:ProductImportRow={slug};
   if(owns(item,"updatedAt")){if(typeof item.updatedAt!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(item.updatedAt)||(!Number.isFinite(Date.parse(item.updatedAt))||new Date(item.updatedAt).toISOString()!==item.updatedAt))throw Error("updatedAt must be the unchanged timestamp from the latest export.");row.updatedAt=item.updatedAt;}
   for(const [field,max]of [["name",180],["series",100],["family",100]] as const)if(owns(item,field))row[field]=singleLine(item[field],field,max);
   if(owns(item,"categorySlug")){if(typeof item.categorySlug!=="string"||!DEPARTMENTS.includes(item.categorySlug))throw Error("categorySlug must be material-handling, elevated-work-platform or commercial-floor-cleaning.");row.categorySlug=item.categorySlug;}
   if(owns(item,"description")){if(typeof item.description!=="string"||!item.description.trim()||item.description.length>10000||item.description.includes("\u0000"))throw Error("description must be non-empty text up to 10,000 characters.");row.description=item.description.trim();}
   if(owns(item,"images")){if(!Array.isArray(item.images)||!item.images.length||item.images.length>12)throw Error("images must contain 1–12 local image paths.");row.images=item.images.map(v=>{if(typeof v!=="string"||!/^\/(?:images\/brochure|uploads)\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)$/.test(v))throw Error("images must use existing /images/brochure/... or /uploads/... PNG, JPEG or WebP paths. Upload images first; external URLs and SVG are not imported.");return v;});if(new Set(row.images).size!==row.images.length)throw Error("images contains duplicate paths.");}
   if(owns(item,"specs")){if(!Array.isArray(item.specs)||item.specs.length>40)throw Error("specs must be an array of up to 40 label/value objects.");row.specs=item.specs.map(s=>{if(!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).some(k=>!["label","value"].includes(k)))throw Error("Each specification must contain only label and value.");const label=singleLine(s.label,"Specification label",100);if(label.includes("|"))throw Error("Specification labels cannot contain |.");return {label,value:singleLine(s.value,"Specification value",600)};});if(new Set(row.specs.map(s=>s.label.toLowerCase())).size!==row.specs.length)throw Error("specs contains duplicate labels.");}
   if(owns(item,"highlights")){if(!Array.isArray(item.highlights)||item.highlights.length>30)throw Error("highlights must be an array of up to 30 strings.");row.highlights=item.highlights.map(s=>singleLine(s,"Feature",600));}
   if(owns(item,"sourcePage")){if(item.sourcePage!==null&&(!Number.isInteger(item.sourcePage)||Number(item.sourcePage)<1||Number(item.sourcePage)>20))throw Error("sourcePage must be null or a whole page number from 1 to 20.");row.sourcePage=item.sourcePage as number|null;}
   for(const field of ["featured","published"] as const)if(owns(item,field)){if(typeof item[field]!=="boolean")throw Error(`${field} must be true or false, not a string.`);row[field]=item[field];}
   if(!PRODUCT_FIELDS.some(key=>owns(row,key)))throw Error("Provide at least one editable field along with the slug.");
   rows.push(row);
  }catch(error){issues.push({row:index+1,slug,message:error instanceof Error?error.message:"Invalid product row."});}
 });
 return issues.length?{ok:false,issues:issues.slice(0,100)}:{ok:true,bundle:{schemaVersion:1,kind:PRODUCT_JSON_KIND,products:rows}};
}
export type ProductEditable={name:string;series:string;family:string;categorySlug:string;description:string;images:string[];specs:ProductSpecInput[];highlights:string[];sourcePage:number|null;featured:boolean;published:boolean};
export function mergeProductRow(row:ProductImportRow,current:ProductEditable|null):ProductEditable{
 if(!current){const missing=["name","series","family","categorySlug","description","images"].filter(k=>!owns(row,k));if(missing.length)throw Error(`New products require: ${missing.join(", ")}. Existing products may use partial updates.`);}
 const result:Record<string,unknown>=current?Object.fromEntries(PRODUCT_FIELDS.map(k=>[k,current[k]])):{specs:[],highlights:[],sourcePage:null,featured:false,published:false};
 for(const field of PRODUCT_FIELDS)if(owns(row,field))result[field]=row[field];
 return result as ProductEditable;
}
export function stableProductJson(value:unknown):string{if(value===null||typeof value!=="object")return JSON.stringify(value);if(Array.isArray(value))return `[${value.map(stableProductJson).join(",")}]`;return `{${Object.entries(value as Record<string,unknown>).sort(([a],[b])=>a.localeCompare(b)).map(([key,item])=>`${JSON.stringify(key)}:${stableProductJson(item)}`).join(",")}}`;}
export function productChanges(before:ProductEditable,after:ProductEditable){return PRODUCT_FIELDS.filter(key=>stableProductJson(before[key])!==stableProductJson(after[key]));}

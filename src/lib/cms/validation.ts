export const DEPARTMENTS=["material-handling","elevated-work-platform","commercial-floor-cleaning"];
export function parseProduct(form:FormData){
 const text=(name:string,max:number,required=false)=>{const raw=form.get(name);const value=typeof raw==="string"?raw.trim():"";if((required&&!value)||value.length>max)throw Error(`Enter a valid ${name} (maximum ${max} characters).`);return value;};
 const name=text("name",180,true),slug=text("slug",180,true),series=text("series",100,true),family=text("family",100,true),categorySlug=text("categorySlug",80,true),description=text("description",10000,true);
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error("URL slug must contain lowercase letters, numbers and hyphens.");
 if(!DEPARTMENTS.includes(categorySlug))throw Error("Choose a valid department.");
 const specs=text("specs",12000).split(/\r?\n/).filter(line=>line.trim()).map(line=>{const i=line.indexOf("|");if(i<1)throw Error("Each specification must use: Label | Value");const label=line.slice(0,i).trim(),value=line.slice(i+1).trim();if(!label||!value||label.length>100||value.length>600)throw Error("Check specification labels and values.");return {label,value};});
 if(specs.length>40)throw Error("Use at most 40 specifications.");
 const images=text("images",5000,true).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(images.length>12||images.some(x=>!/^\/(?:images\/brochure|uploads)\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)$/.test(x)))throw Error("Choose catalogue images or uploaded PNG, JPEG or WebP images.");
 const highlights=text("highlights",10000).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(highlights.length>30||highlights.some(x=>x.length>600))throw Error("Use up to 30 features, each under 600 characters.");
 const source=text("sourcePage",5);const sourcePage=source?Number(source):null;if(sourcePage!==null&&(!Number.isInteger(sourcePage)||sourcePage<1||sourcePage>20))throw Error("Catalogue page must be between 1 and 20, or blank for new products.");
 return {name,slug,series,family,categorySlug,description,specs,images,highlights,sourcePage,sourceDocument:sourcePage?"/gana-shakti-catalogue.pdf":null,tagline:specs.slice(0,2).map(s=>s.value).join(" · ")||series,featured:form.get("featured")==="on",published:form.get("published")==="on"};
}
export function validImageType(bytes:Uint8Array){if(bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71&&bytes[4]===13&&bytes[5]===10&&bytes[6]===26&&bytes[7]===10)return "png";if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return "jpg";if(Buffer.from(bytes.slice(0,4)).toString()==="RIFF"&&Buffer.from(bytes.slice(8,12)).toString()==="WEBP")return "webp";return null;}

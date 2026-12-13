"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {eq} from "drizzle-orm";
import {db} from "@/db";
import {siteContentRevisions} from "@/db/schema";
import {requireAdmin} from "@/lib/cms/auth";
import {commitSiteDocuments} from "@/lib/site-content-mutations";
import {isContentSection,validateDocument,validateContentBundle,type SiteContent} from "@/lib/site-content";
function errorMessage(e:unknown){return e instanceof Error&&!(e as Error&{cause?:unknown}).cause?e.message:"Could not save content. Please retry.";}
function readJson(form:FormData){const raw=form.get("json");if(typeof raw!=="string"||raw.length>300000)throw Error("Provide a JSON document smaller than 300 KB.");try{return JSON.parse(raw) as unknown;}catch{throw Error("Invalid JSON. Check commas, quotation marks and brackets.");}}
function invalidate(){revalidatePath("/","layout");}
export async function saveSiteDocument(key:string,form:FormData):Promise<void>{
 const user=await requireAdmin();if(!isContentSection(key))redirect("/admin/content");
 try{const content=validateDocument(key,readJson(form));await commitSiteDocuments({[key]:content},{[key]:String(form.get("updatedAt")||"")},user.id);}catch(e){redirect(`/admin/content/${key}?error=${encodeURIComponent(errorMessage(e))}`);}
 invalidate();redirect(`/admin/content/${key}?saved=1`);
}
export async function importSiteContent(form:FormData):Promise<void>{
 const user=await requireAdmin();
 try{const data=readJson(form);let source=data;if(data&&typeof data==="object"&&!Array.isArray(data)&&Object.hasOwn(data,"schemaVersion")){const envelope=data as {schemaVersion:unknown;content?:unknown};if(envelope.schemaVersion!==1)throw Error("This JSON schema version is not supported.");source=envelope.content;}
  const content=validateContentBundle(source);const raw=String(form.get("versions")||"");if(raw.length>5000)throw Error("Reload this page before importing.");const versions=JSON.parse(raw) as Record<string,string>;if(!versions||typeof versions!=="object"||Array.isArray(versions)||Object.values(versions).some(v=>typeof v!=="string"))throw Error("Reload this page before importing.");await commitSiteDocuments(content,versions,user.id);
 }catch(e){redirect(`/admin/content?error=${encodeURIComponent(errorMessage(e))}`);}
 invalidate();redirect("/admin/content?imported=1");
}
export async function restoreSiteRevision(key:string,form:FormData):Promise<void>{
 const user=await requireAdmin();if(!isContentSection(key))redirect("/admin/content");
 try{const id=Number(form.get("revisionId"));if(!Number.isInteger(id))throw Error("Choose a saved revision.");const [revision]=await db.select().from(siteContentRevisions).where(eq(siteContentRevisions.id,id)).limit(1);if(!revision||revision.key!==key)throw Error("Revision not found.");const content=validateDocument(key,revision.snapshot);await commitSiteDocuments({[key]:content} as Partial<SiteContent>,{[key]:String(form.get("updatedAt")||"")},user.id);
 }catch(e){redirect(`/admin/content/${key}?error=${encodeURIComponent(errorMessage(e))}`);}
 invalidate();redirect(`/admin/content/${key}?restored=1`);
}

import {eq,sql} from "drizzle-orm";
import {db} from "@/db";
import {siteDocuments,siteContentRevisions} from "@/db/schema";
import {DEFAULT_CONTENT,type ContentSection,type SiteContent} from "@/lib/site-content";
export async function commitSiteDocuments(updates:Partial<SiteContent>,expected:Record<string,string>,userId:number){
 await db.transaction(async tx=>{
  await tx.execute(sql`select pg_advisory_xact_lock(7738077625)`);
  for(const key of Object.keys(updates) as ContentSection[]){
   const [old]=await tx.select().from(siteDocuments).where(eq(siteDocuments.key,key)).limit(1).for("update");
   if((old?.updatedAt.toISOString()||"")!==expected[key])throw Error(`The ${key} section changed after you opened it. Reload before saving to avoid overwriting another edit.`);
   const content=updates[key]!;
   if(old&&JSON.stringify(old.content)===JSON.stringify(content))continue;
   if(!old)await tx.insert(siteDocuments).values({key,content:DEFAULT_CONTENT[key]});
   await tx.insert(siteContentRevisions).values({key,snapshot:old?.content||DEFAULT_CONTENT[key],userId});
   await tx.update(siteDocuments).set({content,updatedBy:userId,updatedAt:new Date()}).where(eq(siteDocuments.key,key));
  }
 });
}

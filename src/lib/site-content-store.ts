import {cache} from "react";
import {db} from "@/db";
import {siteDocuments} from "@/db/schema";
import {CONTENT_SECTIONS,DEFAULT_CONTENT,validateDocument,type SiteContent} from "@/lib/site-content";
export const getSiteDocuments=cache(async()=>db.select().from(siteDocuments));
export const getSiteContent=cache(async()=>{
 const rows=await getSiteDocuments();
 return Object.fromEntries(CONTENT_SECTIONS.map(key=>{const row=rows.find(r=>r.key===key);return [key,row?validateDocument(key,row.content):DEFAULT_CONTENT[key]];})) as SiteContent;
});

import Link from "next/link";
import {notFound} from "next/navigation";
import {eq,desc} from "drizzle-orm";
import {requireAdmin} from "@/lib/cms/auth";
import {db} from "@/db";
import {siteContentRevisions} from "@/db/schema";
import {getSiteDocuments,getSiteContent} from "@/lib/site-content-store";
import {isContentSection,SECTION_LABELS} from "@/lib/site-content";
import {SiteContentEditor,SiteRevisionForm} from "@/components/admin/site-content-editor";
export default async function SectionPage({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<{saved?:string;restored?:string;error?:string}>}){
 await requireAdmin();const key=(await params).section;if(!isContentSection(key))notFound();const [rows,content,revisions,notice]=await Promise.all([getSiteDocuments(),getSiteContent(),db.select({id:siteContentRevisions.id,createdAt:siteContentRevisions.createdAt}).from(siteContentRevisions).where(eq(siteContentRevisions.key,key)).orderBy(desc(siteContentRevisions.createdAt)).limit(40),searchParams]);const updatedAt=rows.find(r=>r.key===key)?.updatedAt.toISOString()||"";
 return <><header className="admin-page-heading"><div><Link href="/admin/content" className="text-link">← Website content</Link><h1>{SECTION_LABELS[key]}</h1><p>Use the form editor or JSON. Saved changes appear across the website.</p></div><Link href={key==="contact"?"/contact":key==="about"?"/about":"/"} target="_blank" className="btn btn-outline">View website ↗</Link></header>{notice.error&&<p role="alert" className="form-error mb-5">{notice.error.slice(0,400)}</p>}{(notice.saved||notice.restored)&&<p role="status" className="form-success mb-5">{notice.restored?"Previous content restored and published.":"Content saved and published."}</p>}<SiteContentEditor key={updatedAt} section={key} content={content[key]} updatedAt={updatedAt}/><SiteRevisionForm section={key} updatedAt={updatedAt} revisions={revisions}/></>;
}

import {eq,desc} from "drizzle-orm";
import {notFound} from "next/navigation";
import {db} from "@/db";
import {products,cmsRevisions} from "@/db/schema";
import {requireAdmin} from "@/lib/cms/auth";
import {ProductEditor} from "@/components/admin/product-editor";
export default async function EditPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{saved?:string;restored?:string;error?:string}>}){await requireAdmin();const id=Number((await params).id);if(!Number.isInteger(id))notFound();const [p]=await db.select().from(products).where(eq(products.id,id)).limit(1);if(!p||!p.family)notFound();const revisions=await db.select({id:cmsRevisions.id,createdAt:cmsRevisions.createdAt}).from(cmsRevisions).where(eq(cmsRevisions.productId,id)).orderBy(desc(cmsRevisions.createdAt)).limit(30);const notice=await searchParams;return <>{notice.error&&<p role="alert" className="form-error mb-5">{notice.error.slice(0,300)}</p>}{notice.saved&&<p role="status" className="form-success mb-5">Product saved. Published changes are live on the storefront.</p>}{notice.restored&&<p role="status" className="form-success mb-5">Revision restored as a draft. Review the details and publish when ready.</p>}<ProductEditor product={p} revisions={revisions}/></>;}

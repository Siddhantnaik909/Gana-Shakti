import Link from "next/link";
import {requireAdmin} from "@/lib/cms/auth";
import {BulkImageManager} from "@/components/admin/bulk-image-manager";
export const metadata={title:"Bulk product image uploads"};
export default async function MediaPage(){await requireAdmin();return <><header className="admin-page-heading"><div><Link href="/admin/products/json" className="text-link">← Product JSON tools</Link><h1>Product image uploads</h1><p>Upload images together, then copy their paths into product JSON.</p></div></header><BulkImageManager/></>;}

import Link from "next/link";
import {requireAdmin} from "@/lib/cms/auth";
import {ProductJsonManager} from "@/components/admin/product-json-manager";
export const metadata={title:"Product JSON import & export"};
export default async function ProductJsonPage(){await requireAdmin();return <><header className="admin-page-heading"><div><Link className="text-link" href="/admin">← Equipment catalogue</Link><h1>Product JSON import & export</h1><p>Bulk add equipment or update names, specifications and images without changing code.</p></div></header><ProductJsonManager/></>;}

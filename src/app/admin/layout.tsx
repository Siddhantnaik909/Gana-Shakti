import type {ReactNode} from "react";
import {getAdmin} from "@/lib/cms/auth";
import {AdminShell} from "@/components/admin/shell";
export const dynamic="force-dynamic";
export const metadata={title:"Content manager | Gana Shakti",robots:{index:false,follow:false}};
export default async function AdminLayout({children}:{children:ReactNode}){return <AdminShell user={await getAdmin()}>{children}</AdminShell>;}

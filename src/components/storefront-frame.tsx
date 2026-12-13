"use client";
import {usePathname} from "next/navigation";
import type {ReactNode} from "react";
import {CartDrawer} from "@/components/cart-drawer";
export function StorefrontFrame({children,header,footer}:{children:ReactNode;header:ReactNode;footer:ReactNode}){const pathname=usePathname();if(pathname==="/admin"||pathname.startsWith("/admin/"))return <main id="main-content">{children}</main>;return <>{header}<main id="main-content" className="flex-1">{children}</main>{footer}<CartDrawer/></>;}

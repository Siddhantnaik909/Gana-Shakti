import type {ReactNode} from "react";
import "./globals.css";
import {CartProvider} from "@/components/cart-provider";
import {StorefrontFrame} from "@/components/storefront-frame";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {getSiteContent} from "@/lib/site-content-store";
export const dynamic="force-dynamic";
export async function generateMetadata(){const {company}=await getSiteContent();return {title:{default:company.defaultSeoTitle,template:`%s · ${company.shortName}`},description:company.defaultSeoDescription,openGraph:{title:company.defaultSeoTitle,description:company.defaultSeoDescription,type:"website"}};}
export default async function RootLayout({children}:{children:ReactNode}){
 const {company,navigation,footer}=await getSiteContent();
 const structuredData={"@context":"https://schema.org","@type":"Organization",name:company.name,email:company.email,telephone:company.phone,...(company.address?{address:company.address}:{})};
 return <html lang="en" data-scroll-behavior="smooth"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><meta name="theme-color" content="#102b49"/></head><body className="flex min-h-screen flex-col bg-bone text-ink antialiased"><a href="#main-content" className="skip-link">Skip to content</a><CartProvider><StorefrontFrame header={<SiteHeader company={company} navigation={navigation}/>} footer={<SiteFooter company={company} content={footer}/>}>{children}</StorefrontFrame></CartProvider><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/></body></html>;
}

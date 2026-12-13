"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart-provider";
import {phoneHref,type CompanyContent,type SiteContent} from "@/lib/site-content";
import { Icon } from "@/components/icon";
export function SiteHeader({company,navigation}: {company:CompanyContent;navigation:SiteContent["navigation"]}) {
  const SITE={...company,phoneHref:phoneHref(company.phone)};
  const categories=navigation.categories;
  const { totals, openCart, hydrated } = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const path = usePathname();
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => { if (search) searchInput.current?.focus(); }, [search]);
  useEffect(() => {
    function escape(e: KeyboardEvent) { if (e.key === "Escape") { setMenu(false); setSearch(false); } }
    window.addEventListener("keydown", escape); return () => window.removeEventListener("keydown", escape);
  }, []);
  function close() { setMenu(false); setSearch(false); }
  const nav=navigation.links;
  return <>
    <div className="utility-bar"><div className="shell"><p>{company.tagline}</p><div><a href={SITE.phoneHref}><Icon name="phone" /> {SITE.phone}</a><a href={`mailto:${SITE.email}`}><Icon name="mail" /> {SITE.email}</a></div></div></div>
    <header className="site-header"><div className="shell main-nav">
      <Link href="/" onClick={close} aria-label={`${company.shortName} home`} className="brand-logo"><Image unoptimized loading="eager" src={company.logo} alt={company.name} width="155" height="78" /></Link>
      <nav className="desktop-nav" aria-label="Primary">{nav.map(n=><Link key={n.href} href={n.href} className={path===n.href ? "active" : ""}>{n.label}</Link>)}</nav>
      <div className="nav-actions"><button className="nav-icon" onClick={()=>setSearch(!search)} aria-label={search?"Close search":"Search catalogue"} aria-expanded={search}><Icon name={search?"close":"search"}/></button><button className="nav-cart" onClick={openCart} aria-label={`Open enquiry list, ${hydrated ? totals.itemCount : 0} items`}><Icon name="clipboard"/><span>{hydrated?totals.itemCount:0}</span></button><Link href={navigation.quote.href} className="btn btn-ember nav-quote">{navigation.quote.label} <Icon name="arrow"/></Link><button className="nav-icon mobile-menu-toggle" onClick={()=>setMenu(!menu)} aria-label={menu?"Close menu":"Open menu"} aria-expanded={menu} aria-controls="mobile-navigation"><Icon name={menu?"close":"menu"}/></button></div>
    </div>
    {search && <div className="search-panel"><form action="/products" className="shell" onSubmit={close}><Icon name="search"/><input ref={searchInput} name="q" type="search" placeholder={navigation.searchPlaceholder} aria-label="Search the catalogue"/><button className="btn btn-primary">Search <Icon name="arrow"/></button></form></div>}
    {menu && <nav id="mobile-navigation" className="mobile-navigation" aria-label="Mobile">{nav.map(n=><Link onClick={close} key={n.href} href={n.href}>{n.label}<Icon name="arrow"/></Link>)}<p className="eyebrow">{navigation.solutionsLabel}</p>{categories.map(c=><Link onClick={close} key={c.href} href={c.href}>{c.label}<Icon name="arrow"/></Link>)}<a href={SITE.phoneHref}>{SITE.phone}<Icon name="phone"/></a></nav>}
    </header>
    <nav className="category-nav" aria-label="Equipment categories"><div className="shell"><Link href="/products"><Icon name="layers"/> {navigation.allEquipmentLabel}</Link>{categories.map(c=><Link key={c.href} href={c.href} onClick={close}>{c.label}<span>↗</span></Link>)}<a href={company.catalogueHref} target="_blank" rel="noreferrer">{navigation.catalogueLabel} <span>↓</span></a></div></nav>
  </>;
}

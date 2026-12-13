import Link from "next/link";
import Image from "next/image";
import type { ProductRow } from "@/db/schema";
import { CardAddButton } from "@/components/add-to-cart";
import { Icon } from "@/components/icon";
export function ProductCard({product,eager=false}:{product:ProductRow;categoryLabel?:string;eager?:boolean}) {
  return <article className="product-card flex flex-col">
    <Link href={`/products/${product.slug}`} className="product-image relative block" aria-label={`View ${product.name}`}>
      <Image src={product.images[0]||"/images/brochure/p9-4.png"} alt={product.name} width={500} height={380} unoptimized loading={eager?"eager":"lazy"} className="w-full aspect-[4/3] object-contain"/>
    </Link>
    <div className="product-info mt-4 flex flex-1 flex-col"><p className="eyebrow">{product.family}</p><h3 className="mt-2"><Link href={`/products/${product.slug}`}>{product.name}</Link></h3><p className="product-series">{product.series}</p>
      <dl className="card-specs">{product.specs.slice(0,2).map(s=><div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
      <div className="product-card-actions"><Link href={`/products/${product.slug}`} className="text-link">View details <Icon name="arrow"/></Link><CardAddButton product={product}/></div>
    </div>
  </article>;
}

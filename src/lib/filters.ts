import type { ProductRow } from "@/db/schema";
export const SORT_OPTIONS=[{value:"featured",label:"Featured"},{value:"name",label:"Name · A to Z"}] as const;
export type ProductFilters={category:string;family:string;q:string;sort:"featured"|"name"};
export function parseFilters(params:Record<string,string|string[]|undefined>):ProductFilters {
  const val=(key:string)=>typeof params[key]==="string"?params[key] as string:"";
  return {category:val("category"),family:val("family"),q:val("q").trim(),sort:val("sort")==="name"?"name":"featured"};
}
export function applyFilters(products:ProductRow[],filters:ProductFilters) {
  const q=filters.q.toLowerCase();
  return products.filter(p=>(!filters.category||filters.category===p.categorySlug)&&(!filters.family||filters.family===p.family)&&(!q||`${p.name} ${p.series} ${p.family} ${p.description}`.toLowerCase().includes(q))).sort((a,b)=>filters.sort==="name"?a.name.localeCompare(b.name):Number(b.featured)-Number(a.featured)||a.id-b.id);
}

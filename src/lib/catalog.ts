import { asc, eq, and } from "drizzle-orm";
import { db } from "@/db";
import { categories, products, type ProductRow } from "@/db/schema";
export async function getCategories() { return db.select().from(categories).orderBy(asc(categories.sortOrder)); }
export async function getProducts() { return db.select().from(products).where(eq(products.published,true)).orderBy(asc(products.id)); }
export async function getProduct(slug: string) {
  const [product] = await db.select().from(products).where(and(eq(products.slug,slug),eq(products.published,true))).limit(1);
  return product ? {product} : null;
}
export async function getRelatedProducts(product: ProductRow, limit=3) {
  const all=await getProducts();
  return all.filter(p=>p.id!==product.id && p.family===product.family).concat(all.filter(p=>p.id!==product.id && p.family!==product.family && p.categorySlug===product.categorySlug)).slice(0,limit);
}

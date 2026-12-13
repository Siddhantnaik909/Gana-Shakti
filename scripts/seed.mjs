import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Pool } from "pg";
import "dotenv/config";
const catalog = JSON.parse(readFileSync("src/db/catalog.json", "utf8"));
const legacy = JSON.parse(readFileSync("scripts/legacy-catalog-identifiers.json", "utf8"));
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const overwrite = process.argv.includes("--overwrite");
const client = await pool.connect();
try {
  await client.query("begin");
  await client.query("select pg_advisory_xact_lock(7738077624)");
  const backup = {};
  for (const table of ["products", "categories", "reviews", "enquiries", "orders", "order_items"]) backup[table] = (await client.query(`select * from ${table}`)).rows;
  mkdirSync(".local/backups", { recursive: true });
  const path = resolve(`.local/backups/catalog-${Date.now()}.json`);
  writeFileSync(path, JSON.stringify(backup, null, 2));
  let retired = 0;
  for (const old of legacy) {
    const matched = await client.query("select id from products where slug=$1 and sku=$2 and name=$3 and source_page is null", [old.slug, old.sku, old.name]);
    if (!matched.rowCount) continue;
    const id = matched.rows[0].id;
    await client.query("update products set published=false, price=null, compare_at=null, stock=null, lead_time=null, warranty=null, rating=0, review_count=0, featured=false, best_seller=false where id=$1", [id]);
    for (const review of old.reviews) await client.query("delete from reviews where product_id=$1 and author=$2 and title=$3 and body=$4", [id,review.author,review.title,review.body]);
    retired++;
  }
  for (const c of catalog.categories) await client.query(`insert into categories (slug,name,tagline,description,image,starting_price,sort_order) values ($1,$2,$3,$4,$5,0,$6) on conflict(slug) do update set name=excluded.name,tagline=excluded.tagline,description=excluded.description,image=excluded.image,starting_price=0,sort_order=excluded.sort_order`, [c.slug,c.name,c.tagline,c.description,c.image,c.sortOrder]);
  let imported=0,skipped=0;
  for (const p of catalog.products) {
    const exists = await client.query("select id from products where slug=$1", [p.slug]);
    if (exists.rowCount && !overwrite) { skipped++; continue; }
    const columns=["slug","name","brand","category_slug","sku","series","family","tagline","description","price","compare_at","images","highlights","specs","badges","stock","lead_time","warranty","rating","review_count","featured","best_seller","published","source_page","source_document"];
    const values=[p.slug,p.name,p.brand,p.categorySlug,p.sku,p.series,p.family,p.tagline,p.description,null,null,JSON.stringify(p.images),JSON.stringify(p.highlights),JSON.stringify(p.specs),"[]",null,null,null,0,0,p.featured,false,true,p.sourcePage,p.sourceDocument];
    if (exists.rowCount) await client.query("insert into cms_revisions (product_id,snapshot) select id,to_jsonb(products) from products where id=$1",[exists.rows[0].id]);
    await client.query(`insert into products (${columns.join(",")}) values (${values.map((_,i)=>`$${i+1}`).join(",")}) on conflict(slug) do update set ${columns.slice(1).map(c=>`${c}=excluded.${c}`).join(",")},updated_at=now()`,values);
    imported++;
  }
  await client.query("commit");
  console.log(`Imported ${imported}; preserved ${skipped} existing catalogue entries; retired ${retired} demo entries. Orders and enquiries preserved. Backup: ${path}`);
} catch (error) { await client.query("rollback"); throw error; }
finally { client.release(); await pool.end(); }

import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  startingPrice: integer("starting_price").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type ProductSpec = { label: string; value: string };

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    brand: text("brand").notNull(),
    categorySlug: text("category_slug").notNull(),
    sku: text("sku").notNull().unique(),
    tagline: text("tagline").notNull(),
    description: text("description").notNull(),
    price: integer("price"),
    compareAt: integer("compare_at"),
    images: jsonb("images").$type<string[]>().notNull(),
    highlights: jsonb("highlights").$type<string[]>().notNull(),
    specs: jsonb("specs").$type<ProductSpec[]>().notNull(),
    badges: jsonb("badges").$type<string[]>().notNull().default([]),
    stock: integer("stock"),
    leadTime: text("lead_time"),
    warranty: text("warranty"),
    rating: real("rating").notNull().default(0),
    reviewCount: integer("review_count").notNull().default(0),
    featured: boolean("featured").notNull().default(false),
    bestSeller: boolean("best_seller").notNull().default(false),
    series: text("series").notNull().default(""),
    family: text("family").notNull().default(""),
    published: boolean("published").notNull().default(false),
    sourcePage: integer("source_page"),
    sourceDocument: text("source_document"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("products_category_idx").on(table.categorySlug)],
);

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    author: text("author").notNull(),
    company: text("company").notNull(),
    role: text("role"),
    rating: integer("rating").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    verified: boolean("verified").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("reviews_product_idx").on(table.productId)],
);

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  status: text("status").notNull().default("confirmed"),
  contactName: text("contact_name").notNull(),
  company: text("company").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  gstin: text("gstin"),
  addressLine1: text("address_line1").notNull(),
  addressLine2: text("address_line2"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  postalCode: text("postal_code").notNull(),
  deliveryNotes: text("delivery_notes"),
  paymentMethod: text("payment_method").notNull(),
  subtotal: integer("subtotal").notNull(),
  freight: integer("freight").notNull(),
  tax: integer("tax").notNull(),
  total: integer("total").notNull(),
  itemCount: integer("item_count").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    sku: text("sku").notNull(),
    image: text("image").notNull(),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
    lineTotal: integer("line_total").notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  company: text("company"),
  email: text("email").notNull(),
  phone: text("phone"),
  topic: text("topic").notNull(),
  status: text("status").notNull().default("new"),
  notes: text("notes").notNull().default(""),
  requestedProducts: jsonb("requested_products").$type<{ productId: number; name: string; series: string; quantity: number }[]>().notNull().default([]),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ProductRow = typeof products.$inferSelect;
export type CategoryRow = typeof categories.$inferSelect;
export type ReviewRow = typeof reviews.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;


export const cmsUsers = pgTable("cms_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const cmsSessions = pgTable("cms_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id").notNull().references(() => cmsUsers.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
export const cmsRevisions = pgTable("cms_revisions", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  userId: integer("user_id").references(() => cmsUsers.id),
  snapshot: jsonb("snapshot").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const cmsRateLimits = pgTable("cms_rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const siteDocuments=pgTable("site_documents",{
 key:text("key").primaryKey(),
 content:jsonb("content").$type<Record<string,unknown>>().notNull(),
 updatedAt:timestamp("updated_at",{withTimezone:true}).notNull().defaultNow(),
 updatedBy:integer("updated_by").references(()=>cmsUsers.id),
});
export const siteContentRevisions=pgTable("site_content_revisions",{
 id:serial("id").primaryKey(),
 key:text("key").notNull().references(()=>siteDocuments.key),
 snapshot:jsonb("snapshot").$type<Record<string,unknown>>().notNull(),
 userId:integer("user_id").references(()=>cmsUsers.id),
 createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
});

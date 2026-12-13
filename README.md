# Gana Shakti website & content manager

Next.js storefront with a PostgreSQL-backed product CMS and quotation-enquiry inbox.

## Run locally

Use Node.js 22.18 or newer (Node 26 is installed in this workspace) and PostgreSQL.

1. Run `npm.cmd install` on Windows PowerShell (`npm install` on other shells).
2. Copy `.env.example` to `.env` and configure `DATABASE_URL`.
3. Run `npm.cmd run db:push` to create/update the database schema. Review schema changes before applying to a shared database.
4. Run `npm.cmd run catalog:import` to import the source-backed brochure catalogue.
5. Run `npm.cmd run content:setup` to initialize website content without overwriting existing edits.
6. Run `npm.cmd run cms:setup` once to create the first administrator.
7. Run `npm.cmd run dev` and open http://localhost:3000.

The project is configured and running locally already. Do not rerun setup to change an existing account's password.

## Manage website content

Open http://localhost:3000/admin. Initial local login details are in `.local/cms-initial-login.txt`; this file is private and ignored by Git. Use **Account** to set your own password after signing in. Passwords are hashed with scrypt, sessions use random tokens stored as hashes in PostgreSQL, and sessions expire after eight hours. Logout and password changes revoke sessions. Login attempts are rate-limited in PostgreSQL.

- **Products → Add product:** enter the name, URL slug, series, department, equipment family and description. New entries start as drafts.
- **Specifications:** write one `Label | Value` pair per line. Use only confirmed numbers. Leave unavailable figures out.
- **Options & features:** one entry per line. Distinguish optional configurations from standard equipment.
- **Images:** upload PNG/JPEG/WebP up to 5 MB or select an existing `/images/brochure/...` path. Put the primary image first. Uploads persist in `.local/media` and are served through `/uploads/...`.
- **Publish:** check Published and save. Changes appear in the public catalogue. Uncheck to withdraw an entry without deleting its history. Featured selects homepage products.
- **Revisions:** saves preserve the previous version. Restore an earlier revision as a draft, review it and publish again. Concurrent stale edits are rejected.
- **Enquiries:** review the customer's message and selected equipment; mark New → Contacted → Quoted → Closed and keep internal notes. Public users cannot read the inbox.

There is one administrator role in this version. There is no public registration or unauthenticated setup endpoint. The CMS manages products, images, revisions, enquiries, homepage and About content, company contact details, navigation, footer links, contact-page FAQs and enquiry-form wording. Layout structure and application behavior remain implemented in code.

## Catalogue provenance

The source is `public/gana-shakti-catalogue.pdf` (20 pages). There are 115 listed equipment entries across 15 families on pages 4–18. Each imported entry records its brochure page; specifications and images are matched to their visible product blocks. Names and technical ranges are transcribed without inventing specifications for products whose brochure blocks contain no numbers. The duplicated `HPT` and `EWP-SL-M` series are distinguished by descriptive URL slugs, while the source model series is retained.

The brochure does not supply commercial prices, stock counts, delivery times or warranties. These remain unspecified. The storefront uses an **enquiry list** and **quotation request**, with no payment, tax totals, discounts, seeded testimonials or online order confirmation. The old ordering API returns 410. Existing historic orders and real enquiries are preserved in the database.

`src/db/catalog.json` is the source import. `npm run catalog:import` only inserts missing catalogue slugs and leaves existing CMS edits intact. `npm run catalog:import -- --overwrite` explicitly reapplies brochure data and preserves previous versions as revisions. Every import first backs up the catalogue and business records into `.local/backups`. Known demo records are withdrawn from publication and their exact seeded reviews are removed. Storefront requests never run imports or reseed CMS changes.

## Validation

- `npm run lint`
- `npm run typecheck`
- `npm test` — source integrity, validation, password hashing and upload format tests
- `npm run test:integration` — needs the local server. Tests login, protected access, draft/publish/edit/restore, stale-edit rejection, image upload, and enquiry follow-up using an isolated temporary admin account.
- `npm run test:content` — tests content publishing, shared contacts, JSON import/export, validation, concurrent edit protection and revision restore. It restores the original content and removes its temporary account and revisions. Run integration tests against a local/test database.
- `npm run test:products` — tests protected product JSON export, filtered exports, preview without writes, partial upserts, draft/publication defaults, revisions, preview integrity, stale edits, image references and real transaction rollback using temporary fixtures. Requires a running local server and a local/test database.
- `npm run build`

## Next deployment work

1. Choose the production host and domain; configure HTTPS, `APP_URL` and production `DATABASE_URL`.
2. Provision persistent storage for `.local/media` (or integrate object storage) and managed PostgreSQL with automated backups. Ephemeral/serverless filesystems are unsuitable for this upload implementation.
3. Review and version database migrations before production changes; `db:push` is the local setup workflow.
4. Create a production admin account via the setup CLI, change its password and keep bootstrap files private. Add per-user roles/MFA before giving multiple staff members access.
5. Configure an email provider and delivery/retry workflow if sales notifications are required. Enquiries currently save to the CMS inbox; no email is sent.
6. Confirm legal/business copy, commercial quotation terms and equipment variants with the company. Add analytics, monitoring and backup restore checks for launch.

`npm run build` then `npm run start` runs production locally. Use HTTPS when `NODE_ENV=production` because admin session cookies are Secure.

## Edit website pages and contact details

Open **Admin → Website content** (`/admin/content`). The six sections are:

- **Company & contact details:** company name, logo, main and service contacts, address, opening hours, GSTIN/CIN, catalogue link and default search metadata. Phone and email links are derived from these values across the header, footer and Contact page. Optional details can be blank. This does not change your administrator login email or password.
- **Homepage:** all current section headings, body copy, hero image, captions, button labels/links, solution cards, support cards, trust items, icons, featured-product count and section visibility. Featured products themselves are selected in the product editor.
- **Contact page & enquiry form:** headings, FAQs, service list, form labels, placeholders, topics and confirmation wording.
- **Navigation:** desktop/mobile links, category links, quote button and search placeholder.
- **Footer:** descriptions, link columns, buttons and copyright wording.
- **About page:** headings, company copy, capability cards, images and buttons.

Use the **Form editor** for ordinary changes. List items can be added, removed and reordered. Image fields can upload through the existing media tool. Use **Save & publish content** to apply changes immediately. Each save preserves the previous version. Revision restore republishes the selected version immediately. Stale edits are rejected so another editor's newer save is not silently overwritten.

## JSON content workflow

Yes, JSON manages the structured page content. Each section is stored in PostgreSQL **JSONB**, retaining the database's transactions, authentication and revision history. There is one live source of truth; the application does not write live changes into source-code files.

1. Open **Website content → Export content JSON** to download the current six sections. The file is an envelope with `schemaVersion: 1` and `content`.
2. Edit the file in a JSON editor, or edit one section through its **JSON editor** tab. The form and JSON views edit the same content.
3. On Website content, expand **Import a content JSON file**, choose the exported file or paste its JSON, then choose **Import & publish all sections**.
4. The server validates the entire file before applying any changes. Unsafe URLs, unsupported image paths, malformed structures and stale imports are rejected. A successful import updates all sections atomically and records prior versions.

`src/content/site-defaults.json` is the version-controlled initial template. `npm run content:setup` inserts missing sections only; it never resets saved content. `GET /api/admin/content` exports current content, and `?template=1` exports defaults. Both require an authenticated admin and return private, non-cached JSON downloads.

These JSON exports contain public website content, not administrator accounts, passwords, enquiries, products or image binaries. Back up PostgreSQL and `.local/media` separately. Product data remains relational for reliable filtering and enquiries; its original brochure import is also JSON at `src/db/catalog.json`.

## Bulk product JSON import/export

Open **Admin → Products → Product JSON tools** (`/admin/products/json`). The product list also has **Export matching JSON**, which exports its current name/series search and publication-status filter.

1. Download **Export all products JSON** to update existing products, or the **new-product template** to prepare new entries. The template intentionally leaves required values blank so it cannot accidentally publish invented data.
2. Use the versioned envelope `{"schemaVersion":1,"kind":"gana-shakti-products","products":[...]}`. Keep existing `slug` and `updatedAt` values from the latest export. Match updates by slug, not name or database ID.
3. Select the file or paste JSON, then choose **Validate & preview import**. No data is written at this stage. Review create/update/unchanged counts, publication changes and before/after fields.
4. Choose **Apply product changes**. The server checks the signed review, session, 15-minute expiry, payload hash, current database versions and image-file existence again. All changes apply in one transaction, with revision snapshots for updated products. If any row conflicts or fails, the entire batch rolls back.
5. Export fresh JSON after applying a batch so subsequent edits use current version timestamps.

Existing products support partial updates: omitted fields remain unchanged. Supplied `images`, `specs` and `highlights` arrays replace the entire array. Empty `specs`/`highlights` arrays clear those lists. `images` must retain at least one existing approved file. Omitted products are never deleted, and existing product IDs are preserved.

New products require `slug`, `name`, `series`, `family`, `categorySlug`, `description` and `images`. New products default to drafts; set the JSON boolean `published: true` only when intentionally publishing the supplied content. Supported optional fields are `specs`, `highlights`, `sourcePage`, `featured` and `published`. Prices, stock counts, reviews, ratings, database IDs and unsupported keys are rejected. A slug cannot be renamed through the importer; use the individual product editor to change a URL.

Limits: 500 products and 2 MB per batch, 1–12 distinct images, up to 40 unique specification labels and 30 highlights per product. Image files must already exist at approved `/images/brochure/...` or `/uploads/...` paths. JSON does not contain or upload the binaries; upload new files through the existing media controls first. External image URLs, base64, SVG and traversal paths are rejected.

Endpoints:

- `GET /api/admin/products` — authenticated, private/no-store export of published products and drafts, excluding retired demo records; accepts `q` and `status` filters.
- `GET /api/admin/products?template=1` — authenticated template download.
- `POST /api/admin/products/import` — authenticated, same-origin JSON endpoint. Send `{action:"preview",document:bundle}` first, then `{action:"apply",document:bundle,token:previewToken}` after review. Every request is bounded and validated.

See [the reusable prompts](docs/product-json-prompts.md) for a catalogue-to-JSON prompt and a developer prompt describing implementation of the complete feature. The same document is linked from the admin tools page. Admin JSON export uses a different transport schema from the original brochure seed at `src/db/catalog.json`.


### Bulk image uploads

Visit **Admin → Image uploads** (`/admin/media`) or the upload link in Product JSON tools. Select up to 100 PNG/JPEG/WebP files per pending batch (5 MB each). Uploads run sequentially with per-file status and failed-file retries. Successful files are automatically selected; choose existing library images too. Copy individual paths, copy a JSON paths array, or download the filename-to-path manifest. Filenames may repeat safely: storage names use UUIDs.

Optionally assign exact existing product slugs, order the selection with arrows, and copy/download product image-update JSON. Blank slugs are omitted; each product supports up to 12 selected images. Preview and apply using the existing product importer. **Image arrays replace all existing product images**: include any existing brochure/upload paths you want to retain. Uploading alone never updates a product. New products still require their complete product details in the JSON importer.

The library lists the latest 1,000 uploads with original filenames and persists across page reloads. Checkbox selection, order and slug assignments are local to the open page; download the manifest before leaving. Earlier uploads without metadata remain valid in product editors but are not listed in the library. Image files and filename metadata are in `.local/media`; persist and back up this directory in production. Files are publicly accessible by their URLs, so upload product imagery only. Failed network responses can leave an image successfully saved; check the library before retrying to avoid duplicates. No upload deletion endpoint is provided.

Authenticated `GET /api/admin/media` lists the library. Existing `POST /api/admin/media` accepts one multipart `file` per request and returns `path`, `filename`, `size` and `createdAt`; the bulk UI schedules these requests. Both enforce admin login, uploads enforce same origin, and the request stream is bounded before multipart parsing. Actual raster file signatures are checked instead of trusting MIME types. PNG/JPEG/WebP are supported; SVG is rejected. Run `npm run test:media` for isolated upload/library/import-preview integration coverage. Reusable image mapping prompts are in `docs/product-json-prompts.md`.

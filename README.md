<div align="center">

# Gana Shakti

### Industrial equipment catalogue · Quotation enquiries · Admin CMS

A Next.js website for browsing Gana Shakti equipment and requesting quotations, with a built-in CMS for products, images, website content and customer enquiries.

<kbd>Next.js 16</kbd> &nbsp; <kbd>React 19</kbd> &nbsp; <kbd>TypeScript</kbd> &nbsp; <kbd>PostgreSQL</kbd> &nbsp; <kbd>Drizzle ORM</kbd>

[Get started](#get-started) · [Admin guide](#admin-guide) · [Project folders](#project-folders) · [JSON workflows](#json-workflows) · [Deployment](#deployment)

</div>

---

## What’s included

<table>
<tr>
<td width="50%" valign="top">
<h3>📦 Equipment catalogue</h3>
<p>115 brochure-backed products across 15 equipment families. Search, filter, inspect specifications and build a quotation enquiry list.</p>
<a href="public/gana-shakti-catalogue.pdf">View the source catalogue →</a>
</td>
<td width="50%" valign="top">
<h3>🛠️ Product CMS</h3>
<p>Edit names, model series, specifications, descriptions and images. Manage drafts, publish products and restore earlier revisions.</p>
<a href="#products">Product management →</a>
</td>
</tr>
<tr>
<td valign="top">
<h3>🖼️ Bulk image uploads</h3>
<p>Upload up to 100 images per batch. Browse saved images, copy paths, download filename mappings and generate product image-update JSON.</p>
<a href="#bulk-images">Image upload workflow →</a>
</td>
<td valign="top">
<h3>🔄 Product JSON tools</h3>
<p>Bulk add and update products without changing code. Validate, review a preview and apply the batch together with revision history.</p>
<a href="#product-json">Import and export →</a>
</td>
</tr>
<tr>
<td valign="top">
<h3>✏️ Editable website content</h3>
<p>Manage homepage and About content, company contacts, navigation, footer, FAQs and enquiry-form wording through forms or JSON.</p>
<a href="#website-content">Website content guide →</a>
</td>
<td valign="top">
<h3>📬 Enquiry inbox</h3>
<p>Review customer messages and selected equipment, update follow-up status and keep internal sales notes behind admin login.</p>
<a href="#enquiries-and-account">Enquiry management →</a>
</td>
</tr>
</table>

> **Quotation-based catalogue:** commercial prices, stock, delivery times and warranties are not invented. This version does not process payments or send enquiry notification emails; enquiries are saved in the CMS inbox.

## Get started

### Requirements

- **Node.js 22.18 or newer** and npm. Node 26 was used for local validation.
- **PostgreSQL**, with a database created for this application.
- Git, if cloning the repository.

### 1. Clone and install

```bash
git clone https://github.com/Siddhantnaik909/Gana-Shakti.git
cd Gana-Shakti
npm install
```

On Windows PowerShell, use `npm.cmd` if your execution policy blocks `npm.ps1`.

### 2. Configure your environment

Copy [.env.example](.env.example) to `.env`:

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# macOS / Linux
cp .env.example .env
```

Set the database connection to your own PostgreSQL database:

```dotenv
DATABASE_URL=postgresql://postgres:your_password@127.0.0.1:5432/app_db
CMS_ADMIN_EMAIL=sales@gshakti.in
# Production only: exact HTTPS origin, without a trailing slash.
# APP_URL=https://your-domain.example
```

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Required PostgreSQL connection string. Used by the app and setup scripts. |
| `CMS_ADMIN_EMAIL` | Optional email for the first admin created by `cms:setup`. Defaults to `sales@gshakti.in`. |
| `APP_URL` | Expected website origin for request-origin checks. Set it to your production HTTPS origin. |

Keep `.env` private. It is excluded from Git. If the app reports **DATABASE_URL is required**, check `.env` and restart the server.

### 3. Initialize a fresh database

```bash
npm run db:push
npm run catalog:import
npm run content:setup
npm run cms:setup
```

| Step | What it does |
| --- | --- |
| `db:push` | Creates or updates the schema. Review changes before applying to a shared database. |
| `catalog:import` | Imports missing brochure products while preserving existing product edits. |
| `content:setup` | Creates missing website-content sections without overwriting saved content. |
| `cms:setup` | Creates the first admin only if no admin exists. Writes private bootstrap credentials locally. |

Initial credentials are written to `.local/cms-initial-login.txt`, which is ignored by Git. Sign in, then use **Account** to change the password. This file contains the original bootstrap password; it is not updated after a password change. Rerunning setup does not reset an existing account.

### 4. Start the website

```bash
npm run dev
```

| Open | Local URL |
| --- | --- |
| Website | <http://localhost:3000> |
| Equipment catalogue | <http://localhost:3000/products> |
| Admin login | <http://localhost:3000/admin/login> |
| Product JSON tools | <http://localhost:3000/admin/products/json> |
| Image uploads | <http://localhost:3000/admin/media> |
| Website content | <http://localhost:3000/admin/content> |

If dependencies and the database are already configured, just run `npm run dev`.

## Project folders

```text
Gana-Shakti/
├── docs/
│   └── product-json-prompts.md       # Reusable catalogue, image-mapping and implementation prompts
├── public/
│   ├── gana-shakti-catalogue.pdf     # Original 20-page equipment brochure
│   ├── images/                      # Catalogue and website assets
│   └── product-json-prompts.md       # Prompt document served by the website
├── scripts/
│   ├── seed.mjs                     # Catalogue import, backups and optional overwrite
│   ├── content-setup.mjs            # Initialize missing CMS content sections
│   ├── cms-setup.mjs                # Create the first administrator
│   └── legacy-catalog-identifiers.json
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Homepage
│   │   ├── about/                   # Company information
│   │   ├── products/                # Product list and [slug] detail pages
│   │   ├── contact/                 # Contact page and enquiry form
│   │   ├── admin/                   # Protected content management
│   │   │   ├── products/            # Product editor and JSON tools
│   │   │   ├── media/               # Bulk image uploads and library
│   │   │   ├── content/             # Website sections and revision management
│   │   │   ├── enquiries/           # Sales inbox
│   │   │   ├── account/             # Password management
│   │   │   └── login/               # Admin sign-in
│   │   ├── api/                     # Enquiries, health and protected admin endpoints
│   │   ├── uploads/[file]/          # Serve uploaded raster images
│   │   └── globals.css              # Storefront, admin and responsive styles
│   ├── components/
│   │   ├── admin/                   # Editors, image manager and JSON review UI
│   │   └── …                        # Header, footer, gallery, enquiry list and forms
│   ├── content/
│   │   └── site-defaults.json        # Initial website-content template
│   ├── db/
│   │   ├── schema.ts                # Drizzle database schema
│   │   ├── index.ts                 # PostgreSQL connection
│   │   └── catalog.json             # Source-backed brochure import data
│   └── lib/
│       ├── cms/                     # Authentication, validation and product/media JSON helpers
│       └── …                        # Catalogue queries and website-content logic
├── tests/                           # Unit and isolated integration tests
├── .local/                          # Runtime files; private and ignored by Git
│   ├── media/                       # Uploaded images and filename metadata
│   ├── backups/                     # Catalogue-import backups
│   └── cms-initial-login.txt         # First-run admin credentials
├── .env.example                     # Safe environment template
├── .gitignore                       # Excludes secrets, dependencies and local runtime data
├── AGENTS.md                        # Instructions for coding agents
├── drizzle.config.ts                # Database tooling configuration
├── next.config.ts                   # Next.js configuration
└── package.json                     # Scripts and dependencies
```

The folders `.local/`, `.next/`, `node_modules/`, `tmp/` and `.vercel/` are not committed. Setup and runtime operations create the relevant local folders.

## Admin guide

### Products

Open **Products** at `/admin` to search by name/model and filter published products or drafts.

1. Choose **Add product**, or open an existing product.
2. Enter the name, slug, series, department, family and description. New products start as drafts.
3. Enter specifications as one `Label | Value` pair per line; enter options and features one per line.
4. Upload PNG/JPEG/WebP images, or select approved existing catalogue paths. Put the primary image first.
5. Save, review and enable **Published** when ready. Use **Featured** to select homepage equipment.

Previous versions are kept as revisions. A restored product becomes a draft for review before publication. Stale edits are rejected. Withdrawing a product from publication preserves its record and history.

### Website content

Open **Website content** at `/admin/content`.

| Section | Editable content |
| --- | --- |
| Company & contact details | Company name, logo, main/service contacts, address, hours, GSTIN/CIN, catalogue link and default search metadata. |
| Homepage | Hero, headings, copy, images, button links, solution/support cards, trust items, icons, featured-product count and section visibility. |
| Contact page & enquiry form | Headings, FAQs, service list, form labels, placeholders, topics and confirmation text. |
| Navigation | Desktop/mobile links, category links, quotation button and search placeholder. |
| Footer | Descriptions, link columns, buttons and copyright text. |
| About page | Company copy, capability cards, headings, images and buttons. |

Use the **Form editor** to edit, add, remove or reorder supported items; use the **JSON editor** for structured editing. Both edit the same document. **Save & publish content** applies changes immediately and retains the previous version. Restoring a website-content revision also publishes it immediately.

Shared company contacts update the header, footer and Contact page. Changing company contacts does not change admin login credentials. Layout structure and application behavior remain in code.

### Enquiries and account

- **Enquiries:** review customer messages and selected equipment; track **New → Contacted → Quoted → Closed** and record internal notes.
- **Account:** change your admin password. Sessions are revoked when the password changes.
- **Access:** this version has one administrator role, with no public registration or unauthenticated setup endpoint.

## JSON workflows

### Bulk images

Open **Image uploads** at `/admin/media`.

1. Select up to **100 pending PNG/JPEG/WebP images**, each at most **5 MB**.
2. Upload the batch. Each file has its own status; successful uploads remain saved when other files fail. Retry failed rows after review.
3. Select uploaded images in the library. Copy individual paths, copy a JSON paths array, or download the original **filename-to-path mapping**.
4. Optionally enter exact existing product slugs, reorder images with the arrows, and download **product image-update JSON**.
5. Open **Product JSON tools**, validate the generated JSON, review it and apply.

> **Images arrays replace the full existing list.** Include every image you want to retain for a product, up to 12. Add existing brochure paths to generated JSON before importing if you want to keep them. Uploading images alone does not change products.

The library retains original filenames and shows the latest **1,000 uploads** after reloading. UUID storage names prevent filename collisions. Earlier uploads without metadata remain usable in product editors but are not listed. Selection, order and slug assignments last only while the page is open: download the mapping before leaving. Blank slug assignments are excluded from generated product updates.

Images are public through their URLs. Files and filename metadata persist in `.local/media`; production needs persistent storage. After a lost network response, check the library before retrying to avoid duplicate uploads.

### Product JSON

Open **Products → Product JSON tools** at `/admin/products/json`.

**Export → Edit → Validate & preview → Review → Apply → Export fresh JSON**

Use **Export all products JSON** for existing products or download the blank **new-product template**. **Export matching JSON** on the product list respects its search and publication filter.

```json
{
  "schemaVersion": 1,
  "kind": "gana-shakti-products",
  "products": [
    {
      "slug": "existing-product-slug",
      "images": ["/uploads/replace-with-an-existing-upload-path.png"]
    }
  ]
}
```

This example shows the partial-update shape only. Replace its slug and path with real exported values before previewing. Keep `updatedAt` from the latest export when editing an exported product; it detects stale files.

| Rule | Behavior |
| --- | --- |
| Matching | Existing `slug` identifies the product. IDs are preserved. Rename slugs through the individual editor. |
| Partial updates | Omitted fields keep their current values; omitted products are never deleted. |
| Arrays | Supplied `images`, `specs` and `highlights` replace complete arrays. Empty specs/highlights clear their lists. |
| New products | Require `slug`, `name`, `series`, `family`, `categorySlug`, `description` and `images`. Default to drafts. |
| Optional fields | `specs`, `highlights`, `sourcePage`, `featured` and `published`. |
| Images | Existing approved `/images/brochure/...` or `/uploads/...` files; JSON does not carry image binaries. |
| Limits | 500 products / 2 MB per batch; 1–12 distinct images, 40 specification labels and 30 highlights per product. |
| Rejected data | Unsupported fields, invented prices/stock, database IDs, ratings, remote image URLs, base64, SVG and traversal paths. |

Preview writes nothing. Applying requires the signed preview from the same session within **15 minutes**. The server rechecks the payload, database versions and image existence. A successful batch applies atomically and records product revisions; a conflict or failure rolls back the entire batch. Publication changes are shown for review.

### Website-content JSON

Website content uses PostgreSQL **JSONB**, with authenticated edits and revision history. Live changes are not written to source files.

1. Choose **Website content → Export content JSON** to download all six sections.
2. Edit the versioned export, or use a section’s JSON editor.
3. On Website content, expand **Import a content JSON file**, upload or paste the export, then choose **Import & publish all sections**.

Content import validates and publishes all six sections together, records revisions and rejects stale or malformed data. It has no separate preview step. Product imports and content imports use different formats; [site-defaults.json](src/content/site-defaults.json) and [catalog.json](src/db/catalog.json) are initialization sources, not interchangeable admin export files.

**Reusable prompts:** [catalogue-to-JSON, image mapping and feature implementation](docs/product-json-prompts.md). The [same prompt document](public/product-json-prompts.md) is linked from the admin tools.

## Catalogue source and data

The [20-page Gana Shakti brochure](public/gana-shakti-catalogue.pdf) supplies **115 products across 15 families**, from pages 4–18. Imported products retain brochure-page references. Specifications and images follow their visible product blocks; missing technical figures are omitted. Duplicate `HPT` and `EWP-SL-M` series retain the original series names with distinct descriptive slugs.

The brochure does not provide commercial prices, stock counts, delivery promises or warranties. The storefront uses an enquiry list and quotation request without seeded testimonials, tax totals, payment or online order confirmation. The legacy ordering API returns `410`; historical orders and real enquiries remain in the database.

`npm run catalog:import` inserts missing product slugs and preserves existing product edits. It also synchronizes brochure categories and retires known demo records. Each run creates a private backup in `.local/backups` first. Storefront requests never reseed data.

<details>
<summary><strong>Reapply brochure product data intentionally</strong></summary>

```bash
npm run catalog:import -- --overwrite
```

This replaces matching products with the source brochure data and saves previous versions as revisions. Use only when you intend to overwrite CMS product edits. Existing orders and enquiries are preserved.

</details>

## Commands and checks

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Create a production build. |
| `npm run start` | Serve the production build locally. |
| `npm run db:push` | Apply the Drizzle schema for local setup. |
| `npm run catalog:import` | Import the brochure catalogue. |
| `npm run content:setup` | Initialize missing website-content sections. |
| `npm run cms:setup` | Create the first admin account. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Check TypeScript types. |
| `npm test` | Run unit tests for source integrity, security, validation and JSON mappings. |
| `npm run test:integration` | Test admin access, product lifecycle, revisions, media and enquiry follow-up. |
| `npm run test:content` | Test content publishing, contacts, JSON, stale edits and restoration. |
| `npm run test:products` | Test product JSON preview/apply, revisions, conflicts and transaction rollback. |
| `npm run test:media` | Test upload/library access, invalid files, size limits and product-import compatibility. |

Integration tests require a running local server, `.env` and a local/test PostgreSQL database. They use temporary fixtures and clean them up; content tests temporarily publish content before restoring it. Run them against a test database rather than production. The base URL defaults to `http://localhost:3000`; override it with `TEST_BASE_URL` when needed.

## Deployment

> **Vercel deployment needs additional storage work.** The current uploader writes to `.local/media`. Vercel’s ephemeral/serverless filesystem is not persistent upload storage. Adapt upload, library, image-serving and import-existence checks to object storage before deploying a functioning image CMS there.

| Area | Required production setup |
| --- | --- |
| Database | Hosted PostgreSQL, production `DATABASE_URL`, reviewed migrations and automated backups. |
| Uploads | Persistent `.local/media` on a suitable server, or an object-storage implementation for Vercel. |
| Application | HTTPS, production `APP_URL`, environment variables and deployment build. |
| Admin | Run setup against production safely, secure bootstrap credentials and change the initial password. |
| Notifications | Configure an email provider and retry workflow if sales emails are needed; currently inbox-only. |
| Operations | Monitoring, backup restore checks, domain configuration and approved business/quotation terms. |

For a persistent server deployment, build and run with:

```bash
npm run build
npm run start
```

Production admin cookies are `Secure`; use HTTPS. Provision roles/MFA before extending access to a larger staff team. Setting up Vercel CLI or its plugin does not migrate the database, upload files or deploy this repository automatically.

## Security and backups

- Passwords use scrypt; random session tokens are stored as hashes in PostgreSQL and expire after eight hours.
- Admin sessions use HttpOnly cookies. Login attempts are rate-limited, and protected writes check request origin.
- Product and site-content changes use validation, revisions and stale-edit protection.
- Uploads check raster signatures and bounded request sizes; SVG is unsupported.
- Back up **PostgreSQL and `.local/media`**. JSON exports are editing tools and do not replace complete backups.
- Product/content exports do not contain admin accounts, passwords, customer enquiries or image binaries.
- Keep `.env`, `.local/`, database dumps, credentials and Vercel state out of Git.

<details>
<summary><strong>Admin API reference</strong></summary>

All admin endpoints require an authenticated admin. Exports are private and not cached. Website-content imports publish through the admin page’s server action; there is no content POST API route.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/admin/products` | Export published products and drafts, excluding retired demo products; supports `q` and `status`. |
| `GET /api/admin/products?template=1` | Download the blank new-product template. |
| `POST /api/admin/products/import` | Preview with `{action:"preview", document:bundle}`; apply with `{action:"apply", document:bundle, token:previewToken}`. |
| `GET /api/admin/media` | List the latest 1,000 uploads with original filenames. |
| `POST /api/admin/media` | Upload one multipart `file`; returns `path`, `filename`, `size` and `createdAt`. The bulk UI schedules individual requests. |
| `GET /api/admin/content` | Export all current website-content sections. |
| `GET /api/admin/content?template=1` | Export website-content defaults. |

</details>

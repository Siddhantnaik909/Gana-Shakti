# Product JSON: reusable prompts and workflow

Open **Admin → Products → Product JSON tools** at `/admin/products/json`.

1. Export all products, or use **Export matching JSON** on the product list to export its search/status results.
2. Edit the exported file, or fill the new-product template. Keep existing slugs and export timestamps unchanged.
3. Upload/paste the JSON and choose **Validate & preview import**.
4. Review creates, updates, unchanged entries, publication changes and the field-by-field values.
5. Choose **Apply product changes**. The batch applies atomically. Previous versions of updated products are retained in their revision histories.

## Prompt 1: prepare product JSON from source material

Copy this prompt into your AI tool, then attach the latest product JSON export, the catalogue pages or confirmed change list, and any image-path mapping:

```text
Prepare product JSON for the Gana Shakti admin bulk importer using only the source material and current JSON export I provide.

Output schema:
{
  "schemaVersion": 1,
  "kind": "gana-shakti-products",
  "products": [
    {
      "slug": "existing-stable-slug-or-new-unique-slug",
      "name": "Verified product name",
      "series": "Verified model or series",
      "family": "Equipment family",
      "categorySlug": "material-handling",
      "description": "A factual description supported by the source.",
      "images": ["/images/brochure/existing-image.png"],
      "specs": [{"label": "Confirmed specification", "value": "Exact value and units from source"}],
      "highlights": ["A confirmed feature or clearly identified option"],
      "sourcePage": null,
      "featured": false,
      "published": false
    }
  ]
}

Rules:
- For existing products, preserve the exact slug and updatedAt timestamp from the latest export. Never rename a slug to change a product name.
- For partial updates, include slug, updatedAt and only the fields I asked to change. Omitted fields remain unchanged.
- New products require slug, name, series, family, categorySlug, description and at least one existing image path. Start them as drafts (published: false). Omit updatedAt for new products.
- categorySlug must be material-handling, elevated-work-platform or commercial-floor-cleaning.
- Use only confirmed names, series, ranges, units and options. Do not invent prices, discounts, stock counts, delivery promises, reviews, capacities or warranties. Those commercial fields are not accepted.
- images must use real paths from my export or supplied mapping: /images/brochure/... or /uploads/... ending in .png, .jpg, .jpeg or .webp. Do not invent filenames, use remote URLs, embed base64 or substitute an unrelated product photo. Image files must already exist in the CMS.
- specs and highlights are arrays. If provided, they replace the complete existing array. Preserve entries that should remain. Use [] only if I explicitly want the whole list cleared.
- An images array replaces the complete gallery and must contain 1–12 distinct paths, with the primary image first.
- Use at most 40 specification objects and 30 highlights. Specification labels must be unique, with single-line label/value text.
- sourcePage must be null or an integer from 1 to 20 referencing the supplied Gana Shakti brochure. Use null when no verified brochure page applies.
- Use actual JSON booleans. Do not include id, sku, sourceDocument, price, rating, stock, markdown comments or unrecognized keys.
- Include each slug once. Maximum 500 products and 2 MB per batch; split larger changes into independently valid batches.
- If a required value or matching image is unavailable or ambiguous, ask me for it before producing an import-ready file. Do not guess.

First identify missing or conflicting source details. When the data is sufficient, output valid JSON only, without markdown fences. I will review the importer preview before applying it.
```

For an existing record, a minimal update can look like this. Replace the slug and timestamp with real values from your export:

```json
{
  "schemaVersion": 1,
  "kind": "gana-shakti-products",
  "products": [
    {
      "slug": "existing-stable-product-slug",
      "updatedAt": "2026-12-13T01:02:03.000Z",
      "name": "Corrected verified product name",
      "specs": [
        {"label": "Capacity", "value": "Exact confirmed range and units"}
      ]
    }
  ]
}
```

This example is a format illustration, not product data to publish.

## Prompt 2: implement this feature in another project

```text
Implement authenticated product JSON import/export in the existing Next.js + PostgreSQL + Drizzle admin CMS. Read AGENTS.md and the installed Next.js documentation first. Preserve the current storefront, product IDs, historical orders, enquiries and media workflow.

Add:
1. An admin Product JSON tools page, linked from the product list.
2. Authenticated JSON export for all active CMS products (published and drafts), filtered export matching product-list search/status, and a downloadable new-product template. Exclude retired demo records, credentials and customer data. Set private/no-store headers.
3. A versioned JSON envelope: schemaVersion 1, kind gana-shakti-products, products array. Match updates by stable slug. Export updatedAt as an optimistic-concurrency token. Support partial updates; omitted fields stay unchanged. Arrays replace explicitly. New entries default to drafts.
4. Strict shared client/server validation with row/slug errors, duplicate detection, allowed department values, true JSON booleans, bounded text/array sizes and a 500-record / 2-MB limit. Accept only existing approved local image paths; never fetch remote images or accept executable/SVG content. Report missing image files. Reject unsupported prices, stock and review fields.
5. A dry-run preview showing create/update/unchanged counts, publication changes, existing product links and before/after fields. Preview must not write data.
6. A signed, expiring preview bound to the authenticated session, canonical payload digest and per-product versions. Editing the JSON, switching sessions or changing a record after preview must require a fresh review.
7. Explicit apply after preview. Recheck authorization, origin, payload, file existence and versions. Lock relevant records in a deterministic order and apply the whole batch in one PostgreSQL transaction. Save prior snapshots in the existing revision history before updates. Never delete omitted products. Preserve product IDs and historical references. Handle concurrent slug/identifier conflicts by rolling back the entire batch.
8. Clear mobile/desktop UI states for parsing, validation, review, apply, errors and completion. Disable conflicting controls while requests run. Invalidate relevant storefront/admin caches after success.
9. Reusable data-preparation and implementation prompts plus documentation of format, replacement rules, limits, image handling and JSON's scope.
10. Unit and end-to-end tests covering authentication, filtered export, preview without writes, partial updates, new drafts, explicit publication, revisions, image validation, stale/modified preview rejection, duplicate slugs, atomic rollback, unsafe fields and preservation of orders/enquiries. Use isolated temporary accounts/records and clean them up. Run lint, typecheck, tests and production build.

Do the implementation and verification; do not stop at a plan. Keep JSON transport separate from the PostgreSQL source of truth, and do not expose secrets or replace real business data with test fixtures.
```

## Limits and behavior

- Export files include editable product content and version timestamps, not image binaries, site settings or business records.
- Existing export timestamps are checked at preview. Imports without timestamps still capture current versions during preview and reject later changes before apply.
- Previews expire after 15 minutes and are bound to the current session and JSON contents.
- A successful import should be followed by a fresh export before another round of edits.
- The source brochure JSON in `src/db/catalog.json` is a separate original-source import format. Use the admin export/template format for these tools.


## Bulk image upload workflow

Open `/admin/media` (Image uploads). Select up to 100 PNG, JPEG or WebP images, each at most 5 MB, then upload. Successful files remain in the image library; retry failed rows individually as a batch without resending successful files. Copy a path, a JSON paths array, or download the original filename-to-path mapping. Select images and enter exact existing product slugs to generate `product-image-updates.json`, then use the product JSON importer to preview and apply it. Multiple images assigned to the same slug form one ordered images array (maximum 12). Use the arrow controls to set image order. This replaces the product’s entire images array, so include existing paths you want to keep before importing. Empty slug assignments are excluded. Uploads alone never modify products.

### Prompt: map uploaded images to existing products

```text
Use my latest exported product JSON and uploaded image filename mapping. Match images to products only where the filenames and supplied catalogue clearly identify the exact product. Preserve each existing slug and updatedAt. Return a schemaVersion: 1, kind: "gana-shakti-products" bundle with products containing only slug, updatedAt and the complete images array. Use only supplied existing paths. Keep all current images unless I explicitly request replacement; deduplicate and keep the intended primary image first. Use at most 12 images per product. Do not guess ambiguous matches or create products. List ambiguous or unmatched filenames separately for my review. I will validate and preview the JSON in admin before applying.
```

# Sioux parts directory for Magento 2

Datta, start with **magento/**. Install its contents under `app/code/MM/SiouxDirectory` on staging. Use this revision alone. The older starter ZIP, inline rows, hash routes and sample layout are retired. The shared directory design and search come from 4a35946. The category context, escaped settings and route worksheet carry forward the staging starter.

## Progress tracking

Use [Tracker-Update-Instructions.md](Tracker-Update-Instructions.md) after imports. Start with a dry run. Scheduled reconciliation is optional and requires separate setup. Import approval and release decisions remain manual.

## Ownership and staging sequence

1. **Datta owns Magento data and routing.** Fill the store-specific category IDs in [category-routes.csv](category-routes.csv) against the [Implementation Master](https://docs.google.com/spreadsheets/d/1O0Rxm4jMHCUAG-zuyCPcpl7Q-6MWpbKg_3fmIj-XuVE/edit#gid=82194003). The 91 proposed routes cover one brand, 21 types and 69 separate subtype pages. Eight subtype combinations share a parent. Verify the brand path and store codes. Reference keys are internal identifiers.
2. Enable MM_SiouxDirectory through your normal staging deployment. Run setup upgrade, DI compilation where applicable, static content deployment and cache clean per your release process. This assumes a RequireJS theme. Add the **sioux_directory** handle only on intended directory categories. It suppresses the default title there. Keep the Magento header, breadcrumbs and footer. Decide how to replace the theme product grid on those pages. Leave diagram, product and unrelated category layouts untouched.
3. Supply the exact worksheet values via category layout updates or an equivalent store-aware block. Use the same casing as the catalog. Brand defaults to Sioux Replacement Parts. A category example follows.

```xml
<update handle="sioux_directory"/>
<body>
  <referenceBlock name="mm.sioux">
    <arguments>
      <argument name="directory_title" xsi:type="string">Sioux Drill Parts</argument>
      <argument name="tool_type" xsi:type="string">Drill</argument>
    </arguments>
  </referenceBlock>
</body>
```

For subtypes also set `tool_subtype` and the corresponding heading. This is a layout fragment inside a Magento page with the standard xsi namespace. Confirm cache isolation per category and store view.

## Publish the directory when the catalog changes

Export the full approved catalog for each store once per release. The shape of each JSON array row is `[display label, type, subtype, PDF filename, prefix]`. A label can be a model alone or a model followed by ` — Serial D` or a documented range. Preserve punctuation. Use the filename as the stable join key. The starting snapshot is [catalog.json](magento/view/frontend/web/catalog.json).

Resolve one unique Magento interactive page per row from that store's active URL rewrites. Write a JSON object keyed by the same filenames with same-origin root-relative paths, including the store prefix where applicable. Use clean ASCII paths without query strings or fragments. Protect the distinct model and serial identity. Reject missing, duplicate or ambiguous mappings before export. Compare each destination to the approved manifest, including changes at the same total count. The validator cannot detect two valid links swapped between models.

Run these commands from the repository root with Node 20+ in the release job. The example assumes staging store ID 1 and an approved total of 1,604. Supply the independently approved count on every release.

```sh
node tools/check.cjs
node tools/publish.cjs export/catalog.json export/links.json 1604 /path/to/magento/pub/media/sioux/1
```

Use one writer per store on a filesystem supporting atomic rename. A rejected candidate exits with an error before changing live files. A changed valid release saves the last valid current file as previous. The first deployment has no previous version. Archive releases separately for longer rollback. For object storage, publish to a staging directory containing the last files first and switch versions using your storage provider's atomic mechanism.

Serve current.json and previous.json as public JSON at the store media base under sioux/{store ID}/. Check CORS and CSP if media uses another host. Revalidate or purge both CDN paths after publication. No private or admin data belongs in this feed. The browser retries the previous file on missing, corrupt, timed-out or inconsistent current data. Monitor both endpoints and publication failures. If both fail, the directory shows a reload message. Restore the approved export and purge stale caches. Do not fetch a Magento entity per row on a storefront request.

## Design contract

Keep the approved [v0 design](https://v0.app/mloganhill-4084s-projects/chat/sioux-parts-directory-prototype-mSaJkwLGZ5P) as the visual reference. The shared CSS controls dimensions. Check theme overrides at 360, 390, 768 and 1440px before changing spacing.

| Element | Reference |
| --- | --- |
| Outer wrapper | 1120px maximum with 24px desktop gutters |
| Directory | 29% sidebar and 25px gap. At 800px and below use 32% and 16px. Stack at 640px and below |
| Step badges | 24px square, 5px corners, yellow fill, 1px navy border matching numerals |
| Choices | Minimum 44px tall. Keep counts visually separate |
| Results | 12 initially, then Show All. Keep model, subtype and serial visible |
| Search | Adjust sticky offset for the real header. Verify focused controls and results stay visible |

The Next app, app/preview-shell.css, public/sioux-preview.js and public/prototype-links.json are preview resources only. Next reads the shared template and assets. Keep the hero section and H1 extraction in app/page.tsx aligned with the template. The preview URLs are proposed destinations, never a production fallback. No Next or React runtime is required in Magento.

## Launch acceptance


- Serve the brand, tool types and distinct subtypes at stable category paths with meaningful HTML on first request. Keep the same-page interaction. Direct load, refresh, Back, Forward and opening a new tab must resolve to the same selection, heading, title, description, breadcrumbs and canonical. Use approved copy without changing catalog counts in descriptions.
- The reviewed snapshot has 21 types and 77 type/subtype combinations. The route builder folds single or same-name subtypes into their parent. Reconcile the resulting 1 brand, 21 types and 69 separate subtype routes before import. Avoid duplicate landing pages.
- Render real anchor links from brand to categories to each model and serial. A row opens its own interactive parts-list and diagram page directly. Keep Show All. Ensure links beyond the first 12 are present in server HTML or reachable via linked pagination. Crawl from the brand with JavaScript off and reconcile all 1,604 destinations, including model-only records. Each intended destination should return 200 with its correct self-canonical, identity and no redirect chain. Check sitemap coverage and production indexability.
- Keep prefixes as optional fragment filters. Exclude search and filter combinations from the sitemap. Avoid generating indexable duplicates from preview parameters. Use the clean category canonical for equivalent filtered views. Plan legacy redirects individually. Where an old model URL covers multiple serials, offer the relevant choices without guessing a serial.
- Test the existing store header, Magento cache, mobile layout, keyboard navigation and performance on staging. Confirm the directory layout leaves interactive diagram pages and other brands untouched. Track zero results, refinements and diagram clicks without double-counting history changes.

Magento routing and server-rendered links remain integration work. The current JavaScript uses query parameters for prototype state. Wire category anchors, direct visits and history to the same Magento paths before shipping. Keep global search independent. The local finder ranks serial matches first and retains other versions without claiming compatibility.

Verify the approved 1,604 links against staging, including visible labels and final destinations. Test 1971HP B, 1464 B100, 1412R-D, 1412R A and SC3PA-C. Exercise single-choice skips, optional prefix, Show All, keyboard focus, modal close, Clear, Back and mobile sticky search. Check all eight FAQs. Simulate failure of each feed on staging. Test with production-like bundling, full-page cache and CDN. Capture slow mobile performance and monitor errors before rollout.

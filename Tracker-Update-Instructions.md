# Keep the Sioux implementation tracker current

Datta, your assistant can reconcile [07 Implementation Tracker](https://docs.google.com/spreadsheets/d/1O0Rxm4jMHCUAG-zuyCPcpl7Q-6MWpbKg_3fmIj-XuVE/edit#gid=82194007) after each import. You can use the same procedure manually. The sheet records evidence of completed work. It never authorizes a deployment.

## One-time setup

1. Give the assistant access to this instruction file, edit access to the workbook, and read-only access to the relevant Magento staging evidence. Use a dated import report and a staging export or test report that identify the store view, release, page URL, Magento ID, PDF filename, model, serial or range and test outcomes. Keep credentials and private admin URLs out of the workbook.
2. Start with a dry run for a small batch. Include a multi-serial model, a model without a serial, a range and a held record. Confirm the proposed differences with Datta.
3. If the authorized scheduler can access both sources and edit Sheets unattended, configure one run after each import or one daily run during active implementation. Choose a timezone and prevent overlapping runs. Test one unattended run and inspect the saved cells and run history. If write access or a scheduled connection is missing, return a proposed change list and use the manual prompt below. This file does not start a schedule.
4. Prefer an incremental export or batch test report. Avoid repeated full-site crawls. Keep a last-successful-run timestamp outside the sheet and advance it only after verification. Pause the schedule after rollout.

## Prompt for a manual or scheduled run

> Follow Tracker-Update-Instructions.md in the Sioux repository. Reconcile the latest completed staging batch against 03 Diagram Master and 07 Implementation Tracker. Report the store, release and evidence used. Apply only verified changes allowed below, read them back, and report exceptions. If this is the first run, show the proposed changes without writing.

## Match each diagram safely

- Read the current headers, dropdowns and values. Stop if the schema has changed. Match B (PDF filename) to H in 03 Diagram Master and verify A (model + variant) agrees in both tabs and with the evidence. Preserve punctuation, leading zeros, blank serials and ranges. Never join by row position or model alone.
- Skip duplicate or missing keys, identity conflicts, holds, exclusions and unresolved affected mappings in 09 Parts Exceptions. Report each separately. If the evidence is stale, incomplete or for another store, leave affected cells untouched. A category-wide completion message is a starting point for verification.
- Only advance approved rows. Never edit A–C, G, other tabs, formulas, validation or formatting. C is the human import decision. G is the human release decision. Do not change Magento, publish, contact anyone or clear a hold.

## Evidence for permitted updates

| Field | Permitted automatic change | Evidence required |
| --- | --- | --- |
| D · Magento import | Pending or In progress → Complete | A successful item-level import and a matching Magento record with the expected parent, store view and variant. |
| E · Diagram page | Pending or In progress → Complete | D verified. The dedicated staging URL opens the expected variant and serves the matching diagram and parts list. A successful HTTP response alone is insufficient. |
| F · Staging QA | Pending → Pass | D and E verified. Dated per-variant test evidence covers directory navigation, model and serial, correct PDF and figure-to-part associations for this release. Record any deferred hotspot scope explicitly. Outstanding required tests stay pending. |
| H · Notes / evidence | Append a short dated entry | Include batch ID, store, changed fields and stable evidence reference. Preserve existing notes. Never append the same event twice. |

Leave Blocked, Fail, Exclude, existing verified results and manual decisions intact. Report observed failures and regressions for human review even if a cell already says Complete or Pass. Missing evidence means unknown. Never infer a failure or success. A row-level pass cannot sign off 08 Launch QA.

## Write and verify

Re-read each affected row just before writing. Skip changes since the initial read. Batch only changed cells and their evidence together. Append plain text, never executable formulas. Read the affected rows back and verify the identities, new states and preserved notes. If a write times out, check what persisted before retrying. An unchanged rerun should make zero edits.

Return a short run summary with the timestamp, batch, rows checked, updates by column, unchanged rows, holds, missing evidence, failed checks and conflicts. List exceptions by filename with the next action. Surface access errors in the run log. Never report a successful sync if readback failed.

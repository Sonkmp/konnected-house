---
name: kh-letterhead
description: "Konnected House official letterhead is the \"Classic\" design (chosen 2026-11-19); template + build source in Letterhead/"
metadata:
  node_type: memory
  type: project
  originSessionId: 1a74985f-dca1-4b6c-95b9-8b5fba8dd868
  modified: 2026-11-19T16:20:58.132Z
---

Konnected House's standard letterhead is the **Classic** design, picked by Joseph on 2026-11-19 over a Navy-masthead alternative.

- Files: `Letterhead/Konnected House Letterhead.docx` and `.dotx` (blank template); Navy version kept in `Letterhead/Alternative - Navy/`.
- Source to regenerate: `Letterhead/source/build.js` (docx-js, run `node build.js <outdir>` after `npm install`) + `prep.py` (logo/watermark assets).
- Design: thin navy top strip with green tail, full-colour logo left + contact block right (Montserrat), grey hairline, faint navy logo watermark bottom-right, full-bleed navy footer band with green/sky top accent. Body Arial 10pt; subject line navy Montserrat bold with green left bar; tables navy header row, light-blue data row, green underline.
- Brand colours: navy 002B5B, green 46C001 / 3BA101, sky A5E6FE, white. Contact on letterhead: East Legon, Accra, Ghana · hello@konnectedminds.com · www.konnectedhouse.com.

**Why:** Classic is print-friendly and the bands are shaded table cells (not floating images), so it survives Word, Google Docs and WPS.
**How to apply:** Any new Konnected House letter or formal document should use this letterhead — start from the .docx/.dotx or reuse build.js; don't redesign from scratch.

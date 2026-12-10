# MediSondhan Unified Search & Detail Experience
Status: LOCKED PRODUCT / TECHNICAL BASELINE
Date: 2026-12-01
Project: MediSondhan (মেডিসন্ধান)
Canonical site: https://medisondhan.github.io/
Production API: https://sjp-website-api.shahjalalpramanik-bpl.workers.dev
Website repository: medisondhan/medisondhan.github.io (main)
Worker repository: sjp-technologies/sjp-technologies.github.io (production/medisondhan)

This document locks the agreed user experience and implementation constraints. Changes require explicit user approval. Preserve the canonical URL, provisional branding status, existing public search route, security boundaries, and unrelated SJP Technologies systems.

## 1. Core experience
1. User selects a category and searches by name, prefix, generic, specialty, test name, facility, manufacturer, or supported alias.
2. Concise result cards show the result name plus the most useful related summary fields.
3. Tapping a result expands its complete available details inline on the same page.
4. Expansion must not trigger another network request. The first search response carries bounded detail data; the browser expands from that response.
5. Keep the existing /health-platform/search route and one request per submitted query. Do not add a separate detail endpoint unless a measured limitation makes it unavoidable and the user approves it.
6. Cards are mobile-friendly, keyboard accessible, and use semantic buttons with aria-expanded.

## 2. Category-specific information

### A. Doctors
Summary: name, designation, degrees, specialty, and workplace when available.
Details: full available profile, designation, degrees, specialty, workplace(s), every verified chamber, chamber address/location, visiting days/hours, public appointment phone, and source/verification status.
Never fabricate chamber, hours, phone, degrees, or BMDC verification. Distinguish profile-source verification from government BMDC verification.

### B. Medicines
Summary: brand, generic, strength, dosage form, manufacturer, and sourced price where available.
Details: brand/generic, strength, form, manufacturer, and exactly 14 mandatory medicine profile buttons: Route of Administration, Indications, Mechanism of Action, Therapeutic Class, Adult Dosage, Paediatric Dosage, Side Effects, Contraindications, Warnings and Precautions, Drug Interactions, Pregnancy and Breastfeeding, Storage, Overdose Management, and Price. Price button must always appear, showing sourced product/strength/form/pack price, source and checked date, or an explicit unavailable state.
Medicine detail search supports generic name and alternate spellings, brand, and manufacturer/company; relevant same-generic brands can be selected for details without another request when included in the response.
Never invent price, dosage, indication, adverse effects, or regulatory status. Child dose requires a trustworthy source and necessary age/weight/concentration/form context. Missing fields display “তথ্য পাওয়া যায়নি”. Medical content is not a prescription. Every medicine detail view must display the exact Bengali warning: “রেজিস্টার্ড চিকিৎসকের পরামর্শ ব্যতীত কোন ওষুধ সেবন করবেন না”.

### C. Diagnostic centres / facilities
Summary: facility name, type, district/area, and short service/location cue.
Details: full address, area/district, verified contacts, reliable map/location link, services, branches, sourced opening hours, and source/verification state.
Diagnostic centres and diagnostic tests are separate concepts. Reuse existing facility records where appropriate; do not create duplicate entities merely to change labels.

### D. Diagnostic tests
Summary: test name, category, and short purpose/sample cue where available.
Details: what the test is for, clinical purpose, sample type, preparation, result/report context, reference interval/range, interpretation context, price/rate, and report time where reliable data exists.
Reference intervals vary by laboratory, method, age, sex, and clinical context. Show source/context; never imply a range alone diagnoses a disease. Never fabricate rates, result meanings, or preparation instructions.

## 3. Search behavior
- Bengali, English, and Banglish input remain supported.
- Prefix searches work for names and supported aliases. Preserve existing substring matching as a recall fallback; add prefix ranking/normalization only when tested.
- Match relevant fields: doctor name/designation/degrees/specialty/workplace; medicine brand/generic/manufacturer/strength; facility name/location/services; test name/aliases/category.
- Target 20 results and never exceed the existing Worker safety cap.
- Rank exact matches first, then prefix, then other supported partial/alias matches.
- Existing verified-only publication policy remains unchanged.

## 4. API and performance constraints
- Preserve production Worker URL, /health-platform/search, D1 database, and current CORS policy.
- No extra detail API call on click. Include bounded detail data in the initial response.
- Cap results and nested brands/branches/chambers; include only relevant related records.
- Optional/missing fields must not fail the whole search.
- Never expose admin-only fields, secrets, private phone numbers, unpublished records, or internal moderation notes.
- Automated regression coverage must include CORS, OPTIONS preflight, response schema, errors, and payload bounds.
- Zero API errors cannot be guaranteed; engineering goal is to avoid extra calls/routes and prevent schema, CORS, SQL, parsing, and payload regressions.

## 5. Data quality and provenance
- Display sourced information only. Preserve source attribution and verification status.
- Missing data is explicitly labelled; never fill gaps by inference.
- A missing DGDA registry match means “not yet verified”, not “not registered”.
- Preserve human/veterinary/unknown product classification where known.
- Store source URLs and review timestamps where practical.
- Hold stale, conflicting, or ambiguous information for review rather than inventing a value.

## 6. Frontend interaction standard
- Consistent summary-card layout across doctors, medicines, diagnostic facilities, and tests.
- Tapping a result toggles its inline detail panel with a clear open/close affordance and aria-expanded.
- Use category-specific detail labels/order, Bengali-first.
- Missing fields use a consistent “তথ্য পাওয়া যায়নি” state.
- Preserve responsive mobile layout and current category selection/search behavior.
- Escape dynamic text; never treat source content as trusted HTML.

## 7. Locked implementation sequence
1. Inspect current production Worker search query, D1 migration history, and actual table schemas. Record exact columns and relationships before changing SQL.
2. Design a backward-compatible, bounded response contract. Keep existing keys; add optional structured summary/details fields.
3. Add focused schema/query tests using real migration fixtures for all four entity types and absent/null fields.
4. Enrich the existing search route. Preserve verified-only filtering and authorization boundaries.
5. Add CORS/preflight and response-shape regression checks without unnecessarily rerunning heavy catalogue imports.
6. Refactor homepage cards into shared summary/detail renderers. Keep doctor expansion working and extend to medicines, facilities, and tests. No click-time fetch.
7. Test prefix search, Bengali/English/Banglish aliases, ranking, escaping, empty results, malformed optional JSON, and payload limits.
8. Deploy through the existing production workflow only after checks pass. Verify deployed API and live website deployment separately.
9. Report commit SHAs, workflow run/results, checks passed, and unavailable fields.

## 8. Explicit safeguards
- Never change https://medisondhan.github.io/ or switch to pages.dev.
- Do not rebrand or finalize the provisional project name.
- Do not alter SJP Technologies identity or unrelated systems.
- Do not expose private/admin data.
- Do not add detail endpoints or a second request per expansion for convenience.
- Never invent medical information or publish incomplete/unverified data as verified.
- Do not claim all details are available until source data exists.

## 9. Acceptance criteria
- One search request returns concise summary cards and bounded optional detail data.
- Doctor, medicine, diagnostic facility, and test results expand inline without another request.
- Prefix search works for supported Bengali, English, and Banglish terms.
- Existing results and API consumers remain backward compatible.
- Missing information is honestly labelled.
- Public payload excludes private/admin data and only includes eligible published records.
- Automated checks cover CORS/preflight, response shape, SQL, parsing, limits, and all four entity types.
- Production workflow succeeds; website deployment/live-browser status is reported separately and accurately.

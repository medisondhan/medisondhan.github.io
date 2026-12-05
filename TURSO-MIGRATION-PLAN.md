# MediSondhan — Project Record & Turso Migration Plan

Last updated: 2026-12-05

This document is the durable handover record for the MediSondhan project. Read it before continuing infrastructure, database, medicine-catalogue, or deployment work. Update it whenever a material decision or deployment changes.

## 1. Project identity

- Product: **MediSondhan (মেডিসন্ধান)** — a Bengali-first Bangladesh healthcare information platform.
- Product attribution: **A Product of SJP Technologies**.
- Public website: https://medisondhan.github.io/
- Public website repository: https://github.com/medisondhan/medisondhan.github.io
- Backend Worker: `sjp-website-api`
- Production Worker URL: https://sjp-website-api.shahjalalpramanik-bpl.workers.dev
- Worker/deployment repository: https://github.com/sjp-technologies/sjp-technologies.github.io
- Current production database: Cloudflare D1 database named `medisondhan-prod`.
- Current architecture recorded on this date: GitHub Pages frontend + Cloudflare Workers API + Cloudflare D1. **Turso is a future migration target, not the current production database.** Re-check live bindings and deployment configuration before making changes; do not assume this record is still current without verification.

## 2. Product and data requirements

- Bengali-first interface; search should support Bengali script, English, and Banglish.
- Search domains include hospitals/clinics, doctors, diagnostic tests, medicines/brands, health guidance, and emergency information.
- Medicine search should return verified alternative brands for the same generic, not only one familiar brand.
- Keep exact active ingredient/generic, strength, dosage form, manufacturer, and product identity distinct. Combination medicines must show all active ingredients and must not be misrepresented as single-ingredient products.
- Publish only individually verified medicine products. Keep uncertain candidates private/pending review; reject incorrect matches.
- Preserve stable IDs, geography mappings, source/evidence records, review status, and relationships. Avoid duplicate records.
- Geographic hierarchy preference: Bangladesh → division → district → upazila/area; do not create unnecessary ward/street-level structure.

## 3. Known production state (historical checkpoint; verify before relying)

The following was reported during the November 2026 implementation and is a checkpoint, not a guarantee of current live state:

- Cloudflare Worker: `sjp-website-api`.
- Production D1: `medisondhan-prod`.
- A previous healthcheck reported 14 tables, including `doctors`, `facilities`, `diagnostic_tests`, `medicines`, `medicine_brands`, `medicine_registry_staging`, `geography_nodes`, `health_articles`, `emergency_services`, `search_index`, `admin_users`, and `audit_logs`.
- A previous inventory checkpoint reported 55 facilities and 88 doctors pending review; diagnostic tests and medicine brands were still being populated. These counts must be re-queried before use.
- Medicine work has included Paracetamol and other generics. Do not treat a candidate brand as published or DGDA-verified without checking the current production record and evidence.

## 4. Future objective: migrate database to Turso

Turso is the planned future database platform. There is no committed migration date. Do not start a migration merely because this document exists. First stabilize and verify the current Cloudflare D1 production system and assess whether Turso is the right operational choice.

### Migration principles — non-negotiable

1. No data loss.
2. No restart or rebuild from an empty database.
3. Preserve existing primary keys/IDs wherever technically possible.
4. Preserve table semantics, relationships, indexes, constraints, geography mappings, audit history, review/publication statuses, and medicine evidence.
5. Keep the public website, API contracts, search behavior, and Admin Panel working throughout the migration.
6. Never expose database credentials, auth tokens, or secrets in source control.
7. Do not delete or disable the old D1 database until Turso has been validated, backups are confirmed, and rollback is proven.
8. Do not claim migration completion until production reads/writes and critical user journeys have been tested.

### Migration phases

**Phase A — Pre-migration discovery**
- Inspect the live Worker configuration and production D1 binding.
- Export the complete production D1 schema and data, including all tables, indexes, triggers, constraints, and relevant metadata.
- Record row counts, table definitions, foreign-key relationships, and representative checksums/sample records.
- Identify Cloudflare-specific SQL features or runtime assumptions that require adaptation.
- Confirm Turso/libSQL compatibility, region, access model, backup/restore strategy, and cost/scale suitability.
- Document exact source and target database identifiers without recording secrets.

**Phase B — Build and test**
- Create a non-production Turso database.
- Convert/apply schema and migrations; resolve SQLite/libSQL compatibility issues.
- Import a consistent D1 snapshot.
- Compare table counts, key IDs, relationships, and sampled records.
- Test API reads/writes, search (Bangla/English/Banglish), medicine alternatives, doctor/facility filters, Admin Panel review/publish flows, audit logs, and emergency data.
- Add automated parity/smoke tests.

**Phase C — Controlled cutover**
- Take and retain a final production D1 backup.
- Plan a short write-freeze or a safe dual-write/catch-up strategy; do not perform an unsafe one-time copy while writes continue.
- Import/catch up final changes and verify parity.
- Update Worker secrets/configuration and database adapter/binding to Turso using secure secret storage.
- Deploy with a documented rollback path.
- Verify production health, search, details, admin workflows, and writes immediately after cutover.

**Phase D — Stabilize and retire only when safe**
- Monitor errors, latency, and data consistency.
- Keep D1 intact and recoverable during the agreed rollback window.
- Take a verified Turso backup.
- Retire D1 only after explicit project approval and a successful recovery test.

## 5. Current next steps before any Turso migration

1. Independently inspect the live public website and production API.
2. Verify the Worker is actually bound to the intended production D1 database.
3. Confirm medicine search returns the correct published alternatives on the public homepage.
4. Reconcile the current production schema, records, and review/publishing counts.
5. Finish priority medicine verification/publication with evidence.
6. Only then perform a Turso feasibility assessment and schedule migration.

## 6. Handover rule for future work

Before changing MediSondhan, the next assistant/developer must:
- Read this file and inspect the latest repository state and deployment configuration.
- Verify live production facts rather than trusting historical counts in this document.
- Continue from the existing code, schema, IDs, and data; do not recreate completed work.
- Update this document with completed work, pending work, deployment commit IDs, and any changed architecture.
- Give the user a concise report of what was actually verified, what changed, and what remains.

## 7. Security

Never commit Cloudflare API tokens, Turso auth tokens, database URLs containing credentials, passwords, private patient data, or other secrets. Use GitHub Actions secrets / Cloudflare secrets or the relevant secure secret manager.

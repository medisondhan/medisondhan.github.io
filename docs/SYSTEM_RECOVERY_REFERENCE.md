# MediSondhan System Recovery Reference

The production architecture, API/Worker configuration, D1 database identity, migration policy, deployment pipeline, regression checks, incident response and recovery cautions are documented in the operational runbook:

- Worker repository: `sjp-technologies/sjp-technologies.github.io`
- Branch: `production/medisondhan`
- File: `docs/MEDISONDHAN_PRODUCTION_RUNBOOK.md`
- Runbook commit: `43228526d583f9b617a16e81dddc8c621dc689af`

Public website source:
- Repository: `medisondhan/medisondhan.github.io`
- Branch: `main`
- Entry page: `index.html`

Important: the runbook preserves source and operational knowledge; it is not a live D1 data backup. Never commit production database dumps, credentials, tokens, or private health-provider/person data to this public repository. Follow the runbook's controlled backup and restore precautions.

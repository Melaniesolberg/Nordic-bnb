# Drift: status og neste steg

Oppdateres underveis mens Eiendomly settes i drift. En ny Claude-økt starter her.

## Ståsted (7.12.2026)

- Kode: `claude/nordic-bnb-website-0iqxv3` @ `51af07b`. Live (`netlify-deploy`) er `2cde020` – den nye CRM-versjonen er **ikke publisert** (venter på godkjenning).
- Supabase: prosjekt `eiendomly` (ref `athblrcmwrrvbrxzngsy`, eu-north-1 Stockholm, gratisplan) **opprettet 7.12**. Alle 4 migreringer kjørt. 17 tabeller, alle med RLS, 0 tilganger for anon, privat bøtte `samples`. Åpen registrering av, én admin (eier). Netlify-innstillinger for CRM: delvis satt (se steg 4).
- `OUTREACH_SENDING_ENABLED` skal være `false` til eieren uttrykkelig godkjenner ekte utsending.
- Ingen penger skal brukes uten godkjenning (Supabase gratisplan, Claude API-kreditt kjøpes av eieren).

## Plan, ett steg om gangen

1. [x] Koble **Supabase-connectoren** på claude.ai (eieren).
2. [x] Koble **Netlify-connectoren** på claude.ai (eieren, 7.12). Netlify-prosjekt: `eiendomly` (id `59d61461-094d-427e-b9eb-36c8b5e0e13b`).
3. [x] Supabase-prosjekt opprettet og migreringer kjørt (Claude). Åpen registrering slått av og egen bruker laget (eier, 7.12). Brukeren `fee06a44…` er lagt inn som `owner` – eneste rad i `admin_users`. Registrering stengt verifiseres på nytt etter publisering.
4. [~] Miljøvariabler i Netlify. Satt av Claude 7.12: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (publishable-nøkkel), `OUTREACH_SENDING_ENABLED=false`, `NETLIFY_FORMS_WEBHOOK_SECRET`, og som hemmelige (kun produksjon) `CRM_WORKER_SECRET`, `UNSUBSCRIBE_SECRET`. `SUPABASE_SERVICE_ROLE_KEY` lagt inn av eier 8.12 (ny nøkkel; den første ble byttet fordi den havnet i chat). Gjenstår: webhook for skjemaet `bestilling` (Forms → notifications, JWS-nøkkel = `NETLIFY_FORMS_WEBHOOK_SECRET`). Tas i bruk først ved neste publisering.
5. [ ] Eier: Claude API-nøkkel (krever kjøp av kreditt – egen godkjenning) → legges inn i Netlify.
6. [ ] Eier godkjenner publisering → Claude publiserer og tester innlogging, RLS og at registrering er stengt.
7. [ ] Pilot: 5 norske bedrifter (Airbnb-/utleieforvaltere først) – analyse av nettside og bilder, rangering, 5 salgstilbud, anbefalt tjeneste, lovlig kontaktkanal, faktisk AI-kostnad. Ingenting sendes.

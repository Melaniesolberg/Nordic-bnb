# Drift: status og neste steg

Oppdateres underveis mens Eiendomly settes i drift. En ny Claude-økt starter her.

## Ståsted (7.12.2026)

- Kode: `claude/nordic-bnb-website-0iqxv3` @ `51af07b`. Live (`netlify-deploy`) er `2cde020` – den nye CRM-versjonen er **ikke publisert** (venter på godkjenning).
- Supabase: prosjekt `eiendomly` (ref `athblrcmwrrvbrxzngsy`, eu-north-1 Stockholm, gratisplan) **opprettet 7.12**. Alle 4 migreringer kjørt. 17 tabeller, alle med RLS, 0 tilganger for anon, privat bøtte `samples`. Netlify-innstillinger for CRM: **ikke satt**.
- `OUTREACH_SENDING_ENABLED` skal være `false` til eieren uttrykkelig godkjenner ekte utsending.
- Ingen penger skal brukes uten godkjenning (Supabase gratisplan, Claude API-kreditt kjøpes av eieren).

## Plan, ett steg om gangen

1. [x] Koble **Supabase-connectoren** på claude.ai (eieren).
2. [ ] Koble **Netlify-connectoren** på claude.ai (eieren). Start så en ny økt.
3. [~] Claude: opprettet Supabase-prosjekt og kjørt migreringer. Gjenstår: eier slår av åpen registrering og lager egen bruker i Supabase; Claude legger brukeren inn som eier. (Opprinnelig: `eiendomly` i EU (gratis), kjør `supabase/migrations/*` i rekkefølge, slå av åpen registrering, opprett eier som eneste admin.)
4. [ ] Claude: sett miljøvariabler i Netlify (`SUPABASE_*`, `CRM_WORKER_SECRET`, `UNSUBSCRIBE_SECRET`, `NETLIFY_FORMS_WEBHOOK_SECRET`, `OUTREACH_SENDING_ENABLED=false`) og webhook for skjemaet `bestilling`.
5. [ ] Eier: Claude API-nøkkel (krever kjøp av kreditt – egen godkjenning) → legges inn i Netlify.
6. [ ] Eier godkjenner publisering → Claude publiserer og tester innlogging, RLS og at registrering er stengt.
7. [ ] Pilot: 5 norske bedrifter (Airbnb-/utleieforvaltere først) – analyse av nettside og bilder, rangering, 5 salgstilbud, anbefalt tjeneste, lovlig kontaktkanal, faktisk AI-kostnad. Ingenting sendes.

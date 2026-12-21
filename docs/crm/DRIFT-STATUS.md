# Drift: status og neste steg

Oppdateres underveis mens Eiendomly settes i drift. En ny Claude-økt starter her.

## Ståsted (7.12.2026)

- Kode: `claude/nordic-bnb-website-0iqxv3` @ `51af07b`. Live: `311bfb2` publisert 15.12 etter eiers godkjenning (deploy `6b2122e09fe67cf8a07d1304`).
- Supabase: prosjekt `eiendomly` (ref `athblrcmwrrvbrxzngsy`, eu-north-1 Stockholm, gratisplan) **opprettet 7.12**. Alle 4 migreringer kjørt. 17 tabeller, alle med RLS, 0 tilganger for anon, privat bøtte `samples`. Åpen registrering av, én admin (eier). Netlify-innstillinger for CRM: delvis satt (se steg 4).
- `OUTREACH_SENDING_ENABLED` skal være `false` til eieren uttrykkelig godkjenner ekte utsending.
- Ingen penger skal brukes uten godkjenning (Supabase gratisplan, Claude API-kreditt kjøpes av eieren).

## Plan, ett steg om gangen

1. [x] Koble **Supabase-connectoren** på claude.ai (eieren).
2. [x] Koble **Netlify-connectoren** på claude.ai (eieren, 7.12). Netlify-prosjekt: `eiendomly` (id `59d61461-094d-427e-b9eb-36c8b5e0e13b`).
3. [x] Supabase-prosjekt opprettet og migreringer kjørt (Claude). Åpen registrering slått av og egen bruker laget (eier, 7.12). Eier-brukeren ble laget på nytt 16.12 (passord tapt); ny bruker `8331b24c…` er `owner` og logget inn 16.12. Registrering stengt verifiseres på nytt etter publisering.
4. [x] Miljøvariabler i Netlify. Satt av Claude 7.12: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (publishable-nøkkel), `OUTREACH_SENDING_ENABLED=false`, `NETLIFY_FORMS_WEBHOOK_SECRET`, og som hemmelige (kun produksjon) `CRM_WORKER_SECRET`, `UNSUBSCRIBE_SECRET`. `SUPABASE_SERVICE_ROLE_KEY` lagt inn av eier 8.12 (ny nøkkel; den første ble byttet fordi den havnet i chat). Webhook for skjemaet `bestilling` → `https://eiendomly.no/api/crm/forms` med JWS-nøkkel lagt inn av eier 8.12. Tas i bruk først ved neste publisering.
5. [x] Eier kjøpte 5 dollar API-kreditt (godkjent 8.12, auto-reload av) og la `ANTHROPIC_API_KEY` inn i Netlify. `SUPABASE_SERVICE_ROLE_KEY` byttet 15.12 (ny nøkkel `netlify`; den gamle `default`, som havnet i chat, skal være slettet i Supabase).
6. [x] Publisert 15.12. Sjekket: forside, /bildeloft, /bestill = 200; /admin/* sender til innlogging; `/api/crm/forms` avviser usignerte kall (401). Gjenstår: eier logger inn og sjekker Innstillinger, testbestilling.
7. [x] Pilot 1 gjennomført 16.12, se `PILOT-1.md` (AI-kostnad 4,85 kr). Opprinnelig plan: 5 norske bedrifter (Airbnb-/utleieforvaltere først) – analyse av nettside og bilder, rangering, 5 salgstilbud, anbefalt tjeneste, lovlig kontaktkanal, faktisk AI-kostnad. Ingenting sendes.

## Slik publiseres det (viktig)

- Netlify-prosjektet bygger **ikke** automatisk når `netlify-deploy` pushes. Publisering skjer ved opplasting via Netlify-connectoren (`deploy-site` → `npx @netlify/mcp … --proxy-path …`), kjørt fra en ren `git archive` av commiten, med `NODE_USE_ENV_PROXY=1`. Krever at `mcp.netlify.com` er tillatt i Claude-miljøet (lagt til 15.12).
- Netlify-variabelen `SECRETS_SCAN_OMIT_PATHS=.netlify/.next/cache/**` er satt fordi Turbopack-byggecachen inneholder miljøvariabler. Cachen publiseres ikke.
- Push alltid samme commit til `netlify-deploy`, så grenen viser hva som er live.

## E-post (16.–18.12)

- Sender fra `melanie@eiendomly.no` via Webhuset (SMTP 465 SSL, IMAP 993, kun lesing). Passordet ligger som hemmelig `SMTP_PASSWORD` i Netlify. Innboks-innlogging virker.
- DMARC lagt inn (`_dmarc` TXT `v=DMARC1; p=none`). mail-tester: 9/10 før DMARC.
- Bakgrunnsjobben feilet frem til 16.12 fordi funksjonene kjørte på Node 20 (supabase-js krever Node 22). Rettet med `NODE_VERSION = "22"` og `AWS_LAMBDA_JS_RUNTIME=nodejs22.x`.
- Test 16.12: én melding til eierens Outlook ble sendt kl. 16:01 og kom frem. Hovedbryteren var på fra 16.12 til 18.12. Ingenting annet ble sendt i den perioden. Den er nå **av** igjen (`false`, publisert 18.12).
- 18.12: Duplikat DMARC (`p=quarantine`) funnet. Eier slo på DKIM hos Webhuset. TEST 2 (sendt 15:01) kom i innboksen uten «Ikke bekreftet». Hovedbryteren er av igjen. Totalt sendt: 2 testmeldinger, 0 til kunder.
- Gjenstår av testlisten (AUTOPILOT.md §9): avmeldingslenke, «nei takk»-svar, retur.
- Nylander-utkastet står som godkjent, men usendt. Det skal ikke sendes av systemet hvis eieren sender manuelt.

## Ekte utsending (godkjent 21.12)

- Eier godkjente 21.12 ekte utsending for tre pilot-tilbud: Nylander, Akershus Eiendom og Nordvik Trondheim. Alle går til felles adresser, med de forbedrede tekstene og sporingslenker. Ingen av dem var sendt manuelt fra før.
- `OUTREACH_SENDING_ENABLED=true` er publisert 21.12 og står på til eier sier stopp. Auto-send er av. Oppfølging lages som utkast etter 5 dager og godkjennes ikke automatisk.
- Eier godkjente også Din Boligmegler og 9.NUT (forbedret tekst og sporingslenke). Planlagt oppgave 22.12 kl. 08:20 setter «send nå» på alle fem. De sendes i kjøringen kl. 08:31.
- M3 Utleie: kontaktes manuelt via skjema, for de har ingen felles e-post.
- «Nei takk»-svar er ikke testet i praksis (svaret kom ikke frem). Registrering av svar («test inn») virker.

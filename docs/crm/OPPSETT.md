# Oppsett steg for steg (ca. 30 minutter, kan gjøres på mobil)

Gjør stegene i rekkefølge. Du trenger: Supabase-konto (gratis), Netlify (har du), Anthropic-konto med litt kreditt.

Hemmelige nøkler limer du bare inn i Netlify, aldri i e-post, chat eller GitHub.

## 1. Database (Supabase) – 10 min

1. Gå til **supabase.com** → «Start your project» → logg inn med GitHub.
2. «New project»:
   - Navn: `eiendomly`
   - Region: **Central EU (Frankfurt)** eller **North EU (Stockholm)**
   - Lag et sterkt databasepassord og lagre det i passordbehandleren din.
3. Når prosjektet er klart: **SQL Editor** → «New query». Lim inn hele innholdet i hver av disse filene fra GitHub-repoet og trykk **Run**, én om gangen, i denne rekkefølgen:
   1. `supabase/migrations/20261126000000_crm_core.sql`
   2. `supabase/migrations/20261127000000_crm_autopilot.sql`
   3. `supabase/migrations/20261207000000_crm_growth.sql`
4. **Authentication → Sign In / Providers**: slå **av** «Allow new users to sign up». Ingen andre skal kunne registrere seg.
5. **Authentication → Users → Add user**: din e-post og et sterkt passord. Huk av «Auto confirm user».
6. **SQL Editor**, ny spørring (bytt inn din e-post):
   ```sql
   insert into public.admin_users (user_id, email, role)
   select id, email, 'owner' from auth.users where email = 'DIN-EPOST';
   ```
7. Anbefalt: **Account → Security** → slå på tofaktor.
8. **Project Settings → API**: ha denne siden åpen. Du trenger *Project URL*, *anon public* og *service_role*.

## 2. Claude API – 5 min

1. **console.anthropic.com** → logg inn.
2. **Billing** → legg inn kort og kjøp kreditt (minst 5 dollar, ca. 55 kr). Systemets eget tak stopper ved 30 kr per dag og 500 kr per måned.
3. **API Keys** → «Create Key» → navn `eiendomly-crm` → kopier nøkkelen.

## 3. Netlify – 10 min

**Site configuration → Environment variables → Add a variable**, én om gangen:

| Navn | Verdi |
|---|---|
| `SUPABASE_URL` | Project URL fra Supabase |
| `SUPABASE_ANON_KEY` | anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role |
| `ANTHROPIC_API_KEY` | nøkkelen fra steg 2 |
| `CRM_WORKER_SECRET` | en tilfeldig tekst på 40+ tegn (lag den i passordbehandleren) |
| `UNSUBSCRIBE_SECRET` | en annen tilfeldig tekst på 40+ tegn |
| `NETLIFY_FORMS_WEBHOOK_SECRET` | en tredje tilfeldig tekst på 40+ tegn |
| `OUTREACH_SENDING_ENABLED` | `false` |

Bestillinger inn i CRM:

1. **Site configuration → Forms → Form notifications → Add notification → Outgoing webhook**.
2. Fyll inn:
   - Event: «New form submission»
   - Form: `bestilling`
   - URL: `https://eiendomly.no/api/crm/forms`
   - JWS secret token: **samme tekst** som `NETLIFY_FORMS_WEBHOOK_SECRET`
3. Lagre.

Til slutt: **Deploys → Trigger deploy → Deploy site**, slik at innstillingene tas i bruk.

## 4. Første innlogging – 5 min

1. Gå til **eiendomly.no/admin** og logg inn.
2. **Mer → Innstillinger**: Supabase, service-nøkkel, bakgrunnsjobb, AI og «Bestillinger fra nettsiden» skal vise **På**. Utsending skal vise **Av**.
3. Trykk **«Kjør nå»** under «Siste kjøringer». Etter et par minutter skal kjøringen vise «done».
4. Send en test via **eiendomly.no/bestill** med «Gratis prøvebilde» og din egen e-post. Den skal dukke opp under **Bestillinger** og øverst i **Dagens oppgaver**.
5. Slå på **«Finn og analyser nye bedrifter automatisk»** med 5 per dag i første uke. Les utkastene, og øk så til 20–25 per dag.

## 5. Før ekte utsending (senere)

Følg testlisten i `docs/crm/AUTOPILOT.md`, punkt 9:
- egen e-postkasse for utsending, med SPF, DKIM og DMARC
- test til deg selv
- test av avmeldingslenken, «nei takk», svar og e-post i retur

Først når alt er godkjent, setter du `OUTREACH_SENDING_ENABLED=true`. Det gjør du selv i Netlify.

## Kostnader

| Tjeneste | Kostnad |
|---|---|
| Supabase | Gratis. Gratisprosjekter pauses etter 7 dager uten aktivitet, men autopiloten holder det aktivt på hverdager. |
| Netlify | Dagens plan. Bakgrunnsjobben bruker svært lite. |
| Claude API | Tak på 500 kr per måned. Ved 25 analyser per dag med bilder blir det typisk 250–400 kr per måned. |
| E-post | Webhuset: ingen ekstra kostnad. Anbefalt Google Workspace: ca. 80–100 kr per måned. |

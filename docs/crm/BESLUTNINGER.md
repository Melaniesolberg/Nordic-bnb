# Tekniske beslutninger – Eiendomly CRM

Kort begrunnelse for valgene, slik at de kan endres med åpne øyne senere.

## Kundejakt

| Beslutning | Hvorfor |
|---|---|
| **Kilder: Brønnøysundregistrene + bedriftens egen nettside**, i tillegg til CSV-import, n8n og innkommende bestillinger | Brreg er offentlig og lovlig å bruke. Egne nettsider er offentlige, og vi leser dem som en vanlig besøkende. FINN, Airbnb og Booking forbyr automatisk innhenting i vilkårene sine. Google Places sine vilkår begrenser lagring. Derfor brukes de ikke. |
| **robots.txt respekteres** for hver side og hvert bilde | Systemet omgår ingen tekniske sperrer. Sider som ber roboter holde seg unna, blir ikke lest. |
| **Rotasjon med vekt**: Airbnb/forvaltere 3, utleiere 2, hoteller 2, meglere 1 søk per runde | Kunder som kan bestille igjen og igjen, gir mest omsetning per kunderelasjon. |
| **Score = 35 % kjøpssannsynlighet + 25 % forbedringspotensial + 25 % gjentakende potensial + 15 % porteføljestørrelse** | En enkel, vektet sum gjør at begrunnelsen alltid kan leses ut av tallene. 10–100 boliger gir full uttelling for porteføljestørrelse. |
| **Prioritet**: score og gjentakende potensial vektes per kundetype, med +12 for Airbnb-forvaltere og utleiere med 10–100 boliger. Uten felles e-post ganges prioriteten med 0,7. | Én kunde med mange boliger er verdt mer enn mange enkeltkunder. Selskaper vi ikke kan kontakte lovlig, havner lenger ned. |
| **Antall boliger** registreres bare når det står på sidene, og kilden lagres (`units_evidence`) | Det er ikke lov å finne på tall. Ukjent antall gir nøytral uttelling. |
| **Kontaktkanal avgjøres av koden, ikke av AI-en**: felles e-post, så kontaktskjema, så telefon | Kontaktinformasjon skal aldri komme fra AI-en. |

## Bildeanalyse

- Opptil **4 bilder** fra bedriftens egen offentlige nettside sendes til Claude for vurdering: lys, farger, rot, styling, kvalitet og presentasjon.
- **Bildene lagres ikke.** Bare adressen til bildene og vurderingen (tekst og tall) lagres. Dette er en intern vurdering, på samme måte som et menneske som ser på nettsiden, og bildene publiseres ikke.
- Kostnad: maks ca. 1 600 tokens per bilde, så omtrent 0,1–0,3 kr ekstra per selskap. Dette regnes med i AI-taket før kallet.

## Prøvebilder (før/etter)

- Lages **bare** av et bilde kunden har sendt oss, eller har gitt skriftlig lov til å bruke. Databasen nekter å lagre et prøvebilde uten grunnlag og en notis om hvor og når tillatelsen ble gitt.
- Selve redigeringen gjør Eiendomly, for hånd eller med verktøyene som allerede brukes, og laster så opp den redigerte versjonen. Det finnes ingen bilde-AI-integrasjon i kodebasen ennå (Higgsfield brukes via Claude, ikke via et API på nettsiden). Å koble på en slik leverandør er et naturlig neste steg når det er bevist at prøvebildene selger.
- Systemet lager et før/etter-bilde i samme utsnitt, merket «FØR» og «ETTER · digitalt bearbeidet». Bildet må godkjennes før det kan legges ved en e-post, og e-posten må også godkjennes.
- Bildene ligger i en privat lagringsbøtte i Supabase (`samples`). Bare serveren har tilgang, og lenkene i panelet varer én time.
- Opplasting er begrenset til 5,5 MB, fordi Netlify tar imot omtrent 6 MB per forespørsel.

## Bestillinger fra nettsiden

- Bestillingsskjemaet er et Netlify-skjema. Netlify sender hver innsending til `/api/crm/forms`, signert med en hemmelig nøkkel. Usignerte forespørsler avvises.
- Hver innsending gir en henvendelse, en kunde (ny eller eksisterende, funnet via e-post), en aktivitet og en åpen avtale til listepris (for bestillinger).
- **Kontaktgrunnlag:** De som har krysset av for markedsføring, får `consent` (samtykke). Andre får `inbound_inquiry`, som gir lov til å svare på henvendelsen, men ikke til markedsføring.

## Salgsmeldinger og oppfølging

- AI-en skriver utkast som bygger på det den faktisk har observert: hvorfor akkurat dem, hva tjenesten gir, anbefalt tjeneste med fast pris, gratis prøvebilde og lenke til bestilling. Den spør om lov før den foreslår å bruke kundens egne bilder.
- **Å bli godkjent av deg er ikke et kontaktgrunnlag i seg selv.** Hver melding sjekkes mot adresse, grunnlag, stoppliste og status, både ved godkjenning og rett før sending.
- `OUTREACH_SENDING_ENABLED` er fortsatt **av**.

## Markedsføring mot privatpersoner

- AI-en lager bare **utkast** (Facebook, Instagram, Meta-annonser, før/etter-annonser og Google-annonser) med målgruppe, budsjettforslag og A/B-test. Ingenting publiseres, og ingen penger brukes fra panelet.
- Det er ingen målretting på personlige egenskaper. Utkastene minner om Metas spesialkategori for bolig.

## Økonomi

- Alle tall er merket **faktisk** (registrerte salg, AI-forbruk, kostnader du har lagt inn), **estimat** (antakelser fra Innstillinger) eller **prognose** (tempo og vektet pipeline).
- Et salg teller når avtalen er merket «vunnet». Det finnes ingen betalingsintegrasjon. Fakturering skjer som i dag. Kobling til Fiken eller Vipps kan vurderes når volumet krever det.

## Kjøring og kostnader

- Bakgrunnsjobben kjører på Netlify (planlagt hver halvtime på hverdager, opptil 15 minutter per kjøring). Det trengs ingen egen server.
- AI-taket (standard 30 kr per dag og 500 kr per måned) gjelder alle AI-kall: analyser, markedsføringsutkast og autopilot.

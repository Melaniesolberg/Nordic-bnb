# Pilot 1 – 16.12.2026

Ni bedrifter ble importert fra Brønnøysund (Oslo, Bergen, Trondheim, Stavanger) og analysert i det publiserte systemet. Ingenting er sendt.

## Faktisk AI-kostnad

9 analyser (claude-opus-5-5): 66 802 tokens inn og 8 668 ut. Det kostet 0,44 USD, ca. **4,85 kr totalt**. Snitt 0,54 kr per bedrift, dyreste 0,85 kr.

## Rangering (topp 5)

| # | Bedrift | Score | Anbefalt | Verdi | Lovlig kanal |
|---|---|---|---|---|---|
| 1 | M3 Utleie AS (Oslo) | 63 | Forvalteravtale | 4 900 kr/mnd | Kontaktskjema på nettsiden (bare personlig e-post finnes) |
| 2 | Nylander & Partners AS (Trondheim) | 51 | Megleravtale | 9 900 kr/mnd | post@ (felles) |
| 3 | Akershus Eiendom AS (Oslo) | 49 | Megleravtale | 9 900 kr/mnd | firmapost@ (felles) |
| 4 | Midtbyen Eiendomsmegling / Nordvik Trondheim | 44 | Megleravtale | 9 900 kr/mnd | trondheim@ (felles) |
| 5 | Din Boligmegler AS (Oslo) | 41 | Bildeløft | 1 890 kr | post@ (felles) |

Utenfor topp 5: 9.NUT AS (41, nettsiden ble ikke lest) og A Place to Stay Stavanger (41, bare telefon). Agenda Eiendom og Alliance ble riktig forkastet, fordi de driver næringseiendom og ikke boliger.

## Funn

1. **4 av 9 nettsider ble ikke lest** (Nylander, Akershus Eiendom, 9.NUT, A Place to Stay mangler bilder). Vurderingene deres bygger bare på Brønnøysund og er usikre. Årsaken må undersøkes: robots.txt, sider som bare viser innhold med JavaScript, eller botsperre.
2. **Søket i registeret er grovt.** Treffene er alfabetiske, og NACE 68.320 gir mest næringseiendom. Meglere (68.310) traff mye bedre.
3. **Prioritet:** M3 Utleie har høyest score, men havner lavere fordi den mangler felles e-post (×0,7). Det er riktig for automatisk utsending, men den bør likevel kontaktes manuelt via skjema.
4. **Utkastene** bruker riktige priser og spør om lov før bildene deres brukes. To utkast (M3, A Place to Stay) sier «svar på denne e-posten», selv om kanalen er skjema eller telefon. Teksten må tilpasses før bruk.

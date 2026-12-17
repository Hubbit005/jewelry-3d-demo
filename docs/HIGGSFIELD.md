# Higgsfield: rejestr kredytów

Limit projektu: **400 kredytów**. Do 15.12.2026 każda generacja po zgodzie Huberta. Od 15.12.2026 obowiązuje plan na 390 kredytów, zatwierdzony przez Huberta w całości; film finalny 4K dopiero po jego ocenie próby.

| Data | Co | Model | Rozdzielczość | Koszt | Suma |
|---|---|---|---|---:|---:|
| 15.12.2026 | Packshot pierścionka, 2 próby | GPT Image 2.6, low | 1k, 4:5 | 1,50 | 1,50 |
| 15.12.2026 | Packshot pierścionka, finał (kamień poziomo) | GPT Image 2.6, xhigh | 2k, 4:5 | 3,50 | 5,00 |
| 15.12.2026 | Klatki kluczowe filmu K0, 2 warianty | GPT Image 2.6, xhigh | 2k, 16:9 | 7,00 | 12,00 |
| 15.12.2026 | Packshoty kolekcji: Drops, Pendant, Band × 2 | GPT Image 2.6, xhigh | 2k, 4:5 | 21,00 | 33,00 |
| 15.12.2026 | Klatki kluczowe filmu K1–K4 × 2 | GPT Image 2.6, xhigh | 2k, 16:9 | 28,00 | 61,00 |
| 15.12.2026 | Kampania: 4 kadry × 2 warianty | GPT Image 2.6, max | 2k, 4:5 i 3:2 | 56,00 | 117,00 |
| 15.12.2026 | Próba filmu: ujęcie 1, K0 → K1, 5 s | Kling 4.0 | 720p, 16:9 | 12,50 | 129,50 |
| 15.12.2026 | Kadry startowe pętli × 3 | GPT Image 2.6, xhigh | 2k, 16:9 | 10,50 | 140,00 |
| 15.12.2026 | Pętle makro × 3, 6 s | Kling 4.0 | 1080p, 16:9 | 67,50 | 207,50 |
| 15.12.2026 | Film finalny: 4 ujęcia × 5 s (po „tak” Huberta) | Kling 4.0 | 4K, 16:9 | 180,00 | 387,50 |

Pozostało z limitu: **12,50** (rezerwa planu 7,50 + 5,00 poza planem).

## Etap 3: nowy film z pierścionkiem, Seedance 2.5 (od 16.12.2026)

Etap 2 (Poprawki 1, gałąź `claude/keen-johnson-udewrm`, niescalona) zakończony; jego wydatki są zapisane w tamtej gałęzi. Saldo konta na start etapu 3: **230,50 kr.**, w całości tylko na ten film. Plan Huberta: wersje robocze 480p po 18 kr. (najwyżej 3, czyli 54 kr.), finał 4K z zatwierdzonej wersji roboczej (`draft_job_id`, spodziewane 168 kr.) dopiero po jego „tak”.

Referencje (`image_references`, tryb `omni_reference`): packshot, K0 A, K1v3 A, K2v3 A, K3v2 A, K4v2 A.

| Data | Co | Model | Rozdzielczość | Koszt | Suma | Saldo konta |
|---|---|---|---|---:|---:|---:|
| 16.12.2026 | Wersja robocza 1: obrót pierścionka nad blatem, 6 s (job ce8955a6) | Seedance 2.5, omni_reference | 480p, 16:9 | 18,00 | 18,00 | 212,50 |
| 16.12.2026 | Wersja robocza 2: poprawiony prompt (lewitacja, statyczna kamera, obrót 120° z podziałem w czasie) (job dea4a619) | Seedance 2.5, omni_reference | 480p, 16:9 | 18,00 | 36,00 | 194,50 |
| 16.12.2026 | Klatka startowa: pierścionek unoszący się nad blatem, edycja packshot + K0 (po „tak” Huberta) (job 4c1a8de8) | GPT Image 2.6, xhigh | 2k, 16:9 | 3,50 | 39,50 | 191,00 |
| 16.12.2026 | Wersja robocza 3: klatka startowa jako `start_image` + te same referencje (job d286b7e4) | Seedance 2.5, omni_reference | 480p, 16:9 | 18,00 | 57,50 | 173,00 |
| 17.12.2026 | Finał 4K z wersji roboczej 3, ten sam ruch (`draft_job_id` d286b7e4), po „tak” Huberta (job 671800d3) | Seedance 2.5, omni_reference | 4K, 16:9, 6 s | 168,00 | 225,50 | 5,00 |

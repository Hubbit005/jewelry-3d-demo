# Fikcyjna marka biżuterii: immersyjna strona 3D (projekt do portfolio)

Strona koncepcyjna fikcyjnej marki wysokiej biżuterii. Cel: efekt „wow” w portfolio Huberta Skoniecznego, freelance web designera. Klienci trafiają tu z jego portfolio i LinkedIna, więc strona ma pokazywać poziom agencji: ruch, 3D, typografia, dopracowane detale.

Pełny brief: `docs/BRIEF.md`. Czytaj go przed pierwszym zadaniem.

## Źródła wzorców

1. **NAÏADE (Scrolltide, darmowy szablon).** Hubert dołącza plik z promptem do sesji. Bierzesz z niego **architekturę i technikę**, nie treść ani zasoby:
   - jedna pętla rAF z Lenisem (`lib/scroll.ts`), zero stanu Reacta w czasie scrolla,
   - oś czasu scrolla w oknach postępu (`lib/timeline.ts`) i krzywa czasu (`lib/timeRemap.ts`),
   - karty produktów wjeżdżające z boku, gdy kamera „ląduje” na detalu; na telefonie od dołu,
   - szyna rozdziałów, preloader, szuflada koszyka, zamykający arkusz, napis dopasowany do szerokości (`useFitText`).
2. **Unique Jewelry (webgi-jewelry.vercel.app, Awwwards Honorable Mention 2022).** Wzór **stylu**: pierścionek 3D w centrum sterowany scrollem, wielka szeryfowa typografia wokół niego, sekcje z tekstem naprzemiennie po bokach, konfigurator kamienia i metalu, przejście dzień/noc w GLSL.

## Czego nie robić (twarde zasady)

- **Nie pobieraj i nie używaj zasobów NAÏADE** (archiwum `assets.zip`, klatki, zdjęcia). Nie kopiuj nazwy, tekstów, produktów ani cen NAÏADE. Wszystkie obrazy i filmy powstają w Higgsfield albo w kodzie.
- **Nie używaj WEBGi** (licencja komercyjna) ani kodu i zasobów strony Unique Jewelry. Wszystko w Three.js.
- Nie wrzucaj do repo pliku z promptem NAÏADE. To produkt Scrolltide, a repo jest publiczne.
- Żadnych wizerunków prawdziwych osób ani znaków towarowych istniejących marek.
- Nie wymyślaj opinii klientów, nagród ani statystyk. Ceny i specyfikacje są fikcyjne i strona mówi to w stopce.

## Higgsfield: zasady obowiązkowe

1. **Limit całego projektu: 400 kredytów.** Prowadź sumę w `docs/HIGGSFIELD.md` (data, co, model, rozdzielczość, koszt, suma).
2. **Przed każdą generacją albo paczką generacji** sprawdź dokładny koszt (estymacja, preflight) i **zatrzymaj się z pytaniem do Huberta**: co generujesz, którym modelem, w jakiej rozdzielczości, ile kosztuje, ile zostanie z limitu. Generuj dopiero po jego „tak”. Hubert odpowiada z telefonu, więc pytanie ma być krótkie i jednoznaczne.
3. Najpierw jedna tania próba (niższa rozdzielczość albo tańszy model), dopiero potem wersja finalna.
4. Każdy plik zapisz w `source/higgsfield/` z opisową nazwą, prompt w `source/higgsfield/PROMPTY.md`. Na stronę trafiają tylko skompresowane wersje (WebP/AVIF, MP4/WebM).
5. Gdy zostanie mniej niż 40 kredytów, przestań planować nowe generacje i powiedz o tym Hubertowi.

## Technologia

- Vite 6 + React 19 + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`), Lenis, **Three.js** (jedyny dodatek względem NAÏADE). Bez GSAP, bez react-three-fiber, chyba że plan uzasadni potrzebę i Hubert się zgodzi.
- Render 3D w jednej pętli rAF z `lib/scroll.ts`.
- HDRI do odbić: plik CC0 z Poly Haven, pobrany do repo (1k–2k), nie linkowany z zewnątrz.
- Hosting: GitHub Pages przez GitHub Actions, `base: '/jewelry-3d-demo/'`.

## Jakość

- Responsywność: 390, 768, 1280, 1920 px, bez przewijania w bok.
- Telefon: **uproszczone 3D** (DPR maks. 1,25, bez transmisji szkła i bez bloomu, lżejszy model), ten sam klimat.
- `prefers-reduced-motion`: statyczny pierścionek, bez lotów kamery, cała treść widoczna od razu.
- Lighthouse mobile: Performance ≥ 75, Accessibility ≥ 95, CLS < 0,1.
- Semantyczny HTML, jeden `h1`, widoczny fokus, konfigurator obsługiwany klawiaturą.

## Sposób pracy

1. **Najpierw plan** (bez kodu): struktura sekcji, oś czasu kamery, plik po pliku, lista generacji Higgsfield z szacowanym kosztem i sumą. Maksymalnie 3 pytania do Huberta. Czekaj na akceptację.
2. Buduj etapami, commit po każdym kroku z opisem po polsku, push po każdym commicie.
3. Po każdym większym kroku zrzuty Playwrightem (390, 1440) i własna ocena. Popraw, zanim pójdziesz dalej.
4. Raporty po polsku, krótko: co zrobione, ile kredytów wydane i ile zostało, co dalej. Hubert często słucha odpowiedzi zamiast czytać.

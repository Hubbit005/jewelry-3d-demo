# Plan: strona 3D fikcyjnej marki biżuterii

Status: **do akceptacji przez Huberta.** Kod powstaje dopiero po „tak”.

## 1. Decyzje i odchylenia od briefu

| Temat | Decyzja | Uzasadnienie |
|---|---|---|
| Nazwa marki | **Noctelle** (rekomendacja), alternatywy: Orvane, Ilvane | Sprawdzone w sieci 15.12.2026: brak znanej marki biżuterii o tych nazwach. Odrzucone: Velaire (zastrzeżony znak „Vellaire” w kategorii biżuterii), Aurenne (zbyt blisko Auréline, Aurate, Aurore). |
| Kolekcja | **Ember**: jeden kamień (rubin), jedna idea (światło, które zostaje po zmroku). Hasło: *Light, kept after dark.* | Nazwa marki niesie noc, kolekcja niesie światło. Dobrze spina przełącznik dzień/noc. |
| Kolor kamienia [Z] | **Rubin** | Na czerni czerwień ma wyraźnie wyższy kontrast luminancji niż szafir; z bloomem świeci jak żar. Najdalej od turkusu wzorca NAÏADE. Dobrze współgra z jasnym trybem w kości słoniowej z pudrowym różem. |
| Model pierścionka [Z] | **Proceduralny w Three.js**, bez generacji 3D | Konfigurator wymaga osobnych siatek metalu i kamienia. Model z obrazu to jedna siatka z wypaloną teksturą: bez podziału na materiały, z rozmytymi krapami i nieprzezroczystym kamieniem. Oszczędność: 12,5 kr. Packshot z Higgsfield i tak powstaje jako referencja kształtu. |
| Typografia [Z] | Cormorant Garamond (display) + Hanken Grotesk (tekst) + JetBrains Mono (etykiety), pliki woff2 w repo | Inny krój niż w NAÏADE. Fonty lokalnie: lepszy LCP i CLS, brak zapytań do zewnętrznych serwerów. |
| Tryb dzień | Kość słoniowa z pudrowym różem (#F2ECE4 / #E9D8D1) | Ciepła baza pod rubin i złoto. |
| Gemmologia | Kamień renderowany z `ior` 2,4 i dyspersją (zgodnie z briefem, więcej „ognia”) | Parametr wyłącznie renderu. Karty nie podają IOR. |

## 2. Struktura strony

Jedno płótno WebGL (`position: fixed`) za całą stroną. Pierścionek przechodzi między sekcjami jako ten sam obiekt; render pauzuje, gdy płótno nie jest widoczne.

| # | Sekcja | Zawartość | Pierścionek |
|---:|---|---|---|
| 0 | Preloader | Znak Noctelle, linia postępu, podpis kolekcji. Czeka na HDRI, plansze hero i kompilację shaderów; maks. 6 s. | ukryty |
| 1 | Hero | `h1` rozłożony wokół pierścionka („Light” z lewej, „after dark” z prawej), linia opisu, wskazówka „Scroll”. Tło: plansza nocna z paralaksą za kursorem. | centrum, obrót scrollem, przechył za kursorem |
| 2 | Lot kamery (sekcja przypięta) | 3 przystanki z kartami, szyna rozdziałów po prawej, szybki powrót, zdanie zamykające. | lot kamery, kadr zwęża się przy karcie |
| 3 | Rzemiosło | 3 kadry kampanii (dłoń, obojczyk, makro), tekst naprzemiennie po bokach, wejścia z rozmyciem. | wygaszony |
| 4 | Konfigurator | 6 kolorów kamienia, 4 warianty metalu, przełącznik dzień/noc, cena wariantu. Przeciąganie obraca pierścionek. | centrum, materiał zmienia się płynnie (600 ms) |
| 5 | Kolekcja | Arkusz w kości słoniowej z zaokrąglonymi barkami, 4 produkty, „Add to bag”, zestaw, szuflada koszyka. | wygaszony |
| 6 | Stopka | Wielki znak marki (`useFitText`), formularz „Book a private viewing” (bez wysyłki), notka o fikcyjności, „Design & development: Hubert Skonieczny” z linkiem do portfolio. | brak |

Produkty kolekcji Ember (ceny fikcyjne): Ember Solitaire (pierścionek, owal 2,10 ct), Ember Drops (kolczyki), Ember Pendant (wisior), Ember Band (obrączka z rubinami). Treść po angielsku, krótkie zdania, bez superlatyw.

## 3. Oś czasu kamery (sekcja przypięta)

Wysokość sekcji: 1000 svh na desktopie, 900 svh na telefonie. `u` to postęp scrolla 0–1. Krzywa czasu (`timeRemap.ts`, monotoniczna sześcienna) mapuje `u` na czas kamery `t` = 0…4: płaskie odcinki to postoje, strome to przeloty.

| `u` | `t` | Ujęcie | Wydarzenie |
|---|---|---|---|
| 0,00–0,06 | 0 | Plan ogólny, pierścionek pionowo, obrót 25° | Tekst hero znika z rozmyciem (0,008–0,07) |
| 0,06–0,20 | 0→1 | Przelot nad oprawę, zbliżenie | Szyna rozdziałów pojawia się od 0,10 |
| 0,20–0,36 | 1 | **Przystanek 1: kamień** (z góry, 45°) | Karta z lewej: wjazd 0,21–0,245, wyjazd 0,33–0,36 |
| 0,36–0,48 | 1→2 | Zejście do profilu, pierścionek obraca się o 90° | |
| 0,48–0,62 | 2 | **Przystanek 2: oprawa** (z boku, na wysokości krap) | Karta z prawej: 0,49–0,525 / 0,59–0,62 |
| 0,62–0,74 | 2→3 | Kamera opada i zagląda w obręcz | |
| 0,74–0,88 | 3 | **Przystanek 3: obrączka i grawer** (wewnętrzna powierzchnia) | Karta z lewej: 0,75–0,785 / 0,85–0,88 |
| 0,88–0,95 | 3→4 | Szybki powrót do planu ogólnego, rozmycie ruchu | Zdanie zamykające wchodzi 0,92–0,97 |
| 0,95–1,00 | 4 | Plan ogólny | Odpięcie sekcji |

Każda karta: nazwa detalu, dwa zdania opisu, 3 parametry (np. dla kamienia: masa, szlif, barwa). Desktop: karta wjeżdża z boku, a kamera przesuwa środek kadru (`setViewOffset`) o połowę szerokości karty, więc pierścionek zostaje w widocznej części. Telefon: karta od dołu, pierścionek przesuwa się w górę kadru.

Ruch kamery: pozycje i cele w 5 klatkach kluczowych, interpolacja Catmull-Rom; FOV od 30° (plan ogólny) do 22° (zbliżenia). Pozycja kamery „goni” cel z tłumieniem, nigdy wolniej niż czas rzeczywisty (technika z NAÏADE).

## 4. Technika

- **Architektura z NAÏADE:** jedna pętla rAF z Lenisem (`lib/scroll.ts`), komponenty i scena Three.js subskrybują klatkę i piszą style wprost, zero stanu Reacta w trakcie scrolla. Oś czasu w oknach postępu (`lib/timeline.ts`), krzywa czasu (`lib/timeRemap.ts`).
- **Pierścionek proceduralny:** obrączka z profilu (`LatheGeometry`, krawędź nożowa), kamień owalny o szlifie brylantowym generowany z parametrów (57 faset), 4 podwójne krapy, katedralne ramiona z pavé (instancjonowane, na telefonie bez pavé), grawer „N° 001 · after dark” z płótna 2D jako mapa normalnych na wewnętrznej powierzchni.
- **Materiały:** metal `MeshPhysicalMaterial` (metalness 1, roughness 0,12–0,18; białe, żółte, różowe złoto, wariant dwukolorowy). Kamień: transmisja, `ior` 2,4, dyspersja, `attenuationColor`. Odbicia z HDRI studyjnego Poly Haven (CC0, 1k, w repo), PMREM, tone mapping ACES, bloom na refleksach (tylko desktop). Na zrzucie porównam też własny shader kamienia z wewnętrznymi odbiciami i wybiorę lepszy.
- **Tło i dzień/noc:** pełnoekranowa płaszczyzna z `ShaderMaterial`: plansza nocna i dzienna (ten sam kadr), przejście szumem promieniście od przycisku, paralaksa UV za kursorem, delikatna winieta. Jednocześnie płynnie zmieniają się ekspozycja, intensywność środowiska i zmienne CSS interfejsu.
- **Detale z NAÏADE:** szyna rozdziałów, preloader, szuflada koszyka, arkusz kolekcji z zaokrąglonymi barkami, `useFitText`, ziarno filmowe, połysk („glint”) na przyciskach (w kolorze rubinu).
- **Telefon:** DPR maks. 1,25, bez transmisji (refrakcja z mapy środowiska), bez bloomu, mniej segmentów, bez pavé.
- **`prefers-reduced-motion`:** bez Lenisa i lotu kamery; statyczny pierścionek w hero, karty przystanków jako zwykłe bloki treści, wszystko widoczne od razu.
- **Wydajność:** Three.js ładowany po pierwszym malowaniu; LCP to tekst `h1` i plansza hero jako `<img>` AVIF/WebP; `compileAsync` dla shaderów; JS startowy < 250 KB gz.
- **Dostępność:** jeden `h1`, sekcje z `h2`, konfigurator na natywnych `radio` (klawiatura), przełącznik z `aria-pressed`, widoczny fokus, płótno `aria-hidden` z tekstową alternatywą.

## 5. Pliki

```
index.html                    meta, preload planszy hero i fontów
vite.config.ts                base '/jewelry-3d-demo/'
.github/workflows/deploy.yml  build + GitHub Pages
public/fonts/                 woff2 (OFL)
public/hdri/                  HDRI Poly Haven CC0, 1k
public/img/, public/video/    skompresowane AVIF/WebP, MP4/WebM
source/higgsfield/            oryginały + PROMPTY.md
docs/PLAN.md, docs/HIGGSFIELD.md
src/main.tsx, App.tsx, index.css   tokeny @theme, zmienne dzień/noc, ziarno, glint
src/content.ts                marka, kolekcja, produkty, teksty kart
src/lib/scroll.ts             Lenis + jedna pętla rAF, onFrame
src/lib/math.ts               clamp, range, easing, pinProgress
src/lib/timeRemap.ts          krzywa czasu
src/lib/timeline.ts           okna: hero, karty, szyna, zdanie zamykające
src/lib/bag.ts                magazyn koszyka
src/lib/theme.ts              stan dzień/noc dla CSS i shadera
src/lib/quality.ts            profil urządzenia: desktop / telefon / reduced
src/three/Scene.ts            renderer, kamera, composer, resize, pauza
src/three/env.ts              HDRI, PMREM
src/three/backdrop.ts         shader tła: plansze, przejście, paralaksa
src/three/cameraPath.ts       klatki kluczowe, interpolacja, przesunięcie kadru
src/three/ring/geometry.ts    obrączka, kamień, krapy, pavé, grawer
src/three/ring/materials.ts   presety metali i kamieni, płynne przejścia
src/three/controller.ts       stan strony → pierścionek i kamera, kursor
src/components/               Preloader, Nav, HeroCopy, Stage, DetailCard,
                              ChapterRail, Outro, Craft, Configurator,
                              Collection, BagDrawer, Footer
src/hooks/                    useFitText, useReducedMotion, useReveals
```

## 6. Etapy (commit i push po każdym)

1. Szkielet: Vite, React, TS, Tailwind v4, Lenis, Three.js, workflow Pages. Pusta strona online.
2. **Higgsfield, paczka 1:** packshot pierścionka (próba, potem finał).
3. Pierścionek proceduralny, HDRI, materiały. Zrzut obok packshotu do oceny.
4. Pętla scrolla, sekcja przypięta, lot kamery, karty, szyna, powrót.
5. Hero, shader tła, paralaksa, przełącznik dzień/noc.
6. **Higgsfield, paczki 2–4:** plansze, kampania, packshoty produktów (każda paczka osobno do zgody).
7. Rzemiosło, konfigurator, kolekcja, koszyk, stopka.
8. Telefon, reduced motion, dostępność, Lighthouse.
9. **Higgsfield, paczka 5 (opcjonalna):** pętle wideo. Poprawki, raport końcowy.

Po każdym etapie: zrzuty Playwrightem (390 i 1440 px) i własna ocena przed przejściem dalej.

## 7. Generacje Higgsfield

Ceny z preflightu 15.12.2026. Obrazy: GPT Image 2.6 (próba: jakość low, 1k = 0,75 kr.; finał: high, 2k = 2 kr.). Spójność: każda paczka po pierwszej używa zatwierdzonego packshotu albo planszy jako referencji. Referencje mogą zmienić cenę, więc przed każdą paczką zrobię nowy preflight.

| # | Zasób | Model, rozdzielczość | Próby | Finał | Razem |
|---:|---|---|---:|---:|---:|
| 1 | Packshot pierścionka (4:5) | GPT Image 2.6; próby low 1k ×2, finał xhigh 2k | 1,50 | 3,50 | 5,00 |
| 2 | Plansze nocne: hero 16:9 i 9:16, lot kamery 16:9 | GPT Image 2.6, high 2k | 2,25 | 6,00 | 8,25 |
| 3 | Plansze dzienne: hero 16:9 i 9:16 (z nocnej jako referencji) | GPT Image 2.6, high 2k | 1,50 | 4,00 | 5,50 |
| 4 | Kampania: dłoń, obojczyk, makro (bez twarzy) | GPT Image 2.6, high 2k | 2,25 | 6,00 | 8,25 |
| 5 | Packshoty: kolczyki, wisior, obrączka | GPT Image 2.6, high 2k | 2,25 | 6,00 | 8,25 |
| 6 | Pętle wideo 2 × 5 s, bez dźwięku (światło w kamieniu, makro) | MAGI-2, 1080p; pierwsza pętla jest próbą | — | 25,00 | 25,00 |
| | **Suma planu** | | | | **60,25** |
| | Rezerwa na powtórki | | | | 25,00 |
| | **Suma z rezerwą** | | | | **≈ 85** |
| — | (opcja, nie rekomenduję) Model 3D z packshotu | Hyper3D Rodin Gen-2.5 Medium, PBR, 50K | — | 12,50 | 12,50 |

Limit projektu: 400 kr. Po planie z rezerwą zostaje ok. 315 kr.

## 8. Ryzyka i zależności

- **HDRI:** sieć tej sesji blokuje dl.polyhaven.org. Po akceptacji planu poproszę kartą o dostęp (jedno kliknięcie).
- **GitHub Pages:** środowisko `github-pages` domyślnie przyjmuje wdrożenia tylko z gałęzi głównej. Albo publikujemy po scaleniu do `main`, albo dodam gałąź roboczą do reguł środowiska (zapytam przed zmianą ustawień repo).
- **Wydajność 3D na telefonie:** Lighthouse mierzy telefon z ograniczonym CPU. Jeśli wynik spadnie poniżej 75, upraszczam scenę mobilną dalej (statyczny render kamienia, niższa rozdzielczość płótna).
- **Spójność obrazów AI:** różne kadry mogą różnić się światłem i kolorem kamienia. Referencje i jeden blok stylu w każdym prompcie ograniczają rozjazd; korekty koloru robię w kodzie (CSS/shader), nie w kolejnych generacjach.

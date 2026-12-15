# Brief: immersyjna strona fikcyjnej marki biżuterii

Oznaczenia: **[Z]** założenie, które Claude Code może zmienić w planie, jeśli ma lepszy pomysł (z krótkim uzasadnieniem).

## 1. Marka

- Fikcyjna marka wysokiej biżuterii. **Nazwę wymyślasz Ty:** krótka (1–2 słowa), luksusowa, łatwa do wymówienia po angielsku. Przed wyborem sprawdź w sieci, że nie ma znanej marki biżuterii o tej nazwie. Zaproponuj 3 nazwy w planie.
- Kolekcja jednego kamienia i jednej idei (np. kamień, światło, noc), z nazwą kolekcji i 3–4 produktami. Głównym bohaterem jest **jeden pierścionek** pokazany w 3D.
- Język strony: **angielski**. Ton: spokojny, pewny, krótkie zdania, bez superlatyw.

## 2. Nastrój i styl

- **Ciemny luksus:** czerń i grafit, światło punktowe, odbicia w metalu, jeden kolor kamienia jako akcent. [Z] Kolor kamienia wybierz w planie (np. szmaragd, szafir, rubin), tak żeby wyglądał najlepiej w 3D.
- **Tryb dzień/noc jak w Unique Jewelry:** przełącznik z przejściem w shaderze. Noc to tryb domyślny (ciemny luksus). Dzień to jasna, ciepła wersja (np. pudrowy róż albo kość słoniowa).
- Typografia: wielka szeryfa display (np. Bodoni Moda, Cormorant albo podobny krój z Google Fonts) + czytelny bezszeryfowy krój + drobne etykiety mono. Nagłówki rozkładane wokół pierścionka, jak „Unique / Jewelry” we wzorze.
- Ziarno filmowe, delikatna winieta, połysk („glint”) na przyciskach, jak w NAÏADE.

## 3. Efekty wow (priorytet)

1. **Lot kamery przez scenę 3D sterowany scrollem.** Przypięta scena (sticky) jak w NAÏADE, ale zamiast sekwencji klatek kamera Three.js krąży wokół pierścionka: plan ogólny → zbliżenie na kamień → profil oprawy → obrączka i grawer → powrót do planu ogólnego. Na każdym przystanku wjeżdża karta (nazwa detalu, krótki opis, 3 parametry), a scena zwęża się, żeby pierścionek został w kadrze.
2. **Pierścionek obracany scrollem**, ze szlachetnymi materiałami: metal `MeshPhysicalMaterial` (metalness 1, niska szorstkość), kamień z transmisją, `ior` ok. 2,4 i dyspersją, odbicia z HDRI, tone mapping ACES, delikatny bloom na refleksach (tylko desktop).
3. **Reakcja na kursor:** pierścionek lekko się przechyla za kursorem, warstwy tła (plansze z Higgsfield) przesuwają się z paralaksą.

Model pierścionka: [Z] najpierw spróbuj modelu 3D z Higgsfield (obraz packshotu → model 3D), jedna tania próba. Jeśli topologia albo materiały będą słabe, zbuduj pierścionek proceduralnie w Three.js (obrączka + szlif kamienia + krapy). Decyzję pokaż Hubertowi na zrzucie.

## 4. Sekcje (one-pager)

1. **Preloader:** znak marki i linia postępu, czeka na model, HDRI i pierwsze plansze (maks. 6 s).
2. **Hero:** pierścionek w centrum, nazwa marki albo hasło rozłożone wokół niego, krótka linia opisu, wskazówka „scroll”. Tło: plansza z Higgsfield (np. ciemny aksamit, woda nocą, światło w kamieniu) z paralaksą.
3. **Lot kamery (sekcja przypięta):** 3 przystanki z kartami, szyna rozdziałów po prawej, na końcu szybki powrót do planu ogólnego i jedno zdanie zamykające.
4. **Historia / rzemiosło:** 2–3 kadry kampanii z Higgsfield (biżuteria na dłoni, szyi, makro), tekst naprzemiennie po bokach, wejścia z rozmyciem.
5. **Konfigurator:** wybór koloru kamienia (5–6 kolorów) i połączenia metali (białe złoto, żółte, różowe, dwukolorowe). Zmiana działa na żywo na pierścionku 3D, z płynnym przejściem materiału. Przycisk przełącznika dzień/noc też tu albo w nawigacji.
6. **Kolekcja:** 3–4 produkty (packshoty z Higgsfield na jednolitym tle), cena, „Add to bag”, zestaw; szuflada koszyka jak w NAÏADE (bez prawdziwej płatności).
7. **Stopka:** wielki znak marki na całą szerokość (`useFitText`), formularz „Book a private viewing” (bez wysyłki), linki, notka: *„Concept brand created for a design study. Pieces, prices and imagery are fictional.”* oraz **„Design & development: Hubert Skonieczny”** z linkiem do jego portfolio (adres podam później; na razie `https://hubbit005.github.io/hubert-portfolio-v2/`).

## 5. Higgsfield: plan zasobów (limit 400 kredytów)

Kolejność według priorytetu. Koszty sprawdzasz sam przed każdą generacją i pytasz Huberta o zgodę.

| Priorytet | Zasób | Cel |
|---:|---|---|
| 1 | Packshot pierścionka (tania próba, potem finał) | referencja do modelu 3D i do kolekcji |
| 2 | Model 3D pierścionka z packshotu (jedna próba) | bohater strony; fallback: model proceduralny |
| 3 | 1–2 plansze tła do hero i lotu kamery | paralaksa, klimat nocy |
| 4 | 2–3 kadry kampanii (dłoń, szyja, makro) | sekcja historii; bez rozpoznawalnych twarzy |
| 5 | 2–3 packshoty pozostałych produktów | sekcja kolekcji |
| 6 | 1–2 krótkie pętle wideo (makro, światło w kamieniu), jeśli zostanie budżet | tło sekcji, przejścia |

Wszystkie obrazy w jednej spójnej estetyce: to samo światło, ten sam kolor kamienia, to samo tło.

## 6. Odbiór

- Działa i wygląda dobrze na 390, 768, 1280 i 1920 px.
- Każda karta wjeżdża dokładnie, gdy kamera zatrzymuje się na detalu.
- Konfigurator zmienia pierścionek na żywo, a przełącznik dzień/noc działa płynnie.
- Strona opublikowana na GitHub Pages (`https://hubbit005.github.io/jewelry-3d-demo/`).
- Raport końcowy: co zrobione, wydane kredyty, odchylenia od briefu, znane ograniczenia.

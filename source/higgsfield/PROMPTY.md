# Prompty Higgsfield

## 01. Packshot pierścionka, próby (15.12.2026)

- Pliki: `ring-packshot-test-a_gpt-image-2-6_low-1k.png`, `ring-packshot-test-b_gpt-image-2-6_low-1k.png`
- Model: GPT Image 2.6, jakość low, 1k, 4:5, 2 warianty
- Wybrany: **B** (symetryczne podwójne krapy, jaśniejszy kamień). Wzór dla modelu proceduralnego.

```
Luxury jewellery packshot. A single solitaire ring: an oval brilliant-cut ruby, deep pigeon-blood red, about 2 carats, held by four double claws in polished 18k yellow gold, slim cathedral shoulders set with tiny round white diamonds, a fine knife-edge band. The ring stands upright, turned three-quarters to the camera so both the face of the stone and the side profile of the setting are visible. Seamless warm greige paper background, soft overhead softbox light with one crisp specular highlight on the gold, subtle soft contact shadow, realistic reflections, sharp focus across the whole ring, macro product photography, 100mm lens, calm and minimal. No text, no logo, no props, no hands.
```

## 02. Packshot pierścionka, finał (15.12.2026)

- Plik: `ring-packshot-final_gpt-image-2-6_xhigh-2k.png`
- Model: GPT Image 2.6, jakość xhigh, 2k, 4:5, 1 wariant, bez referencji
- Zmiana względem 01: kamień leży poziomo, tafla skierowana do góry, kamera lekko z góry (uwaga Huberta: w próbach kamień był przechylony do przodu).

```
Luxury jewellery packshot. A single solitaire ring: an oval brilliant-cut ruby, deep pigeon-blood red, about 2 carats, held by four double claws in polished 18k yellow gold, slim cathedral shoulders set with tiny round white diamonds, a fine plain band. The ring stands upright on its band, seen from the front and slightly above, camera about 20 degrees above the horizon. The stone sits perfectly level on top of the ring: its flat table facet is horizontal and faces straight up, parallel to the top of the band, not tilted toward the camera. From this angle the table reads as a narrow horizontal oval and the crown facets and claws are seen from the side. Seamless warm greige paper background, soft overhead softbox light with one crisp specular highlight on the gold, subtle soft contact shadow under the band, realistic reflections and red fire inside the ruby, sharp focus across the whole ring, macro product photography, 100mm lens, calm and minimal. No text, no logo, no props, no hands.
```

---

Od 15.12.2026 obowiązuje zatwierdzony przez Huberta plan na 390 kredytów (całość jednym „tak”). Oryginały 2k zapisane jako WebP q94 (wizualnie bez strat); pełne PNG można pobrać z Higgsfield po ID zadania. Wybrane warianty oznaczone **pogrubieniem**.

## 03. Klatki kluczowe filmu, K0 (15.12.2026)

- Pliki: `film-k0-wide-night-{a,b}_gpt-image-2-6_xhigh-2k.webp`
- Model: GPT Image 2.6, xhigh, 2k, 16:9, referencja: packshot finałowy (job a76b913c)
- Wybrany: **A** (432926c5). Mniejszy pierścionek, więcej miejsca na tytuł, czerwona kaustyka po stronie zgodnej z kierunkiem światła.

```
Cinematic night still, 16:9, opening wide shot of a luxury jewellery film. The subject is the exact ring from the reference image: an oval brilliant-cut ruby, deep pigeon-blood red, held by four double claws in polished 18k yellow gold, slim cathedral shoulders with a single row of tiny round white diamonds running about two thirds down each shoulder, a fine plain round band. The ring stands upright on its band, seen from the front and slightly above, camera about 15 degrees above the surface. The stone sits perfectly level on top, its table facing straight up. The ring is small and placed in the exact centre of the frame, about one third of the frame height, with wide dark negative space on both sides. Night scene: the ring stands on a polished black obsidian surface with a faint mirror reflection beneath it. Deep warm-black background with very soft, distant amber bokeh. A single narrow warm-white beam of light from the upper left passes through the ruby, so the stone glows red from within and casts a soft red caustic glow onto the black surface beside the band. Low-key, rich contrast, fine film grain, 100mm macro lens look, photoreal. No text, no logo, no hands, no other objects.
```

## 04. Klatki kluczowe filmu, K1–K4 (15.12.2026)

- Model: GPT Image 2.6, xhigh, 2k, 16:9, 2 warianty każdej. Referencje: packshot (a76b913c) + K0 A (432926c5), żeby trzymać ten sam pierścionek i ten sam plan nocny.
- Wspólny początek promptu (K1, K2, K4): „Cinematic night still, 16:9, the next/a later/the closing shot of the same jewellery film as the second reference image: the same ring, the same polished black obsidian surface, the same warm-black background with soft amber bokeh, the same single warm-white beam of light from the upper left. The ring is exactly the ring from the references: an oval brilliant-cut ruby, deep pigeon-blood red, held by four double claws in polished 18k yellow gold, slim cathedral shoulders with a single row of tiny round white diamonds, a fine plain band; the stone sits level, table facing straight up.” Wspólne zakończenie: „Low-key, rich contrast, fine film grain, 100mm macro lens look, photoreal. No text, no logo, no hands, no other objects.”

**K1, kamień z góry**. Pliki `film-k1-stone-from-above-{a,b}…`. Wybrany **A** (4c1671ba): łapki najbliższe packshotowi.
```
Close macro from above: the camera has flown in and up, now about 60 degrees above the surface, looking down onto the crown of the ruby. The oval ruby is in the exact centre of the frame and fills about half of the frame height, its long axis horizontal, the four double claws gripping it clearly visible, the top of the gold shoulders falling away below. The beam of light passes through the stone: bright red fire and crisp facet reflections inside the ruby, a red caustic glow pooling on the black surface beneath. Shallow depth of field, the band falls softly out of focus.
```

**K2, profil oprawy**. Pliki `film-k2-setting-profile-{a,b}…`. Wybrany **A** (c8569731): B pokazywał obrączkę jak leżącą, niespójnie z K0.
```
Macro side profile at eye level: the camera is level with the stone and close, looking at the setting exactly from the side. In the centre of the frame: the ruby in profile with its crown and pavilion, two double claws curling up over the girdle onto the crown, the open gold gallery beneath the stone and the graceful arch of the cathedral shoulder rising to meet it, the first tiny pavé diamonds on the shoulder sparkling. The ruby glows deep red with the light passing through it. Shallow depth of field, the far side of the band soft.
```

**K3, pavé wzdłuż ramienia**. Pliki `film-k3-pave-shoulder-{a,b}…`. Wybrany **B** (2fca085c): rząd diamencików po przekątnej, rubin na środku u góry.
```
Extreme macro gliding along one shoulder: the row of tiny round pavé diamonds in fine gold beads runs from the lower centre of the frame diagonally up toward the ruby at the upper centre. The nearest diamonds are razor sharp, sparkling with tiny white and rainbow glints; the polished gold catches one long warm highlight. The ruby above is a large, soft, out-of-focus deep red glow. Very shallow depth of field.
```

**K4, plan ogólny, pierścionek obrócony**. Pliki `film-k4-wide-turned-{a,b}…`. Wybrany **A** (601b7517): wiązka światła i skala jak w K0.
```
The ring has turned about 60 degrees on the spot, so it is now seen in three-quarter view: the band reads as a narrow ellipse and one shoulder faces the camera. Camera about 15 degrees above the surface. The ring is small and placed in the exact centre of the frame, about one third of the frame height, with wide dark negative space on both sides. The ruby glows red from within and casts a soft red caustic onto the black surface.
```

## 05. Packshoty kolekcji (15.12.2026)

- Model: GPT Image 2.6, xhigh, 2k, 4:5, 2 warianty, referencja: packshot (a76b913c). Ten sam papier, światło i obiektyw co pierścionek.
- Wspólne zakończenie: „Seamless warm greige paper background, soft overhead softbox light with one crisp specular highlight on the gold, subtle soft contact shadow(s), realistic red fire inside the ruby/rubies, sharp focus, macro product photography, 100mm lens, calm and minimal. No text, no logo, no props, no hands.”

**Ember Drops**. Pliki `collection-ember-drops-{a,b}…`. Wybrany **A** (42c52251).
```
Luxury jewellery packshot in exactly the same style, background, light and camera as the reference image. The subject is a pair of drop earrings from the same collection as the reference ring: each earring is a small round white diamond stud in a 18k yellow gold setting, with an oval brilliant-cut ruby, deep pigeon-blood red, hanging below it on a short fine gold link, the ruby held by four double claws exactly like the ring. The pair lies side by side on the paper, slightly apart and parallel, shot from about 40 degrees above, the rubies facing the camera. … no ring.
```

**Ember Pendant**. Pliki `collection-ember-pendant-{a,b}…`. Wybrany **A** (ceccb56b).
```
Luxury jewellery packshot in exactly the same style, background, light and camera as the reference image. The subject is a pendant from the same collection as the reference ring: an oval brilliant-cut ruby, deep pigeon-blood red, held by four double claws in polished 18k yellow gold exactly like the ring, hanging from a small bail set with three tiny round white diamonds, on a fine 18k gold cable chain. The chain lies on the paper in a soft open loop, the pendant at the lower centre of the frame, the ruby facing the camera, shot from about 40 degrees above. … no ring.
```

**Ember Band**. Pliki `collection-ember-band-{a,b}…`. Wybrany **A** (be8233cf): okrąglejsza szyna (oba warianty mają lekko spłaszczony wierzch).
```
Luxury jewellery packshot in exactly the same style, background, light and camera as the reference image. The subject is a band ring from the same collection as the reference ring: a slim polished 18k yellow gold band, its upper half set with a single row of seven small oval rubies, deep pigeon-blood red, laid east-west and held in fine shared gold claws, no centre stone. The band stands upright on the paper, seen from the front and slightly above, camera about 20 degrees above the horizon, the row of rubies across the top facing the camera.
```

## 06. Kampania, bez twarzy (15.12.2026)

- Model: GPT Image 2.6, max, 2k, 2 warianty. Osoby wygenerowane, bez twarzy, bez wizerunku prawdziwych osób.
- Wspólne zakończenie: „Natural skin texture with fine detail, (short almond nails with a sheer nude polish). Shallow depth of field, rich low-key contrast, fine film grain, editorial. No face, no text, no logo, no other jewellery.”

**Dłoń na aksamicie**, 4:5, referencja: packshot. Pliki `campaign-hand-velvet-{a,b}…`. Wybrany **A** (0f447d43).
```
High-jewellery campaign photograph, night. Close-up of a woman's hand resting gracefully on deep oxblood-red silk velvet, fingers relaxed, wearing on the ring finger the exact ring from the reference image: an oval brilliant-cut ruby, deep pigeon-blood red, held by four double claws in polished 18k yellow gold, slim cathedral shoulders with a single row of tiny round white diamonds, a fine plain band. The stone sits level on top of the finger and faces the camera. A single narrow warm-white beam of light from the upper left falls across the hand and passes through the ruby, so the stone glows red from within and throws a small red caustic onto the skin; the rest of the frame sinks into warm-black shadow. 100mm macro lens.
```

**Dłoń przy obojczyku, wisior**, 4:5, referencje: packshot + Ember Pendant A. Pliki `campaign-collarbone-pendant-{a,b}…`. Wybrany **A** (04ab9bf8).
```
High-jewellery campaign photograph, night. A woman in a black silk slip dress with a low open neckline; the crop runs from just below her chin to the middle of her chest, so her face is completely out of frame. Her right hand rests lightly at her collarbone, wearing on the ring finger the exact ring from the first reference image (oval ruby in four double gold claws, slim pavé cathedral shoulders, fine gold band). Around her neck hangs the exact pendant from the second reference image: an oval ruby in four double gold claws below a small diamond-set bail, on a fine 18k gold cable chain, the ruby resting just below the collarbone. A single narrow warm-white beam of light from the upper left catches the collarbone, the hand and both rubies, which glow deep red; the rest falls into warm-black shadow. 85mm lens.
```

**Kolczyk z profilu**, 4:5, referencja: Ember Drops A. Pliki `campaign-earring-profile-{a,b}…`. Wybrany **A** (ce0670d9): B pokazywał fragment policzka.
```
High-jewellery campaign photograph, night. Seen from slightly behind and to the side: a woman's ear, neck and bare shoulder, dark hair swept up into a low smooth knot. Her head is turned away from the camera, so her face is not visible at all; only the ear, the soft line of the jaw in shadow, the long neck and the shoulder are in frame. She wears the exact drop earring from the reference image: a round white diamond stud in 18k yellow gold with an oval brilliant-cut ruby, deep pigeon-blood red, hanging below it in four double gold claws. A single narrow warm-white beam of light from the upper left catches the earring, and the ruby glows red against the skin of her neck, throwing a faint red light onto it; the rest of the frame sinks into warm-black shadow. 100mm lens.
```

**Makro przy świecy**, 3:2, referencja: packshot. Pliki `campaign-candle-macro-{a,b}…`. Wybrany **A** (9e108465).
```
High-jewellery campaign photograph, candlelight. Extreme close-up of a woman's fingers, the hand slightly curled, wearing the exact ring from the reference image: an oval brilliant-cut ruby, deep pigeon-blood red, held by four double claws in polished 18k yellow gold, slim cathedral shoulders with a single row of tiny round white diamonds, a fine plain band. The ring sits in the centre of the frame in sharp focus. Behind the hand a single candle flame burns far out of focus, a large soft amber glow with round bokeh. The candlelight passes through the ruby and scatters small red sparks of light across the skin of the neighbouring finger; the gold glows warm. Everything else falls into deep warm-black darkness. 100mm macro lens, very shallow depth of field, intimate and cinematic.
```

## 07. Kadry startowe pętli (15.12.2026)

- Model: GPT Image 2.6, xhigh, 2k, 16:9, 1 wariant, referencje: packshot + K0 A.

**Iskry w rubinie** (`loop-start-ruby-sparks…`, bc455671)
```
Cinematic night still, 16:9, extreme macro inside the ruby of the ring from the references: the camera is so close that the oval brilliant-cut ruby, deep pigeon-blood red, fills most of the frame. Crisp geometric facets, deep red and crimson planes, a few bright white-hot sparks of light and tiny flashes of orange fire scattered across the facets, one polished 18k gold double claw curling over the edge at the right. The edges of the frame fall off into warm-black darkness. Very shallow depth of field, rich low-key contrast, fine film grain, 100mm macro lens with extension tubes, photoreal, abstract and luxurious. No text, no logo, no hands.
```

**Światło na złocie** (`loop-start-gold-light…`, ece79227)
```
Cinematic night still, 16:9, extreme macro of polished 18k yellow gold: the smooth curve of the plain band of the ring from the references sweeps diagonally across the frame from lower left to upper right, mirror-polished, reflecting a single long soft warm-white highlight in its centre and deep amber tones at its edges. A faint red glow from the ruby, out of frame, tints the far end of the metal. Everything else is warm-black darkness with faint amber bokeh. Very shallow depth of field, rich low-key contrast, fine film grain, 100mm macro lens, photoreal, minimal and luxurious. No text, no logo, no hands, no stones in focus.
```

**Migoczące pavé** (`loop-start-pave-glitter…`, 33651684)
```
Cinematic night still, 16:9, extreme macro of the pavé on the ring from the references: a row of tiny round white diamonds set in fine 18k gold beads runs horizontally across the middle of the frame, seen from slightly above. A few diamonds in the centre are razor sharp and throw tiny white star sparkles and small rainbow flashes; the row melts into soft round bokeh toward both edges. Beneath and above, warm-black darkness with a faint red glow from the ruby out of frame. Very shallow depth of field, rich low-key contrast, fine film grain, 100mm macro lens, photoreal, delicate and luxurious. No text, no logo, no hands.
```

## 08. Próba filmu: ujęcie 1, K0 → K1 (15.12.2026)

- Model: Kling 4.0, image-to-video, 720p, 5 s, 16:9. Pierwsza klatka K0 A, ostatnia K1 A. Job 87722f56.

```
One continuous, slow, perfectly smooth cinematic camera move on a motion-control rig. Start: the wide night shot of the ruby ring standing on black obsidian. The camera glides forward and rises in a single steady arc toward the ring and ends close above the ruby, looking down onto its crown. The ring itself never moves and keeps exactly the same rigid shape: same oval ruby, same four double gold claws, same pavé shoulders, same band. Only the camera moves. As the viewing angle changes, red fire shifts inside the ruby, facet sparkles flicker, highlights travel slowly across the polished gold, and the red caustic glow on the black surface breathes softly. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

## 09. Pętle makro (15.12.2026)

- Model: Kling 4.0, image-to-video, 1080p, 6 s, 16:9. Pierwsza i ostatnia klatka to ten sam kadr startowy (pętla bez cięcia).

**Iskry w rubinie** (199688ea)
```
Seamless looping macro shot. Locked-off camera, almost perfectly still, only a barely perceptible slow drift that returns to its start. A soft light slowly sweeps across the ruby: sparks of white and orange fire ignite on the facets, travel across the stone, flare softly and fade, and the polished gold double claw catches a moving glint. The ruby and the claw stay perfectly rigid, every facet keeps its exact geometry. The last frame matches the first frame exactly. Slow, calm, hypnotic. No cuts, no morphing, no new objects, no text.
```

**Światło na złocie** (4a3de009)
```
Seamless looping macro shot. Locked-off camera, perfectly still. A long soft warm-white highlight glides slowly along the mirror-polished gold band from left to right, the reflections on the metal shift and ripple gently, the amber bokeh in the background shimmers and breathes, and the faint red glow at the far end of the band pulses slowly. The gold band stays perfectly rigid. The last frame matches the first frame exactly. Slow, calm, luxurious. No cuts, no morphing, no new objects, no text.
```

**Migoczące pavé** (31678d35)
```
Seamless looping macro shot. Locked-off camera, perfectly still. As the light shifts very slightly, the tiny diamonds twinkle: small white star sparkles and rainbow flashes pop and fade one after another along the row, the soft bokeh at the edges glimmers, and the red glow behind breathes slowly. The diamonds and gold beads stay perfectly rigid. The last frame matches the first frame exactly. Slow, calm, delicate. No cuts, no morphing, no new objects, no text.
```

## 10. Film finalny, 4 ujęcia (15.12.2026)

- Model: Kling 4.0, image-to-video, 4K, 5 s, 16:9. Każde ujęcie zaczyna się i kończy na wybranej klatce kluczowej, więc styki między ujęciami to te same obrazy.
- Wygenerowane po „tak” Huberta dla próby (pozycja 08).
- Ujęcie 1 (K0 A → K1 A, job 4802f628): prompt jak w próbie 08.

**Ujęcie 2** (K1 A → K2 A, job 0e82f632)
```
One continuous, slow, perfectly smooth cinematic camera move on a motion-control rig. Start: close above the ruby ring, looking down onto the crown of the oval ruby. The camera descends in a single steady arc, moving down and slightly closer until it is level with the stone, ending on a close eye-level view of the setting: the ruby in profile, the double claws curling over its girdle, the open gold gallery and the arches of the cathedral shoulders. The ring itself never moves and keeps exactly the same rigid shape: same oval ruby, same four double gold claws, same pavé shoulders, same band. Only the camera moves. As the viewing angle changes, red fire shifts inside the ruby, facet sparkles flicker, highlights travel slowly across the polished gold, and the red glow on the black obsidian beneath breathes softly. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

**Ujęcie 3** (K2 A → K3 B, job b1732819)
```
One continuous, slow, perfectly smooth cinematic macro camera move on a motion-control rig. Start: a close eye-level view of the ruby ring's setting, the ruby glowing above the gold claws and cathedral shoulders. The camera glides in toward the right shoulder and slides down along it, rotating gently so the shoulder rises diagonally through the frame, ending in an extreme macro of the row of tiny pavé diamonds running up toward the ruby, which melts into a soft out-of-focus red glow above. The ring itself never moves and keeps exactly the same rigid shape: same oval ruby, same double gold claws, same single row of pavé diamonds, same band. Only the camera moves, and the focus pulls smoothly from the ruby to the diamonds. Tiny white and rainbow sparkles flicker on the diamonds, a long warm highlight travels along the polished gold. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

**Ujęcie 4** (K3 B → K4 A, job 8c0a5fb8)
```
One continuous, slow, perfectly smooth cinematic camera move on a motion-control rig. Start: an extreme macro of the pavé diamonds on the ring's shoulder, the ruby a soft red glow above. The camera pulls back and rises in a single steady move, the focus widening, revealing the whole ruby ring standing upright on the black obsidian surface, while the ring slowly turns on the spot by about 60 degrees, as if on a hidden turntable. It ends on a wide night shot: the ring small in the centre of the frame in three-quarter view, the warm beam of light from the upper left, the red caustic glow on the black surface, the soft amber bokeh behind. The ring keeps exactly the same rigid shape throughout: same oval ruby, same four double gold claws, same pavé shoulders, same band. Red fire shifts inside the ruby as it turns, highlights travel across the gold. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

---

# Etap 2: Poprawki 1 (16.12.2026)

Powód: stara K2 A (c8569731) pokazuje obrączkę jak łuk wchodzący w blat; ujęcia 2 i 3 dziedziczą ten błąd (klatki 135–280), a w klatkach 280–320 obrączka obraca się pod nieruchomym kamieniem.

## 11. Nowa klatka kluczowa K2v2, widok z przodu, nisko

- Pliki: `film-k2v2-setting-front-low-{a,b}_gpt-image-2-6_xhigh-2k.webp`
- Model: GPT Image 2.6, xhigh, 2k, 16:9, 2 warianty. Referencje: packshot (a76b913c), K0 A (432926c5), K1 A (4c1671ba).
- Wybrany: **B** (50a866b9): cała obrączka nad blatem z punktem styku i odbiciem, więcej miejsca nad kamieniem niż w A (7299e770).

```
Cinematic night still, 16:9, a later shot of the same jewellery film as the second and third reference images: the same ring, the same polished black obsidian surface, the same warm-black background with soft amber bokeh, the same single warm-white beam of light from the upper left. The ring is exactly the ring from the references: an oval brilliant-cut ruby, deep pigeon-blood red, held by four double claws in polished 18k yellow gold, slim cathedral shoulders with a single row of tiny round white diamonds, a fine plain round band; the stone sits level, table facing straight up. Close macro of the setting, seen from the front, exactly like the third reference but with the camera lowered to about 8 degrees above the surface and moved closer. The ring stands upright on its band and does not move: the complete round band is visible from top to bottom, a full unbroken gold circle, and its lowest point rests on the surface with a single small contact point. The whole band stays above the surface, nothing sinks into it. Directly beneath, the polished black surface shows a clean mirror reflection of the band and the ruby. The ruby and its four double claws sit at the top centre of the frame, the open gold gallery under the stone and the cathedral shoulders with pave clearly visible, the ring filling about two thirds of the frame height. The ruby glows deep red with the light passing through it and casts a soft red caustic glow onto the surface inside the band. Low-key, rich contrast, fine film grain, 100mm macro lens look, photoreal. No text, no logo, no hands, no other objects.
```

## 12. Próba 720p, ujęcie 2 (K1 A → K2v2 B), job 660c2ed3

- Model: Kling 4.0, image-to-video, 720p, 5 s, 16:9.

```
One continuous, slow, perfectly smooth cinematic camera move on a motion-control rig. The ruby ring stands completely still, upright on its band on the polished black obsidian surface; only the camera moves. Start: close and slightly above the ring, looking at the crown of the oval ruby in its four double gold claws. The camera descends in a single steady arc and pulls back a little, ending low, about 8 degrees above the surface, on a front view of the setting with the whole ring in frame. The ruby, claws, shoulders and band are one rigid solid object: the band never slides, bends or rotates relative to the stone. The complete round band stays a full unbroken gold circle at all times, its lowest point resting on the surface, always above the surface, never sinking into it, with a clean mirror reflection beneath. Red fire shifts inside the ruby as the angle changes, highlights travel slowly across the gold, the red caustic glow on the surface breathes softly. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

## 13. Próba 720p, ujęcie 3 (K2v2 B → K3 B), job 617108ff

- Model: Kling 4.0, image-to-video, 720p, 5 s, 16:9.

```
One continuous, slow, perfectly smooth cinematic macro camera move on a motion-control rig. The ruby ring stands completely still, upright on its band on the polished black obsidian surface; only the camera moves. Start: a low front view of the whole ring, the full round band resting on the surface with its mirror reflection. The camera glides in toward the left shoulder and rises slightly, rotating gently so the shoulder runs diagonally up through the frame, ending in an extreme macro of the row of tiny pave diamonds leading up to the ruby, which melts into a soft out-of-focus red glow above. The ruby, claws, shoulders and band are one rigid solid object: the band never slides, bends or rotates relative to the stone, and while the surface is in frame the band stays above it with its reflection, never sinking into it. The focus pulls smoothly from the ruby to the diamonds; tiny white and rainbow sparkles flicker on the diamonds, a long warm highlight travels along the polished gold. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

## 14. Druga próba 720p, ujęcie 3 (K2v2 B → K3 B), job 63300c7f

- Model: Kling 4.0, image-to-video, 720p, 5 s, 16:9. Zmiana względem 13: zdanie o gładkiej obrączce bez dziurek.
- Nie idzie na stronę: K3 B nie przechodzi listy kontrolnej (`docs/PIERSCIONEK-WZORZEC.md`).

```
One continuous, slow, perfectly smooth cinematic macro camera move on a motion-control rig. The ruby ring stands completely still, upright on its band on the polished black obsidian surface; only the camera moves. Start: a low front view of the whole ring, the full round band resting on the surface with its mirror reflection. The camera glides in toward the left shoulder and rises slightly, rotating gently so the shoulder runs diagonally up through the frame, ending in an extreme macro of the row of tiny pave diamonds leading up to the ruby, which melts into a soft out-of-focus red glow above. The ruby, claws, shoulders and band are one rigid solid object: the band never slides, bends or rotates relative to the stone, and while the surface is in frame the band stays above it with its reflection, never sinking into it. Below the pave the plain band is a smooth, continuous, mirror-polished gold surface on both sides: no holes, no dark dots, no engraving, no extra stones, no seams. The focus pulls smoothly from the ruby to the diamonds; tiny white and rainbow sparkles flicker on the diamonds, a long warm highlight travels along the polished gold. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

## 15. Edycje K1, K2, K3 z packshotem jako wzorem budowy

- Model: GPT Image 2.6, xhigh, 2k, 16:9, po 2 warianty. Referencje: 1. packshot (a76b913c), 2. K0 A (432926c5, scena nocna).
- Pliki: `film-k1v2-edit-front-high-{a,b}`, `film-k2v3-edit-front-low-{a,b}`, `film-k3v2-edit-pave-shoulder-{a,b}` (`_gpt-image-2-6_xhigh-2k.webp`).
- Wynik listy kontrolnej: K2 A i K3 A zgodne (wybrane). K1 A i B mają zgodną budowę, ale kamera nie poszła w górę: wyszedł znów widok z przodu, więc K1 do poprawki.

**K1** (jobs 3f536df6, 4b85ce25)
```
Edit. Keep the exact ring from the first reference image: the same ring, identical construction, only the camera angle and the scene change. Place it in the night scene of the second reference image: the same polished black obsidian surface, the same warm-black background with soft amber bokeh, the same single warm-white beam of light from the upper left. Ring construction, exactly as in the first reference: an oval ruby with its long axis horizontal, table level and facing up, centred directly above the middle of the band, its width about 45 percent of the band's outer diameter; four double gold claws at the four corners of the oval curling over the girdle; the claws rise from one horizontal gold rail under the girdle; cathedral shoulders that each split into an upper rail set with a single row of about twelve tiny equal round white diamonds in gold beads, meeting the rail beside the claws, and a lower plain arch passing under the basket, with an open triangular window between them; a thin plain round polished band. Camera: close macro from above and in front, about 40 degrees above the surface, looking down at the crown of the ruby; the ruby in the centre of the frame filling about 40 percent of the frame height, both shoulders with their pave visible, the front of the band below. The ring stands upright and still on its band, nothing sinks into the surface. The beam passes through the ruby, red fire inside, a soft red caustic glow on the black surface. Low-key, rich contrast, fine film grain, 100mm macro lens look, photoreal. No text, no logo, no hands, no other objects.
```

**K2** (jobs f21a52c3, 718afdf3)
```
Edit. Keep the exact ring from the first reference image: the same ring, identical construction, only the camera angle and the scene change. Place it in the night scene of the second reference image: the same polished black obsidian surface, the same warm-black background with soft amber bokeh, the same single warm-white beam of light from the upper left. Ring construction, exactly as in the first reference: an oval ruby with its long axis horizontal, table level and facing up, centred directly above the middle of the band, its width about 45 percent of the band's outer diameter; four double gold claws at the four corners of the oval curling over the girdle; the claws rise from one horizontal gold rail under the girdle; cathedral shoulders that each split into an upper rail set with a single row of about twelve tiny equal round white diamonds in gold beads, meeting the rail beside the claws, and a lower plain arch passing under the basket, with an open triangular window between them; a thin plain round polished band. Camera: seen from the front like the first reference, lowered to about 8 degrees above the surface and close; the whole ring in frame, filling about two thirds of the frame height, the ruby and claws at the top centre. The complete round band is a full unbroken circle whose lowest point rests on the surface with a single contact point; the whole band stays above the surface, with a clean mirror reflection beneath. The ruby glows red and casts a soft red caustic glow on the surface inside the band. Low-key, rich contrast, fine film grain, 100mm macro lens look, photoreal. No text, no logo, no hands, no other objects.
```

**K3** (jobs 1b52b555, 3714be43)
```
Edit. Keep the exact ring from the first reference image: the same ring, identical construction, only the camera angle and the scene change. Place it in the night scene of the second reference image: the same warm-black background with soft amber bokeh, the same single warm-white beam of light from the upper left. Ring construction, exactly as in the first reference: an oval ruby with its long axis horizontal, table level and facing up, centred directly above the middle of the band; four double gold claws at the four corners of the oval curling over the girdle; the claws rise from one horizontal gold rail under the girdle; cathedral shoulders that each split into an upper rail set with a single row of about twelve tiny equal round white diamonds in gold beads, and a lower plain arch passing under the basket, with an open triangular window between them; the upper pave rail meets the gold rail beside the double claw, it does not turn into a claw; a thin plain round polished band. Camera: extreme macro close to the ring's left shoulder, slightly from the front and above, so the pave rail runs diagonally from the lower left of the frame up to the setting at the upper centre. The nearest tiny diamonds are razor sharp with white and rainbow glints, all the same small size; the double claw, the gold rail and the open window beside it are readable; the ruby sits above and slightly behind the claw exactly where the first reference places it, a large soft out-of-focus deep red glow. Very shallow depth of field, the far side of the band soft. Low-key, rich contrast, fine film grain, 100mm macro lens look, photoreal. No text, no logo, no hands, no other objects.
```

## 16. Nowe K1 i K4 z packshotem jako wzorem (po „tak” Huberta)

- Model: GPT Image 2.6, xhigh, 2k, 16:9, po 2 warianty. Referencje: 1. packshot (a76b913c, budowa), 2. K0 A (432926c5, scena), 3. stara klatka tylko jako wzór kąta kamery (K1: 4c1671ba, K4: 601b7517).
- Pliki: `film-k1v3-edit-stone-high-{a,b}`, `film-k4v2-edit-wide-turned-{a,b}` (`_gpt-image-2-6_xhigh-2k.webp`).
- Wynik: K1 B (e3387ba2) wybrana, budowa zgodna, kamera ok. 30° nad blatem (model nie dał widoku z samej góry). K4 A (5c32aae3) wybrana, budowa zgodna, pierścionek na środku kadru.

**K1** (jobs 3a0b14ad, e3387ba2)
```
Edit. Keep the exact ring from the first reference image: the same ring, identical construction, only the camera angle and the scene change. The third reference image shows only the camera angle and framing to copy; ignore the ring in it, its ruby and pave are the wrong size. Place it in the night scene of the second reference image: the same polished black obsidian surface, the same warm-black background with soft amber bokeh, the same single warm-white beam of light from the upper left. Ring construction, exactly as in the first reference: an oval ruby with its long axis horizontal, table level and facing up, centred directly above the middle of the band, its width about 45 percent of the band's outer diameter; four double gold claws at the four corners of the oval curling over the girdle; the claws rise from one horizontal gold rail under the girdle; cathedral shoulders that each split into an upper rail set with a single row of about twelve tiny equal round white diamonds in gold beads, meeting the rail beside the claws, and a lower plain arch passing under the basket, with an open triangular window between them; a thin plain round polished band. Camera: exactly the angle and framing of the third reference image: high above the ring and in front of it, about 50 degrees above the surface, looking down onto the table of the ruby, so the oval ruby reads as a wide horizontal oval seen almost from the top with all four double claws visible at its corners, both pave shoulders running away to the left and right, and the band seen as a flat ellipse below the stone resting on the surface. The ruby in the centre of the frame, its width about one third of the frame width. The ring stands upright and still on its band, nothing sinks into the surface. The beam passes through the ruby, red fire inside, a soft red caustic glow on the black surface inside the band. Low-key, rich contrast, fine film grain, 100mm macro lens look, photoreal. No text, no logo, no hands, no other objects.
```

**K4** (jobs 5c32aae3, 3a3bee58)
```
Edit. Keep the exact ring from the first reference image: the same ring, identical construction, only the camera angle and the scene change. The third reference image shows only the camera angle and framing to copy; ignore the ring in it, its ruby and pave are the wrong size. Place it in the night scene of the second reference image: the same polished black obsidian surface, the same warm-black background with soft amber bokeh, the same single warm-white beam of light from the upper left. Ring construction, exactly as in the first reference: an oval ruby with its long axis horizontal, table level and facing up, centred directly above the middle of the band, its width about 45 percent of the band's outer diameter; four double gold claws at the four corners of the oval curling over the girdle; the claws rise from one horizontal gold rail under the girdle; cathedral shoulders that each split into an upper rail set with a single row of about twelve tiny equal round white diamonds in gold beads, meeting the rail beside the claws, and a lower plain arch passing under the basket, with an open triangular window between them; a thin plain round polished band. Camera: exactly the angle and framing of the third reference image: a wide closing night shot, camera about 15 degrees above the surface. The ring has turned about 60 degrees on the spot, so it is seen in three-quarter view: the band reads as a narrow ellipse and one pave shoulder faces the camera. The ring is small and placed in the exact centre of the frame, about one third of the frame height, with wide dark negative space on both sides. The whole band stays above the surface with a single contact point and a clean reflection beneath. The ruby glows red from within and casts a soft red caustic onto the black surface. Low-key, rich contrast, fine film grain, 100mm macro lens look, photoreal. No text, no logo, no hands, no other objects.
```

## 17. Próby 720p wszystkich 4 ujęć z nowych klatek

- Model: Kling 4.0, image-to-video, 720p, 5 s, 16:9. Klatki: K0 A → K1 B → K2 A (f21a52c3) → K3 A (1b52b555) → K4 A.

**Ujęcie 1 (K0 A → K1 B)**, job 6b6a1a46
```
One continuous, slow, perfectly smooth cinematic camera move on a motion-control rig. Start: a wide night shot, the ruby ring small in the centre of the frame, seen from the front at a low angle. The camera glides forward toward the ring and rises steadily, ending close and above the ring, about 30 degrees above the surface, the ruby crown and both pave shoulders in the centre of the frame, the band an ellipse below. The ruby ring stands completely still, upright on its band on the polished black obsidian surface; only the camera moves. The ring keeps exactly the same rigid shape in every frame: the same oval ruby, the same four double gold claws on one gold rail, the same cathedral shoulders with one row of tiny equal pave diamonds and an open window under them, the same thin plain smooth band, whole and above the surface. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

**Ujęcie 2 (K1 B → K2 A)**, job 2552807f
```
One continuous, slow, perfectly smooth cinematic camera move on a motion-control rig. Start: close and above the ring, about 30 degrees above the surface, looking at the crown of the oval ruby and both pave shoulders. The camera descends smoothly and moves slightly closer, ending at a low front view about 5 degrees above the surface: the whole round band a full circle resting on the surface with its mirror reflection, the ruby and the double claws at the top centre. The ruby ring stands completely still, upright on its band on the polished black obsidian surface; only the camera moves. The ring keeps exactly the same rigid shape in every frame: the same oval ruby, the same four double gold claws on one gold rail, the same cathedral shoulders with one row of tiny equal pave diamonds and an open window under them, the same thin plain smooth band, whole and above the surface. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

**Ujęcie 3 (K2 A → K3 A)**, job cfe5b45e
```
One continuous, slow, perfectly smooth cinematic macro camera move on a motion-control rig. Start: a low front view of the whole ring, the full round band resting on the surface with its reflection. The camera moves in close and arcs slightly to the left and up toward the ring's left shoulder, ending in an extreme macro of that shoulder: the pave rail runs diagonally from the lower left up to the setting at the upper centre, the nearest tiny diamonds razor sharp, the double claw, the gold rail and the open window beside it readable, the ruby above, the far side of the band soft. The ruby ring stands completely still, upright on its band on the polished black obsidian surface; only the camera moves. The ring keeps exactly the same rigid shape in every frame: the same oval ruby, the same four double gold claws on one gold rail, the same cathedral shoulders with one row of tiny equal pave diamonds and an open window under them, the same thin plain smooth band with no holes, dots or extra stones. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

**Ujęcie 4 (K3 A → K4 A)**, job e06f1654
```
One continuous, slow, perfectly smooth cinematic camera move on a motion-control rig. Start: an extreme macro of the ring's left pave shoulder, the ruby above. The camera pulls back and orbits about 60 degrees around the still ring in one steady move, the focus widening, ending on a wide night shot: the ring small in the centre of the frame in three-quarter view, the band a narrow ellipse, the warm beam of light from the upper left, the red caustic glow on the black surface, the soft amber bokeh behind. The ruby ring stands completely still, upright on its band on the polished black obsidian surface; only the camera moves. The ring keeps exactly the same rigid shape in every frame: the same oval ruby, the same four double gold claws on one gold rail, the same cathedral shoulders with one row of tiny equal pave diamonds and an open window under them, the same thin plain smooth band, whole and above the surface. Constant speed, no cuts, no zoom pumping, no shaking, no morphing, no new objects, no text.
```

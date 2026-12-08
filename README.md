# CSS Düzen Atölyesi / CSS Layout Workshop

[![CI](https://github.com/aysecetin/css-duzen-atolyesi/actions/workflows/ci.yml/badge.svg)](https://github.com/aysecetin/css-duzen-atolyesi/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-31-brightgreen)

**An interactive playground for Flexbox and Grid, in Turkish.** Change a property, watch the boxes move, copy the CSS. Click a box to tweak one item on its own.

**[Live demo](https://aysecetin.github.io/css-duzen-atolyesi/)** · *[Türkçe açıklama aşağıda](#türkçe)*

<p align="center"><img src="docs/screenshot.png" width="760" alt="The workshop: a row of five colored boxes in a dashed preview, the generated CSS below it, and flex-direction, flex-wrap and justify-content controls on the left"></p>

Most Flexbox and Grid references are either a wall of property names or a game with a fixed goal. This is neither: it is a sandbox where every control explains what the current value does, in plain Turkish, and the code on screen is exactly what you would paste into a stylesheet. It is the interactive companion to my Medium writing on CSS layout ([profile](https://medium.com/@aysecetin)). React 19, TypeScript, Vite, Vitest. No runtime dependencies besides React.

## How to use it

Nothing to install: open the [live demo](https://aysecetin.github.io/css-duzen-atolyesi/). The interface is in Turkish, so button names are given as they appear on screen.

The workshop has three tabs.

**Alıştırma** (practice). New to CSS layout? Start here: a path of eight short stages, Flexbox first, then Grid. Each stage shows only the setting you need, right under the step. Finishing one unlocks the next, and your progress stays in your browser.

**Flexbox** and **Grid** (free play), with all settings and presets:

1. **Start from a preset** in the *Hazır düzenler* row, or change the container controls yourself.
2. **Change one property at a time** and watch the preview. The sentence under the control says what the value does.
3. **Click a box** to edit that item alone. Its controls are under *Seçili öğe*, below the CSS. *Öğe sayısı* adds or removes boxes.
4. **Copy the CSS** with *Kopyala*. *Sıfırla* returns the tab to its starting state.

For example, to build a page layout: open Grid, choose *Sayfa iskeleti*, then edit the drawing in `grid-template-areas`.

## Practice tab (Alıştırma)

A path of eight short stages. Each one sets up a starting layout, gives a task, shows only the setting you need and tells you why it worked. Finishing a stage unlocks the next; progress stays in your browser.

<p align="center">
  <img src="docs/alistirma-harita.png" width="420" alt="The practice path: two stages completed, the third open, the rest locked">
</p>

**Stage 1, centering a box.** Task: set `justify-content` and `align-items` to `center`. Before (left), the box sits at the left edge and fills the height. After (right), it is in the middle both ways.

<p align="center">
  <img src="docs/etap1-once.png" width="378" alt="Stage 1 at the start: one tall box at the left edge">
  <img src="docs/etap1-sonra.png" width="378" alt="Stage 1 solved: the box is centered and the success message is shown">
</p>

**Stage 2, a menu bar.** Task: `justify-content: space-between`, `align-items: center`, then raise `gap`. Before, four boxes are stuck together on the left. After, the first and last touch the edges and all are vertically centered.

<p align="center">
  <img src="docs/etap2-once.png" width="378" alt="Stage 2 at the start: four boxes side by side on the left">
  <img src="docs/etap2-sonra.png" width="378" alt="Stage 2 solved: four boxes spread across the width and centered vertically">
</p>

| Stage | Task | What you do | What changes on screen |
|---|---|---|---|
| 1 | Center a box | `justify-content` and `align-items`: `center` | The box moves to the middle, first across, then down |
| 2 | Build a menu bar | `space-between`, `center`, raise `gap` | Boxes spread to both ends and line up in the middle |
| 3 | Wrap to a new row | `flex-wrap: wrap` | Squeezed boxes regain their width and the extra ones drop down |
| 4 | Change direction | `flex-direction: column` | Boxes stack and are now centered vertically |
| 5 | Three equal columns | `grid-template-columns: repeat(3, 1fr)` | A narrow and a wide column become three equal ones |
| 6 | Cards that fit the screen | `auto-fill` with `minmax`, then narrow the preview | The number of columns drops as space shrinks |
| 7 | Fill the hole | `grid-auto-flow: dense` | Box 4 jumps into the empty cell |
| 8 | Leave a cell empty | Replace the first `footer` in the last row with `.` | The space under the menu becomes empty |

## What you can do

- **Flexbox:** `flex-direction`, `flex-wrap`, `justify-content`, `align-items`, `align-content`, `gap` on the container. `order`, `flex-grow`, `flex-shrink`, `flex-basis`, `align-self` on the selected item.
- **Grid:** `grid-template-columns`, `grid-template-rows`, `grid-template-areas`, `row-gap`, `column-gap`, `justify-items`, `align-items`, `justify-content`, `align-content`, `grid-auto-flow` on the container. `grid-area`, placement by line number or name, column span, row span, `justify-self`, `align-self` on the selected item.
- **See `subgrid` work:** choose the *Kart hizalama (subgrid)* preset and tick `subgrid`. The title, text and button rows of the cards line up, and the CSS shows the two lines that do it.
- **Follow eight staged exercises** in the practice tab, with instant feedback.
- **Narrow the preview** with a slider to see how a layout adapts.
- **Pick a color theme** (three, each with light and dark); the choice stays in your browser.
- **Read each value.** Under every control a sentence says what the selected value does, for example `space-around`: *each item gets equal space on both sides, so edge gaps are half the gaps between items*.
- **Get told when a property does nothing.** `align-content` with `flex-wrap: nowrap`, or `justify-content` on a grid whose columns are all `1fr`, have no visible effect. The tool says so and tells you what to change, because that moment confuses almost every beginner.
- **Copy real CSS.** Only values that differ from the default are written. Equal `row-gap` and `column-gap` collapse into one `gap`. Per-item changes come out as `.item:nth-child(n)` rules.
- **Start from a preset** (centering, a nav bar, wrapping rows, a card grid, a two-column layout, a page skeleton for wide and narrow screens, named grid lines, card alignment with subgrid) and change it from there.
- **Type your own track lists and layouts** such as `repeat(auto-fill, minmax(100px, 1fr))`, or draw a page with `grid-template-areas`. Invalid values are rejected and the last valid one stays. For a broken area drawing the tool also says why: a non-rectangular area, uneven rows or a missing quote.

## Color themes

Three themes, each with a light and a dark version that follows your device. The one above is the default, *Mor-pembe* (light). Below, *Gece mavisi* and *Turkuaz* in dark mode, on the Grid tab.

<p align="center">
  <img src="docs/screenshot-mavi.png" width="378" alt="Night blue theme: a page layout with header, nav, main and footer areas and the matching grid-template-areas code">
  <img src="docs/screenshot-turkuaz.png" width="378" alt="Turquoise theme: eight cards in an auto-fill grid and the matching CSS">
</p>

## How it is built

Every control is described once, as data, in [`src/spec.ts`](src/spec.ts): property name, default, options with their Turkish explanations, and an optional hint function. The interface ([`src/Playground.tsx`](src/Playground.tsx), [`src/Learn.tsx`](src/Learn.tsx), [`src/Controls.tsx`](src/Controls.tsx)) renders whatever the spec lists, [`src/css.ts`](src/css.ts) turns values into declarations, [`src/areas.ts`](src/areas.ts) explains why an area drawing is invalid, and [`src/exercises.ts`](src/exercises.ts) holds the exercises. Adding a property means adding one object.

The preview applies the generated declarations as inline styles, so the **browser's own layout engine** does the work. Nothing is simulated, which is why what you see is what real CSS does.

## Decisions and limitations

- **The code panel and the preview share one source.** Both come from the same `containerDecls` / `itemDecls` functions, so the shown CSS cannot drift from what is drawn. Tests cover the output format.
- **Defaults are left out.** `align-items: stretch` is the default behaviour, so it is not written. This keeps the snippet short and shows only what you changed.
- **Validation is `CSS.supports`.** It tells you if a value is valid CSS, not if it makes sense. `grid-template-columns: 1px` is valid and useless.
- **Subgrid is only partly covered:** rows only, in the card preset; there is no column subgrid. Per-item controls are hidden in that preset.
- **Not covered yet:** the `flex` shorthand (the tool writes longhands on purpose, they are easier to learn from), and per-item widths and heights. Items get a fixed minimum height so alignment is visible.
- **Accessibility:** controls are real radio groups, ranges and inputs with labels. The preview boxes are buttons with `aria-pressed`. Tabs follow the tablist pattern with arrow-key switching. I have not yet tested it systematically with a keyboard or a screen reader.

## Run it locally

```bash
npm install
npm run dev      # development server
npm test         # CSS generation, area validation and exercise tests (31)
npm run build    # type-check and production build
```

Every push to `main` runs the tests and deploys the site to GitHub Pages ([`deploy.yml`](.github/workflows/deploy.yml)).

---

## Türkçe

**Flexbox ve Grid için Türkçe, interaktif bir oyun alanı.** Bir özelliği değiştirin, kutuların nasıl hareket ettiğini izleyin, hazır CSS'i kopyalayın. Bir kutuya tıklayarak yalnızca o öğenin ayarlarını da değiştirebilirsiniz.

Flexbox ve Grid kaynaklarının çoğu ya uzun bir özellik listesi ya da hedefi sabit bir oyun. Bu ikisi de değil: her kontrolün altında seçili değerin ne yaptığı sade Türkçeyle yazılı, ekrandaki kod da stil dosyanıza olduğu gibi yapıştırabileceğiniz koddur. [Medium'daki CSS yazılarımın](https://medium.com/@aysecetin) interaktif eşlikçisi olarak yaptım. Yığın: React 19, TypeScript, Vite ve Vitest. React dışında çalışma zamanı bağımlılığı yok.

### Nasıl kullanılır

Kurulum gerekmez, [canlı demoyu](https://aysecetin.github.io/css-duzen-atolyesi/) açın.

Atölyede üç sekme var.

**Alıştırma.** CSS düzenine yeniyseniz buradan başlayın: önce Flexbox, sonra Grid olmak üzere sekiz kısa etaplık bir yol. Her etapta yalnızca gereken ayar, adımın hemen altında görünür. Bir etabı bitirince sıradaki açılır; ilerleme tarayıcınızda saklanır.

**Flexbox** ve **Grid.** Bütün ayarlar ve hazır düzenlerle serbest deneme:

1. **"Hazır düzenler" satırından bir örnekle başlayın** ya da kapsayıcı ayarlarını kendiniz değiştirin.
2. **Her seferinde tek bir özelliği değiştirin** ve önizlemeyi izleyin. Kontrolün altındaki cümle o değerin ne yaptığını söyler.
3. **Bir kutuya tıklayarak** yalnızca o öğeyi ayarlayın. Ayarları CSS'in altındaki "Seçili öğe" bölümündedir. "Öğe sayısı" ile kutu ekleyip çıkarabilirsiniz.
4. **"Kopyala" ile CSS'i alın.** "Sıfırla" sekmeyi başlangıç haline döndürür.

Örneğin sayfa düzeni kurmak için: Grid sekmesini açın, "Sayfa iskeleti"ni seçin, sonra `grid-template-areas` kutusundaki çizimi değiştirin.

### Alıştırma sekmesi

Sekiz kısa etaplık bir yol. Her etap başlangıç düzenini kurar, bir görev verir, yalnızca gereken ayarı gösterir ve neden olduğunu anlatır. Bir etabı bitirince sıradaki açılır; ilerleme tarayıcınızda saklanır.

<p align="center">
  <img src="docs/alistirma-harita.png" width="420" alt="Alıştırma yolu: iki etap tamamlanmış, üçüncüsü açık, diğerleri kilitli">
</p>

**Etap 1, kutuyu ortala.** Görev: `justify-content` ve `align-items` ayarlarını `center` yapmak. Önce (solda) kutu sol kenarda ve alanın boyunu dolduruyor. Sonra (sağda) hem yatayda hem dikeyde ortada.

<p align="center">
  <img src="docs/etap1-once.png" width="378" alt="Etap 1 başlangıcı: sol kenarda uzun tek kutu">
  <img src="docs/etap1-sonra.png" width="378" alt="Etap 1 çözülmüş: kutu ortada ve başarı mesajı görünüyor">
</p>

**Etap 2, menü çubuğu kur.** Görev: `justify-content: space-between`, `align-items: center`, sonra `gap` sürgüsünü artırmak. Önce dört kutu solda bitişik. Sonra ilk ve son kutu kenarlara yaslanıyor, hepsi dikeyde ortada.

<p align="center">
  <img src="docs/etap2-once.png" width="378" alt="Etap 2 başlangıcı: solda yan yana dört kutu">
  <img src="docs/etap2-sonra.png" width="378" alt="Etap 2 çözülmüş: dört kutu genişliğe yayılmış ve dikeyde ortalanmış">
</p>

| Etap | Görev | Ne yapılıyor | Görünümde ne değişiyor |
|---|---|---|---|
| 1 | Kutuyu ortala | `justify-content` ve `align-items`: `center` | Kutu önce yatayda, sonra dikeyde ortaya gelir |
| 2 | Menü çubuğu kur | `space-between`, `center`, `gap` artır | Kutular iki uca yayılır ve ortada hizalanır |
| 3 | Alt satıra geçir | `flex-wrap: wrap` | Sıkışan kutular genişliğine döner, fazlası alta iner |
| 4 | Yönü değiştir | `flex-direction: column` | Kutular alt alta dizilir ve dikeyde ortalanır |
| 5 | Üç eşit sütun | `grid-template-columns: repeat(3, 1fr)` | Dar ve geniş iki sütun, üç eşit sütun olur |
| 6 | Ekrana uyan kartlar | `auto-fill` ve `minmax`, sonra önizlemeyi daralt | Alan daraldıkça sütun sayısı azalır |
| 7 | Boşluğu doldur | `grid-auto-flow: dense` | 4 numaralı kutu boş hücreye geçer |
| 8 | Boş hücre bırak | Son satırdaki ilk `footer` yerine `.` | Menünün altı boş kalır |

### Neler yapabilirsiniz

- **Flexbox:** Kapsayıcıda `flex-direction`, `flex-wrap`, `justify-content`, `align-items`, `align-content`, `gap`. Seçili öğede `order`, `flex-grow`, `flex-shrink`, `flex-basis`, `align-self`.
- **Grid:** Kapsayıcıda `grid-template-columns`, `grid-template-rows`, `grid-template-areas`, `row-gap`, `column-gap`, `justify-items`, `align-items`, `justify-content`, `align-content`, `grid-auto-flow`. Seçili öğede `grid-area`, çizgi numarası ya da adıyla yerleştirme, sütun ve satır kaplama (span), `justify-self`, `align-self`.
- **`subgrid`i görün:** "Kart hizalama (subgrid)" hazır düzenini seçip `subgrid` kutusunu işaretleyin. Kartların başlık, metin ve düğme satırları hizalanır, CSS de bunu yapan iki satırı gösterir.
- **Alıştırmaları yapın:** alıştırma sekmesinde sekiz etap, anında geri bildirimle.
- **Önizlemeyi daraltın:** bir sürgüyle düzenin nasıl uyum sağladığını görün.
- **Renk teması seçin:** üç tema, her biri açık ve koyu. Seçim tarayıcınızda saklanır.
- **Her değerin ne yaptığını okuyun.** Her kontrolün altında seçili değerin açıklaması görünür. Örneğin `space-around`: *her öğenin iki yanına eşit boşluk gelir, kenar boşlukları aralardakinin yarısı kadardır*.
- **Bir özellik hiçbir şey yapmadığında uyarı alın.** `flex-wrap: nowrap` iken `align-content`, ya da tüm sütunları `1fr` olan bir gridde `justify-content` görünür bir etki yapmaz. Araç bunu söyler ve neyi değiştirmeniz gerektiğini gösterir. Yeni başlayanların neredeyse hepsini şaşırtan an budur.
- **Gerçek CSS'i kopyalayın.** Yalnızca varsayılandan farklı değerler yazılır. Eşit `row-gap` ve `column-gap` tek `gap` olur. Öğe ayarları `.item:nth-child(n)` kuralları olarak çıkar.
- **Hazır bir düzenden başlayın:** ortalama, menü çubuğu, satır sonunda alta geçen satırlar, kart ızgarası, iki sütun, geniş ve dar ekran için sayfa iskeleti, adlandırılmış çizgiler, subgrid ile kart hizalama. Sonra istediğiniz gibi değiştirin.
- **Kendi sütun listenizi ve düzeninizi yazın**, örneğin `repeat(auto-fill, minmax(100px, 1fr))` ya da `grid-template-areas` ile bir sayfa çizimi. Geçersiz değerler reddedilir, son geçerli değer kalır. Bozuk bir alan çiziminde araç nedenini de söyler: dikdörtgen olmayan alan, eşit olmayan satırlar ya da unutulan tırnak.

### Renk temaları

Üç tema var, her birinin cihaz ayarına uyan açık ve koyu hali bulunuyor. Yukarıdaki görsel varsayılan tema olan Mor-pembe (açık). Aşağıda Grid sekmesinde, koyu modda Gece mavisi ve Turkuaz.

<p align="center">
  <img src="docs/screenshot-mavi.png" width="378" alt="Gece mavisi teması: header, nav, main ve footer alanlarından oluşan sayfa düzeni ve grid-template-areas kodu">
  <img src="docs/screenshot-turkuaz.png" width="378" alt="Turkuaz teması: auto-fill ızgarasında sekiz kart ve CSS kodu">
</p>

### Nasıl yapıldı

Her kontrol bir kez, veri olarak [`src/spec.ts`](src/spec.ts) dosyasında tanımlıdır: özellik adı, varsayılan değer, Türkçe açıklamalı seçenekler ve isteğe bağlı bir uyarı fonksiyonu. Arayüz ([`src/Playground.tsx`](src/Playground.tsx), [`src/Learn.tsx`](src/Learn.tsx), [`src/Controls.tsx`](src/Controls.tsx)) spec'te ne varsa onu çizer, [`src/css.ts`](src/css.ts) değerleri CSS bildirimlerine çevirir, [`src/areas.ts`](src/areas.ts) bir alan çiziminin neden geçersiz olduğunu açıklar, alıştırmalar da [`src/exercises.ts`](src/exercises.ts) dosyasındadır. Yeni bir özellik eklemek, tek bir nesne eklemek demektir.

Önizleme, üretilen bildirimleri satır içi stil olarak uygular, yani işi **tarayıcının kendi yerleşim motoru** yapar. Hiçbir şey taklit edilmez. Gördüğünüz, gerçek CSS'in yaptığıdır.

### Kararlar ve sınırlar

- **Kod paneli ile önizleme aynı kaynaktan beslenir.** İkisi de aynı `containerDecls` / `itemDecls` fonksiyonlarından çıkar, yani gösterilen CSS çizilenden ayrışamaz. Çıktı biçimi testlerle korunuyor.
- **Varsayılanlar yazılmaz.** `align-items: stretch` varsayılan davranıştır, bu yüzden koda girmez. Parça kısa kalır ve yalnızca değiştirdiğinizi gösterir.
- **Doğrulama `CSS.supports` ile yapılır.** Değerin geçerli CSS olup olmadığını söyler, anlamlı olup olmadığını söylemez. `grid-template-columns: 1px` geçerlidir ve işe yaramaz.
- **Subgrid kısmen var:** yalnızca satır yönünde, kart düzeninde; sütun subgrid yok. O düzende öğe ayarları gizlenir.
- **Henüz yok:** `flex` kısaltması (araç bilerek ayrı özellikleri yazar, onlardan öğrenmek daha kolay) ve öğe başına genişlik/yükseklik. Hizalama görünsün diye öğelere sabit bir en küçük yükseklik verilir.
- **Erişilebilirlik:** Kontroller etiketli gerçek radyo grupları, kaydırıcılar ve giriş alanlarıdır. Önizleme kutuları `aria-pressed` taşıyan düğmelerdir. Sekmeler tablist düzenini izler ve ok tuşlarıyla geçilir. Klavye ve ekran okuyucu kullanımını henüz sistematik olarak denemedim.

### Yerelde çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu
npm test         # CSS üretimi, alan doğrulama ve alıştırma testleri (31)
npm run build    # tip denetimi ve üretim derlemesi
```

`main`'e her gönderimde testler çalışır ve site GitHub Pages'e yayınlanır ([`deploy.yml`](.github/workflows/deploy.yml)).

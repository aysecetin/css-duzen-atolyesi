// Atölyedeki tüm kontrollerin tanımı. Arayüz ve CSS üretimi bu veriden beslenir.

import { areasError } from './areas'

export type Mode = 'flex' | 'grid'
export type Values = Record<string, string>

export interface Option {
  value: string
  note: string // seçilen değerin ne yaptığı, Türkçe
}

interface Base {
  prop: string // CSS özellik adı (aynı özelliğe ikinci bir kontrol varsa ayırt edici bir anahtar)
  css?: string // prop bir anahtarsa yazılacak CSS özelliği
  label: string
  about: string // özelliğin ne işe yaradığı
  def: string // CSS'teki başlangıç değeri: bu değerdeyse koda yazılmaz
  initial?: string // arayüzde başlangıç değeri (def'ten farklıysa)
  hint?: (v: Values) => string | null // duruma göre uyarı
}

export type Control =
  | (Base & { kind: 'choice'; options: Option[] })
  | (Base & {
      kind: 'range'
      min: number
      max: number
      unit: string
      note: string
      format?: (v: string) => string
    })
  | (Base & {
      kind: 'text'
      presets: (string | { label: string; value: string })[]
      note: string
      multiline?: boolean
      explain?: (draft: string) => string | null // geçersiz değerin nedeni
    })

const o = (value: string, note: string): Option => ({ value, note })

/* ------------------------------ Flexbox ------------------------------ */

const flexContainer: Control[] = [
  {
    kind: 'choice',
    prop: 'flex-direction',
    label: 'flex-direction',
    about: 'Ana ekseni belirler: öğeler hangi yöne dizilsin?',
    def: 'row',
    options: [
      o('row', 'Öğeler soldan sağa dizilir. Ana eksen yataydır.'),
      o('row-reverse', 'Öğeler sağdan sola dizilir.'),
      o('column', 'Öğeler yukarıdan aşağı dizilir. Ana eksen dikeydir.'),
      o('column-reverse', 'Öğeler aşağıdan yukarı dizilir.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'flex-wrap',
    label: 'flex-wrap',
    about: 'Öğeler sığmazsa tek satırda mı kalsın, alt satıra mı geçsin?',
    def: 'nowrap',
    options: [
      o('nowrap', 'Öğeler tek satırda kalır. Sığmazsa küçülürler (flex-shrink).'),
      o('wrap', 'Sığmayan öğeler alt satıra geçer.'),
      o('wrap-reverse', 'Sığmayan öğeler üst satıra geçer, satır sırası tersine döner.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'justify-content',
    label: 'justify-content',
    about: 'Öğeleri ana eksen boyunca hizalar.',
    def: 'flex-start',
    options: [
      o('flex-start', 'Öğeler ana eksenin başına yaslanır.'),
      o('center', 'Öğeler ana eksende ortalanır.'),
      o('flex-end', 'Öğeler ana eksenin sonuna yaslanır.'),
      o('space-between', 'İlk ve son öğe kenarlara yaslanır, kalan boşluk aralara eşit dağılır.'),
      o('space-around', 'Her öğenin iki yanına eşit boşluk gelir. Kenar boşlukları aralardakinin yarısı kadardır.'),
      o('space-evenly', 'Kenarlar dahil bütün boşluklar eşit olur.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'align-items',
    label: 'align-items',
    about: 'Öğeleri çapraz eksen boyunca hizalar.',
    def: 'stretch',
    options: [
      o('stretch', 'Öğeler çapraz eksende kapsayıcıyı doldurur (öğenin kendi yüksekliği/genişliği sabit değilse).'),
      o('flex-start', 'Öğeler çapraz eksenin başına yaslanır.'),
      o('center', 'Öğeler çapraz eksende ortalanır.'),
      o('flex-end', 'Öğeler çapraz eksenin sonuna yaslanır.'),
      o('baseline', 'Öğelerin metin taban çizgileri aynı hizaya gelir.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'align-content',
    label: 'align-content',
    about: 'Birden fazla satır varsa satırların kendi aralarındaki dağılımını belirler.',
    def: 'normal',
    hint: (v) =>
      v['flex-wrap'] === 'nowrap'
        ? 'Tek satır olduğu için etkisi görünmez. flex-wrap değerini wrap yapın ve öğe sayısını artırın.'
        : null,
    options: [
      o('normal', 'Varsayılan. Satırlar kalan boşluğu paylaşır (stretch gibi davranır).'),
      o('flex-start', 'Satırlar çapraz eksenin başında toplanır.'),
      o('center', 'Satırlar çapraz eksende ortalanır.'),
      o('flex-end', 'Satırlar çapraz eksenin sonunda toplanır.'),
      o('space-between', 'İlk ve son satır kenarlara yaslanır, kalan boşluk satırlar arasına dağılır.'),
      o('space-around', 'Her satırın iki yanına eşit boşluk gelir.'),
    ],
  },
  {
    kind: 'range',
    prop: 'gap',
    label: 'gap',
    about: 'Öğeler arasındaki boşluk.',
    def: '0',
    min: 0,
    max: 40,
    unit: 'px',
    note: 'Hem satırlar hem sütunlar arasına aynı boşluğu koyar.',
    format: (v) => `${v}px`,
  },
]

const flexItem: Control[] = [
  {
    kind: 'range',
    prop: 'order',
    label: 'order',
    about: 'Öğenin dizilişteki sırası. Küçük sayı önce gelir.',
    def: '0',
    min: -3,
    max: 5,
    unit: '',
    note: 'Varsayılan 0. Diğer öğelerden küçük bir sayı verirseniz en başa geçer.',
  },
  {
    kind: 'range',
    prop: 'flex-grow',
    label: 'flex-grow',
    about: 'Boş alan kalırsa öğe ne kadar büyüsün?',
    def: '0',
    min: 0,
    max: 5,
    unit: '',
    note: 'Boş alan, grow değerlerinin oranında paylaştırılır. 0 ise öğe büyümez.',
  },
  {
    kind: 'range',
    prop: 'flex-shrink',
    label: 'flex-shrink',
    about: 'Alan yetmezse öğe ne kadar küçülsün?',
    def: '1',
    min: 0,
    max: 5,
    unit: '',
    note: 'Varsayılan 1. 0 verirseniz öğe küçülmez, kapsayıcıdan taşabilir.',
  },
  {
    kind: 'choice',
    prop: 'flex-basis',
    label: 'flex-basis',
    about: 'Büyüme ve küçülme başlamadan önceki ana eksen boyutu.',
    def: 'auto',
    options: [
      o('auto', 'Öğenin kendi boyutu (içeriği ya da width/height) kullanılır.'),
      o('0', 'Başlangıç boyutu sıfır sayılır, alan tamamen grow oranlarına göre paylaşılır.'),
      o('80px', 'Başlangıç boyutu 80px.'),
      o('160px', 'Başlangıç boyutu 160px. Birkaç öğede alanı aşıp shrink etkisini gösterir.'),
      o('50%', 'Başlangıç boyutu kapsayıcının yarısı.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'align-self',
    label: 'align-self',
    about: 'Yalnızca bu öğe için align-items değerini ezer.',
    def: 'auto',
    options: [
      o('auto', 'Kapsayıcının align-items değeri geçerli olur.'),
      o('stretch', 'Bu öğe çapraz eksende doldurur.'),
      o('flex-start', 'Bu öğe çapraz eksenin başına yaslanır.'),
      o('center', 'Bu öğe çapraz eksende ortalanır.'),
      o('flex-end', 'Bu öğe çapraz eksenin sonuna yaslanır.'),
    ],
  },
]

/* ------------------------------- Grid -------------------------------- */

const fillsSpace = (cols: string) => /fr|auto-fill|auto-fit|minmax|%/.test(cols)

const SKELETON = '"header header"\n"nav main"\n"footer footer"'
const SKELETON_GAP = '"header header"\n"nav main"\n". footer"'
const SKELETON_NARROW = '"header"\n"nav"\n"main"\n"footer"'

const gridContainer: Control[] = [
  {
    kind: 'text',
    prop: 'grid-template-columns',
    label: 'grid-template-columns',
    about: 'Sütunların sayısını ve genişliklerini tanımlar.',
    def: 'none',
    initial: 'repeat(3, 1fr)',
    presets: ['repeat(3, 1fr)', '1fr 2fr', '100px 1fr 100px', 'repeat(3, 80px)', 'repeat(auto-fill, minmax(100px, 1fr))', '120px 1fr', { label: 'Adlı çizgiler', value: '[full-start] 1fr [content-start] 2fr [content-end] 1fr [full-end]' }],
    note: '1fr, kalan alanın bir payı demektir. repeat(3, 1fr) üç eşit sütun yapar. Köşeli parantezle çizgilere ad verebilirsiniz: [content-start] 1fr [content-end].',
  },
  {
    kind: 'text',
    prop: 'grid-template-rows',
    label: 'grid-template-rows',
    about: 'Satırların yüksekliğini tanımlar. Boş bırakırsanız satırlar içeriğe göre otomatik oluşur.',
    def: 'none',
    presets: ['none', 'repeat(2, 80px)', '80px 1fr', 'repeat(3, 60px)', 'auto 1fr auto'],
    note: 'none: satır yüksekliği içeriğe göre belirlenir (otomatik satırlar).',
  },
  {
    kind: 'text',
    prop: 'grid-template-areas',
    label: 'grid-template-areas',
    about: 'Düzeni adlarla çizer: her tırnaklı satır bir satır, her ad bir hücredir.',
    def: 'none',
    multiline: true,
    explain: areasError,
    presets: [
      'none',
      { label: 'Sayfa iskeleti', value: SKELETON },
      { label: 'Boş hücreli', value: SKELETON_GAP },
      { label: 'Tek sütun', value: SKELETON_NARROW },
    ],
    note: 'Öğeyi bir alana koymak için kutuya tıklayıp grid-area adını verin. Nokta (.) boş hücre demektir.',
  },
  {
    kind: 'range',
    prop: 'row-gap',
    label: 'row-gap',
    about: 'Satırlar arasındaki boşluk.',
    def: '0',
    min: 0,
    max: 40,
    unit: 'px',
    note: 'Yalnızca satırlar arasına boşluk koyar.',
    format: (v) => `${v}px`,
  },
  {
    kind: 'range',
    prop: 'column-gap',
    label: 'column-gap',
    about: 'Sütunlar arasındaki boşluk.',
    def: '0',
    min: 0,
    max: 40,
    unit: 'px',
    note: 'Yalnızca sütunlar arasına boşluk koyar.',
    format: (v) => `${v}px`,
  },
  {
    kind: 'choice',
    prop: 'justify-items',
    label: 'justify-items',
    about: 'Her öğeyi kendi hücresi içinde yatay hizalar.',
    def: 'stretch',
    options: [
      o('stretch', 'Öğe hücrenin genişliğini doldurur.'),
      o('start', 'Öğe hücrenin soluna yaslanır.'),
      o('center', 'Öğe hücrede yatay ortalanır.'),
      o('end', 'Öğe hücrenin sağına yaslanır.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'align-items',
    label: 'align-items',
    about: 'Her öğeyi kendi hücresi içinde dikey hizalar.',
    def: 'stretch',
    options: [
      o('stretch', 'Öğe hücrenin yüksekliğini doldurur.'),
      o('start', 'Öğe hücrenin üstüne yaslanır.'),
      o('center', 'Öğe hücrede dikey ortalanır.'),
      o('end', 'Öğe hücrenin altına yaslanır.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'justify-content',
    label: 'justify-content',
    about: 'Sütunların hepsini birlikte kapsayıcı içinde yatay hizalar.',
    def: 'normal',
    hint: (v) =>
      fillsSpace(v['grid-template-columns'] ?? '')
        ? 'Sütunlar kalan alanı dolduruyor, bu yüzden etkisi görünmez. Genişlikleri sabit yapın, örneğin repeat(3, 80px).'
        : null,
    options: [
      o('normal', 'Varsayılan. Sütunlar başlangıçta toplanır.'),
      o('center', 'Sütunlar kapsayıcıda yatay ortalanır.'),
      o('end', 'Sütunlar sağa yaslanır.'),
      o('space-between', 'İlk ve son sütun kenarlara yaslanır, kalan boşluk aralara dağılır.'),
      o('space-around', 'Her sütunun iki yanına eşit boşluk gelir.'),
      o('space-evenly', 'Kenarlar dahil bütün boşluklar eşit olur.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'align-content',
    label: 'align-content',
    about: 'Satırların hepsini birlikte kapsayıcı içinde dikey hizalar.',
    def: 'normal',
    options: [
      o('normal', 'Varsayılan. Otomatik boyutlu satırlar kalan yüksekliği paylaşır.'),
      o('center', 'Satırlar kapsayıcıda dikey ortalanır.'),
      o('end', 'Satırlar aşağı yaslanır.'),
      o('space-between', 'İlk ve son satır kenarlara yaslanır, kalan boşluk aralara dağılır.'),
      o('space-around', 'Her satırın alt ve üstüne eşit boşluk gelir.'),
      o('space-evenly', 'Kenarlar dahil bütün boşluklar eşit olur.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'grid-auto-flow',
    label: 'grid-auto-flow',
    about: 'Yerleştirilmemiş öğeler hücrelere hangi sırayla dizilsin?',
    def: 'row',
    options: [
      o('row', 'Öğeler satır satır doldurulur.'),
      o('column', 'Öğeler sütun sütun doldurulur. Satır sayısı için grid-template-rows gerekir.'),
      o('dense', 'Boşta kalan hücreleri sonraki küçük öğelerle doldurmaya çalışır. Görsel sıra değişebilir.'),
    ],
  },
]

const lineOverrides = (v: Values, line: string) =>
  (v[line] ?? 'auto') !== 'auto' ? 'Aşağıda çizgiyle bir değer verildiği için bu sürgünün etkisi yok.' : null

const gridItem: Control[] = [
  {
    kind: 'text',
    prop: 'grid-area',
    label: 'grid-area',
    about: 'Öğeyi grid-template-areas çizimindeki bir alana yerleştirir.',
    def: 'auto',
    presets: ['auto', 'header', 'nav', 'main', 'footer'],
    note: 'Çizimde olmayan bir ad verirseniz öğe ızgaranın dışında yeni bir satıra ya da sütuna düşer.',
  },
  {
    kind: 'range',
    prop: 'grid-column',
    label: 'sütun genişliği (span)',
    about: 'Öğe kaç sütunu kaplasın?',
    def: '1',
    min: 1,
    max: 4,
    unit: '',
    note: 'span 2: öğe iki sütun genişliğinde olur.',
    format: (v) => `span ${v}`,
    hint: (v) => lineOverrides(v, 'grid-column-line'),
  },
  {
    kind: 'text',
    prop: 'grid-column-line',
    css: 'grid-column',
    label: 'grid-column (çizgiyle)',
    about: 'Öğenin hangi dikey çizgiden başlayıp hangisinde biteceğini yazın.',
    def: 'auto',
    presets: ['auto', '1 / -1', 'full-start / full-end', 'content-start / content-end'],
    note: 'Çizgiler 1’den numaralanır, -1 son çizgidir. Ad kullanmak için önce grid-template-columns içinde tanımlayın.',
  },
  {
    kind: 'range',
    prop: 'grid-row',
    label: 'satır yüksekliği (span)',
    about: 'Öğe kaç satırı kaplasın?',
    def: '1',
    min: 1,
    max: 3,
    unit: '',
    note: 'span 2: öğe iki satır yüksekliğinde olur.',
    format: (v) => `span ${v}`,
    hint: (v) => lineOverrides(v, 'grid-row-line'),
  },
  {
    kind: 'text',
    prop: 'grid-row-line',
    css: 'grid-row',
    label: 'grid-row (çizgiyle)',
    about: 'Öğenin hangi yatay çizgiden başlayıp hangisinde biteceğini yazın.',
    def: 'auto',
    presets: ['auto', '1 / 3', '2 / 4'],
    note: '1 / 3: birinci çizgiden üçüncüye, yani iki satır.',
  },
  {
    kind: 'choice',
    prop: 'justify-self',
    label: 'justify-self',
    about: 'Yalnızca bu öğeyi hücresinde yatay hizalar, justify-items değerini ezer.',
    def: 'auto',
    options: [
      o('auto', 'Kapsayıcının justify-items değeri geçerli olur.'),
      o('stretch', 'Öğe hücrenin genişliğini doldurur.'),
      o('start', 'Öğe hücrenin soluna yaslanır.'),
      o('center', 'Öğe hücrede yatay ortalanır.'),
      o('end', 'Öğe hücrenin sağına yaslanır.'),
    ],
  },
  {
    kind: 'choice',
    prop: 'align-self',
    label: 'align-self',
    about: 'Yalnızca bu öğeyi hücresinde dikey hizalar, align-items değerini ezer.',
    def: 'auto',
    options: [
      o('auto', 'Kapsayıcının align-items değeri geçerli olur.'),
      o('stretch', 'Öğe hücrenin yüksekliğini doldurur.'),
      o('start', 'Öğe hücrenin üstüne yaslanır.'),
      o('center', 'Öğe hücrede dikey ortalanır.'),
      o('end', 'Öğe hücrenin altına yaslanır.'),
    ],
  },
]

export const SPEC: Record<Mode, { container: Control[]; item: Control[] }> = {
  flex: { container: flexContainer, item: flexItem },
  grid: { container: gridContainer, item: gridItem },
}

export function initialValues(controls: Control[]): Values {
  return Object.fromEntries(controls.map((c) => [c.prop, c.initial ?? c.def]))
}

export interface Preset {
  name: string
  count: number
  values: Values
  itemWidth?: number // bütün öğelere verilen genişlik (px)
  items?: Record<number, Values> // öğe başına ayarlar
  cards?: boolean // öğeler başlık, metin ve düğmeli kart olur; subgrid açılıp kapatılabilir
}

const AREA_ITEMS: Record<number, Values> = {
  0: { 'grid-area': 'header' },
  1: { 'grid-area': 'nav' },
  2: { 'grid-area': 'main' },
  3: { 'grid-area': 'footer' },
}

const LINE_ITEMS: Record<number, Values> = {
  0: { 'grid-column-line': 'full-start / full-end' },
  1: { 'grid-column-line': 'content-start / content-end' },
  2: { 'grid-column-line': 'full-start / full-end' },
  3: { 'grid-column-line': 'content-start / full-end' },
}

export const PRESETS: Record<Mode, Preset[]> = {
  flex: [
    { name: 'Ortalama', count: 1, values: { 'justify-content': 'center', 'align-items': 'center' } },
    {
      name: 'Menü çubuğu',
      count: 4,
      values: { 'justify-content': 'space-between', 'align-items': 'center', gap: '16' },
    },
    // Genişlik olmadan küçük kutular geniş ekranda tek satıra sığar ve alta geçme görünmez.
    { name: 'Satır sonunda alta geç', count: 10, itemWidth: 120, values: { 'flex-wrap': 'wrap', gap: '12' } },
  ],
  grid: [
    { name: 'Sayfa iskeleti', count: 4, items: AREA_ITEMS, values: { 'grid-template-columns': '120px 1fr', 'grid-template-rows': 'auto 1fr auto', 'grid-template-areas': SKELETON, 'row-gap': '12', 'column-gap': '12' } },
    { name: 'Sayfa iskeleti (mobil)', count: 4, items: AREA_ITEMS, values: { 'grid-template-columns': '1fr', 'grid-template-rows': 'auto auto 1fr auto', 'grid-template-areas': SKELETON_NARROW, 'row-gap': '12', 'column-gap': '12' } },
    { name: 'Adlı çizgiler', count: 4, items: LINE_ITEMS, values: { 'grid-template-columns': '[full-start] 1fr [content-start] 2fr [content-end] 1fr [full-end]', 'row-gap': '12', 'column-gap': '12' } },
    { name: 'Kart hizalama (subgrid)', count: 3, cards: true, values: { 'grid-template-columns': 'repeat(3, 1fr)', 'align-content': 'start', 'row-gap': '12', 'column-gap': '12' } },
    { name: 'Kart ızgarası', count: 8, values: { 'grid-template-columns': 'repeat(auto-fill, minmax(100px, 1fr))', 'row-gap': '12', 'column-gap': '12' } },
    { name: 'İki sütun', count: 6, values: { 'grid-template-columns': '1fr 2fr', 'row-gap': '12', 'column-gap': '12' } },
    { name: 'Ortalanmış hücreler', count: 6, values: { 'grid-template-columns': 'repeat(3, 80px)', 'justify-content': 'center', 'align-content': 'center', 'row-gap': '12', 'column-gap': '12' } },
  ],
}

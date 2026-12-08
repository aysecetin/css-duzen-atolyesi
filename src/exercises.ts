// Adım adım alıştırmalar: başlangıç düzeni, adımlar ve her adımın nasıl denetleneceği.
import { areaRows } from './areas'
import type { Mode, Preset, Values } from './spec'

export interface Step {
  prop: string // adımın altında gösterilecek ayar; 'width' önizleme sürgüsüdür
  presets?: string[] // metin ayarında yalnızca bu hazır değerler gösterilir
  text: string // ne yapılacağı
  see: string // yapınca ne görüleceği
  done: (values: Values, width: number) => boolean // width: önizleme genişliği (%)
}

export interface Exercise {
  id: string
  title: string
  idea: string // önce bilinmesi gereken tek fikir
  steps: Step[]
  why: string // bitince gösterilen açıklama
  start: Omit<Preset, 'name'>
}

export const isDone = (ex: Exercise, values: Values, width: number) => ex.steps.every((s) => s.done(values, width))

const squash = (v = '') => v.replace(/\s+/g, '')
const is = (prop: string, value: string) => (v: Values) => v[prop] === value
const GAP = { 'row-gap': '12', 'column-gap': '12' }

export const EXERCISES: Record<Mode, Exercise[]> = {
  flex: [
    {
      id: 'ortala',
      title: 'Kutuyu ortala',
      idea: 'Bir kutuyu tam ortaya almak için iki ayar gerekir: biri yatay için, biri dikey için.',
      steps: [
        { prop: 'justify-content', text: 'justify-content ayarında "center" seçin.', see: 'Kutu yatayda ortaya gelir. Boyu hâlâ alanı dolduruyor.', done: is('justify-content', 'center') },
        { prop: 'align-items', text: 'align-items ayarında "center" seçin.', see: 'Kutu dikeyde de ortaya gelir.', done: is('align-items', 'center') },
      ],
      why: 'Kutular yan yana dizilirken justify-content yatayı, align-items dikeyi hizalar.',
      start: { count: 1, values: {} },
    },
    {
      id: 'menu',
      title: 'Menü çubuğu kur',
      idea: 'Menü çubuğunda ilk öğe bir uçta, son öğe diğer uçta durur.',
      steps: [
        { prop: 'justify-content', text: 'justify-content ayarında "space-between" seçin.', see: 'Kutular iki uca yayılır.', done: is('justify-content', 'space-between') },
        { prop: 'align-items', text: 'align-items ayarında "center" seçin.', see: 'Kutular dikeyde ortalanır.', done: is('align-items', 'center') },
        { prop: 'gap', text: 'gap sürgüsünü sağa çekin.', see: 'Kutular arasında en az bu kadar boşluk kalır.', done: (v) => Number(v.gap) > 0 },
      ],
      why: 'space-between boşluğu yalnızca kutuların arasına dağıtır, kenarlara koymaz.',
      start: { count: 4, values: {} },
    },
    {
      id: 'alta-gec',
      title: 'Alt satıra geçir',
      idea: 'Kutular sığmayınca normalde küçülür. İsterseniz alt satıra da geçebilirler.',
      steps: [{ prop: 'flex-wrap', text: 'flex-wrap ayarında "wrap" seçin.', see: 'Sığmayan kutular alta iner.', done: is('flex-wrap', 'wrap') }],
      why: 'Varsayılan değer nowrap: hepsi tek satırda kalmak için sıkışır. wrap buna izin vermez.',
      start: { count: 10, itemWidth: 120, values: { gap: '12' } },
    },
    {
      id: 'eksen',
      title: 'Yönü değiştir',
      idea: 'justify-content her zaman yatay değildir. Kutular hangi yöne diziliyorsa o yönde çalışır.',
      steps: [
        { prop: 'flex-direction', text: 'flex-direction ayarında "column" seçin.', see: 'Kutular alt alta dizilir ve bu kez dikeyde ortalanır.', done: is('flex-direction', 'column') },
      ],
      why: 'justify-content hâlâ "center". Yön değişince ortaladığı eksen de değişti.',
      start: { count: 3, values: { 'justify-content': 'center', gap: '12' } },
    },
  ],
  grid: [
    {
      id: 'uc-sutun',
      title: 'Üç eşit sütun',
      idea: 'grid-template-columns kaç sütun olacağını ve her birinin genişliğini söyler.',
      steps: [
        {
          prop: 'grid-template-columns',
          presets: ['1fr 2fr', 'repeat(3, 1fr)', 'repeat(3, 80px)'],
          text: 'Kutunun altındaki "repeat(3, 1fr)" düğmesine basın.',
          see: 'Üç eşit sütun oluşur.',
          done: (v) => ['repeat(3,1fr)', '1fr1fr1fr'].includes(squash(v['grid-template-columns'])),
        },
      ],
      why: '1fr "bir pay" demek. Üç tane yazınca alan üçe eşit bölünür.',
      start: { count: 6, values: { 'grid-template-columns': '1fr 2fr', ...GAP } },
    },
    {
      id: 'kartlar',
      title: 'Ekrana uyan kartlar',
      idea: 'Sütun sayısını siz vermek yerine "kaç tane sığıyorsa" diyebilirsiniz.',
      steps: [
        {
          prop: 'grid-template-columns',
          presets: ['repeat(3, 1fr)', 'repeat(auto-fill, minmax(100px, 1fr))'],
          text: '"repeat(auto-fill, minmax(100px, 1fr))" düğmesine basın.',
          see: 'Sığdığı kadar sütun açılır.',
          done: (v) => squash(v['grid-template-columns']).startsWith('repeat(auto-fill,minmax('),
        },
        { prop: 'width', text: '"Önizleme genişliği" sürgüsünü %60 ya da altına çekin.', see: 'Alan daraldıkça sütun azalır.', done: (_, width) => width <= 60 },
      ],
      why: 'Her sütun en az 100px olur, sığmayan alta geçer. Medya sorgusu yazmanız gerekmez.',
      start: { count: 8, values: { 'grid-template-columns': 'repeat(3, 1fr)', ...GAP } },
    },
    {
      id: 'dense',
      title: 'Boşluğu doldur',
      idea: '3 numaralı kutu iki sütun genişliğinde. İlk satıra sığmadığı için orada bir boşluk kaldı.',
      steps: [{ prop: 'grid-auto-flow', text: 'grid-auto-flow ayarında "dense" seçin.', see: '4 numaralı kutu boşluğa geçer.', done: is('grid-auto-flow', 'dense') }],
      why: 'dense boşlukları sonraki küçük kutularla doldurur. Ekrandaki sıra HTML sırasından farklı olabilir.',
      start: { count: 7, values: { 'grid-template-columns': 'repeat(3, 1fr)', ...GAP }, items: { 2: { 'grid-column': '2' } } },
    },
    {
      id: 'bos-hucre',
      title: 'Boş hücre bırak',
      idea: 'Bu kutudaki yazı sayfanın çizimi: her satır bir satır, her kelime bir hücre.',
      steps: [
        {
          prop: 'grid-template-areas',
          presets: [],
          text: 'Son satırdaki ilk "footer" kelimesini silip yerine nokta yazın. Satır ". footer" olmalı.',
          see: 'Menünün altı boş kalır.',
          done: (v) => {
            const rows = areaRows(v['grid-template-areas'] ?? '')
            return rows?.map((r) => r.trim().split(/\s+/).join(' ')).join('|') === 'header header|nav main|. footer'
          },
        },
      ],
      why: 'Nokta "burası boş" demek.',
      start: {
        count: 4,
        values: {
          'grid-template-columns': '120px 1fr',
          'grid-template-rows': 'auto 1fr auto',
          'grid-template-areas': '"header header"\n"nav main"\n"footer footer"',
          ...GAP,
        },
        items: { 0: { 'grid-area': 'header' }, 1: { 'grid-area': 'nav' }, 2: { 'grid-area': 'main' }, 3: { 'grid-area': 'footer' } },
      },
    },
  ],
}

/** Alıştırma sekmesindeki yolun sırası: önce Flexbox, sonra Grid. */
export const PATH = (['flex', 'grid'] as Mode[]).flatMap((mode) => EXERCISES[mode].map((ex) => ({ mode, ex })))

/** Sırada çözülecek etap. Hepsi çözüldüyse PATH.length döner. Sonraki etaplar kilitlidir. */
export function nextStage(solved: string[]): number {
  const i = PATH.findIndex(({ ex }) => !solved.includes(ex.id))
  return i === -1 ? PATH.length : i
}

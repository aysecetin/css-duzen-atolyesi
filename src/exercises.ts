// Adım adım alıştırmalar: başlangıç düzeni, ne yapılacağı ve sonucun nasıl denetleneceği.
import { areaRows } from './areas'
import type { Mode, Preset, Values } from './spec'

export interface Exercise {
  id: string
  title: string
  task: string // ne yapacaksınız
  expect: string // ne değişecek
  why: string // başarınca gösterilen açıklama
  start: Omit<Preset, 'name'>
  done: (values: Values, width: number) => boolean // width: önizleme genişliği (%)
}

const squash = (v = '') => v.replace(/\s+/g, '')
const GAP = { 'row-gap': '12', 'column-gap': '12' }
const AUTO_FILL = 'repeat(auto-fill, minmax(100px, 1fr))'

export const EXERCISES: Record<Mode, Exercise[]> = {
  flex: [
    {
      id: 'ortala',
      title: 'Kutuyu ortala',
      task: 'justify-content ve align-items değerlerini center yapın.',
      expect: 'Kutu önce yatayda, sonra dikeyde ortaya gelecek.',
      why: 'justify-content ana eksende, align-items çapraz eksende ortalar.',
      start: { count: 1, values: {} },
      done: (v) => v['justify-content'] === 'center' && v['align-items'] === 'center',
    },
    {
      id: 'menu',
      title: 'Menü çubuğu kur',
      task: 'justify-content: space-between, align-items: center seçin ve gap sürgüsünü artırın.',
      expect: 'İlk ve son kutu kenarlara yaslanacak, hepsi dikeyde ortaya gelecek.',
      why: 'space-between kalan boşluğu yalnızca aralara dağıtır, gap en küçük aralığı belirler.',
      start: { count: 4, values: {} },
      done: (v) => v['justify-content'] === 'space-between' && v['align-items'] === 'center' && Number(v.gap) > 0,
    },
    {
      id: 'alta-gec',
      title: 'Kutuları alt satıra geçir',
      task: 'flex-wrap değerini wrap yapın.',
      expect: 'Sıkışan kutular eski genişliğine dönecek ve sığmayanlar alta inecek.',
      why: 'Varsayılan nowrap iken öğeler tek satırda kalmak için küçülür.',
      start: { count: 10, itemWidth: 120, values: { gap: '12' } },
      done: (v) => v['flex-wrap'] === 'wrap',
    },
    {
      id: 'eksen',
      title: 'Eksenleri döndür',
      task: 'Başka bir şeye dokunmadan flex-direction değerini column yapın.',
      expect: 'Yatayda ortalı duran kutular bu kez dikeyde ortalanacak ve genişlikleri kapsayıcıyı dolduracak.',
      why: 'justify-content her zaman ana eksende çalışır. column ana ekseni dikey yapar.',
      start: { count: 3, values: { 'justify-content': 'center', gap: '12' } },
      done: (v) => v['flex-direction'] === 'column' && v['justify-content'] === 'center',
    },
  ],
  grid: [
    {
      id: 'uc-sutun',
      title: 'Üç eşit sütun yap',
      task: 'grid-template-columns kutusunda repeat(3, 1fr) seçin ya da yazın.',
      expect: 'Dar ve geniş iki sütun yerine üç eşit sütun oluşacak.',
      why: '1fr kalan alanın bir payıdır, üç tane 1fr alanı eşit böler.',
      start: { count: 6, values: { 'grid-template-columns': '1fr 2fr', ...GAP } },
      done: (v) => ['repeat(3,1fr)', '1fr1fr1fr'].includes(squash(v['grid-template-columns'])),
    },
    {
      id: 'kartlar',
      title: 'Ekrana uyan kartlar',
      task: `Sütunları ${AUTO_FILL} yapın, sonra önizleme genişliği sürgüsünü %60 ya da altına çekin.`,
      expect: 'Önizleme daraldıkça sütun sayısı kendiliğinden azalacak.',
      why: 'auto-fill, en az 100px genişliğinde kaç sütun sığıyorsa o kadar açar. Medya sorgusu gerekmez.',
      start: { count: 8, values: { 'grid-template-columns': 'repeat(3, 1fr)', ...GAP } },
      done: (v, width) => squash(v['grid-template-columns']).startsWith('repeat(auto-fill,minmax(') && width <= 60,
    },
    {
      id: 'dense',
      title: 'Boşluğu doldur',
      task: 'grid-auto-flow değerini dense yapın.',
      expect: '4 numaralı kutu, ilk satırdaki boş hücreye geçecek.',
      why: 'dense boş kalan hücreleri sonraki küçük öğelerle doldurur. Görsel sıra HTML sırasından ayrılabilir.',
      start: { count: 7, values: { 'grid-template-columns': 'repeat(3, 1fr)', ...GAP }, items: { 2: { 'grid-column': '2' } } },
      done: (v) => v['grid-auto-flow'] === 'dense',
    },
    {
      id: 'bos-hucre',
      title: 'Menünün altını boşalt',
      task: 'grid-template-areas çiziminin son satırını ". footer" yapın.',
      expect: 'footer yalnızca main alanının altında kalacak.',
      why: 'Nokta boş hücre demektir. Her satırda yine aynı sayıda hücre olmalı.',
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
      done: (v) => {
        const rows = areaRows(v['grid-template-areas'] ?? '')
        return rows?.map((r) => r.trim().split(/\s+/).join(' ')).join('|') === 'header header|nav main|. footer'
      },
    },
  ],
}

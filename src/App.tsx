import { useId, useState } from 'react'
import { containerDecls, itemDecls, toCss, toStyle } from './css'
import { ControlView } from './Controls'
import { PRESETS, SPEC, initialValues } from './spec'
import type { Mode, Values } from './spec'
import './App.css'

const TITLES: Record<Mode, string> = { flex: 'Flexbox', grid: 'Grid' }
const ABOUT: Record<Mode, string> = {
  flex: 'Tek yönlü düzen: öğeleri bir satırda ya da bir sütunda dizer, hizalar ve boşluğu paylaştırır.',
  grid: 'İki yönlü düzen: satırları ve sütunları birlikte tanımlar, öğeleri hücrelere yerleştirir.',
}

export default function App() {
  const [mode, setMode] = useState<Mode>('flex')
  const uid = useId()

  return (
    <main>
      <header>
        <h1>CSS Düzen Atölyesi</h1>
        <p>
          Flexbox ve Grid özelliklerini değiştirin, kutuların nasıl hareket ettiğini izleyin, yanda hazır
          CSS'i kopyalayın. Kutulara tıklayarak tek bir öğenin ayarlarını da değiştirebilirsiniz.
        </p>
      </header>

      <div role="tablist" aria-label="Düzen sistemi" className="tabs">
        {(['flex', 'grid'] as Mode[]).map((m) => (
          <button
            key={m}
            role="tab"
            id={`${uid}-tab-${m}`}
            aria-selected={mode === m}
            aria-controls={`${uid}-panel-${m}`}
            tabIndex={mode === m ? 0 : -1}
            onClick={() => setMode(m)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') setMode(m === 'flex' ? 'grid' : 'flex')
            }}
          >
            {TITLES[m]}
          </button>
        ))}
      </div>

      {(['flex', 'grid'] as Mode[]).map((m) => (
        <div
          key={m}
          role="tabpanel"
          id={`${uid}-panel-${m}`}
          aria-labelledby={`${uid}-tab-${m}`}
          hidden={mode !== m}
        >
          <Playground mode={m} />
        </div>
      ))}

      <footer>
        Önizleme tarayıcının kendi CSS motorunu kullanır; gördükleriniz gerçek davranıştır. Kod,{' '}
        <code>.container</code> ve <code>.item</code> sınıflarıyla kopyalanmaya hazırdır.
      </footer>
    </main>
  )
}

const itemHeight = (i: number) => 40 + ((i * 17) % 5) * 14

function Playground({ mode }: { mode: Mode }) {
  const spec = SPEC[mode]
  const [values, setValues] = useState<Values>(() => initialValues(spec.container))
  const [count, setCount] = useState(mode === 'flex' ? 5 : 7)
  const [selected, setSelected] = useState(0)
  const [items, setItems] = useState<Record<number, Values>>({})
  const [copied, setCopied] = useState(false)
  const [itemWidth, setItemWidth] = useState<number>()

  const sel = Math.min(selected, count - 1)
  const itemValues = { ...initialValues(spec.item), ...items[sel] }
  const areaOf = (i: number) => {
    const area = mode === 'grid' ? items[i]?.['grid-area'] : undefined
    return area === 'auto' ? undefined : area
  }
  const css = toCss(mode, values, items, itemWidth)

  const setItem = (prop: string, value: string) =>
    setItems((prev) => ({ ...prev, [sel]: { ...prev[sel], [prop]: value } }))

  const reset = () => {
    setValues(initialValues(spec.container))
    setItems({})
    setCount(mode === 'flex' ? 5 : 7)
    setSelected(0)
    setItemWidth(undefined)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* pano erişimi yoksa kullanıcı kodu elle seçebilir */
    }
  }

  return (
    <div className="playground">
      <p className="mode-about">{ABOUT[mode]}</p>

      <div className="presets-row">
        <span>Hazır düzenler:</span>
        {PRESETS[mode].map((p) => (
          <button
            key={p.name}
            type="button"
            className="preset"
            onClick={() => {
              setValues({ ...initialValues(spec.container), ...p.values })
              setCount(p.count)
              setItems(p.items ?? {})
              setSelected(0)
              setItemWidth(p.itemWidth)
            }}
          >
            {p.name}
          </button>
        ))}
        <button type="button" className="preset ghost" onClick={reset}>
          Sıfırla
        </button>
      </div>

      <div className="layout">
        <div className="controls">
          <h2>Kapsayıcı (.container)</h2>
          <fieldset className="control">
            <legend>Öğe sayısı</legend>
            <div className="range-row">
              <input
                type="range"
                aria-label="Öğe sayısı"
                min={1}
                max={12}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
              />
              <output>{count}</output>
            </div>
          </fieldset>
          {spec.container.map((c) => (
            <ControlView
              key={c.prop}
              control={c}
              values={values}
              scope={`${mode}-c`}
              onChange={(p, v) => setValues((prev) => ({ ...prev, [p]: v }))}
            />
          ))}
        </div>

        <div className="stage">
          <div
            className={`preview ${mode}`}
            style={toStyle(containerDecls(mode, values)) as React.CSSProperties}
            aria-label="Önizleme"
          >
            {Array.from({ length: count }, (_, i) => (
              <button
                // grid-area ile grid-column birlikteyken React birini kaldırınca diğerinin
                // yarısı da silinir; ayar değişince öğeyi baştan çizmek bunu önler.
                key={`${i}-${JSON.stringify(items[i])}`}
                type="button"
                className={`item c${i % 6}${i === sel ? ' selected' : ''}`}
                style={{
                  minHeight: mode === 'flex' ? itemHeight(i) : 44,
                  width: itemWidth,
                  ...(toStyle(itemDecls(mode, items[i])) as React.CSSProperties),
                }}
                aria-pressed={i === sel}
                aria-label={`Öğe ${i + 1}${areaOf(i) ? `, ${areaOf(i)}` : ''}`}
                onClick={() => setSelected(i)}
              >
                {areaOf(i) ?? i + 1}
              </button>
            ))}
          </div>

          <div className="code-head">
            <h2>CSS</h2>
            <button type="button" className="preset" onClick={copy}>
              {copied ? 'Kopyalandı' : 'Kopyala'}
            </button>
          </div>
          <pre className="code" tabIndex={0} aria-label="Üretilen CSS">
            <code>{css}</code>
          </pre>

          <h2>Seçili öğe: {sel + 1}</h2>
          <p className="about">Önizlemede başka bir kutuya tıklayarak öğeyi değiştirin.</p>
          <div className="item-controls">
            {spec.item.map((c) => (
              <ControlView
                key={`${sel}-${c.prop}`}
                control={c}
                values={itemValues}
                scope={`${mode}-i${sel}`}
                onChange={setItem}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

import { useId, useState } from 'react'
import { containerDecls, itemDecls, toCss, toStyle } from './css'
import { ControlView } from './Controls'
import { EXERCISES, isDone } from './exercises'
import type { Exercise, Step } from './exercises'
import { PRESETS, SPEC, initialValues } from './spec'
import type { Mode, Preset, Values } from './spec'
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
          Bir ayarı değiştirin, kutuların nasıl hareket ettiğini görün. Yeniyseniz "Adım adım öğren" ile
          başlayın.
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
  const exercises = EXERCISES[mode]
  const first = exercises[0]
  const [values, setValues] = useState<Values>(() => ({ ...initialValues(spec.container), ...first.start.values }))
  const [count, setCount] = useState(first.start.count)
  const [selected, setSelected] = useState(0)
  const [items, setItems] = useState<Record<number, Values>>(first.start.items ?? {})
  const [copied, setCopied] = useState(false)
  const [itemWidth, setItemWidth] = useState(first.start.itemWidth)
  const [width, setWidth] = useState(100) // önizleme genişliği (%)
  // Alıştırma yoksa "serbest dene" görünümündeyiz.
  const [exercise, setExercise] = useState<Exercise | undefined>(first)
  const [solved, setSolved] = useState<string[]>([])

  const done = exercise ? isDone(exercise, values, width) : false
  if (exercise && done && !solved.includes(exercise.id)) setSolved([...solved, exercise.id])
  const next = exercise && exercises[exercises.indexOf(exercise) + 1]
  // Açık adım: henüz yapılmamış ilk adım, hepsi bittiyse sonuncusu.
  const pending = exercise?.steps.findIndex((s) => !s.done(values, width)) ?? -1
  const current = pending === -1 ? (exercise?.steps.length ?? 0) - 1 : pending

  const sel = Math.min(selected, count - 1)
  const itemValues = { ...initialValues(spec.item), ...items[sel] }
  const areaOf = (i: number) => {
    const area = mode === 'grid' ? items[i]?.['grid-area'] : undefined
    return area === 'auto' ? undefined : area
  }
  const css = toCss(mode, values, items, itemWidth)

  const setItem = (prop: string, value: string) =>
    setItems((prev) => ({ ...prev, [sel]: { ...prev[sel], [prop]: value } }))

  const load = (layout: Omit<Preset, 'name'>, ex?: Exercise) => {
    setValues({ ...initialValues(spec.container), ...layout.values })
    setCount(layout.count)
    setItems(layout.items ?? {})
    setItemWidth(layout.itemWidth)
    setSelected(0)
    setWidth(100)
    setExercise(ex)
  }

  const start = (ex: Exercise) => load(ex.start, ex)
  const reset = () => load({ count: mode === 'flex' ? 5 : 7, values: {} })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* pano erişimi yoksa kullanıcı kodu elle seçebilir */
    }
  }

  const widthSlider = (
    <label className="width-row">
      <span>Önizleme genişliği</span>
      <input type="range" min={30} max={100} step={5} value={width} onChange={(e) => setWidth(Number(e.target.value))} />
      <output>%{width}</output>
    </label>
  )

  const control = (c: (typeof spec.container)[number]) => (
    <ControlView
      // Alıştırma değişince metin kutuları da baştan kurulsun.
      key={`${exercise?.id}-${c.prop}`}
      control={c}
      values={values}
      scope={`${mode}-c`}
      onChange={(p, v) => setValues((prev) => ({ ...prev, [p]: v }))}
    />
  )

  const stepControl = ({ prop, presets }: Step) => {
    if (prop === 'width') return widthSlider
    const c = spec.container.find((x) => x.prop === prop)
    if (!c) return null
    return control(c.kind === 'text' && presets ? { ...c, presets } : c)
  }

  return (
    <div className={exercise ? 'playground guided' : 'playground'}>
      <p className="mode-about">{ABOUT[mode]}</p>

      <div className="views" role="group" aria-label="Görünüm">
        <button type="button" aria-pressed={!!exercise} onClick={() => exercise || start(first)}>
          <strong>Adım adım öğren</strong>
          <span>Kısa alıştırmalar, her seferinde tek konu</span>
        </button>
        <button type="button" aria-pressed={!exercise} onClick={() => exercise && reset()}>
          <strong>Serbest dene</strong>
          <span>Bütün ayarlar ve hazır düzenler</span>
        </button>
      </div>

      {exercise ? (
        <div className="presets-row">
          {exercises.map((ex, i) => (
            <button
              key={ex.id}
              type="button"
              className="preset"
              aria-pressed={exercise.id === ex.id}
              onClick={() => start(ex)}
            >
              {solved.includes(ex.id) ? '✓' : `${i + 1}.`} {ex.title}
            </button>
          ))}
        </div>
      ) : (
        <div className="presets-row">
          <span>Hazır düzenler:</span>
          {PRESETS[mode].map((p) => (
            <button key={p.name} type="button" className="preset" onClick={() => load(p)}>
              {p.name}
            </button>
          ))}
          <button type="button" className="preset ghost" onClick={reset}>
            Sıfırla
          </button>
        </div>
      )}

      <div className="layout">
        {exercise && (
          <section className="guide" aria-label="Alıştırma">
            <h2>{exercise.title}</h2>
            <p>{exercise.idea}</p>
            <ol>
              {exercise.steps.map((s, i) => {
                const ok = s.done(values, width)
                return (
                  <li key={s.text} className={i === current && !ok ? 'current' : ok ? 'ok' : undefined}>
                    <span className="mark" aria-label={ok ? 'Tamamlandı' : undefined}>
                      {ok ? '✓' : i + 1}
                    </span>
                    <div className="step-body">
                      {s.text}
                      <small>{s.see}</small>
                      {i === current && <div className="step-control">{stepControl(s)}</div>}
                    </div>
                  </li>
                )
              })}
            </ol>
            <div role="status">
              {done && (
                <div className="success">
                  <p>
                    <strong>Oldu ✓</strong> {exercise.why}
                  </p>
                  <button type="button" onClick={() => (next ? start(next) : reset())}>
                    {next ? 'Sıradaki alıştırma →' : 'Serbest denemeye geç →'}
                  </button>
                </div>
              )}
            </div>
            <button type="button" className="preset" onClick={() => start(exercise)}>
              Baştan başla
            </button>
          </section>
        )}

        {!exercise && (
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
            {spec.container.map(control)}
          </div>
        )}

        <div className="stage">
          <div className="pin">
            {!exercise && widthSlider}
            <div
              className={`preview ${mode}`}
              style={{ ...(toStyle(containerDecls(mode, values)) as React.CSSProperties), width: `${width}%` }}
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

          {!exercise && (
            <>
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
            </>
          )}
        </div>
      </div>
    </div>
  )
}

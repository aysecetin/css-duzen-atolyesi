import { useCallback, useEffect, useState } from 'react'
import { toCss } from './css'
import { ControlView } from './Controls'
import { EXERCISES, PATH, isDone, nextStage } from './exercises'
import type { Step } from './exercises'
import { CssPanel, Preview } from './Preview'
import { SPEC, initialValues } from './spec'
import type { Values } from './spec'

const STORE = 'css-atolyesi-cozulen'

// Gizli pencerede ya da depolama kapalıyken ilerleme yalnızca sayfa açık kaldıkça tutulur.
function readSolved(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORE) ?? '[]')
    return Array.isArray(saved) ? saved.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** Alıştırma sekmesi: etaplı yol haritası ve açık olan etap. */
export function Learn() {
  const [solved, setSolved] = useState(readSolved)
  const [open, setOpen] = useState<number>() // açık etabın PATH içindeki sırası; yoksa harita
  const next = nextStage(solved)
  const count = PATH.filter(({ ex }) => solved.includes(ex.id)).length

  const solve = useCallback((id: string) => setSolved((prev) => (prev.includes(id) ? prev : [...prev, id])), [])

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(solved))
    } catch {
      /* depolama yoksa sorun değil */
    }
  }, [solved])

  return (
    <div className="learn">
      <div className="progress">
        <progress value={count} max={PATH.length} aria-label="İlerleme" />
        <span>
          {count} / {PATH.length} etap
        </span>
      </div>

      {open === undefined ? (
        <>
          {(['flex', 'grid'] as const).map((mode, part) => (
            <section key={mode} className="chapter">
              <h2>
                Bölüm {part + 1}: {mode === 'flex' ? 'Flexbox' : 'Grid'}
              </h2>
              <ol>
                {EXERCISES[mode].map((ex) => {
                  const i = PATH.findIndex((s) => s.ex === ex)
                  const ok = solved.includes(ex.id)
                  const locked = !ok && i > next
                  return (
                    <li key={ex.id}>
                      <button
                        type="button"
                        className={ok ? 'node ok' : locked ? 'node locked' : 'node current'}
                        disabled={locked}
                        onClick={() => setOpen(i)}
                      >
                        <span className="dot" aria-hidden="true">
                          {ok ? '✓' : locked ? '🔒' : i + 1}
                        </span>
                        <span>
                          {ex.title}
                          <small>{ok ? 'Tamamlandı' : locked ? 'Kilitli' : 'Başla →'}</small>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
          {count === PATH.length && <p className="finish">Bütün etapları bitirdiniz. Flexbox ve Grid sekmelerinde serbestçe deneyebilirsiniz.</p>}
          {count > 0 && (
            <button type="button" className="preset" onClick={() => setSolved([])}>
              İlerlemeyi sıfırla
            </button>
          )}
        </>
      ) : (
        <Stage
          key={PATH[open].ex.id}
          index={open}
          onSolve={solve}
          onBack={() => setOpen(undefined)}
          onNext={() => setOpen(open + 1 < PATH.length ? open + 1 : undefined)}
        />
      )}
    </div>
  )
}

interface StageProps {
  index: number
  onSolve: (id: string) => void
  onBack: () => void
  onNext: () => void
}

function Stage({ index, onSolve, onBack, onNext }: StageProps) {
  const { mode, ex } = PATH[index]
  const spec = SPEC[mode]
  const fresh = (): Values => ({ ...initialValues(spec.container), ...ex.start.values })
  const [values, setValues] = useState(fresh)
  const [width, setWidth] = useState(100)
  const [attempt, setAttempt] = useState(0) // baştan kurunca metin kutuları da yenilensin

  const done = isDone(ex, values, width)
  const pending = ex.steps.findIndex((s) => !s.done(values, width))
  // Açık adım: henüz yapılmamış ilk adım, hepsi bittiyse sonuncusu.
  const current = pending === -1 ? ex.steps.length - 1 : pending

  useEffect(() => {
    if (done) onSolve(ex.id)
  }, [done, ex.id, onSolve])

  const restart = () => {
    setValues(fresh())
    setWidth(100)
    setAttempt(attempt + 1)
  }

  const stepControl = ({ prop, presets }: Step) => {
    if (prop === 'width')
      return (
        <label className="width-row">
          <span>Önizleme genişliği</span>
          <input type="range" min={30} max={100} step={5} value={width} onChange={(e) => setWidth(Number(e.target.value))} />
          <output>%{width}</output>
        </label>
      )
    const c = spec.container.find((x) => x.prop === prop)
    if (!c) return null
    return (
      <ControlView
        key={`${attempt}-${prop}`}
        control={c.kind === 'text' && presets ? { ...c, presets } : c}
        values={values}
        scope="learn"
        onChange={(p, v) => setValues((prev) => ({ ...prev, [p]: v }))}
      />
    )
  }

  return (
    <div className="guided">
      <button type="button" className="preset" onClick={onBack}>
        ← Yol haritası
      </button>

      <div className="layout">
        <section className="guide" aria-label="Etap">
          <h2>
            Etap {index + 1}: {ex.title}
          </h2>
          <p>{ex.idea}</p>
          <ol>
            {ex.steps.map((s, i) => {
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
                  <strong>Oldu ✓</strong> {ex.why}
                </p>
                <button type="button" onClick={onNext}>
                  {index + 1 < PATH.length ? 'Devam →' : 'Bitir ✓'}
                </button>
              </div>
            )}
          </div>
          <button type="button" className="preset" onClick={restart}>
            Baştan kur
          </button>
        </section>

        <div className="stage">
          <div className="pin">
            <Preview
              mode={mode}
              values={values}
              items={ex.start.items ?? {}}
              count={ex.start.count}
              itemWidth={ex.start.itemWidth}
              width={width}
            />
          </div>
          <CssPanel css={toCss(mode, values, ex.start.items ?? {}, ex.start.itemWidth)} />
        </div>
      </div>
    </div>
  )
}

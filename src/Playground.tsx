import { useState } from 'react'
import { toCss } from './css'
import { ControlView } from './Controls'
import { CssPanel, Preview } from './Preview'
import { PRESETS, SPEC, initialValues } from './spec'
import type { Mode, Preset, Values } from './spec'

const ABOUT: Record<Mode, string> = {
  flex: 'Tek yönlü düzen: öğeleri bir satırda ya da bir sütunda dizer, hizalar ve boşluğu paylaştırır.',
  grid: 'İki yönlü düzen: satırları ve sütunları birlikte tanımlar, öğeleri hücrelere yerleştirir.',
}

/** Flexbox ve Grid sekmeleri: bütün ayarlar serbestçe denenir. */
export function Playground({ mode }: { mode: Mode }) {
  const spec = SPEC[mode]
  const [values, setValues] = useState<Values>(() => initialValues(spec.container))
  const [count, setCount] = useState(mode === 'flex' ? 5 : 7)
  const [selected, setSelected] = useState(0)
  const [items, setItems] = useState<Record<number, Values>>({})
  const [itemWidth, setItemWidth] = useState<number>()
  const [width, setWidth] = useState(100) // önizleme genişliği (%)
  const [subgrid, setSubgrid] = useState<boolean>() // tanımlıysa kartlı düzen açık

  const sel = Math.min(selected, count - 1)
  const itemValues = { ...initialValues(spec.item), ...items[sel] }

  const setItem = (prop: string, value: string) =>
    setItems((prev) => ({ ...prev, [sel]: { ...prev[sel], [prop]: value } }))

  const load = (layout: Omit<Preset, 'name'>) => {
    setValues({ ...initialValues(spec.container), ...layout.values })
    setCount(layout.count)
    setItems(layout.items ?? {})
    setItemWidth(layout.itemWidth)
    setSubgrid(layout.cards ? false : undefined)
    setSelected(0)
    setWidth(100)
  }

  return (
    <div className="playground">
      <p className="mode-about">{ABOUT[mode]}</p>

      <div className="presets-row">
        <span>Hazır düzenler:</span>
        {PRESETS[mode].map((p) => (
          <button key={p.name} type="button" className="preset" onClick={() => load(p)}>
            {p.name}
          </button>
        ))}
        <button type="button" className="preset ghost" onClick={() => load({ count: mode === 'flex' ? 5 : 7, values: {} })}>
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
          <div className="pin">
            <label className="width-row">
              <span>Önizleme genişliği</span>
              <input type="range" min={30} max={100} step={5} value={width} onChange={(e) => setWidth(Number(e.target.value))} />
              <output>%{width}</output>
            </label>
            {subgrid !== undefined && (
              <label className="subgrid-row">
                <input type="checkbox" checked={subgrid} onChange={(e) => setSubgrid(e.target.checked)} />
                <code>subgrid</code>
                <span>Başlık, metin ve düğme kartlar arasında hizalansın.</span>
              </label>
            )}
            <Preview
              subgrid={subgrid}
              mode={mode}
              values={values}
              items={items}
              count={count}
              itemWidth={itemWidth}
              width={width}
              selected={sel}
              onSelect={setSelected}
            />
          </div>

          <CssPanel css={toCss(mode, values, items, itemWidth, subgrid)} />

          {subgrid === undefined && (
            <>
              <h2>Seçili öğe: {sel + 1}</h2>
              <p className="about">Önizlemede başka bir kutuya tıklayarak öğeyi değiştirin.</p>
              <div className="item-controls">
                {spec.item.map((c) => (
                  <ControlView key={`${sel}-${c.prop}`} control={c} values={itemValues} scope={`${mode}-i${sel}`} onChange={setItem} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

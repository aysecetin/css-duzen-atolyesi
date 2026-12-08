import { useState } from 'react'
import type { Control, Values } from './spec'

interface Props {
  control: Control
  values: Values
  scope: string // aynı özellik adı birden çok yerde geçtiği için radyo grubu adını ayırır
  onChange: (prop: string, value: string) => void
}

export function ControlView({ control, values, scope, onChange }: Props) {
  const value = values[control.prop] ?? control.initial ?? control.def
  const hint = control.hint?.(values) ?? null
  const id = `${scope}-${control.prop}`

  return (
    <fieldset className="control">
      <legend>
        <code>{control.label}</code>
      </legend>
      <p className="about">{control.about}</p>

      {control.kind === 'choice' && (
        <>
          <div className="chips" role="radiogroup" aria-label={control.label}>
            {control.options.map((opt) => (
              <label key={opt.value} className="chip">
                <input
                  type="radio"
                  name={id}
                  value={opt.value}
                  checked={value === opt.value}
                  onChange={() => onChange(control.prop, opt.value)}
                />
                <span>{opt.value}</span>
              </label>
            ))}
          </div>
          <p className="note" aria-live="polite">
            {control.options.find((x) => x.value === value)?.note}
          </p>
        </>
      )}

      {control.kind === 'range' && (
        <>
          <div className="range-row">
            <input
              type="range"
              id={id}
              aria-label={control.label}
              min={control.min}
              max={control.max}
              value={value}
              onChange={(e) => onChange(control.prop, e.target.value)}
            />
            <output htmlFor={id}>
              {value}
              {control.unit}
            </output>
          </div>
          <p className="note">{control.note}</p>
        </>
      )}

      {control.kind === 'text' && (
        <TextField control={control} value={value} id={id} onCommit={(v) => onChange(control.prop, v)} />
      )}

      {hint && (
        <p className="hint" role="note">
          {hint}
        </p>
      )}
    </fieldset>
  )
}

function TextField({
  control,
  value,
  id,
  onCommit,
}: {
  control: Extract<Control, { kind: 'text' }>
  value: string
  id: string
  onCommit: (v: string) => void
}) {
  const [draft, setDraft] = useState(value)
  const [lastValue, setLastValue] = useState(value)
  // Dışarıdan (örn. hazır düzen seçilince) değer değişirse kutuyu eşitle.
  if (value !== lastValue) {
    setLastValue(value)
    setDraft(value)
  }
  const valid = typeof CSS === 'undefined' || CSS.supports(control.css ?? control.prop, draft.trim() || control.def)

  const change = (next: string) => {
    setDraft(next)
    const v = next.trim() || control.def
    if (typeof CSS === 'undefined' || CSS.supports(control.css ?? control.prop, v)) {
      setLastValue(v) // kendi yazdığımız değer kutudaki metni yeniden biçimlemesin
      onCommit(v)
    }
  }

  const field = {
    id,
    className: 'text',
    value: draft,
    'aria-label': control.label,
    'aria-invalid': !valid,
    'aria-describedby': `${id}-err`,
    spellCheck: false,
  }

  return (
    <>
      {control.multiline ? (
        <textarea {...field} rows={5} onChange={(e) => change(e.target.value)} />
      ) : (
        <input {...field} onChange={(e) => change(e.target.value)} />
      )}
      <p id={`${id}-err`} className="error" role="alert">
        {valid
          ? ''
          : `${control.explain?.(draft) ?? 'Bu değer geçerli bir CSS değeri değil.'} Önceki geçerli değer kullanılıyor.`}
      </p>
      <div className="chips">
        {control.presets.map((p) => {
          const { label, value: next } = typeof p === 'string' ? { label: p, value: p } : p
          return (
            <button key={label} type="button" className="preset" onClick={() => change(next)}>
              {label}
            </button>
          )
        })}
      </div>
      <p className="note">{control.note}</p>
    </>
  )
}

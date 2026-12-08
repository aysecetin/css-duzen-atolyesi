import { useState } from 'react'
import { containerDecls, itemDecls, toStyle } from './css'
import type { Mode, Values } from './spec'

const itemHeight = (i: number) => 40 + ((i * 17) % 5) * 14

interface Props {
  mode: Mode
  values: Values
  items: Record<number, Values>
  count: number
  itemWidth?: number
  width: number // önizleme genişliği (%)
  selected?: number
  onSelect?: (i: number) => void
}

export function Preview({ mode, values, items, count, itemWidth, width, selected, onSelect }: Props) {
  const areaOf = (i: number) => {
    const area = mode === 'grid' ? items[i]?.['grid-area'] : undefined
    return area === 'auto' ? undefined : area
  }

  return (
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
          className={`item c${i % 6}${i === selected ? ' selected' : ''}`}
          style={{
            minHeight: mode === 'flex' ? itemHeight(i) : 44,
            width: itemWidth,
            ...(toStyle(itemDecls(mode, items[i])) as React.CSSProperties),
          }}
          aria-pressed={onSelect ? i === selected : undefined}
          aria-label={`Öğe ${i + 1}${areaOf(i) ? `, ${areaOf(i)}` : ''}`}
          onClick={() => onSelect?.(i)}
        >
          {areaOf(i) ?? i + 1}
        </button>
      ))}
    </div>
  )
}

export function CssPanel({ css }: { css: string }) {
  const [copied, setCopied] = useState(false)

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
    <>
      <div className="code-head">
        <h2>CSS</h2>
        <button type="button" className="preset" onClick={copy}>
          {copied ? 'Kopyalandı' : 'Kopyala'}
        </button>
      </div>
      <pre className="code" tabIndex={0} aria-label="Üretilen CSS">
        <code>{css}</code>
      </pre>
    </>
  )
}

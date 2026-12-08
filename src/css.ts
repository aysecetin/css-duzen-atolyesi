import { areaRows } from './areas'
import { SPEC, initialValues } from './spec'
import type { Control, Mode, Values } from './spec'

export type Decl = [prop: string, value: string]

/** Başlangıç değerinden farklı olan kontrolleri CSS bildirimine çevirir. */
export function declarations(controls: Control[], values: Values): Decl[] {
  const out: Decl[] = []
  for (const c of controls) {
    const v = values[c.prop] ?? c.initial ?? c.def
    if (v === c.def) continue
    const fmt = c.kind === 'range' ? c.format : undefined
    out.push([c.css ?? c.prop, fmt ? fmt(v) : v])
  }
  // Aynı özelliği iki kontrol yazıyorsa sonraki kazanır.
  return out.filter(([p], i) => !out.slice(i + 1).some(([q]) => q === p))
}

/** row-gap ve column-gap aynıysa tek `gap` satırında birleştirir. */
function mergeGaps(decls: Decl[]): Decl[] {
  const row = decls.find(([p]) => p === 'row-gap')
  const col = decls.find(([p]) => p === 'column-gap')
  if (!row || !col || row[1] !== col[1]) return decls
  const rest = decls.filter(([p]) => p !== 'row-gap' && p !== 'column-gap')
  return [...rest, ['gap', row[1]]]
}

export function containerDecls(mode: Mode, values: Values): Decl[] {
  const display: Decl = ['display', mode === 'flex' ? 'flex' : 'grid']
  return [display, ...mergeGaps(declarations(SPEC[mode].container, values))]
}

export function itemDecls(mode: Mode, values: Values | undefined): Decl[] {
  return declarations(SPEC[mode].item, { ...initialValues(SPEC[mode].item), ...values })
}

/** Kartın kendi ayarları. subgrid açıkken başlık, metin ve düğme ana ızgaranın üç satırına oturur. */
export function cardDecls(subgrid: boolean): Decl[] {
  const rows: Decl[] = subgrid
    ? [['grid-row', 'span 3'], ['grid-template-rows', 'subgrid']]
    : [['align-content', 'start']]
  return [['display', 'grid'], ...rows, ['row-gap', '8px']]
}

/** grid-template-areas çizimi, şekli görünsün diye satır satır yazılır. */
function format(prop: string, value: string): string {
  const rows = prop === 'grid-template-areas' ? areaRows(value) : null
  return rows?.length ? rows.map((r) => `\n    "${r}"`).join('') : ` ${value}`
}

function block(selector: string, decls: Decl[]): string {
  const body = decls.map(([p, v]) => `  ${p}:${format(p, v)};`).join('\n')
  return `${selector} {\n${body}\n}`
}

/** Ekranda gösterilen, kopyalanabilir CSS. */
export function toCss(
  mode: Mode,
  values: Values,
  items: Record<number, Values>,
  itemWidth?: number,
  subgrid?: boolean, // yalnızca kartlı düzende verilir
): string {
  const parts = [block('.container', containerDecls(mode, values))]
  if (itemWidth) parts.push(block('.item', [['width', `${itemWidth}px`]]))
  if (subgrid !== undefined) parts.push(block('.item', cardDecls(subgrid)))
  const indexes = Object.keys(items)
    .map(Number)
    .sort((a, b) => a - b)
  for (const i of indexes) {
    const decls = itemDecls(mode, items[i])
    if (decls.length) parts.push(block(`.item:nth-child(${i + 1})`, decls))
  }
  return parts.join('\n\n')
}

export function kebabToCamel(prop: string): string {
  return prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
}

export function toStyle(decls: Decl[]): Record<string, string> {
  return Object.fromEntries(decls.map(([p, v]) => [kebabToCamel(p), v]))
}

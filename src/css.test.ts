import { describe, expect, it } from 'vitest'
import { containerDecls, itemDecls, kebabToCamel, toCss, toStyle } from './css'
import { areasError } from './areas'
import { PRESETS, SPEC, initialValues } from './spec'

const flex = () => initialValues(SPEC.flex.container)
const grid = () => initialValues(SPEC.grid.container)

describe('css üretimi', () => {
  it('flex başlangıç durumunda yalnızca display yazar', () => {
    expect(toCss('flex', flex(), {})).toBe('.container {\n  display: flex;\n}')
  })

  it('varsayılan dışındaki değerleri yazar, varsayılanları yazmaz', () => {
    const v = { ...flex(), 'justify-content': 'center', 'flex-direction': 'row' }
    expect(containerDecls('flex', v)).toEqual([
      ['display', 'flex'],
      ['justify-content', 'center'],
    ])
  })

  it('align-items: stretch varsayılan davranış olduğu için yazılmaz, diğerleri yazılır', () => {
    expect(containerDecls('flex', flex())).not.toContainEqual(['align-items', 'stretch'])
    const v = { ...flex(), 'align-items': 'center' }
    expect(containerDecls('flex', v)).toContainEqual(['align-items', 'center'])
  })

  it('grid başlangıcında sütun şablonunu yazar', () => {
    expect(toCss('grid', grid(), {})).toBe(
      '.container {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}',
    )
  })

  it('eşit row-gap ve column-gap tek gap olur', () => {
    const v = { ...grid(), 'row-gap': '12', 'column-gap': '12' }
    const d = containerDecls('grid', v)
    expect(d).toContainEqual(['gap', '12px'])
    expect(d.some(([p]) => p === 'row-gap' || p === 'column-gap')).toBe(false)
  })

  it('farklı gap değerleri ayrı yazılır', () => {
    const v = { ...grid(), 'row-gap': '8', 'column-gap': '20' }
    const d = containerDecls('grid', v)
    expect(d).toContainEqual(['row-gap', '8px'])
    expect(d).toContainEqual(['column-gap', '20px'])
  })

  it('yalnızca biri sıfırdan farklıysa o yazılır', () => {
    const v = { ...grid(), 'column-gap': '16' }
    const d = containerDecls('grid', v)
    expect(d).toContainEqual(['column-gap', '16px'])
    expect(d.some(([p]) => p === 'row-gap' || p === 'gap')).toBe(false)
  })

  it('öğe ayarları nth-child ile yazılır, sıfır tabanlı indeks 1 tabanlı olur', () => {
    const css = toCss('flex', flex(), { 2: { 'flex-grow': '2' } })
    expect(css).toContain('.item:nth-child(3) {\n  flex-grow: 2;\n}')
  })

  it('grid span değeri biçimlenir, 1 ise yazılmaz', () => {
    expect(itemDecls('grid', { 'grid-column': '2' })).toEqual([['grid-column', 'span 2']])
    expect(itemDecls('grid', { 'grid-column': '1' })).toEqual([])
  })

  it('tamamen varsayılan öğe hiçbir şey üretmez', () => {
    expect(toCss('flex', flex(), { 0: { 'flex-grow': '0', 'flex-shrink': '1' } })).toBe(
      '.container {\n  display: flex;\n}',
    )
  })

  it('öğeler indeks sırasına göre yazılır', () => {
    const css = toCss('flex', flex(), { 4: { order: '1' }, 1: { order: '2' } })
    expect(css.indexOf('nth-child(2)')).toBeLessThan(css.indexOf('nth-child(5)'))
  })

  it('hazır düzen öğe genişliği verirse .item kuralı yazılır', () => {
    expect(toCss('flex', flex(), {}, 120)).toContain('.item {\n  width: 120px;\n}')
  })

  it('kebab-case özellik adı camelCase olur', () => {
    expect(kebabToCamel('grid-template-columns')).toBe('gridTemplateColumns')
    expect(toStyle([['flex-grow', '2']])).toEqual({ flexGrow: '2' })
  })
})

describe('grid-template-areas', () => {
  it('çizim satır satır yazılır', () => {
    const v = { ...grid(), 'grid-template-areas': '"header header" "nav main"' }
    expect(toCss('grid', v, {})).toContain('  grid-template-areas:\n    "header header"\n    "nav main";')
  })

  it('öğenin alan adı yazılır, auto yazılmaz', () => {
    expect(itemDecls('grid', { 'grid-area': 'header' })).toEqual([['grid-area', 'header']])
    expect(itemDecls('grid', { 'grid-area': 'auto' })).toEqual([])
  })

  it('geçerli çizimlerde hata yok', () => {
    expect(areasError('none')).toBeNull()
    expect(areasError('"a a"\n". b"')).toBeNull()
    for (const p of PRESETS.grid) expect(areasError(p.values['grid-template-areas'] ?? '')).toBeNull()
  })

  it('geçersiz çizimin nedenini söyler', () => {
    expect(areasError('header main')).toContain('tırnağı')
    expect(areasError('"a a" "b"')).toContain('2. satırda 1')
    expect(areasError('"a a" "a b"')).toContain('"a" alanı dikdörtgen değil')
    expect(areasError('"a b a"')).toContain('dikdörtgen değil')
    expect(areasError('"a" ""')).toContain('2. satır boş')
  })
})

describe('çizgiyle yerleştirme', () => {
  it('grid-column olarak yazılır ve span değerini ezer', () => {
    const d = itemDecls('grid', { 'grid-column': '2', 'grid-column-line': 'content-start / content-end' })
    expect(d).toEqual([['grid-column', 'content-start / content-end']])
  })

  it('auto iken span geçerli kalır', () => {
    expect(itemDecls('grid', { 'grid-row': '2', 'grid-row-line': 'auto' })).toEqual([['grid-row', 'span 2']])
  })
})

describe('kart hizalama (subgrid)', () => {
  it('kapalıyken subgrid satırları yazılmaz', () => {
    const css = toCss('grid', grid(), {}, undefined, false)
    expect(css).toContain('.item {\n  display: grid;\n  align-content: start;\n  row-gap: 8px;\n}')
    expect(css).not.toContain('subgrid')
  })

  it('açıkken kart üç satır kaplar ve satırları devralır', () => {
    expect(toCss('grid', grid(), {}, undefined, true)).toContain(
      '.item {\n  display: grid;\n  grid-row: span 3;\n  grid-template-rows: subgrid;\n  row-gap: 8px;\n}',
    )
  })

  it('kartlı olmayan düzende kart kuralı yazılmaz', () => {
    expect(toCss('grid', grid(), {})).not.toContain('.item {')
  })
})

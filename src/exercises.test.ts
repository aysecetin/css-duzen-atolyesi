import { describe, expect, it } from 'vitest'
import { EXERCISES, PATH, isDone, nextStage } from './exercises'
import { SPEC, initialValues } from './spec'
import type { Mode, Values } from './spec'

const solutions: Record<string, [Values, number?]> = {
  ortala: [{ 'justify-content': 'center', 'align-items': 'center' }],
  menu: [{ 'justify-content': 'space-between', 'align-items': 'center', gap: '16' }],
  'alta-gec': [{ 'flex-wrap': 'wrap' }],
  eksen: [{ 'flex-direction': 'column' }],
  'uc-sutun': [{ 'grid-template-columns': '1fr 1fr 1fr' }],
  kartlar: [{ 'grid-template-columns': 'repeat(auto-fill, minmax(100px, 1fr))' }, 50],
  dense: [{ 'grid-auto-flow': 'dense' }],
  'bos-hucre': [{ 'grid-template-areas': '"header header" "nav  main" ". footer"' }],
}

describe('alıştırmalar', () => {
  for (const mode of ['flex', 'grid'] as Mode[]) {
    for (const ex of EXERCISES[mode]) {
      it(`${ex.id}: başta çözülmemiş, çözümle tamamlanır`, () => {
        const start = { ...initialValues(SPEC[mode].container), ...ex.start.values }
        const [change, width = 100] = solutions[ex.id]
        expect(isDone(ex, start, 100)).toBe(false)
        expect(isDone(ex, { ...start, ...change }, width)).toBe(true)
        // Her adımın gösterecek bir ayarı olmalı.
        const known = ['width', ...SPEC[mode].container.map((c) => c.prop)]
        for (const step of ex.steps) expect(known).toContain(step.prop)
      })
    }
  }
})

describe('alıştırma yolu', () => {
  it('sıradaki etap, ilk çözülmemiş olandır', () => {
    expect(nextStage([])).toBe(0)
    expect(nextStage(['ortala', 'menu'])).toBe(2)
    expect(nextStage(['menu'])).toBe(0)
    expect(nextStage(PATH.map(({ ex }) => ex.id))).toBe(PATH.length)
  })
})

// grid-template-areas çizimini okur: satırları ayırır ve neden geçersiz olduğunu söyler.

/** `"a a" "b c"` metnini satır içeriklerine ayırır. Tırnak dışında bir şey varsa null döner. */
export function areaRows(value: string): string[] | null {
  const quoted = /"([^"]*)"|'([^']*)'/g
  if (value.replace(quoted, '').trim()) return null
  return [...value.matchAll(quoted)].map((m) => m[1] ?? m[2])
}

export function areasError(value: string): string | null {
  const text = value.trim()
  if (!text || text === 'none') return null

  const rows = areaRows(text)
  if (!rows) return 'Her satırı kendi çift tırnağı içine alın, örneğin "header header".'

  const grid = rows.map((r) => r.trim().split(/\s+/).filter(Boolean))
  const empty = grid.findIndex((r) => r.length === 0)
  if (empty !== -1) return `${empty + 1}. satır boş. Boş hücre için nokta (.) yazın.`

  const odd = grid.findIndex((r) => r.length !== grid[0].length)
  if (odd !== -1)
    return `Her satırda aynı sayıda hücre olmalı: 1. satırda ${grid[0].length}, ${odd + 1}. satırda ${grid[odd].length} hücre var.`

  // Her adın kapladığı en küçük dikdörtgen, yalnızca o adla dolu olmalı.
  const names = new Set(grid.flat().filter((n) => !/^\.+$/.test(n)))
  for (const name of names) {
    const cells = grid.flatMap((r, y) => r.flatMap((n, x) => (n === name ? [[x, y]] : [])))
    const xs = cells.map(([x]) => x)
    const ys = cells.map(([, y]) => y)
    const area = (Math.max(...xs) - Math.min(...xs) + 1) * (Math.max(...ys) - Math.min(...ys) + 1)
    if (area !== cells.length) return `"${name}" alanı dikdörtgen değil. L şekli ya da ayrı parçalar olamaz.`
  }
  return null
}

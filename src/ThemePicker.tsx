import { useEffect, useState } from 'react'

const THEMES = [
  { id: 'mor', name: 'Mor-pembe', swatch: '#d6468f' },
  { id: 'mavi', name: 'Gece mavisi', swatch: '#6366f1' },
  { id: 'turkuaz', name: 'Turkuaz', swatch: '#14a596' },
]
const STORE = 'css-atolyesi-tema'

// Gizli pencerede ya da depolama kapalıyken seçim yalnızca sayfa açık kaldıkça tutulur.
function readTheme(): string {
  try {
    const saved = localStorage.getItem(STORE)
    return THEMES.some((t) => t.id === saved) ? saved! : THEMES[0].id
  } catch {
    return THEMES[0].id
  }
}

export function ThemePicker() {
  const [theme, setTheme] = useState(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(STORE, theme)
    } catch {
      /* depolama yoksa sorun değil */
    }
  }, [theme])

  return (
    <fieldset className="themes">
      <legend>Renk teması</legend>
      {THEMES.map((t) => (
        <label key={t.id} title={t.name}>
          <input type="radio" name="tema" value={t.id} checked={theme === t.id} onChange={() => setTheme(t.id)} />
          <span style={{ background: t.swatch }} />
          <span className="theme-name">{t.name}</span>
        </label>
      ))}
    </fieldset>
  )
}

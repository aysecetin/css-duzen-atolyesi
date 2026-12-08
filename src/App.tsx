import { useId, useState } from 'react'
import { Learn } from './Learn'
import { Playground } from './Playground'
import { ThemePicker } from './ThemePicker'
import './App.css'

type Tab = 'flex' | 'grid' | 'learn'
const TABS: Tab[] = ['flex', 'grid', 'learn']
const TITLES: Record<Tab, string> = { flex: 'Flexbox', grid: 'Grid', learn: 'Alıştırma' }

export default function App() {
  const [tab, setTab] = useState<Tab>('flex')
  const uid = useId()

  const move = (from: Tab, by: number) => {
    const next = TABS[(TABS.indexOf(from) + by + TABS.length) % TABS.length]
    setTab(next)
    document.getElementById(`${uid}-tab-${next}`)?.focus()
  }

  return (
    <main>
      <header>
        <h1>CSS Düzen Atölyesi</h1>
        <p>
          Bir ayarı değiştirin, kutuların nasıl hareket ettiğini görün. Yeniyseniz "Alıştırma" sekmesinden
          başlayın.
        </p>
        <ThemePicker />
      </header>

      <div role="tablist" aria-label="Bölüm" className="tabs">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            id={`${uid}-tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`${uid}-panel-${t}`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') move(t, 1)
              if (e.key === 'ArrowLeft') move(t, -1)
            }}
          >
            {TITLES[t]}
          </button>
        ))}
      </div>

      {TABS.map((t) => (
        <div key={t} role="tabpanel" id={`${uid}-panel-${t}`} aria-labelledby={`${uid}-tab-${t}`} hidden={tab !== t}>
          {t === 'learn' ? <Learn /> : <Playground mode={t} />}
        </div>
      ))}

      <footer>
        Önizleme tarayıcının kendi CSS motorunu kullanır; gördükleriniz gerçek davranıştır. Kod,{' '}
        <code>.container</code> ve <code>.item</code> sınıflarıyla kopyalanmaya hazırdır.
      </footer>
    </main>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useStore } from './store'

const STORAGE_KEY = 'estancia-diseno'

function RulerMark() {
  return (
    <span className="brand__mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
        <rect x="2.5" y="7" width="19" height="10" rx="2" />
        <path d="M7 7v4M11 7v3M15 7v4M19 7v3" />
      </svg>
    </span>
  )
}

export default function TopBar({ roomOpen, onToggleRoom, onAddRoom, view2d, onToggleView, notify }) {
  const room = useStore((s) => s.room)
  const furniture = useStore((s) => s.furniture)
  const load = useStore((s) => s.load)
  const clearAll = useStore((s) => s.clearAll)

  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [menuOpen])

  const close = () => setMenuOpen(false)

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ room, furniture }))
    notify('Diseño guardado')
    close()
  }

  const open = () => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return (notify('No hay nada guardado'), close())
    try {
      load(JSON.parse(raw))
      notify('Diseño cargado')
    } catch {
      notify('No se pudo abrir el archivo')
    }
    close()
  }

  const exportPNG = () => {
    const canvas = document.querySelector('.stage canvas')
    if (canvas) {
      const a = document.createElement('a')
      a.download = 'estancia.png'
      a.href = canvas.toDataURL('image/png')
      a.click()
      notify('Imagen descargada')
    }
    close()
  }

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ room, furniture }, null, 2)], {
      type: 'application/json',
    })
    const a = document.createElement('a')
    a.download = 'estancia.json'
    a.href = URL.createObjectURL(blob)
    a.click()
    URL.revokeObjectURL(a.href)
    close()
  }

  const empty = () => {
    clearAll()
    notify('Espacio vaciado')
    close()
  }

  return (
    <header className="topbar glass">
      <div className="brand">
        <RulerMark />
        <span className="brand__text">
          <span className="brand__name">Estancia</span>
          <span className="brand__tag">Diseña tu espacio en 3D</span>
        </span>
      </div>

      <div className="topbar__actions">
        <button type="button" className="tbtn tbtn--accent" onClick={onAddRoom}>
          <span className="tbtn__icon" aria-hidden="true">＋</span>
          <span className="tbtn__label">Cuarto</span>
        </button>
        <button
          type="button"
          className="tbtn"
          aria-pressed={view2d}
          onClick={onToggleView}
        >
          <span className="tbtn__icon" aria-hidden="true">{view2d ? '📦' : '🗺️'}</span>
          <span className="tbtn__label">{view2d ? 'Vista 3D' : 'Vista 2D'}</span>
        </button>
        <button
          type="button"
          className="tbtn"
          aria-pressed={roomOpen}
          onClick={onToggleRoom}
        >
          <span className="tbtn__icon" aria-hidden="true">⌗</span>
          <span className="tbtn__label">Cuartos</span>
        </button>

        <div className="menu" ref={menuRef}>
          <button
            type="button"
            className="tbtn tbtn--primary"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="tbtn__icon" aria-hidden="true">✦</span>
            <span className="tbtn__label">Proyecto</span>
          </button>

          {menuOpen && (
            <div className="menu__pop glass" role="menu">
              <button type="button" className="menu__item" role="menuitem" onClick={save}>
                💾 Guardar
              </button>
              <button type="button" className="menu__item" role="menuitem" onClick={open}>
                📂 Abrir guardado
              </button>
              <div className="menu__sep" />
              <button type="button" className="menu__item" role="menuitem" onClick={exportPNG}>
                🖼️ Descargar imagen
              </button>
              <button type="button" className="menu__item" role="menuitem" onClick={exportJSON}>
                ⬇️ Exportar archivo
              </button>
              <div className="menu__sep" />
              <button
                type="button"
                className="menu__item menu__item--danger"
                role="menuitem"
                onClick={empty}
              >
                🗑️ Vaciar espacio
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

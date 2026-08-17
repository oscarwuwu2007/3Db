import { useEffect, useRef, useState } from 'react'
import {
  Menu,
  LayoutGrid,
  Palette,
  FilePlus,
  Save,
  FolderPlus,
  FolderOpen,
  Image,
  FileDown,
  Trash2,
} from 'lucide-react'
import { useStore } from './store'
import { saveProject } from './projects'
import MoscMark from './MoscMark'

export default function TopBar({
  onToggleRoom,
  onTogglePaint,
  onOpenProjects,
  view2d,
  onSetView2d,
  drawing,
  notify,
  projectId,
  projectName,
  onProjectChange,
}) {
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

  const newProject = () => {
    load({})
    onProjectChange(null, null)
    notify('Proyecto nuevo')
    close()
  }

  const save = () => {
    const name = projectName || 'Mi diseño'
    const id = saveProject({ id: projectId, name, room, furniture })
    onProjectChange(id, name)
    notify('Proyecto guardado')
    close()
  }

  const saveAs = () => {
    const name = window.prompt('Nombre del proyecto', projectName || 'Mi diseño')
    if (!name) return close()
    const id = saveProject({ id: null, name, room, furniture })
    onProjectChange(id, name.trim())
    notify(`Guardado como «${name.trim()}»`)
    close()
  }

  const openProjects = () => {
    onOpenProjects()
    close()
  }

  const openRooms = () => {
    onToggleRoom()
    close()
  }

  const openPaint = () => {
    onTogglePaint()
    close()
  }

  const exportPNG = () => {
    const canvas = document.querySelector('.canvas-pane canvas')
    if (canvas) {
      const a = document.createElement('a')
      a.download = `${(projectName || 'mosc').toLowerCase().replace(/\s+/g, '-')}.png`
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
    a.download = `${(projectName || 'mosc').toLowerCase().replace(/\s+/g, '-')}.json`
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
        <span className="brand__mark">
          <MoscMark size={30} />
        </span>
        <span className="brand__text">
          <span className="brand__name">Mosc</span>
          <span className="brand__tag">{projectName || 'Diseña tu espacio en 3D'}</span>
        </span>
      </div>

      <div className="topbar__actions">
        <div className="viewswitch" role="group" aria-label="Vista 2D o 3D">
          <button
            type="button"
            className={`viewswitch__btn ${view2d ? 'viewswitch__btn--active' : ''}`}
            aria-pressed={view2d}
            disabled={drawing}
            onClick={() => onSetView2d(true)}
          >
            2D
          </button>
          <button
            type="button"
            className={`viewswitch__btn ${!view2d ? 'viewswitch__btn--active' : ''}`}
            aria-pressed={!view2d}
            disabled={drawing}
            onClick={() => onSetView2d(false)}
          >
            3D
          </button>
        </div>

        <div className="menu" ref={menuRef}>
          <button
            type="button"
            className="tbtn tbtn--primary"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <Menu size={15} />
            <span className="tbtn__label">Menú</span>
          </button>

          {menuOpen && (
            <div className="menu__pop glass" role="menu">
              <button type="button" className="menu__item" role="menuitem" onClick={openRooms}>
                <LayoutGrid size={15} /> Cuarto
              </button>
              <button type="button" className="menu__item" role="menuitem" onClick={openPaint}>
                <Palette size={15} /> Pintura
              </button>
              <div className="menu__sep" />
              <button type="button" className="menu__item" role="menuitem" onClick={newProject}>
                <FilePlus size={15} /> Nuevo proyecto
              </button>
              <button type="button" className="menu__item" role="menuitem" onClick={save}>
                <Save size={15} /> Guardar
              </button>
              <button type="button" className="menu__item" role="menuitem" onClick={saveAs}>
                <FolderPlus size={15} /> Guardar como…
              </button>
              <button type="button" className="menu__item" role="menuitem" onClick={openProjects}>
                <FolderOpen size={15} /> Mis proyectos
              </button>
              <div className="menu__sep" />
              <button type="button" className="menu__item" role="menuitem" onClick={exportPNG}>
                <Image size={15} /> Descargar imagen
              </button>
              <button type="button" className="menu__item" role="menuitem" onClick={exportJSON}>
                <FileDown size={15} /> Exportar archivo
              </button>
              <div className="menu__sep" />
              <button
                type="button"
                className="menu__item menu__item--danger"
                role="menuitem"
                onClick={empty}
              >
                <Trash2 size={15} /> Vaciar espacio
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

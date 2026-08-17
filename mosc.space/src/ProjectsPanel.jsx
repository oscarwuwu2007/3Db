import { useState } from 'react'
import { FolderOpen, Pencil, Trash2, X } from 'lucide-react'
import { useStore } from './store'
import { listProjects, renameProject, deleteProject } from './projects'

const fmtDate = (ts) =>
  new Date(ts).toLocaleDateString('es', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function ProjectsPanel({ open, onClose, currentId, onOpenProject, notify }) {
  const load = useStore((s) => s.load)
  const [projects, setProjects] = useState(() => listProjects())

  if (!open) return null

  const refresh = () => setProjects(listProjects())

  const openProject = (p) => {
    load(p.data)
    onOpenProject(p.id, p.name)
    notify(`«${p.name}» abierto`)
    onClose()
  }

  const rename = (p, e) => {
    e.stopPropagation()
    const name = window.prompt('Nuevo nombre', p.name)
    if (!name) return
    renameProject(p.id, name)
    refresh()
    if (p.id === currentId) onOpenProject(p.id, name.trim())
  }

  const remove = (p, e) => {
    e.stopPropagation()
    if (!window.confirm(`¿Borrar «${p.name}»? No se puede deshacer.`)) return
    deleteProject(p.id)
    refresh()
    if (p.id === currentId) onOpenProject(null, null)
  }

  return (
    <aside className="sheet sheet--left glass">
      <div className="sheet__head">
        <span className="sheet__title">
          <FolderOpen size={18} /> Mis proyectos
        </span>
        <button type="button" className="iconbtn" onClick={onClose} aria-label="Cerrar">
          <X size={16} />
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="hint">
          Todavía no guardaste ningún proyecto. Usá «Guardar como…» en el menú Proyecto.
        </p>
      ) : (
        <div className="rooms">
          {projects.map((p) => (
            <div
              key={p.id}
              className={`room-row ${p.id === currentId ? 'room-row--active' : ''}`}
              onClick={() => openProject(p)}
            >
              <div className="room-row__name">
                {p.name}
                <span className="room-row__size" style={{ display: 'block', marginTop: 2 }}>
                  {fmtDate(p.updatedAt)}
                </span>
              </div>
              <button type="button" className="iconbtn" onClick={(e) => rename(p, e)} aria-label="Renombrar">
                <Pencil size={14} />
              </button>
              <button type="button" className="iconbtn" onClick={(e) => remove(p, e)} aria-label="Borrar">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="hint">Se guardan en este navegador (localStorage) — no hay cuenta ni servidor.</p>
    </aside>
  )
}

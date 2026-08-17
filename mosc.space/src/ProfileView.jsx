import { useState } from 'react'
import { Download, Upload, Trash2, Info, ShieldCheck, Ruler, ChevronRight } from 'lucide-react'
import { listProjects, deleteProject } from './projects'

const PROJECTS_KEY = 'estancia-proyectos'

export default function ProfileView({ notify }) {
  const [count, setCount] = useState(() => listProjects().length)

  const exportBackup = () => {
    const raw = localStorage.getItem(PROJECTS_KEY) || '[]'
    const blob = new Blob([raw], { type: 'application/json' })
    const a = document.createElement('a')
    a.download = 'mosc-backup.json'
    a.href = URL.createObjectURL(blob)
    a.click()
    URL.revokeObjectURL(a.href)
    notify('Backup descargado')
  }

  const importBackup = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const incoming = JSON.parse(reader.result)
        if (!Array.isArray(incoming)) throw new Error('formato inválido')
        const byId = new Map(listProjects().map((p) => [p.id, p]))
        for (const p of incoming) byId.set(p.id, p)
        localStorage.setItem(PROJECTS_KEY, JSON.stringify([...byId.values()]))
        setCount(byId.size)
        notify('Backup importado')
      } catch {
        notify('El archivo no es un backup válido')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const wipeAll = () => {
    if (
      !window.confirm(
        '¿Borrar todos los proyectos guardados en este navegador? No se puede deshacer.',
      )
    )
      return
    for (const p of listProjects()) deleteProject(p.id)
    setCount(0)
    notify('Datos borrados')
  }

  return (
    <div className="view view--profile">
      <header className="view__head">
        <h1 className="view__title">Perfil</h1>
        <p className="view__subtitle">
          mosc.space no tiene cuentas ni servidor: todo tu trabajo vive en este navegador.
        </p>
      </header>

      <section className="settings-group">
        <h2 className="settings-group__title">Cuenta</h2>
        <div className="settings-list">
          <div className="settings-row">
            <span className="settings-row__icon">
              <ShieldCheck size={18} />
            </span>
            <span className="settings-row__body">
              <span className="settings-row__label">Sin cuenta</span>
              <span className="settings-row__desc">
                No hay login ni datos en un servidor — corre 100% local.
              </span>
            </span>
          </div>
          <div className="settings-row">
            <span className="settings-row__icon">
              <Ruler size={18} />
            </span>
            <span className="settings-row__body">
              <span className="settings-row__label">
                {count} proyecto{count === 1 ? '' : 's'} guardado{count === 1 ? '' : 's'}
              </span>
              <span className="settings-row__desc">Guardados en este navegador (localStorage)</span>
            </span>
          </div>
        </div>
      </section>

      <section className="settings-group">
        <h2 className="settings-group__title">Datos</h2>
        <div className="settings-list">
          <button type="button" className="settings-row settings-row--action" onClick={exportBackup}>
            <span className="settings-row__icon">
              <Download size={18} />
            </span>
            <span className="settings-row__body">
              <span className="settings-row__label">Exportar backup</span>
              <span className="settings-row__desc">Descarga un .json con todos tus proyectos</span>
            </span>
            <ChevronRight className="settings-row__chevron" size={16} />
          </button>

          <label className="settings-row settings-row--action">
            <span className="settings-row__icon">
              <Upload size={18} />
            </span>
            <span className="settings-row__body">
              <span className="settings-row__label">Importar backup</span>
              <span className="settings-row__desc">Sumá proyectos desde un archivo .json</span>
            </span>
            <ChevronRight className="settings-row__chevron" size={16} />
            <input
              type="file"
              accept="application/json"
              onChange={importBackup}
              style={{ display: 'none' }}
            />
          </label>

          <button
            type="button"
            className="settings-row settings-row--action settings-row--danger"
            onClick={wipeAll}
          >
            <span className="settings-row__icon">
              <Trash2 size={18} />
            </span>
            <span className="settings-row__body">
              <span className="settings-row__label">Borrar todo</span>
              <span className="settings-row__desc">Elimina todos los proyectos guardados</span>
            </span>
            <ChevronRight className="settings-row__chevron" size={16} />
          </button>
        </div>
      </section>

      <section className="settings-group">
        <h2 className="settings-group__title">Ayuda</h2>
        <div className="settings-list">
          <div className="settings-row">
            <span className="settings-row__icon">
              <Info size={18} />
            </span>
            <span className="settings-row__body">
              <span className="settings-row__label">Acerca de mosc.space</span>
              <span className="settings-row__desc">
                Editor de interiores en 3D — versión local, sin servidor.
              </span>
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}

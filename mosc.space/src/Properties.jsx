import { useState } from 'react'
import { ChevronRight, Copy, Pencil, Trash2, X } from 'lucide-react'
import { useStore } from './store'
import { getDef } from './catalog'
import ColorRow from './ColorRow'

const SWATCHES = ['#6b7280', '#1f2937', '#8b5a2b', '#7c8aa8', '#3f7d4f', '#b5651d', '#e5e7eb']
const MOBILE_WIDTH = 720

export default function Properties() {
  const selectedId = useStore((s) => s.selectedId)
  const furniture = useStore((s) => s.furniture)
  const update = useStore((s) => s.updateFurniture)
  const remove = useStore((s) => s.removeFurniture)
  const duplicate = useStore((s) => s.duplicate)
  const select = useStore((s) => s.select)

  // En desktop el panel arranca abierto (como antes). En mobile arranca como
  // mini menú (Editar, Duplicar, ›) y hay que tocar para ver el resto —se
  // reinicia cada vez que cambia el mueble seleccionado.
  const [expanded, setExpanded] = useState(() => window.innerWidth > MOBILE_WIDTH)
  const [expandedFor, setExpandedFor] = useState(selectedId)
  if (selectedId !== expandedFor) {
    setExpandedFor(selectedId)
    setExpanded(window.innerWidth > MOBILE_WIDTH)
  }

  const item = furniture.find((f) => f.id === selectedId)
  if (!item) return null

  const def = getDef(item.type)
  const deg = Math.round((item.rotationY * 180) / Math.PI)
  const [w, h, d] = def.footprint

  return (
    <aside className="sheet sheet--floating glass">
      <div className="sheet__head">
        <span className="sheet__title">
          <span className="sheet__emoji">{def.emoji}</span>
          {def.name}
        </span>
        <button
          type="button"
          className="iconbtn"
          onClick={() => select(null)}
          aria-label="Cerrar"
        >
          <X size={16} />
        </button>
      </div>

      <div className="btn-row">
        <button
          type="button"
          className={`btn ${expanded ? 'btn--active' : ''}`}
          onClick={() => setExpanded((v) => !v)}
        >
          <Pencil size={14} /> Editar
        </button>
        <button type="button" className="btn" onClick={() => duplicate(item.id)}>
          <Copy size={14} /> Duplicar
        </button>
        <button
          type="button"
          className="iconbtn"
          aria-expanded={expanded}
          aria-label={expanded ? 'Menos opciones' : 'Más opciones'}
          onClick={() => setExpanded((v) => !v)}
        >
          <ChevronRight size={16} className={`chev ${expanded ? 'chev--open' : ''}`} />
        </button>
      </div>

      {expanded && (
        <>
          <div className="ctrl">
            <div className="ctrl__top">
              <span className="ctrl__label">Girar</span>
              <span className="gauge">{deg}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              step="1"
              value={deg}
              onChange={(e) =>
                update(item.id, { rotationY: (Number(e.target.value) * Math.PI) / 180 })
              }
            />
          </div>

          {item.type === 'ventana' && (
            <div className="ctrl">
              <div className="ctrl__top">
                <span className="ctrl__label">Altura del piso</span>
                <span className="gauge">{(item.elevation ?? 0).toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="2.0"
                step="0.05"
                value={item.elevation ?? 0.95}
                onChange={(e) => update(item.id, { elevation: Number(e.target.value) })}
              />
            </div>
          )}

          <div className="ctrl">
            <div className="ctrl__top">
              <span className="ctrl__label">Tamaño</span>
              <span className="gauge">{item.scale.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.5"
              step="0.05"
              value={item.scale}
              onChange={(e) => update(item.id, { scale: Number(e.target.value) })}
            />
          </div>

          <div className="ctrl">
            <div className="ctrl__top">
              <span className="ctrl__label">Color</span>
            </div>
            <ColorRow
              value={item.color}
              options={SWATCHES}
              onChange={(color) => update(item.id, { color })}
            />
          </div>

          <div className="dims">
            <strong>{(w * item.scale).toFixed(2)}</strong> ×{' '}
            <strong>{(d * item.scale).toFixed(2)}</strong> ×{' '}
            <strong>{(h * item.scale).toFixed(2)}</strong> m
          </div>

          <div className="btn-row">
            <button type="button" className="btn btn--danger" onClick={() => remove(item.id)}>
              <Trash2 size={14} /> Borrar
            </button>
          </div>

          {(item.type === 'puerta' || item.type === 'ventana') && (
            <p className="hint">
              Arrastrá {item.type === 'puerta' ? 'la puerta' : 'la ventana'} cerca de una pared
              para que encaje sola.
            </p>
          )}
        </>
      )}
    </aside>
  )
}

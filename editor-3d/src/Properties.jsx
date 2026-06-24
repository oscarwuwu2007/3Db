import { useStore } from './store'
import { getDef } from './catalog'
import ColorRow from './ColorRow'

const SWATCHES = ['#6b7280', '#1f2937', '#8b5a2b', '#7c8aa8', '#3f7d4f', '#b5651d', '#e5e7eb']

export default function Properties() {
  const selectedId = useStore((s) => s.selectedId)
  const furniture = useStore((s) => s.furniture)
  const update = useStore((s) => s.updateFurniture)
  const remove = useStore((s) => s.removeFurniture)
  const duplicate = useStore((s) => s.duplicate)
  const select = useStore((s) => s.select)

  const item = furniture.find((f) => f.id === selectedId)
  if (!item) return null

  const def = getDef(item.type)
  const deg = Math.round((item.rotationY * 180) / Math.PI)
  const [w, h, d] = def.footprint

  return (
    <aside className="sheet sheet--right glass">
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
          ✕
        </button>
      </div>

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
        <button type="button" className="btn" onClick={() => duplicate(item.id)}>
          Duplicar
        </button>
        <button type="button" className="btn btn--danger" onClick={() => remove(item.id)}>
          Borrar
        </button>
      </div>
    </aside>
  )
}

import { LayoutGrid, RotateCcw, X } from 'lucide-react'
import { useStore } from './store'
import { polygonArea } from './polygon'
import ColorRow from './ColorRow'

const WALL_COLORS = ['#eef2f7', '#e7e1d6', '#dfe7e4', '#e8e2ea', '#f3e6e6', '#1f2733']
const FLOOR_COLORS = ['#cdb89a', '#b5895f', '#8a8f99', '#d8d2c4', '#7a6a58', '#3f4750']

function Slider({ label, unit, min, max, step, value, onChange }) {
  return (
    <div className="ctrl">
      <div className="ctrl__top">
        <span className="ctrl__label">{label}</span>
        <span className="gauge">
          {value.toFixed(1)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export default function RoomPanel({ open, onClose }) {
  const room = useStore((s) => s.room)
  const updateRoom = useStore((s) => s.updateRoom)
  const redrawRoom = useStore((s) => s.redrawRoom)

  if (!open) return null

  return (
    <aside className="sheet sheet--left glass">
      <div className="sheet__head">
        <span className="sheet__title">
          <LayoutGrid size={18} /> Cuarto
        </span>
        <button type="button" className="iconbtn" onClick={onClose} aria-label="Cerrar">
          <X size={16} />
        </button>
      </div>

      {!room ? (
        <p className="hint">Todavía no dibujaste tu cuarto. Usá el botón «Cuarto» de arriba.</p>
      ) : (
        <>
          <label className="ctrl">
            <span className="ctrl__label">Nombre</span>
            <input
              type="text"
              className="tinput"
              value={room.name}
              maxLength={24}
              onChange={(e) => updateRoom({ name: e.target.value })}
            />
          </label>

          <Slider
            label="Alto"
            unit="m"
            min={2}
            max={4}
            step={0.1}
            value={room.height}
            onChange={(height) => updateRoom({ height })}
          />

          <div className="ctrl">
            <div className="ctrl__top">
              <span className="ctrl__label">Paredes</span>
            </div>
            <ColorRow
              value={room.wallColor}
              options={WALL_COLORS}
              onChange={(wallColor) => updateRoom({ wallColor })}
            />
          </div>

          <div className="ctrl">
            <div className="ctrl__top">
              <span className="ctrl__label">Piso</span>
            </div>
            <div className="catalog__cats">
              <button
                type="button"
                className={`chip ${room.floorMaterial === 'madera' ? 'chip--active' : ''}`}
                onClick={() => updateRoom({ floorMaterial: 'madera' })}
              >
                <span className="swatch swatch--wood" /> Madera
              </button>
              <button
                type="button"
                className={`chip ${room.floorMaterial === 'color' ? 'chip--active' : ''}`}
                onClick={() => updateRoom({ floorMaterial: 'color' })}
              >
                <span className="swatch" style={{ background: room.floorColor }} /> Color
              </button>
            </div>
            {room.floorMaterial === 'color' && (
              <ColorRow
                value={room.floorColor}
                options={FLOOR_COLORS}
                onChange={(floorColor) => updateRoom({ floorColor })}
              />
            )}
          </div>

          <div className="dims">
            Área <strong>{polygonArea(room.points).toFixed(1)}</strong> m²
          </div>

          <div className="btn-row">
            <button type="button" className="btn btn--danger" onClick={redrawRoom}>
              <RotateCcw size={14} /> Rehacer cuarto
            </button>
          </div>
          <p className="hint">
            Arrastrá las esquinas celestes para ajustar la forma. Arrastrá el piso en vista 2D
            para agrandarlo o achicarlo. Tocá afuera del cuarto para moverte por el plano.
          </p>
        </>
      )}
    </aside>
  )
}

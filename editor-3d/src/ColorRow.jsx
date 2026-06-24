// Fila de colores: swatches rápidos + un botón "personalizado" con la rueda nativa.
export default function ColorRow({ value, onChange, options }) {
  const known = options.some((c) => c.toLowerCase() === value?.toLowerCase())
  return (
    <div className="swatches">
      {options.map((c) => (
        <button
          key={c}
          type="button"
          className={`swatch ${value?.toLowerCase() === c.toLowerCase() ? 'swatch--active' : ''}`}
          style={{ background: c }}
          onClick={() => onChange(c)}
          aria-label={`Color ${c}`}
        />
      ))}
      <label
        className={`swatch swatch--custom ${!known ? 'swatch--active' : ''}`}
        title="Color personalizado"
      >
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  )
}

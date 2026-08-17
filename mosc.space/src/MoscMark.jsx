// Logo real de mosc.space (entrega/icono/mosc-icono.svg), inline para que quede nítido a cualquier tamaño.
export default function MoscMark({ size = 24 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <rect width="100" height="100" rx="27" fill="#7CDCB2" />
      <g transform="translate(19,19) scale(0.62)">
        <rect x="6" y="18" width="16" height="60" rx="8" fill="#0D7396" />
        <rect x="78" y="18" width="16" height="60" rx="8" fill="#0D7396" />
        <rect x="-8" y="0" width="16" height="64" rx="8" fill="#0D7396" transform="translate(28,18) rotate(-20.1)" />
        <rect x="-8" y="0" width="16" height="64" rx="8" fill="#0D7396" transform="translate(72,18) rotate(20.1)" />
      </g>
    </svg>
  )
}

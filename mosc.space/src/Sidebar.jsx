import { ShoppingBag, Sofa, User } from 'lucide-react'
import MoscMark from './MoscMark'

const ITEMS = [
  { id: 'store', label: 'Tiendas', Icon: ShoppingBag },
  { id: 'room', label: 'Cuartos', Icon: Sofa },
  { id: 'profile', label: 'Perfil', Icon: User },
]

export default function Sidebar({ view, onChange }) {
  return (
    <nav className="sidenav glass" aria-label="Navegación principal">
      <div className="sidenav__brand">
        <MoscMark size={26} />
      </div>

      {ITEMS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`sidenav__item ${view === id ? 'sidenav__item--active' : ''}`}
          onClick={() => onChange(id)}
          aria-current={view === id ? 'page' : undefined}
          aria-label={label}
          title={label}
        >
          <Icon className="sidenav__icon" strokeWidth={2} />
        </button>
      ))}
    </nav>
  )
}

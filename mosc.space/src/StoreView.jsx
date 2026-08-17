import { useState } from 'react'
import { Search, Plus, X, User } from 'lucide-react'
import { useStore } from './store'
import { CATALOG, CATEGORIES } from './catalog'
import { CATEGORY_ICONS } from './categoryIcons'

// No hay backend real de tiendas todavía — precio y comercio son datos de
// referencia, generados de forma estable a partir del tipo de mueble (mismo
// mueble = mismo precio siempre, no cambia en cada render).
const STORES = ['CasaViva', 'Nórdico Home', 'Loft & Co.', 'Raíz Muebles', 'Interior Sur', 'Muebles del Valle']

const hashStr = (s) => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

const mockListing = (type) => {
  const h = hashStr(type)
  const store = STORES[h % STORES.length]
  const price = (30 + (h % 420)) * 1000
  return { store, price }
}

const formatPrice = (n) => `$${n.toLocaleString('es-AR')}`

function ProductCard({ item, onAdd }) {
  const { store, price } = mockListing(item.type)

  return (
    <div className="product-card">
      <div className="product-card__photo">
        <span className="product-card__emoji">{item.emoji}</span>
      </div>
      <div className="product-card__body">
        <span className="product-card__store">{store}</span>
        <span className="product-card__name">{item.name}</span>
        <span className="product-card__price">{formatPrice(price)}</span>
      </div>
      <button type="button" className="product-card__cta" onClick={() => onAdd(item)}>
        <Plus size={15} /> Agregar al cuarto
      </button>
    </div>
  )
}

export default function StoreView({ onOpenRoom, onOpenProfile, notify }) {
  const addFurniture = useStore((s) => s.addFurniture)
  const [cat, setCat] = useState('Todos')
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const items = CATALOG.filter((i) => {
    if (cat !== 'Todos' && i.cat !== cat) return false
    if (!q) return true
    const { store } = mockListing(i.type)
    return (
      i.name.toLowerCase().includes(q) ||
      i.cat.toLowerCase().includes(q) ||
      store.toLowerCase().includes(q)
    )
  })

  const handleAdd = (item) => {
    addFurniture(item.type)
    notify(`${item.name} agregado al cuarto`)
    onOpenRoom()
  }

  return (
    <div className="view view--store">
      <div className="store-toolbar glass">
        <header className="view__head store-head">
          <div>
            <h1 className="view__title">Tiendas</h1>
            <p className="view__subtitle">
              Buscá y compará muebles, agregalos directo a tu cuarto. Precios de referencia.
            </p>
          </div>
          <button
            type="button"
            className="avatar-btn"
            onClick={onOpenProfile}
            aria-label="Ir a Perfil"
            title="Perfil"
          >
            <User size={18} />
          </button>
        </header>

        <label className="catalog__search">
          <Search className="catalog__search-icon" />
          <input
            type="text"
            placeholder="Buscar por mueble, categoría o tienda…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="catalog__search-clear"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
            >
              <X size={13} />
            </button>
          )}
        </label>

        <div className="catalog__cats">
          {['Todos', ...CATEGORIES].map((c) => {
            const Icon = CATEGORY_ICONS[c]
            return (
              <button
                key={c}
                type="button"
                className={`chip ${cat === c ? 'chip--active' : ''}`}
                onClick={() => setCat(c)}
              >
                {Icon && <Icon size={13} className="chip__icon" />}
                {c}
              </button>
            )
          })}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="hint" style={{ padding: '0 clamp(20px, 5vw, 64px)' }}>
          Sin resultados para «{query}».
        </p>
      ) : (
        <div className="store-grid">
          {items.map((item) => (
            <ProductCard key={item.type} item={item} onAdd={handleAdd} />
          ))}
        </div>
      )}
    </div>
  )
}

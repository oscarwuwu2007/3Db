import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { useStore } from './store'
import { CATALOG, CATEGORIES } from './catalog'
import { CATEGORY_ICONS } from './categoryIcons'

export default function CatalogBar() {
  const addFurniture = useStore((s) => s.addFurniture)
  const [cat, setCat] = useState('Todos')
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const items = CATALOG.filter(
    (i) => (cat === 'Todos' || i.cat === cat) && (!q || i.name.toLowerCase().includes(q)),
  )

  return (
    <div className="catalog glass">
      <label className="catalog__search">
        <Search className="catalog__search-icon" />
        <input
          type="text"
          placeholder="Buscar mueble…"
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

      <div className="catalog__items">
        {items.length === 0 ? (
          <p className="catalog__empty hint">Sin resultados para «{query}».</p>
        ) : (
          items.map((item) => (
            <button
              key={item.type}
              type="button"
              className="card"
              onClick={() => addFurniture(item.type)}
              title={`Añadir ${item.name}`}
            >
              <span className="card__emoji">{item.emoji}</span>
              <span className="card__name">{item.name}</span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}

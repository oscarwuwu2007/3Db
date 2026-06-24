import { useState } from 'react'
import { useStore } from './store'
import { CATALOG, CATEGORIES } from './catalog'

export default function CatalogBar() {
  const addFurniture = useStore((s) => s.addFurniture)
  const [cat, setCat] = useState('Todos')
  const items = cat === 'Todos' ? CATALOG : CATALOG.filter((i) => i.cat === cat)

  return (
    <div className="catalog glass">
      <div className="catalog__cats">
        {['Todos', ...CATEGORIES].map((c) => (
          <button
            key={c}
            type="button"
            className={`chip ${cat === c ? 'chip--active' : ''}`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="catalog__items">
        {items.map((item) => (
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
        ))}
      </div>
    </div>
  )
}

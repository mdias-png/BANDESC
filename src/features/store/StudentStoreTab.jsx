import { useMemo, useState } from 'react';
import { BookOpen, Dumbbell, Package, ShoppingBag, Star, Utensils } from 'lucide-react';
import ProductCard from '../../components/ProductCard.jsx';

const CATEGORY_ICONS = {
  Materiais: BookOpen,
  Cantina: Utensils,
  'Esporte e Lazer': Dumbbell,
  'Direção de Ensino': Star,
};

export default function StudentStoreTab({ catalog, availableBalance, onBuy }) {
  const [storeCategory, setStoreCategory] = useState('Todos');

  const categories = useMemo(
    () => ['Todos', ...new Set(catalog.map((item) => item.category))],
    [catalog]
  );

  const filteredCatalog = useMemo(
    () =>
      storeCategory === 'Todos'
        ? catalog
        : catalog.filter((item) => item.category === storeCategory),
    [catalog, storeCategory]
  );

  return (
    <section className="store-page" aria-labelledby="store-heading">
      <div className="page-hero-head">
        <div className="page-hero-main">
          <span className="page-hero-icon" aria-hidden="true">
            <ShoppingBag size={24} />
          </span>
          <div>
            <h1 id="store-heading">Catálogo de benefícios</h1>
            <p>
              Mercado material v2.1. Preços e estoques fictícios, sujeitos à validação institucional. Benefícios pedagógicos serão tratados separadamente por XP.
            </p>
          </div>
        </div>

        <span className="hero-count-pill">
          <Package size={15} aria-hidden="true" />
          <span>
            {filteredCatalog.length} {filteredCatalog.length === 1 ? 'item' : 'itens'}
          </span>
        </span>
      </div>

      <div className="category-pills" role="group" aria-label="Filtrar por categoria">
        {categories.map((category) => {
          const CatIcon = CATEGORY_ICONS[category];
          return (
            <button
              key={category}
              type="button"
              className={`category-pill ${storeCategory === category ? 'active' : ''}`}
              onClick={() => setStoreCategory(category)}
            >
              {CatIcon && <CatIcon size={15} aria-hidden="true" />}
              <span>{category}</span>
            </button>
          );
        })}
      </div>

      <div className="product-grid catalog-grid">
        {filteredCatalog.map((item) => (
          <ProductCard
            key={item.id}
            item={item}
            availableBalance={availableBalance}
            onBuy={onBuy}
          />
        ))}
      </div>
    </section>
  );
}

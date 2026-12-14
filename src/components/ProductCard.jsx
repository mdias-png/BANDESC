import {
  Backpack,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CalendarCheck,
  ChevronRight,
  Clock,
  Coffee,
  CupSoda,
  Dumbbell,
  Eraser,
  GraduationCap,
  PenTool,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trophy,
  Utensils,
} from 'lucide-react';
import { formatCDU } from '../utils/format.js';

const ICON_MAP = {
  pen: PenTool,
  eraser: Eraser,
  book: BookOpen,
  briefcase: Briefcase,
  backpack: Backpack,
  cup: CupSoda,
  utensils: Utensils,
  coffee: Coffee,
  dumbbell: Dumbbell,
  trophy: Trophy,
  graduation: GraduationCap,
  sparkles: Sparkles,
  calendar: CalendarCheck,
  badge: BadgeCheck,
};

export default function ProductCard({ item, onBuy, availableBalance }) {
  const Icon = ICON_MAP[item.iconKey] || ShoppingBag;
  const canAfford = typeof availableBalance === 'number' ? availableBalance >= item.price : true;
  const inStock = typeof item.stock !== 'number' || item.stock > 0;
  const canBuy = canAfford && inStock;
  const missingAmount =
    typeof availableBalance === 'number' ? Math.max(0, item.price - availableBalance) : 0;

  return (
    <article className="product-card">
      <div className="product-art">
        <span className="product-art-icon" aria-hidden="true">
          <Icon size={28} strokeWidth={1.8} />
        </span>
        <span className="product-category-pill">{item.category}</span>
        {item.requiresApproval && (
          <span className="product-approval-pill">
            <Clock size={12} aria-hidden="true" /> Requer aprovação
          </span>
        )}
      </div>

      <div className="product-info">
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        {typeof item.stock === 'number' && <small>{inStock ? `Estoque demonstrativo: ${item.stock}` : 'Indisponível'}</small>}

        <div className="product-bottom">
          <div>
            <b>{formatCDU(item.price)}</b>
            {!canAfford && (
              <small className="product-insufficient">
                Faltam {formatCDU(missingAmount)}
              </small>
            )}
          </div>

          <button
            type="button"
            disabled={!canBuy}
            aria-disabled={!canBuy}
            onClick={() => canBuy && onBuy(item)}
          >
            <ShoppingCart size={15} aria-hidden="true" />
            <span>{item.requiresApproval ? 'Solicitar' : 'Comprar'}</span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

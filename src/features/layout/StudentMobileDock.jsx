import { useEffect } from 'react';
import {
  ChevronRight,
  Home,
  Lightbulb,
  MoreHorizontal,
  Settings,
  ShoppingBag,
  Trophy,
  Users,
  Wallet,
  X,
} from 'lucide-react';

const MOBILE_DOCK_PRIMARY = [
  { label: 'Início', icon: Home },
  { label: 'Carteira', icon: Wallet },
  { label: 'Loja', icon: ShoppingBag },
  { label: 'Ranking', icon: Trophy },
];

const MOBILE_MORE_ITEMS = [
  { label: 'Turmas', icon: Users },
  { label: 'Iniciativas', icon: Lightbulb },
  { label: 'Configurações', icon: Settings },
];

export default function StudentMobileDock({
  tab,
  moreMenuOpen,
  onSetMoreMenuOpen,
  onNavigateTab,
}) {
  useEffect(() => {
    if (!moreMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onSetMoreMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moreMenuOpen, onSetMoreMenuOpen]);

  const isMoreTabActive = MOBILE_MORE_ITEMS.some((item) => item.label === tab);

  return (
    <>
      {moreMenuOpen && (
        <>
          <div
            className="mobile-more-backdrop"
            onClick={() => onSetMoreMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="mobile-more-sheet" role="menu" aria-label="Mais seções do estudante">
            <div className="mobile-more-head">
              <b>Mais seções</b>
              <button
                type="button"
                className="mobile-more-close"
                onClick={() => onSetMoreMenuOpen(false)}
                aria-label="Fechar menu Mais"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mobile-more-list">
              {MOBILE_MORE_ITEMS.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  role="menuitem"
                  className={tab === label ? 'active' : ''}
                  onClick={() => onNavigateTab(label)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <nav className="mobile-bottom-dock" aria-label="Navegação rápida">
        {MOBILE_DOCK_PRIMARY.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            className={tab === label ? 'active' : ''}
            aria-current={tab === label ? 'page' : undefined}
            onClick={() => onNavigateTab(label)}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}

        <button
          type="button"
          className={moreMenuOpen || isMoreTabActive ? 'active' : ''}
          aria-expanded={moreMenuOpen}
          aria-haspopup="menu"
          onClick={() => onSetMoreMenuOpen((prev) => !prev)}
        >
          <MoreHorizontal size={18} aria-hidden="true" />
          <span>Mais</span>
        </button>
      </nav>
    </>
  );
}

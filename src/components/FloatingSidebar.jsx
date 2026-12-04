import { ChevronLeft, ChevronRight, CircleHelp, LogOut } from 'lucide-react';
import PhotoAvatar from './PhotoAvatar.jsx';

export default function FloatingSidebar({
  brandSubtitle = 'Banco Escolar',
  navItems = [],
  activeTab,
  onSelectTab,
  onBrandClick,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  user,
  userInitials,
  onLogout,
  logoutLabel = 'Sair da conta',
  showHelpCard = false,
  secondaryAction = null,
  ariaLabel = 'Menu principal',
  className = 'sidebar',
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${className} ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label={ariaLabel}
      >
        <div className="sidebar-brand-wrap">
          <button
            type="button"
            className="brand brand-button"
            onClick={onBrandClick}
            data-tooltip={`BANESC — ${brandSubtitle}`}
            aria-label={`BANESC — ${brandSubtitle}`}
          >
            <span className="brand-mark" aria-hidden="true">
              B
            </span>
            <span className="brand-copy">
              BANESC
              <small>{brandSubtitle}</small>
            </span>
          </button>
        </div>

        <nav className="side-nav" aria-label="Navegação principal">
          {navItems.map(({ label, icon: Icon, badge }) => {
            const isActive = activeTab === label;
            return (
              <button
                type="button"
                key={label}
                className={`nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                data-tooltip={label}
                aria-label={label}
                onClick={() => onSelectTab(label)}
              >
                <Icon size={19} aria-hidden="true" />
                <span className="nav-label">{label}</span>
                {badge > 0 ? (
                  <span className="nav-badge">{badge}</span>
                ) : (
                  isActive && (
                    <ChevronRight className="nav-arrow" size={15} aria-hidden="true" />
                  )
                )}
              </button>
            );
          })}
        </nav>

        {showHelpCard && (
          <div className="side-help">
            <CircleHelp size={17} aria-hidden="true" />
            <div>
              <b>Aprenda fazendo</b>
              <small>Explore o banco escolar de forma segura.</small>
            </div>
          </div>
        )}

        <div className="sidebar-footer">
          {secondaryAction && (
            <button
              type="button"
              className="sidebar-secondary-action"
              data-tooltip={secondaryAction.tooltip || secondaryAction.label}
              aria-label={secondaryAction.tooltip || secondaryAction.label}
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.icon}
              <span>{secondaryAction.label}</span>
            </button>
          )}

          <div
            className="user-mini"
            data-tooltip={`${user.title} · ${user.subtitle}`}
          >
            {user.student ? (
              <PhotoAvatar student={user.student} size="mini-avatar" />
            ) : (
              <span className="person-avatar mini-avatar" aria-hidden="true">
                {userInitials}
              </span>
            )}
            <div className="user-mini-copy">
              <b>{user.title}</b>
              <small>{user.subtitle}</small>
            </div>
            <button
              type="button"
              className="logout-icon-btn"
              onClick={onLogout}
              data-tooltip={logoutLabel}
              aria-label={logoutLabel}
              title={logoutLabel}
            >
              <LogOut size={16} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            data-tooltip={collapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <ChevronRight size={16} aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft size={16} aria-hidden="true" />
                <span className="collapse-label">Recolher</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

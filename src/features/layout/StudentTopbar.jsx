import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Home, LogOut, Menu, Settings, Wallet, X } from 'lucide-react';
import PhotoAvatar from '../../components/PhotoAvatar.jsx';

export default function StudentTopbar({
  tab,
  currentStudent,
  mobileMenuOpen,
  onToggleMobileMenu,
  onNavigateTab,
  onLogout,
}) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (!profileMenuOpen) return undefined;
    const handlePointerDown = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileMenuOpen]);

  const handleNavigate = (nextTab) => {
    setProfileMenuOpen(false);
    onNavigateTab(nextTab);
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        <div className="mobile-brand">
          <span className="brand-mark" aria-hidden="true">
            B
          </span>
          <span>BANESC</span>
        </div>

        <span className="breadcrumb">
          <Home size={15} className="breadcrumb-home" aria-hidden="true" />
          <span>Área do estudante</span>
          <span className="breadcrumb-sep" aria-hidden="true">
            /
          </span>
          <strong>{tab}</strong>
        </span>
      </div>

      <div className="top-right">
        <span className="status">
          <i aria-hidden="true" /> Online
        </span>

        <div className="profile-menu-wrap" ref={profileMenuRef}>
          <button
            type="button"
            className="profile-trigger"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            aria-expanded={profileMenuOpen}
            aria-haspopup="menu"
            aria-label="Menu do perfil"
          >
            <PhotoAvatar student={currentStudent} size="mini-avatar" />
            <ChevronDown size={15} aria-hidden="true" />
          </button>

          {profileMenuOpen && (
            <div className="profile-dropdown" role="menu">
              <div className="profile-dropdown-head">
                <b>{currentStudent.name}</b>
                <small>
                  {currentStudent.classroom} · Matrícula {currentStudent.enrollment}
                </small>
              </div>

              <button type="button" role="menuitem" onClick={() => handleNavigate('Carteira')}>
                <Wallet size={16} aria-hidden="true" />
                <span>Minha carteira</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => handleNavigate('Configurações')}
              >
                <Settings size={16} aria-hidden="true" />
                <span>Configurações e privacidade</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="danger-item"
                onClick={() => {
                  setProfileMenuOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={16} aria-hidden="true" />
                <span>Sair da conta</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className={`header-icon-btn ${tab === 'Configurações' ? 'active' : ''}`}
          onClick={() => handleNavigate('Configurações')}
          aria-label="Configurações e privacidade"
          aria-current={tab === 'Configurações' ? 'page' : undefined}
          title="Configurações e privacidade"
        >
          <Settings size={17} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

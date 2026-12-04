import { useEffect, useRef, useState } from 'react';
import { Briefcase, ChevronDown, Home, LogOut, Menu, RotateCcw, ShieldCheck, X } from 'lucide-react';

export default function TeacherTopbar({
  tab,
  activeStaff,
  staffInitials,
  mobileMenuOpen,
  onToggleMobileMenu,
  onNavigateTab,
  onResetDemo,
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
          <span>Administração escolar</span>
          <span className="breadcrumb-sep" aria-hidden="true">
            /
          </span>
          <strong>{tab}</strong>
        </span>
      </div>

      <div className="top-right">
        <span className="staff-role-pill">
          <Briefcase size={14} aria-hidden="true" />
          <span>{activeStaff.role}</span>
        </span>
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
            aria-label="Menu do servidor"
          >
            <span className="person-avatar mini-avatar" aria-hidden="true">
              {staffInitials}
            </span>
            <ChevronDown size={15} aria-hidden="true" />
          </button>
          {profileMenuOpen && (
            <div className="profile-dropdown" role="menu">
              <div className="profile-dropdown-head">
                <b>{activeStaff.name}</b>
                <small>
                  {activeStaff.role} · SIAPE {activeStaff.siape}
                </small>
              </div>
              {activeStaff.role !== 'Cantina' && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onNavigateTab('Auditoria');
                  }}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>Ver auditoria</span>
                </button>
              )}
              {onResetDemo && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onResetDemo();
                  }}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>Resetar dados da demo</span>
                </button>
              )}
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
                <span>Sair da área</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toast from './components/Toast.jsx';
import LoginPage from './pages/LoginPage.jsx';
import { useDemoStore } from './store/useDemoStore.js';

const StudentArea = lazy(() => import('./pages/StudentArea.jsx'));
const TeacherArea = lazy(() => import('./pages/TeacherArea.jsx'));

function RouteLoadingFallback() {
  return (
    <div className="route-loading-fallback" role="status" aria-live="polite">
      <div className="route-loading-card">
        <span className="brand-mark" aria-hidden="true">
          B
        </span>
        <p>Carregando ambiente BANESC…</p>
      </div>
    </div>
  );
}

export default function App() {
  const [toast, setToast] = useState(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const toastTimerRef = useRef(null);
  const navigate = useNavigate();

  const isAuthenticated = useDemoStore((state) => state.isAuthenticated);
  const activeRole = useDemoStore((state) => state.activeRole);
  const setSession = useDemoStore((state) => state.setSession);
  const logout = useDemoStore((state) => state.logout);
  const reset = useDemoStore((state) => state.reset);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const notify = useCallback((message, tone = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, tone });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const defaultAuthenticatedPath =
    activeRole === 'teacher' ? '/servidor/painel' : '/aluno/inicio';

  const handleLogin = ({ role, staffId, studentId }) => {
    setSession(role, staffId, studentId, true);
    navigate(role === 'student' ? '/aluno/inicio' : '/servidor/painel');
  };

  const handleLogout = () => {
    logout();
    dismissToast();
    navigate('/login', { replace: true });
  };

  const handleRequestResetDemo = useCallback(() => {
    setResetDialogOpen(true);
  }, []);

  const handleConfirmResetDemo = useCallback(() => {
    setResetDialogOpen(false);
    reset();
    navigate('/login', { replace: true });
    notify('Dados da demonstração restaurados para o estado inicial.', 'info');
  }, [reset, navigate, notify]);

  const handleCancelResetDemo = useCallback(() => {
    setResetDialogOpen(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route
              path="/login"
              element={
                isAuthenticated ? (
                  <Navigate to={defaultAuthenticatedPath} replace />
                ) : (
                  <LoginPage onLogin={handleLogin} onResetDemo={handleRequestResetDemo} />
                )
              }
            />

            <Route
              path="/aluno"
              element={
                !isAuthenticated ? (
                  <Navigate to="/login" replace />
                ) : activeRole !== 'student' ? (
                  <Navigate to="/servidor/painel" replace />
                ) : (
                  <Navigate to="/aluno/inicio" replace />
                )
              }
            />

            <Route
              path="/aluno/:section"
              element={
                !isAuthenticated ? (
                  <Navigate to="/login" replace />
                ) : activeRole !== 'student' ? (
                  <Navigate to="/servidor/painel" replace />
                ) : (
                  <StudentArea
                    onLogout={handleLogout}
                    onNotify={notify}
                    onResetDemo={handleRequestResetDemo}
                  />
                )
              }
            />

            <Route
              path="/servidor"
              element={
                !isAuthenticated ? (
                  <Navigate to="/login" replace />
                ) : activeRole !== 'teacher' ? (
                  <Navigate to="/aluno/inicio" replace />
                ) : (
                  <Navigate to="/servidor/painel" replace />
                )
              }
            />

            <Route
              path="/servidor/:section"
              element={
                !isAuthenticated ? (
                  <Navigate to="/login" replace />
                ) : activeRole !== 'teacher' ? (
                  <Navigate to="/aluno/inicio" replace />
                ) : (
                  <TeacherArea
                    onLogout={handleLogout}
                    onNotify={notify}
                    onResetDemo={handleRequestResetDemo}
                  />
                )
              }
            />

            <Route
              path="/"
              element={
                <Navigate
                  to={isAuthenticated ? defaultAuthenticatedPath : '/login'}
                  replace
                />
              }
            />

            <Route
              path="*"
              element={
                <Navigate
                  to={isAuthenticated ? defaultAuthenticatedPath : '/login'}
                  replace
                />
              }
            />
          </Routes>
        </Suspense>

        <ConfirmDialog
          open={resetDialogOpen}
          title="Resetar dados da demonstração?"
          description="Isso restaura o estado inicial no navegador e volta para a tela de login."
          confirmLabel="Resetar demonstração"
          cancelLabel="Cancelar"
          tone="danger"
          onConfirm={handleConfirmResetDemo}
          onCancel={handleCancelResetDemo}
        />

        <Toast toast={toast} onDismiss={dismissToast} />
      </LazyMotion>
    </MotionConfig>
  );
}

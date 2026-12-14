import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './fonts.css';
import './style.css';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const App = import.meta.env.VITE_BANESC_MODE === 'operational'
  ? lazy(() => import('./operational/OperationalApp.jsx'))
  : lazy(() => import('./App.jsx'));

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <HashRouter>
        <Suspense fallback={<p role="status">Carregando BANESC…</p>}><App /></Suspense>
      </HashRouter>
    </ErrorBoundary>
  </React.StrictMode>
);

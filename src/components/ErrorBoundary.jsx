import React from 'react';
import { AlertTriangle, RefreshCw, RotateCcw } from 'lucide-react';
import { useDemoStore } from '../store/useDemoStore.js';
import styles from './ErrorBoundary.module.css';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Mantém diagnóstico no console durante desenvolvimento sem expor stack trace ao usuário final
    console.error('BANESC ErrorBoundary capturou um erro:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetDemo = () => {
    try {
      useDemoStore.getState().reset();
    } catch {
      try {
        localStorage.removeItem('banesc-demo-v4');
        localStorage.removeItem('banesc-demo-v3');
      } catch {
        // Ignora indisponibilidade de localStorage
      }
    }
    window.location.assign('#/login');
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="login-page" role="alert">
        <section className={`login-card ${styles.card}`} aria-labelledby="error-boundary-title">
          <span className="login-card-accent" aria-hidden="true" />
          <div className={styles.icon} aria-hidden="true">
            <AlertTriangle size={28} />
          </div>
          <span className="login-kicker">BANESC · RECUPERAÇÃO</span>
          <h1 id="error-boundary-title">Ops! Algo inesperado aconteceu.</h1>
          <p>
            Não foi possível exibir esta tela agora. Você pode recarregar a página ou restaurar os
            dados da demonstração para o estado inicial.
          </p>

          <div className={styles.actions}>
            <button type="button" className="primary-btn" onClick={this.handleReload}>
              <RefreshCw size={16} aria-hidden="true" />
              <span>Recarregar</span>
            </button>

            <button type="button" className="secondary-btn" onClick={this.handleResetDemo}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>Resetar demonstração</span>
            </button>
          </div>
        </section>
      </div>
    );
  }
}

import { Component, type ReactNode } from 'react';
import styles from './ErrorBoundary.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Production React Error Boundary preventing unhandled render exceptions
 * from blanking out the entire client-side compliance tool.
 * Intentionally does not transmit any telemetry or user input to remote servers.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private readonly handleReload = (): void => {
    window.location.reload();
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className={styles.container} role="alert">
          <div className={styles.card}>
            <h1 className={styles.title}>Something went wrong</h1>
            <p className={styles.message}>
              An unexpected display error occurred in your browser. No identifiers were uploaded or
              sent to any server.
            </p>
            <button type="button" className={styles.reloadBtn} onClick={this.handleReload}>
              Reload Application
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

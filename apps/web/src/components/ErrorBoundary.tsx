import { Component, ErrorInfo, ReactNode } from 'react';
import { ServerErrorPage } from '../pages/ServerErrorPage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Límite de error de React: evita que un fallo de renderizado inesperado deje una pantalla
 * en blanco. No reemplaza el manejo de errores HTTP de cada servicio; cubre errores de
 * JavaScript en el árbol de componentes (equivalente de interfaz al "error 500").
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Registro técnico sin datos clínicos ni de sesión (ver reglas de seguridad del proyecto).
    // eslint-disable-next-line no-console
    console.error('Error no controlado en la interfaz:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return <ServerErrorPage />;
    }
    return this.props.children;
  }
}

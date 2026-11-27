import { ErrorStatePage } from './ErrorStatePage';

export function ServerErrorPage() {
  return (
    <ErrorStatePage
      code="500"
      icon="alert-triangle"
      title="Algo salió mal"
      description="Ocurrió un error inesperado. Intenta recargar la página; si el problema persiste, contacta al soporte técnico."
    />
  );
}

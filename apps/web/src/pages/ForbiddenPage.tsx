import { ErrorStatePage } from './ErrorStatePage';

export function ForbiddenPage() {
  return (
    <ErrorStatePage
      code="403"
      icon="shield"
      title="Acceso no autorizado"
      description="Tu rol actual no tiene permisos para ver esta sección de H.I.S.DATA."
    />
  );
}

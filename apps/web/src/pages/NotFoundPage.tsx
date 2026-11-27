import { ErrorStatePage } from './ErrorStatePage';

export function NotFoundPage() {
  return (
    <ErrorStatePage
      code="404"
      icon="search"
      title="Página no encontrada"
      description="La dirección a la que intentas acceder no existe o fue movida."
    />
  );
}

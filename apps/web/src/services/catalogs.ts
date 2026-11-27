import { api } from './api';

export interface CatalogEntry {
  id: string;
  code: string;
  description: string;
}

/** Catálogo inicial reducido (no oficial) — solo para búsqueda asistida. */
export async function searchDiagnosisCatalog(query: string): Promise<CatalogEntry[]> {
  const { data } = await api.get('/catalogs/cie10', { params: { q: query } });
  return data;
}

export async function searchProcedureCatalog(query: string): Promise<CatalogEntry[]> {
  const { data } = await api.get('/catalogs/cups', { params: { q: query } });
  return data;
}

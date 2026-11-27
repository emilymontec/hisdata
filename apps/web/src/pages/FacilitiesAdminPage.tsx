import { FormEvent, useEffect, useState } from 'react';
import { Ward, bedAvailability, createBed, createWard, deleteBed } from '../services/admissions';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export function FacilitiesAdminPage() {
  const [wards, setWards] = useState<Ward[]>([]);
  const [newWardName, setNewWardName] = useState('');
  const [bedCodeFor, setBedCodeFor] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const data = await bedAvailability();
    setWards(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreateWard(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await createWard(newWardName);
      setNewWardName('');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo crear el pabellón.');
    }
  }

  async function handleCreateBed(wardId: string) {
    const code = bedCodeFor[wardId]?.trim();
    if (!code) return;
    setError(null);
    try {
      await createBed(wardId, code);
      setBedCodeFor((prev) => ({ ...prev, [wardId]: '' }));
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo crear la cama.');
    }
  }

  async function handleDeleteBed(bedId: string) {
    setError(null);
    try {
      await deleteBed(bedId);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo eliminar la cama (verifica que no esté ocupada).');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administración"
        eyebrowIcon="bed"
        title="Estructura física"
        description="Pabellones y camas disponibles para admisión hospitalaria."
        notice="Interfaz provisional — todavía no modela sedes ni pisos como entidades propias, solo pabellones y camas."
      />

      {error && <p className="error-text">{error}</p>}

      <form className="toolbar" onSubmit={handleCreateWard}>
        <div className="field">
          <label htmlFor="wardName">Nuevo pabellón</label>
          <input id="wardName" required value={newWardName} onChange={(e) => setNewWardName(e.target.value)} />
        </div>
        <button className="btn-primary" type="submit">Crear pabellón</button>
      </form>

      {wards.length > 0 ? (
        <div className="section-gap">
          {wards.map((w) => (
            <div key={w.id} className="card section-gap">
              <div className="card-title-row">
                <h2>{w.name}</h2>
                <span className="badge badge-primary">{w.beds.length} camas</span>
              </div>

              <div className="flex-row" style={{ flexWrap: 'wrap', marginBottom: '0.9rem' }}>
                {w.beds.map((b) => (
                  <span key={b.id} className={`badge ${b.isOccupied ? 'badge-danger' : 'badge-success'}`}>
                    {b.code}
                    {!b.isOccupied && (
                      <button
                        type="button"
                        onClick={() => handleDeleteBed(b.id)}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', marginLeft: '0.3rem', color: 'inherit' }}
                        title="Eliminar cama"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
                {w.beds.length === 0 && <span className="text-muted">Sin camas todavía.</span>}
              </div>

              <div className="flex-row">
                <input
                  placeholder="Código de cama (ej. 101-A)"
                  value={bedCodeFor[w.id] ?? ''}
                  onChange={(e) => setBedCodeFor((prev) => ({ ...prev, [w.id]: e.target.value }))}
                  style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0.5rem 0.7rem' }}
                />
                <button className="btn-secondary" type="button" onClick={() => handleCreateBed(w.id)}>
                  Agregar cama
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="section-gap">
          <EmptyState icon="bed" title="Sin pabellones" description="Crea el primer pabellón para empezar a agregar camas." />
        </div>
      )}
    </div>
  );
}

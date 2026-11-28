import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Medication, addStock, createMedication, listCatalog } from '../services/pharmacy';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export function PharmacyPage() {
  const [catalog, setCatalog] = useState<Medication[]>([]);
  const [name, setName] = useState('');
  const [presentation, setPresentation] = useState('');
  const [stockFor, setStockFor] = useState<string | null>(null);
  const [batchNumber, setBatchNumber] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [expiresAt, setExpiresAt] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const data = await listCatalog();
    setCatalog(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreateMedication(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await createMedication({ name, presentation });
      setName('');
      setPresentation('');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el medicamento.');
    }
  }

  async function handleAddStock(event: FormEvent) {
    event.preventDefault();
    if (!stockFor) return;
    setError(null);
    try {
      await addStock(stockFor, { batchNumber, quantity, expiresAt: expiresAt || undefined });
      setBatchNumber('');
      setQuantity(0);
      setExpiresAt('');
      setStockFor(null);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el ingreso de stock.');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Apoyo diagnóstico y terapéutico"
        eyebrowIcon="capsule"
        title="Farmacia"
        description="Catálogo de medicamentos e inventario farmacéutico."
        notice="Interfaz provisional — cubre catálogo e ingreso de stock."
        actions={
          <Link to="/farmacia/dispensacion" className="btn-primary">
            Ir a dispensación
          </Link>
        }
      />

      <form className="card card-md" onSubmit={handleCreateMedication}>
        <h2>Nuevo medicamento</h2>
        {error && <p className="error-text">{error}</p>}
        <div className="field">
          <label htmlFor="name">Nombre</label>
          <input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="presentation">Presentación</label>
          <input id="presentation" required value={presentation} onChange={(e) => setPresentation(e.target.value)} />
        </div>
        <button className="btn-primary" type="submit">Agregar al catálogo</button>
      </form>

      {catalog.length > 0 ? (
        <div className="table-wrap section-gap">
          <table className="simple-table">
            <thead>
              <tr>
                <th>Medicamento</th>
                <th>Presentación</th>
                <th>Stock total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {catalog.map((m) => (
                <tr key={m.id}>
                  <td>{m.name}</td>
                  <td>{m.presentation}</td>
                  <td>{m.stock.reduce((sum, s) => sum + s.quantity, 0)}</td>
                  <td>
                    <button className="btn-secondary" onClick={() => setStockFor(m.id)}>Ingresar lote</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="section-gap">
          <EmptyState icon="capsule" title="Catálogo vacío" description="Todavía no se ha registrado ningún medicamento." />
        </div>
      )}

      {stockFor && (
        <form className="card section-gap card-sm" onSubmit={handleAddStock}>
          <h2>Ingresar lote de stock</h2>
          <div className="field">
            <label htmlFor="batch">Número de lote</label>
            <input id="batch" required value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="qty">Cantidad</label>
            <input
              id="qty"
              type="number"
              min={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="expires">Fecha de vencimiento (opcional)</label>
            <input id="expires" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
          </div>
          <button className="btn-primary" type="submit">Guardar</button>
        </form>
      )}
    </div>
  );
}

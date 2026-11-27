import { useState } from 'react';
import { PatientPicker } from '../components/PatientPicker';
import { Patient } from '../services/patients';
import { Prescription, listPrescriptionsByPatient } from '../services/prescriptions';
import { dispense } from '../services/pharmacy';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';

export function DispensingPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function load(p: Patient) {
    setPatient(p);
    const data = await listPrescriptionsByPatient(p.id);
    setPrescriptions(data.filter((pr) => pr.status === 'ACTIVE'));
  }

  async function handleDispense(itemId: string) {
    setError(null);
    setSuccess(null);
    const quantity = quantities[itemId] ?? 1;
    try {
      await dispense({ prescriptionItemId: itemId, quantity });
      setSuccess('Dispensación registrada correctamente.');
      if (patient) await load(patient);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar la dispensación (verifica el stock disponible).');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Apoyo diagnóstico y terapéutico"
        eyebrowIcon="capsule"
        title="Dispensación de medicamentos"
        description="Entrega de medicamentos a partir de prescripciones activas del paciente."
        notice="Interfaz provisional — descuenta stock por lote (FIFO por vencimiento) según la lógica ya implementada en el backend; no valida todavía existencias previas a confirmar el envío."
      />

      <PatientPicker onSelect={load} selected={patient} />

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      {patient && (
        prescriptions.length > 0 ? (
          <div className="section-gap">
            {prescriptions.map((p) => (
              <div key={p.id} className="card section-gap">
                <p className="badge badge-success" style={{ marginBottom: '0.75rem' }}>
                  Prescripción activa — {new Date(p.createdAt).toLocaleDateString('es-CO')}
                </p>
                {p.items.map((item) => (
                  <div key={item.id} className="flex-row" style={{ justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                    <span>{item.medication?.name ?? item.freeTextDrug} — {item.dosageInstructions}</span>
                    <span className="flex-row">
                      <input
                        type="number"
                        min={1}
                        style={{ width: 70, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0.35rem' }}
                        value={quantities[item.id] ?? 1}
                        onChange={(e) =>
                          setQuantities((q) => ({ ...q, [item.id]: Number(e.target.value) }))
                        }
                      />
                      <button className="btn-secondary" onClick={() => handleDispense(item.id)}>
                        <Icon name="capsule" size={14} />
                        Dispensar
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="capsule"
            title="Sin prescripciones activas"
            description="Este paciente no tiene prescripciones activas pendientes de dispensar."
          />
        )
      )}
    </div>
  );
}

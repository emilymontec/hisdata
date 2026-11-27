import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Patient, getPatient } from '../services/patients';
import { viewClinicalRecord } from '../services/clinicalRecord';
import { listConsultationsByPatient } from '../services/consultations';
import { listOrdersByPatient } from '../services/orders';
import { listPrescriptionsByPatient } from '../services/prescriptions';
import { listAppointmentsByPatient } from '../services/appointments';
import { listCertificatesByPatient } from '../services/certificates';
import { PageHeader } from '../components/ui/PageHeader';
import { Icon, IconName } from '../components/ui/Icon';
import { EmptyState } from '../components/ui/EmptyState';

interface TimelineEvent {
  id: string;
  date: string;
  icon: IconName;
  label: string;
  description: string;
}

const QUICK_LINKS: { to: string; label: string; icon: IconName }[] = [
  { to: '/historia-clinica', label: 'Historia clínica', icon: 'file-text' },
  { to: '/consultas', label: 'Consultas', icon: 'stethoscope' },
  { to: '/citas', label: 'Citas', icon: 'calendar' },
  { to: '/ordenes', label: 'Órdenes médicas', icon: 'clipboard' },
  { to: '/prescripciones', label: 'Prescripciones', icon: 'pill' },
  { to: '/certificados', label: 'Certificados', icon: 'badge-check' },
];

function calculateAge(dateOfBirth: string): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const diff = Date.now() - dob.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

export function PatientProfilePage() {
  const { patientId } = useParams<{ patientId: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!patientId) return;
    setLoading(true);
    setError(null);

    Promise.all([
      getPatient(patientId),
      viewClinicalRecord(patientId).catch(() => ({ notes: [], diagnoses: [] } as any)),
      listConsultationsByPatient(patientId).catch(() => []),
      listOrdersByPatient(patientId).catch(() => []),
      listPrescriptionsByPatient(patientId).catch(() => []),
      listAppointmentsByPatient(patientId).catch(() => []),
      listCertificatesByPatient(patientId).catch(() => []),
    ])
      .then(([p, record, consultations, orders, prescriptions, appointments, certificates]) => {
        setPatient(p);

        const timeline: TimelineEvent[] = [
          ...record.notes.map((n: any) => ({
            id: `nota-${n.id}`,
            date: n.createdAt,
            icon: 'file-text' as IconName,
            label: 'Nota clínica',
            description: n.content,
          })),
          ...record.diagnoses.map((d: any) => ({
            id: `dx-${d.id}`,
            date: d.createdAt,
            icon: 'file-text' as IconName,
            label: 'Diagnóstico',
            description: d.code ? `${d.description} (${d.codeSystem ?? 'código'}: ${d.code})` : d.description,
          })),
          ...consultations.map((c: any) => ({
            id: `consulta-${c.id}`,
            date: c.createdAt,
            icon: 'stethoscope' as IconName,
            label: 'Consulta médica',
            description: c.reason,
          })),
          ...orders.map((o: any) => ({
            id: `orden-${o.id}`,
            date: o.createdAt,
            icon: 'clipboard' as IconName,
            label: `Orden — ${o.type}`,
            description: `${o.description} (${o.status})`,
          })),
          ...prescriptions.map((pr: any) => ({
            id: `rx-${pr.id}`,
            date: pr.createdAt,
            icon: 'pill' as IconName,
            label: 'Prescripción',
            description: `${pr.items?.length ?? 0} medicamento(s) — ${pr.status}`,
          })),
          ...appointments.map((a: any) => ({
            id: `cita-${a.id}`,
            date: a.startsAt,
            icon: 'calendar' as IconName,
            label: 'Cita',
            description: `${a.reason ?? 'Sin motivo registrado'} (${a.status})`,
          })),
          ...certificates.map((c: any) => ({
            id: `cert-${c.id}`,
            date: c.createdAt,
            icon: 'badge-check' as IconName,
            label: `Documento — ${c.type}`,
            description: c.content,
          })),
        ].sort((a, b) => b.date.localeCompare(a.date));

        setEvents(timeline);
      })
      .catch(() => setError('No se pudo cargar la información del paciente.'))
      .finally(() => setLoading(false));
  }, [patientId]);

  if (!patientId) return null;

  const age = patient ? calculateAge(patient.dateOfBirth) : null;

  return (
    <div>
      <PageHeader
        eyebrow="General"
        eyebrowIcon="users"
        title={patient ? `${patient.firstName} ${patient.lastName}` : 'Ficha del paciente'}
        description={
          patient
            ? `${patient.documentType} ${patient.documentNumber} · ${age !== null ? `${age} años` : 'edad no calculable'} · ${patient.sex}`
            : undefined
        }
        notice="Ficha resumida provisional: combina en el cliente la información de los módulos ya existentes. Alergias, alertas clínicas y estado actual (ambulatorio/urgencias/hospitalizado) todavía no tienen un campo en el modelo de datos — ver docs/gestion/decisiones-pendientes.md."
        noticeVariant="warning"
      />

      {error && <p className="error-text">{error}</p>}
      {loading && <p className="text-muted">Cargando información…</p>}

      {patient && (
        <>
          <div className="card">
            <div className="card-title-row">
              <h2>Datos de contacto</h2>
            </div>
            <p>Teléfono: {patient.phone ?? '—'}</p>
            <p>Correo: {patient.email ?? '—'}</p>
            <p>Dirección: {patient.address ?? '—'}</p>
            {patient.duplicateOfId && (
              <p><span className="badge badge-warning">Marcado como posible duplicado</span></p>
            )}
          </div>

          <div className="section-title-row section-gap">
            <h2>Accesos rápidos</h2>
            <span className="section-sub">Precargan a este paciente en el módulo correspondiente</span>
          </div>
          <div className="quick-links-grid">
            {QUICK_LINKS.map((link) => (
              <Link key={link.to} to={`${link.to}?paciente=${patient.id}`} className="quick-link-card">
                <span className="quick-link-icon">
                  <Icon name={link.icon} size={18} />
                </span>
                <span className="quick-link-title">{link.label}</span>
              </Link>
            ))}
          </div>

          <div className="section-title-row section-gap">
            <h2>Línea de tiempo</h2>
            <span className="section-sub">Todos los encuentros registrados, del más reciente al más antiguo</span>
          </div>

          {events.length > 0 ? (
            <div className="card">
              {events.map((e, idx) => (
                <div
                  key={e.id}
                  className="flex-row"
                  style={{
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    paddingBottom: '0.9rem',
                    marginBottom: '0.9rem',
                    borderBottom: idx < events.length - 1 ? '1px solid var(--color-border-subtle)' : 'none',
                  }}
                >
                  <span className="quick-link-icon" style={{ width: 30, height: 30 }}>
                    <Icon name={e.icon} size={15} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>
                      {e.label}{' '}
                      <span className="text-muted" style={{ fontWeight: 400 }}>
                        — {e.date ? new Date(e.date).toLocaleString('es-CO') : 'fecha desconocida'}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.85rem' }}>{e.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !loading && (
              <EmptyState icon="inbox" title="Sin encuentros" description="Este paciente no tiene encuentros registrados todavía." />
            )
          )}
        </>
      )}
    </div>
  );
}

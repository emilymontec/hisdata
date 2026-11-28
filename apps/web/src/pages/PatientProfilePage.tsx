import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Patient, getPatient } from '../services/patients';
import { AdmissionSummary, listAdmissions } from '../services/admissions';
import { NursingNote, listNotesByAdmission } from '../services/nursing';
import { viewClinicalRecord } from '../services/clinicalRecord';
import { listConsultationsByPatient } from '../services/consultations';
import { listOrdersByPatient } from '../services/orders';
import { listPrescriptionsByPatient } from '../services/prescriptions';
import { listAppointmentsByPatient } from '../services/appointments';
import { listCertificatesByPatient } from '../services/certificates';
import { PageHeader } from '../components/ui/PageHeader';
import { Icon, IconName } from '../components/ui/Icon';
import { EmptyState } from '../components/ui/EmptyState';
import { TextSkeleton } from '../components/ui/Skeleton';

/** Intervalo de refresco automático (ms) de los datos que registra enfermería. */
const LIVE_REFRESH_MS = 5000;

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

  const [admission, setAdmission] = useState<AdmissionSummary | null>(null);
  const [nursingNotes, setNursingNotes] = useState<NursingNote[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  /** Carga la admisión activa y las notas/signos vitales que registra enfermería. */
  async function loadLive() {
    if (!patientId) return;
    const admissions = await listAdmissions({ patientId, status: 'ADMITTED' }).catch(() => []);
    const active = admissions[0] ?? null;
    setAdmission(active);
    if (active) {
      const notes = await listNotesByAdmission(active.id).catch(() => []);
      setNursingNotes(notes);
    } else {
      setNursingNotes([]);
    }
    setLastUpdated(new Date());
  }

  // Refresco automático: si enfermería registra signos vitales o notas, el equipo clínico
  // que tenga esta ficha abierta los verá casi en vivo (sin recargar la página).
  useEffect(() => {
    if (!patientId) return;
    loadLive();
    const interval = setInterval(() => {
      loadLive().catch(() => undefined);
    }, LIVE_REFRESH_MS);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId]);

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
  const latestVitals = nursingNotes.find((n) => n.vitalSigns && Object.keys(n.vitalSigns).length > 0);

  return (
    <div>
      <PageHeader
        eyebrow="General"
        eyebrowIcon="users"
        breadcrumbs={[{ label: 'Pacientes', to: '/pacientes' }, { label: 'Ficha del paciente' }]}
        title={patient ? `${patient.firstName} ${patient.lastName}` : 'Ficha del paciente'}
        description={
          patient
            ? `${patient.documentType} ${patient.documentNumber} · ${age !== null ? `${age} años` : 'edad no calculable'} · ${patient.sex}`
            : undefined
        }
      />

      {error && <p className="error-text">{error}</p>}
      {loading && (
        <div className="card">
          <TextSkeleton lines={5} />
        </div>
      )}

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
            <h2>Seguimiento de enfermería</h2>
            {lastUpdated && (
              <span className="live-badge" title={`Se actualiza solo cada ${LIVE_REFRESH_MS / 1000} segundos`}>
                <span className="live-dot" aria-hidden="true" />
                En vivo
                <span className="live-time">· {lastUpdated.toLocaleTimeString('es-CO')}</span>
              </span>
            )}
          </div>

          {admission ? (
            <>
              <div className="card">
                <div className="card-title-row">
                  <h2>Admisión activa</h2>
                  <Link className="btn-ghost" to={`/enfermeria?admision=${admission.id}`}>
                    <Icon name="heart-pulse" size={14} /> Abrir en Enfermería
                  </Link>
                </div>
                <p>
                  Ubicación:{' '}
                  {admission.bed ? `${admission.bed.ward.name} · cama ${admission.bed.code}` : 'sin cama asignada'}
                </p>
                <p>Ingreso: {admission.admittedAt ? new Date(admission.admittedAt).toLocaleString('es-CO') : '—'}</p>
              </div>

              {latestVitals && (
                <div className="card section-gap">
                  <div className="card-title-row">
                    <h2>Signos vitales más recientes</h2>
                    <span className="section-sub">
                      Registrado {new Date(latestVitals.createdAt).toLocaleString('es-CO')}
                    </span>
                  </div>
                  <div className="vitals-grid">
                    {Object.entries(latestVitals.vitalSigns ?? {}).map(([key, value]) => (
                      <div key={key} className="vital-item">
                        <span className="vital-label">{key}</span>
                        <span className="vital-value">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="card section-gap">
                <div className="card-title-row">
                  <h2>Notas de enfermería</h2>
                  <span className="section-sub">{nursingNotes.length} registro(s)</span>
                </div>
                {nursingNotes.length > 0 ? (
                  nursingNotes.map((n) => (
                    <div key={n.id} className="section-gap">
                      <p>{n.observation}</p>
                      <span className="badge">{new Date(n.createdAt).toLocaleString('es-CO')}</span>
                    </div>
                  ))
                ) : (
                  <p className="section-sub">Aún no hay notas de enfermería para esta admisión.</p>
                )}
              </div>
            </>
          ) : (
            !loading && (
              <EmptyState
                icon="heart-pulse"
                title="Sin admisión activa"
                description="El paciente no tiene una admisión vigente; no hay seguimiento de enfermería asociado."
              />
            )
          )}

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
            <div className="card timeline">
              {events.map((e) => (
                <div key={e.id} className="timeline-item">
                  <span className="timeline-marker">
                    <Icon name={e.icon} size={15} />
                  </span>
                  <div className="timeline-body">
                    <div className="timeline-title">
                      {e.label}{' '}
                      <span className="timeline-date">
                        — {e.date ? new Date(e.date).toLocaleString('es-CO') : 'fecha desconocida'}
                      </span>
                    </div>
                    <p className="timeline-desc">{e.description}</p>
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

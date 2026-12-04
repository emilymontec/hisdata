import { Prisma, PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const BASE_ROLES = ['ADMIN', 'MEDICO', 'ENFERMERIA', 'ADMINISTRATIVO', 'PACIENTE', 'AUDITOR'];

// Catálogo INICIAL y REDUCIDO de códigos CIE-10/CUPS, solo para habilitar búsqueda asistida
// en el formulario de diagnósticos/órdenes. NO es el catálogo oficial completo — ver
// docs/gestion/decisiones-pendientes.md antes de usarlo en un entorno real.
const CIE10_SAMPLE: { code: string; description: string }[] = [
  { code: 'A09', description: 'Diarrea y gastroenteritis de presunto origen infeccioso' },
  { code: 'E11', description: 'Diabetes mellitus tipo 2' },
  { code: 'I10', description: 'Hipertensión esencial (primaria)' },
  { code: 'J00', description: 'Rinofaringitis aguda (resfriado común)' },
  { code: 'J18', description: 'Neumonía, organismo no especificado' },
  { code: 'J45', description: 'Asma' },
  { code: 'K29', description: 'Gastritis y duodenitis' },
  { code: 'K35', description: 'Apendicitis aguda' },
  { code: 'M54', description: 'Dorsalgia' },
  { code: 'N39', description: 'Infección de vías urinarias, sitio no especificado' },
  { code: 'O80', description: 'Parto único espontáneo' },
  { code: 'R10', description: 'Dolor abdominal y pélvico' },
  { code: 'R50', description: 'Fiebre, no especificada' },
  { code: 'S06', description: 'Traumatismo intracraneal' },
  { code: 'T78', description: 'Reacción alérgica, no especificada' },
];

const CUPS_SAMPLE: { code: string; description: string }[] = [
  { code: '890201', description: 'Consulta de primera vez por medicina general' },
  { code: '890301', description: 'Consulta de control o de seguimiento por medicina general' },
  { code: '902210', description: 'Hemograma IV (hemoglobina, hematocrito, leucograma, plaquetas)' },
  { code: '903841', description: 'Glucemia' },
  { code: '906035', description: 'Parcial de orina' },
  { code: '871121', description: 'Radiografía de tórax' },
  { code: '881302', description: 'Ecografía abdominal total' },
  { code: '391002', description: 'Electrocardiograma' },
  { code: '997200', description: 'Aplicación de inyección intramuscular' },
  { code: '930601', description: 'Curación de heridas' },
];

/**
 * Prefijo de los IDs deterministas del seed. Al fijar los ids, el seed puede re-ejecutarse
 * (local o en producción) sin duplicar registros: cada `upsert` actualiza o deja igual.
 */
const S = (name: string) => `seed-${name}`;

function atTime(base: Date, hour: number, minute = 0): Date {
  const d = new Date(base);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

async function main() {
  // ── Roles base ─────────────────────────────────────────────────────────
  for (const code of BASE_ROLES) {
    await prisma.role.upsert({ where: { code }, update: {}, create: { code, name: code } });
  }

  const adminRole = await prisma.role.findUniqueOrThrow({ where: { code: 'ADMIN' } });

  // Credenciales de arranque SOLO para entorno local/desarrollo.
  // Deben cambiarse inmediatamente en el primer inicio de sesión (mustChangePassword = true).
  const existingAdmin = await prisma.user.findUnique({ where: { email: 'admin@hisdata.local' } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('CambiarEsta123!', 12);
    await prisma.user.create({
      data: {
        email: 'admin@hisdata.local',
        firstName: 'Administrador',
        lastName: 'HISDATA',
        passwordHash,
        roleId: adminRole.id,
        mustChangePassword: true,
      },
    });
    // eslint-disable-next-line no-console
    console.log('Usuario administrador de arranque creado: admin@hisdata.local / CambiarEsta123!');
  }

  // ── Usuarios de DEMOSTRACIÓN (uno por rol) ─────────────────────────────
  // Sirven para recorrer la app con cada rol y ver el panel y los módulos poblados.
  // NO deben existir en un entorno real: cámbialos o elimínalos al pasar a producción clínica.
  const DEMO_USERS = [
    { email: 'medico@hisdata.local', firstName: 'Marta', lastName: 'Ríos', role: 'MEDICO', password: 'MedicoDemo123!' },
    { email: 'enfermeria@hisdata.local', firstName: 'Lucía', lastName: 'Gómez', role: 'ENFERMERIA', password: 'EnfermeriaDemo123!' },
    { email: 'administrativo@hisdata.local', firstName: 'Diego', lastName: 'Salas', role: 'ADMINISTRATIVO', password: 'AdminDemo123!' },
    { email: 'auditor@hisdata.local', firstName: 'Ana', lastName: 'Torres', role: 'AUDITOR', password: 'AuditorDemo123!' },
    { email: 'paciente@hisdata.local', firstName: 'Sofía', lastName: 'Ramírez', role: 'PACIENTE', password: 'PacienteDemo123!' },
  ];

  for (const demo of DEMO_USERS) {
    const role = await prisma.role.findUniqueOrThrow({ where: { code: demo.role } });
    const existing = await prisma.user.findUnique({ where: { email: demo.email } });
    if (!existing) {
      await prisma.user.create({
        data: {
          email: demo.email,
          firstName: demo.firstName,
          lastName: demo.lastName,
          passwordHash: await bcrypt.hash(demo.password, 12),
          roleId: role.id,
          mustChangePassword: false,
        },
      });
    }
  }
  // eslint-disable-next-line no-console
  console.log(
    'Usuarios de demostración (un usuario por rol):\n' +
      '  medico@hisdata.local / MedicoDemo123!\n' +
      '  enfermeria@hisdata.local / EnfermeriaDemo123!\n' +
      '  administrativo@hisdata.local / AdminDemo123!\n' +
      '  auditor@hisdata.local / AuditorDemo123!\n' +
      '  paciente@hisdata.local / PacienteDemo123!',
  );

  const [medicoUser, enfermeriaUser, administrativoUser, auditorUser, pacienteUser] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { email: 'medico@hisdata.local' } }),
    prisma.user.findUniqueOrThrow({ where: { email: 'enfermeria@hisdata.local' } }),
    prisma.user.findUniqueOrThrow({ where: { email: 'administrativo@hisdata.local' } }),
    prisma.user.findUniqueOrThrow({ where: { email: 'auditor@hisdata.local' } }),
    prisma.user.findUniqueOrThrow({ where: { email: 'paciente@hisdata.local' } }),
  ]);

  // ── Pacientes ──────────────────────────────────────────────────────────
  const carlos = await prisma.patient.upsert({
    where: { documentType_documentNumber: { documentType: 'CC', documentNumber: '1020304050' } },
    update: {},
    create: {
      documentType: 'CC',
      documentNumber: '1020304050',
      firstName: 'Carlos',
      lastName: 'Mendoza',
      dateOfBirth: new Date('1978-05-12'),
      sex: 'M',
      phone: '3001234567',
      address: 'Calle 45 #12-30, Bogotá',
    },
  });

  const patientsData: Prisma.PatientUncheckedCreateInput[] = [
    {
      id: S('patient-maria'),
      documentType: 'CC',
      documentNumber: '1032456789',
      firstName: 'María',
      lastName: 'López',
      dateOfBirth: new Date('1985-03-22'),
      sex: 'F',
      phone: '3105551001',
      email: 'maria.lopez@example.com',
      address: 'Cra 12 #45-67, Bogotá',
    },
    {
      id: S('patient-juan'),
      documentType: 'CC',
      documentNumber: '79845123',
      firstName: 'Juan',
      lastName: 'Pérez',
      dateOfBirth: new Date('1962-11-05'),
      sex: 'M',
      phone: '3124448899',
      address: 'Av. Suba #110-22, Bogotá',
    },
    {
      id: S('patient-sofia'),
      documentType: 'TI',
      documentNumber: '1010101010',
      firstName: 'Sofía',
      lastName: 'Ramírez',
      dateOfBirth: new Date('1995-01-30'),
      sex: 'F',
      phone: '3157773322',
      email: 'paciente@hisdata.local',
      address: 'Calle 80 #23-11, Bogotá',
      linkedUserId: pacienteUser.id,
    },
    {
      id: S('patient-andres'),
      documentType: 'CC',
      documentNumber: '52987654',
      firstName: 'Andrés',
      lastName: 'Castro',
      dateOfBirth: new Date('1990-07-14'),
      sex: 'M',
      phone: '3189994455',
    },
    {
      id: S('patient-laura'),
      documentType: 'CC',
      documentNumber: '1122334455',
      firstName: 'Laura',
      lastName: 'Jiménez',
      dateOfBirth: new Date('1998-09-02'),
      sex: 'F',
      phone: '3198887766',
      email: 'laura.jimenez@example.com',
    },
  ];

  for (const p of patientsData) {
    await prisma.patient.upsert({ where: { id: p.id }, update: {}, create: p });
  }

  // ── Historia clínica (una por paciente) ────────────────────────────────
  const recordsData: Prisma.ClinicalRecordUncheckedCreateInput[] = [
    { id: S('record-carlos'), patientId: carlos.id },
    { id: S('record-maria'), patientId: S('patient-maria') },
    { id: S('record-juan'), patientId: S('patient-juan') },
    { id: S('record-sofia'), patientId: S('patient-sofia') },
    { id: S('record-andres'), patientId: S('patient-andres') },
    { id: S('record-laura'), patientId: S('patient-laura') },
  ];
  for (const r of recordsData) {
    await prisma.clinicalRecord.upsert({ where: { id: r.id }, update: {}, create: r });
  }

  // ── Notas clínicas y diagnósticos ──────────────────────────────────────
  const notesData: Prisma.ClinicalNoteUncheckedCreateInput[] = [
    {
      id: S('note-carlos-1'),
      clinicalRecordId: S('record-carlos'),
      authorId: medicoUser.id,
      content: 'Paciente con hipertensión arterial en control. Refiere adherencia al tratamiento y sin síntomas nuevos.',
      signedAt: addDays(new Date(), -5),
    },
    {
      id: S('note-maria-1'),
      clinicalRecordId: S('record-maria'),
      authorId: medicoUser.id,
      content: 'Diabetes mellitus tipo 2. Se ajusta esquema de metformina y se refuerzan recomendaciones de dieta.',
      signedAt: addDays(new Date(), -10),
    },
    {
      id: S('note-juan-1'),
      clinicalRecordId: S('record-juan'),
      authorId: medicoUser.id,
      content: 'Cuadro compatible con neumonía adquirida en la comunidad. Se solicita laboratorio y radiografía de tórax.',
      signedAt: addDays(new Date(), -1),
    },
    {
      id: S('note-andres-1'),
      clinicalRecordId: S('record-andres'),
      authorId: enfermeriaUser.id,
      content: 'Valoración inicial de enfermería: paciente estable, afebril, sin signos de dificultad respiratoria.',
    },
  ];
  for (const n of notesData) {
    await prisma.clinicalNote.upsert({ where: { id: n.id }, update: {}, create: n });
  }

  const diagnosesData: Prisma.DiagnosisUncheckedCreateInput[] = [
    {
      id: S('diag-carlos-1'),
      clinicalRecordId: S('record-carlos'),
      code: 'I10',
      codeSystem: 'CIE-10',
      description: 'Hipertensión esencial (primaria)',
      registeredById: medicoUser.id,
    },
    {
      id: S('diag-maria-1'),
      clinicalRecordId: S('record-maria'),
      code: 'E11',
      codeSystem: 'CIE-10',
      description: 'Diabetes mellitus tipo 2',
      registeredById: medicoUser.id,
    },
    {
      id: S('diag-juan-1'),
      clinicalRecordId: S('record-juan'),
      code: 'J18',
      codeSystem: 'CIE-10',
      description: 'Neumonía, organismo no especificado',
      registeredById: medicoUser.id,
    },
    {
      id: S('diag-andres-1'),
      clinicalRecordId: S('record-andres'),
      code: 'R10',
      codeSystem: 'CIE-10',
      description: 'Dolor abdominal y pélvico',
      registeredById: medicoUser.id,
    },
  ];
  for (const d of diagnosesData) {
    await prisma.diagnosis.upsert({ where: { id: d.id }, update: {}, create: d });
  }

  // ── Citas (incluye citas de HOY para el panel del médico) ──────────────
  const today = new Date();
  const appointmentsData: Prisma.AppointmentUncheckedCreateInput[] = [
    {
      id: S('appt-carlos-today'),
      patientId: carlos.id,
      practitionerId: medicoUser.id,
      startsAt: atTime(today, 8, 0),
      endsAt: atTime(today, 8, 30),
      status: 'COMPLETED',
      reason: 'Control de hipertensión arterial',
    },
    {
      id: S('appt-maria-today'),
      patientId: S('patient-maria'),
      practitionerId: medicoUser.id,
      startsAt: atTime(today, 9, 30),
      endsAt: atTime(today, 10, 0),
      status: 'CONFIRMED',
      reason: 'Control de diabetes',
    },
    {
      id: S('appt-juan-today'),
      patientId: S('patient-juan'),
      practitionerId: medicoUser.id,
      startsAt: atTime(today, 11, 0),
      endsAt: atTime(today, 11, 30),
      status: 'SCHEDULED',
      reason: 'Seguimiento de neumonía',
    },
    {
      id: S('appt-andres-today'),
      patientId: S('patient-andres'),
      practitionerId: medicoUser.id,
      startsAt: atTime(today, 15, 0),
      endsAt: atTime(today, 15, 30),
      status: 'CONFIRMED',
      reason: 'Dolor abdominal',
    },
    {
      id: S('appt-laura-future'),
      patientId: S('patient-laura'),
      practitionerId: medicoUser.id,
      startsAt: atTime(addDays(today, 2), 10, 0),
      endsAt: atTime(addDays(today, 2), 10, 30),
      status: 'SCHEDULED',
      reason: 'Consulta de primera vez',
    },
    {
      id: S('appt-sofia-future'),
      patientId: S('patient-sofia'),
      practitionerId: medicoUser.id,
      startsAt: atTime(addDays(today, 3), 9, 0),
      endsAt: atTime(addDays(today, 3), 9, 30),
      status: 'SCHEDULED',
      reason: 'Consulta de control',
    },
    {
      id: S('appt-carlos-past'),
      patientId: carlos.id,
      practitionerId: medicoUser.id,
      startsAt: atTime(addDays(today, -5), 9, 0),
      endsAt: atTime(addDays(today, -5), 9, 30),
      status: 'COMPLETED',
      reason: 'Consulta de control',
    },
    {
      id: S('appt-maria-past'),
      patientId: S('patient-maria'),
      practitionerId: medicoUser.id,
      startsAt: atTime(addDays(today, -10), 14, 0),
      endsAt: atTime(addDays(today, -10), 14, 30),
      status: 'NO_SHOW',
      reason: 'Consulta de seguimiento',
    },
    {
      id: S('appt-juan-past'),
      patientId: S('patient-juan'),
      practitionerId: medicoUser.id,
      startsAt: atTime(addDays(today, -1), 16, 0),
      endsAt: atTime(addDays(today, -1), 16, 30),
      status: 'CANCELLED',
      reason: 'Consulta reprogramada',
    },
  ];
  for (const a of appointmentsData) {
    await prisma.appointment.upsert({ where: { id: a.id }, update: {}, create: a });
  }

  // ── Consultas médicas ──────────────────────────────────────────────────
  const consultationsData: Prisma.ConsultationUncheckedCreateInput[] = [
    {
      id: S('consult-carlos'),
      appointmentId: S('appt-carlos-past'),
      clinicalRecordId: S('record-carlos'),
      practitionerId: medicoUser.id,
      reason: 'Control de hipertensión arterial',
      findings: 'TA 128/82 mmHg. Sin edemas. Ruidos cardiacos rítmicos sin soplos.',
      plan: 'Continuar losartán 50 mg/día. Control en 3 meses con perfil lipídico.',
    },
    {
      id: S('consult-maria'),
      appointmentId: S('appt-maria-past'),
      clinicalRecordId: S('record-maria'),
      practitionerId: medicoUser.id,
      reason: 'Control de diabetes',
      findings: 'Glucemia capilar 142 mg/dl. Peso estable.',
      plan: 'Ajustar metformina a 850 mg cada 12 h. Educación en dieta.',
    },
  ];
  for (const c of consultationsData) {
    await prisma.consultation.upsert({ where: { id: c.id }, update: {}, create: c });
  }

  // ── Órdenes médicas + laboratorio + imagenología ───────────────────────
  const ordersData: Prisma.MedicalOrderUncheckedCreateInput[] = [
    {
      id: S('order-carlos-lab'),
      patientId: carlos.id,
      consultationId: S('consult-carlos'),
      requestedById: medicoUser.id,
      type: 'LABORATORY',
      description: 'Hemograma y glucemia en ayunas',
      status: 'COMPLETED',
    },
    {
      id: S('order-carlos-imaging'),
      patientId: carlos.id,
      consultationId: S('consult-carlos'),
      requestedById: medicoUser.id,
      type: 'IMAGING',
      description: 'Radiografía de tórax PA',
      status: 'COMPLETED',
    },
    {
      id: S('order-juan-lab'),
      patientId: S('patient-juan'),
      requestedById: medicoUser.id,
      type: 'LABORATORY',
      description: 'Hemograma IV y PCR',
      status: 'IN_PROGRESS',
    },
    {
      id: S('order-maria-proc'),
      patientId: S('patient-maria'),
      requestedById: medicoUser.id,
      type: 'PROCEDURE',
      description: 'Electrocardiograma de control',
      status: 'REQUESTED',
    },
  ];
  for (const o of ordersData) {
    await prisma.medicalOrder.upsert({ where: { id: o.id }, update: {}, create: o });
  }

  await prisma.labRequest.upsert({
    where: { id: S('lab-carlos') },
    update: {},
    create: {
      id: S('lab-carlos'),
      medicalOrderId: S('order-carlos-lab'),
      status: 'VALIDATED',
      sampleCollectedAt: addDays(today, -4),
    },
  });
  await prisma.labRequest.upsert({
    where: { id: S('lab-juan') },
    update: {},
    create: {
      id: S('lab-juan'),
      medicalOrderId: S('order-juan-lab'),
      status: 'SAMPLE_COLLECTED',
      sampleCollectedAt: atTime(today, 7, 30),
    },
  });

  const labResultsData: Prisma.LabResultUncheckedCreateInput[] = [
    { id: S('res-carlos-hb'), labRequestId: S('lab-carlos'), parameter: 'Hemoglobina', value: '14.2', unit: 'g/dL', referenceRange: '13.0 - 17.0', validatedById: medicoUser.id, validatedAt: addDays(today, -4) },
    { id: S('res-carlos-leu'), labRequestId: S('lab-carlos'), parameter: 'Leucocitos', value: '7.800', unit: '10^3/uL', referenceRange: '4.0 - 11.0', validatedById: medicoUser.id, validatedAt: addDays(today, -4) },
    { id: S('res-carlos-plaq'), labRequestId: S('lab-carlos'), parameter: 'Plaquetas', value: '250.000', unit: '10^3/uL', referenceRange: '150 - 450', validatedById: medicoUser.id, validatedAt: addDays(today, -4) },
    { id: S('res-carlos-glu'), labRequestId: S('lab-carlos'), parameter: 'Glucemia', value: '98', unit: 'mg/dL', referenceRange: '70 - 110', validatedById: medicoUser.id, validatedAt: addDays(today, -4) },
  ];
  for (const r of labResultsData) {
    await prisma.labResult.upsert({ where: { id: r.id }, update: {}, create: r });
  }

  await prisma.imagingRequest.upsert({
    where: { id: S('img-carlos') },
    update: {},
    create: {
      id: S('img-carlos'),
      medicalOrderId: S('order-carlos-imaging'),
      modality: 'RX',
      status: 'REPORTED',
    },
  });
  await prisma.imagingReport.upsert({
    where: { id: S('rep-carlos') },
    update: {},
    create: {
      id: S('rep-carlos'),
      imagingRequestId: S('img-carlos'),
      reportedById: medicoUser.id,
      findings: 'Campos pulmonares sin opacidades. Silueta cardiaca de tamaño normal. Senos costofrénicos libres.',
    },
  });

  // ── Medicamentos y stock de farmacia ───────────────────────────────────
  const medicationsData: Prisma.MedicationUncheckedCreateInput[] = [
    { id: S('med-paracetamol'), name: 'Paracetamol 500 mg', presentation: 'Tableta' },
    { id: S('med-omeprazol'), name: 'Omeprazol 20 mg', presentation: 'Cápsula' },
    { id: S('med-amoxicilina'), name: 'Amoxicilina 500 mg', presentation: 'Cápsula' },
    { id: S('med-ibuprofeno'), name: 'Ibuprofeno 400 mg', presentation: 'Tableta' },
    { id: S('med-metformina'), name: 'Metformina 850 mg', presentation: 'Tableta' },
  ];
  for (const m of medicationsData) {
    await prisma.medication.upsert({ where: { id: m.id }, update: {}, create: m });
  }

  const stockData: Prisma.PharmacyStockUncheckedCreateInput[] = [
    { id: S('stock-paracetamol'), medicationId: S('med-paracetamol'), batchNumber: 'L-2401', quantity: 200, expiresAt: new Date('2027-06-30') },
    { id: S('stock-omeprazol'), medicationId: S('med-omeprazol'), batchNumber: 'L-2405', quantity: 120, expiresAt: new Date('2027-03-31') },
    { id: S('stock-amoxicilina'), medicationId: S('med-amoxicilina'), batchNumber: 'L-2410', quantity: 80, expiresAt: new Date('2026-12-31') },
    { id: S('stock-ibuprofeno'), medicationId: S('med-ibuprofeno'), batchNumber: 'L-2412', quantity: 150, expiresAt: new Date('2027-09-30') },
    { id: S('stock-metformina'), medicationId: S('med-metformina'), batchNumber: 'L-2415', quantity: 90, expiresAt: new Date('2027-01-31') },
  ];
  for (const s of stockData) {
    await prisma.pharmacyStock.upsert({
      where: { medicationId_batchNumber: { medicationId: s.medicationId, batchNumber: s.batchNumber } },
      update: {},
      create: s,
    });
  }

  // ── Prescripciones y sus ítems ─────────────────────────────────────────
  const prescriptionsData: Prisma.PrescriptionUncheckedCreateInput[] = [
    { id: S('presc-carlos'), patientId: carlos.id, consultationId: S('consult-carlos'), prescribedById: medicoUser.id, status: 'ACTIVE' },
    { id: S('presc-maria'), patientId: S('patient-maria'), consultationId: S('consult-maria'), prescribedById: medicoUser.id, status: 'ACTIVE' },
    { id: S('presc-juan'), patientId: S('patient-juan'), prescribedById: medicoUser.id, status: 'DISPENSED' },
  ];
  for (const p of prescriptionsData) {
    await prisma.prescription.upsert({ where: { id: p.id }, update: {}, create: p });
  }

  const prescriptionItemsData: Prisma.PrescriptionItemUncheckedCreateInput[] = [
    { id: S('item-carlos-paracetamol'), prescriptionId: S('presc-carlos'), medicationId: S('med-paracetamol'), dosageInstructions: '1 tableta cada 8 horas por 5 días, vía oral.' },
    { id: S('item-carlos-omeprazol'), prescriptionId: S('presc-carlos'), medicationId: S('med-omeprazol'), dosageInstructions: '1 cápsula en ayunas por 14 días.' },
    { id: S('item-maria-metformina'), prescriptionId: S('presc-maria'), medicationId: S('med-metformina'), dosageInstructions: '1 tableta cada 12 horas con las comidas.' },
    { id: S('item-juan-amoxicilina'), prescriptionId: S('presc-juan'), medicationId: S('med-amoxicilina'), dosageInstructions: '1 cápsula cada 8 horas por 7 días.' },
  ];
  for (const i of prescriptionItemsData) {
    await prisma.prescriptionItem.upsert({ where: { id: i.id }, update: {}, create: i });
  }

  // ── Inventario y movimientos (personal administrativo) ─────────────────
  const inventoryData: Prisma.InventoryItemUncheckedCreateInput[] = [
    { id: S('inv-guantes'), name: 'Guantes de nitrilo (caja x100)', category: 'Insumos', quantity: 500 },
    { id: S('inv-jeringas'), name: 'Jeringas 5 ml', category: 'Insumos', quantity: 300 },
    { id: S('inv-gasa'), name: 'Gasas estériles 10x10', category: 'Insumos', quantity: 400 },
    { id: S('inv-suero'), name: 'Suero fisiológico 500 ml', category: 'Insumos', quantity: 120 },
  ];
  for (const i of inventoryData) {
    await prisma.inventoryItem.upsert({ where: { id: i.id }, update: {}, create: i });
  }

  const movementsData: Prisma.InventoryMovementUncheckedCreateInput[] = [
    { id: S('mov-guantes-in'), inventoryItemId: S('inv-guantes'), type: 'IN', quantity: 500, registeredById: administrativoUser.id },
    { id: S('mov-jeringas-in'), inventoryItemId: S('inv-jeringas'), type: 'IN', quantity: 300, registeredById: administrativoUser.id },
    { id: S('mov-gasa-in'), inventoryItemId: S('inv-gasa'), type: 'IN', quantity: 400, registeredById: administrativoUser.id },
    { id: S('mov-suero-in'), inventoryItemId: S('inv-suero'), type: 'IN', quantity: 120, registeredById: administrativoUser.id },
    { id: S('mov-guantes-out'), inventoryItemId: S('inv-guantes'), type: 'OUT', quantity: 50, registeredById: enfermeriaUser.id },
  ];
  for (const m of movementsData) {
    await prisma.inventoryMovement.upsert({ where: { id: m.id }, update: {}, create: m });
  }

  // ── Pabellón, camas y admisiones ───────────────────────────────────────
  const demoWard = await prisma.ward.upsert({
    where: { name: 'Hospitalización — Piso 2 (demo)' },
    update: {},
    create: { name: 'Hospitalización — Piso 2 (demo)' },
  });

  const bed201 = await prisma.bed.upsert({
    where: { wardId_code: { wardId: demoWard.id, code: '201' } },
    update: {},
    create: { wardId: demoWard.id, code: '201' },
  });
  const bed202 = await prisma.bed.upsert({
    where: { wardId_code: { wardId: demoWard.id, code: '202' } },
    update: {},
    create: { wardId: demoWard.id, code: '202' },
  });
  const bed203 = await prisma.bed.upsert({
    where: { wardId_code: { wardId: demoWard.id, code: '203' } },
    update: {},
    create: { wardId: demoWard.id, code: '203' },
  });

  // Admisión de Carlos (se reutiliza la existente si ya está ADMITTED).
  let admissionCarlos = await prisma.admission.findFirst({
    where: { patientId: carlos.id, status: 'ADMITTED' },
  });
  if (!admissionCarlos) {
    admissionCarlos = await prisma.admission.create({
      data: { patientId: carlos.id, bedId: bed201.id, status: 'ADMITTED' },
    });
  }
  await prisma.bed.update({ where: { id: bed201.id }, data: { isOccupied: true } });

  const admissionMaria = await prisma.admission.upsert({
    where: { id: S('adm-maria') },
    update: {},
    create: { id: S('adm-maria'), patientId: S('patient-maria'), bedId: bed202.id, status: 'ADMITTED' },
  });
  await prisma.bed.update({ where: { id: bed202.id }, data: { isOccupied: true } });

  const admissionJuan = await prisma.admission.upsert({
    where: { id: S('adm-juan') },
    update: {},
    create: { id: S('adm-juan'), patientId: S('patient-juan'), bedId: bed203.id, status: 'ADMITTED' },
  });
  await prisma.bed.update({ where: { id: bed203.id }, data: { isOccupied: true } });

  await prisma.admission.upsert({
    where: { id: S('adm-laura') },
    update: {},
    create: {
      id: S('adm-laura'),
      patientId: S('patient-laura'),
      status: 'DISCHARGED',
      admittedAt: addDays(today, -7),
      dischargedAt: addDays(today, -3),
    },
  });

  await prisma.transfer.upsert({
    where: { id: S('transfer-maria') },
    update: {},
    create: {
      id: S('transfer-maria'),
      admissionId: admissionMaria.id,
      fromBedId: null,
      toBedId: bed202.id,
      reason: 'Ingreso a hospitalización para control metabólico.',
    },
  });

  // ── Enfermería: notas, plan de cuidados y administración de medicamentos
  const nursingNotesData: Prisma.NursingNoteUncheckedCreateInput[] = [
    {
      id: S('nn-carlos-1'),
      admissionId: admissionCarlos.id,
      authorId: enfermeriaUser.id,
      observation: 'Paciente consciente, orientado, afebril. Sin dolor referido.',
      vitalSigns: { ta: '120/80', fc: 78, fr: 16, temperatura: 36.8, spo2: 97 },
    },
    {
      id: S('nn-carlos-2'),
      admissionId: admissionCarlos.id,
      authorId: enfermeriaUser.id,
      observation: 'Buena evolución. Tolera vía oral. Se administra medicación prescrita.',
      vitalSigns: { ta: '124/82', fc: 74, fr: 15, temperatura: 36.6, spo2: 98 },
    },
    {
      id: S('nn-maria-1'),
      admissionId: admissionMaria.id,
      authorId: enfermeriaUser.id,
      observation: 'Paciente estable. Glucemia capilar en rango. Se refuerza educación en dieta.',
      vitalSigns: { ta: '130/84', fc: 80, fr: 18, temperatura: 36.9, spo2: 98 },
    },
  ];
  for (const n of nursingNotesData) {
    await prisma.nursingNote.upsert({ where: { id: n.id }, update: {}, create: n });
  }

  const carePlanData: Prisma.CarePlanItemUncheckedCreateInput[] = [
    {
      id: S('cp-carlos-1'),
      admissionId: admissionCarlos.id,
      description: 'Control de signos vitales cada 4 horas',
      scheduledFor: atTime(today, 12, 0),
      status: 'PENDIENTE',
      createdById: enfermeriaUser.id,
    },
    {
      id: S('cp-carlos-2'),
      admissionId: admissionCarlos.id,
      description: 'Administrar medicación según prescripción médica',
      scheduledFor: atTime(today, 8, 0),
      status: 'COMPLETADA',
      createdById: enfermeriaUser.id,
      completedById: enfermeriaUser.id,
      completedAt: atTime(today, 8, 5),
    },
    {
      id: S('cp-carlos-3'),
      admissionId: admissionCarlos.id,
      description: 'Fomentar movilización y deambulación asistida',
      scheduledFor: atTime(today, 16, 0),
      status: 'PENDIENTE',
      createdById: enfermeriaUser.id,
    },
  ];
  for (const c of carePlanData) {
    await prisma.carePlanItem.upsert({ where: { id: c.id }, update: {}, create: c });
  }

  await prisma.medicationAdministration.upsert({
    where: { id: S('admin-carlos-paracetamol') },
    update: {},
    create: {
      id: S('admin-carlos-paracetamol'),
      prescriptionItemId: S('item-carlos-paracetamol'),
      admissionId: admissionCarlos.id,
      administeredById: enfermeriaUser.id,
      notes: 'Administrado por vía oral sin complicaciones.',
    },
  });

  // ── Dispensación desde farmacia (enfermería) ───────────────────────────
  await prisma.dispensationRecord.upsert({
    where: { id: S('disp-carlos-paracetamol') },
    update: {},
    create: {
      id: S('disp-carlos-paracetamol'),
      prescriptionItemId: S('item-carlos-paracetamol'),
      dispensedById: enfermeriaUser.id,
      quantity: 1,
    },
  });
  await prisma.dispensationRecord.upsert({
    where: { id: S('disp-juan-amoxicilina') },
    update: {},
    create: {
      id: S('disp-juan-amoxicilina'),
      prescriptionItemId: S('item-juan-amoxicilina'),
      dispensedById: enfermeriaUser.id,
      quantity: 1,
    },
  });

  // ── Urgencias ──────────────────────────────────────────────────────────
  const emergencyData: Prisma.EmergencyVisitUncheckedCreateInput[] = [
    {
      id: S('ev-laura'),
      patientId: S('patient-laura'),
      arrivalAt: atTime(today, 6, 40),
      triageLevel: 'NARANJA',
      triageNotes: 'Dolor torácico opresivo; pasa a valoración médica prioritaria.',
      triagedById: medicoUser.id,
      status: 'EN_ATENCION',
      registeredById: administrativoUser.id,
    },
    {
      id: S('ev-andres'),
      patientId: S('patient-andres'),
      arrivalAt: atTime(today, 7, 15),
      triageLevel: 'AMARILLO',
      triageNotes: 'Dolor abdominal; en espera de atención.',
      triagedById: enfermeriaUser.id,
      status: 'ESPERANDO_ATENCION',
      registeredById: administrativoUser.id,
    },
    {
      id: S('ev-sofia'),
      patientId: S('patient-sofia'),
      arrivalAt: atTime(today, 7, 50),
      status: 'ESPERANDO_TRIAGE',
      registeredById: administrativoUser.id,
    },
  ];
  for (const e of emergencyData) {
    await prisma.emergencyVisit.upsert({ where: { id: e.id }, update: {}, create: e });
  }

  // ── Certificados ───────────────────────────────────────────────────────
  const certificatesData: Prisma.CertificateUncheckedCreateInput[] = [
    {
      id: S('cert-carlos-incapacidad'),
      patientId: carlos.id,
      type: 'INCAPACIDAD',
      issuedById: medicoUser.id,
      content: 'Se certifica incapacidad médica de 3 días a partir de la fecha.',
    },
    {
      id: S('cert-maria-constancia'),
      patientId: S('patient-maria'),
      type: 'CONSTANCIA_ATENCION',
      issuedById: medicoUser.id,
      content: 'Se certifica la atención prestada al paciente en el servicio de consulta externa.',
    },
  ];
  for (const c of certificatesData) {
    await prisma.certificate.upsert({ where: { id: c.id }, update: {}, create: c });
  }

  // ── Lista de espera ────────────────────────────────────────────────────
  await prisma.appointmentWaitlistEntry.upsert({
    where: { id: S('wl-andres') },
    update: {},
    create: {
      id: S('wl-andres'),
      patientId: S('patient-andres'),
      practitionerId: medicoUser.id,
      reason: 'Consulta de control por dolor abdominal recurrente.',
      status: 'WAITING',
      requestedById: administrativoUser.id,
    },
  });

  // ── Notificaciones ─────────────────────────────────────────────────────
  const notificationsData: Prisma.NotificationUncheckedCreateInput[] = [
    {
      id: S('notif-paciente-cita'),
      recipientUserId: pacienteUser.id,
      channel: 'IN_APP',
      title: 'Cita confirmada',
      body: 'Tu consulta de control quedó programada. Revisa el detalle en la agenda.',
    },
    {
      id: S('notif-medico-orden'),
      recipientUserId: medicoUser.id,
      channel: 'IN_APP',
      title: 'Nueva orden de laboratorio',
      body: 'Se registró una orden de laboratorio pendiente de resultados para un paciente.',
    },
    {
      id: S('notif-carlos-resultados'),
      recipientPatientId: carlos.id,
      channel: 'IN_APP',
      title: 'Resultados de laboratorio disponibles',
      body: 'Tus resultados de laboratorio ya fueron validados por el profesional.',
    },
    {
      id: S('notif-admin-inventario'),
      recipientUserId: administrativoUser.id,
      channel: 'IN_APP',
      title: 'Recordatorio de inventario',
      body: 'Hay insumos con stock por debajo del mínimo definido. Revisa el módulo de inventario.',
    },
  ];
  for (const n of notificationsData) {
    await prisma.notification.upsert({ where: { id: n.id }, update: {}, create: n });
  }

  // ── Auditoría ──────────────────────────────────────────────────────────
  const auditData: Prisma.AuditLogUncheckedCreateInput[] = [
    { id: S('audit-login'), actorUserId: medicoUser.id, action: 'LOGIN', entityType: 'User', entityId: medicoUser.id, ipAddress: '10.0.0.15' },
    { id: S('audit-patient-read'), actorUserId: medicoUser.id, action: 'PATIENT_READ', entityType: 'Patient', entityId: carlos.id, ipAddress: '10.0.0.15' },
    { id: S('audit-vitals'), actorUserId: enfermeriaUser.id, action: 'VITAL_SIGNS_CREATE', entityType: 'NursingNote', entityId: S('nn-carlos-1'), ipAddress: '10.0.0.22' },
    { id: S('audit-inventory'), actorUserId: administrativoUser.id, action: 'INVENTORY_MOVEMENT_CREATE', entityType: 'InventoryMovement', entityId: S('mov-guantes-in'), ipAddress: '10.0.0.30' },
    { id: S('audit-audit-read'), actorUserId: auditorUser.id, action: 'AUDIT_READ', entityType: 'AuditLog', ipAddress: '10.0.0.40' },
  ];
  for (const a of auditData) {
    await prisma.auditLog.upsert({ where: { id: a.id }, update: {}, create: a });
  }

  // ── Catálogos CIE-10 / CUPS ────────────────────────────────────────────
  for (const entry of CIE10_SAMPLE) {
    await prisma.diagnosisCatalogEntry.upsert({
      where: { code: entry.code },
      update: { description: entry.description },
      create: entry,
    });
  }

  for (const entry of CUPS_SAMPLE) {
    await prisma.procedureCatalogEntry.upsert({
      where: { code: entry.code },
      update: { description: entry.description },
      create: entry,
    });
  }

  // eslint-disable-next-line no-console
  console.log(
    'Datos de demostración cargados: 6 pacientes, 9 citas (4 hoy), historia clínica, órdenes, ' +
      'laboratorio, imagenología, prescripciones, farmacia, inventario, admisiones, urgencias, ' +
      'certificados, notificaciones y auditoría.\n' +
      `Admisión de Carlos Mendoza (para el módulo Enfermería): ${admissionCarlos.id}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

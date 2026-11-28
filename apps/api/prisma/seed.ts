import { PrismaClient } from '@prisma/client';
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

async function main() {
  for (const code of BASE_ROLES) {
    await prisma.role.upsert({
      where: { code },
      update: {},
      create: { code, name: code },
    });
  }

  const adminRole = await prisma.role.findUniqueOrThrow({ where: { code: 'ADMIN' } });

  // Credenciales de arranque SOLO para entorno local/desarrollo.
  // Deben cambiarse inmediatamente en el primer inicio de sesión (mustChangePassword = true)
  // y nunca deben usarse en un entorno real.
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

  // ── Datos de DEMOSTRACIÓN (solo desarrollo) ────────────────────────────
  // Usuarios con los demás roles, para verificar la información centralizada entre
  // áreas (ej. enfermería registra signos vitales y el médico los ve casi en vivo).
  // Estos usuarios NO deben existir en un entorno real.
  const DEMO_USERS = [
    { email: 'medico@hisdata.local', firstName: 'Marta', lastName: 'Ríos', role: 'MEDICO', password: 'MedicoDemo123!' },
    { email: 'enfermeria@hisdata.local', firstName: 'Lucía', lastName: 'Gómez', role: 'ENFERMERIA', password: 'EnfermeriaDemo123!' },
    { email: 'administrativo@hisdata.local', firstName: 'Diego', lastName: 'Salas', role: 'ADMINISTRATIVO', password: 'AdminDemo123!' },
    { email: 'auditor@hisdata.local', firstName: 'Ana', lastName: 'Torres', role: 'AUDITOR', password: 'AuditorDemo123!' },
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
    'Usuarios de demostración (solo desarrollo): medico@hisdata.local / MedicoDemo123!, ' +
      'enfermeria@hisdata.local / EnfermeriaDemo123!, administrativo@hisdata.local / AdminDemo123!, ' +
      'auditor@hisdata.local / AuditorDemo123!',
  );

  // Pabellón + cama + paciente + admisión de demostración, para probar el flujo
  // "enfermería registra signos vitales -> médico los ve en tiempo real".
  const demoWard = await prisma.ward.upsert({
    where: { name: 'Hospitalización — Piso 2 (demo)' },
    update: {},
    create: { name: 'Hospitalización — Piso 2 (demo)' },
  });
  const demoBed = await prisma.bed.upsert({
    where: { wardId_code: { wardId: demoWard.id, code: '201' } },
    update: {},
    create: { wardId: demoWard.id, code: '201' },
  });
  const demoPatient = await prisma.patient.upsert({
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
    },
  });

  let demoAdmission = await prisma.admission.findFirst({
    where: { patientId: demoPatient.id, status: 'ADMITTED' },
  });
  if (!demoAdmission) {
    demoAdmission = await prisma.admission.create({
      data: { patientId: demoPatient.id, bedId: demoBed.id, status: 'ADMITTED' },
    });
    await prisma.bed.update({ where: { id: demoBed.id }, data: { isOccupied: true } });
  }
  // eslint-disable-next-line no-console
  console.log(
    `Admisión de demostración (pégala en el módulo Enfermería): ${demoAdmission.id} ` +
      `— paciente ${demoPatient.firstName} ${demoPatient.lastName} (${demoPatient.id})`,
  );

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
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

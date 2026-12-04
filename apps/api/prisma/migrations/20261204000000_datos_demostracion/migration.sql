-- ============================================================================
-- Datos de DEMOSTRACIÓN para prueba en vivo.
--
-- Esta migración SOLO inserta datos sintéticos (nunca datos reales de pacientes).
-- Es idempotente: se puede aplicar sobre una base ya migrada o ya sembrada sin
-- duplicar registros (usa ON CONFLICT DO NOTHING).
--
-- Credenciales esperadas (si no existen, se crean aquí; el hash corresponde a
-- las mismas contraseñas documentadas en prisma/seed.ts):
--   admin@hisdata.local          / CambiarEsta123!
--   medico@hisdata.local         / MedicoDemo123!
--   enfermeria@hisdata.local     / EnfermeriaDemo123!
--   administrativo@hisdata.local / AdminDemo123!
--   auditor@hisdata.local        / AuditorDemo123!
--   paciente@hisdata.local       / PacienteDemo123!
-- ============================================================================

-- ── Roles base ───────────────────────────────────────────────────────────────
INSERT INTO "Role" ("id", "code", "name") VALUES
  ('seed-role-ADMIN',          'ADMIN',          'ADMIN'),
  ('seed-role-MEDICO',         'MEDICO',         'MEDICO'),
  ('seed-role-ENFERMERIA',     'ENFERMERIA',     'ENFERMERIA'),
  ('seed-role-ADMINISTRATIVO', 'ADMINISTRATIVO', 'ADMINISTRATIVO'),
  ('seed-role-PACIENTE',       'PACIENTE',       'PACIENTE'),
  ('seed-role-AUDITOR',        'AUDITOR',        'AUDITOR')
ON CONFLICT ("code") DO NOTHING;

-- ── Usuarios (credenciales de arranque/demostración) ─────────────────────────
INSERT INTO "User"
  ("id", "email", "passwordHash", "firstName", "lastName", "status", "roleId", "mustChangePassword", "updatedAt")
VALUES
  ('seed-user-admin', 'admin@hisdata.local', '$2b$12$/okfNTLWD5obHs/r4qd7wezMXCQWyD9v0v8B.t96/q5T//QCNqwLe',
   'Administrador', 'HISDATA', 'ACTIVE', (SELECT "id" FROM "Role" WHERE "code" = 'ADMIN'), true, now()),
  ('seed-user-medico', 'medico@hisdata.local', '$2b$12$CPmfiR9UHnI60LHtR7rM1eY2D/42X9MdH5sM79/eWlc/lxuoTk39S',
   'Marta', 'Ríos', 'ACTIVE', (SELECT "id" FROM "Role" WHERE "code" = 'MEDICO'), false, now()),
  ('seed-user-enfermeria', 'enfermeria@hisdata.local', '$2b$12$guEZuwKBbs0v0M0Y7HkgMeUdqjzmqLrqqHyZ//Ky6SwwQZTzd4cd2',
   'Lucía', 'Gómez', 'ACTIVE', (SELECT "id" FROM "Role" WHERE "code" = 'ENFERMERIA'), false, now()),
  ('seed-user-administrativo', 'administrativo@hisdata.local', '$2b$12$EuZMSzydDANst1Pbztp8OeIppTLngEuEqshBRVPWwxx.IKQkTAtGO',
   'Diego', 'Salas', 'ACTIVE', (SELECT "id" FROM "Role" WHERE "code" = 'ADMINISTRATIVO'), false, now()),
  ('seed-user-auditor', 'auditor@hisdata.local', '$2b$12$1JXAjiJ0iW9Rk6pg0CRU8e5yRiJ7znN.pRBLDanJdKwZQU3s0Pqzm',
   'Ana', 'Torres', 'ACTIVE', (SELECT "id" FROM "Role" WHERE "code" = 'AUDITOR'), false, now()),
  ('seed-user-paciente', 'paciente@hisdata.local', '$2b$12$tv8unVidx0iUug1B8veTSOFV9C0EVeGtqnwOhcGcywThLVXEn5GgG',
   'Sofía', 'Ramírez', 'ACTIVE', (SELECT "id" FROM "Role" WHERE "code" = 'PACIENTE'), false, now())
ON CONFLICT ("email") DO NOTHING;

-- ── Pacientes ────────────────────────────────────────────────────────────────
INSERT INTO "Patient"
  ("id", "documentType", "documentNumber", "firstName", "lastName", "dateOfBirth", "sex", "phone", "email", "address", "linkedUserId", "updatedAt")
VALUES
  ('seed-patient-carlos', 'CC', '1020304050', 'Carlos', 'Mendoza', '1978-05-12', 'M', '3001234567', NULL, 'Calle 45 #12-30, Bogotá', NULL, now()),
  ('seed-patient-maria',  'CC', '1032456789', 'María', 'López', '1985-03-22', 'F', '3105551001', 'maria.lopez@example.com', 'Cra 12 #45-67, Bogotá', NULL, now()),
  ('seed-patient-juan',   'CC', '79845123',   'Juan', 'Pérez', '1962-11-05', 'M', '3124448899', NULL, 'Av. Suba #110-22, Bogotá', NULL, now()),
  ('seed-patient-sofia',  'TI', '1010101010', 'Sofía', 'Ramírez', '1995-01-30', 'F', '3157773322', 'paciente@hisdata.local', 'Calle 80 #23-11, Bogotá', (SELECT "id" FROM "User" WHERE "email" = 'paciente@hisdata.local'), now()),
  ('seed-patient-andres', 'CC', '52987654',   'Andrés', 'Castro', '1990-07-14', 'M', '3189994455', NULL, NULL, NULL, now()),
  ('seed-patient-laura',  'CC', '1122334455', 'Laura', 'Jiménez', '1998-09-02', 'F', '3198887766', 'laura.jimenez@example.com', NULL, NULL, now())
ON CONFLICT ("documentType", "documentNumber") DO NOTHING;

-- ── Historia clínica (una por paciente) ──────────────────────────────────────
INSERT INTO "ClinicalRecord" ("id", "patientId")
SELECT 'seed-record-carlos', "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'
ON CONFLICT ("patientId") DO NOTHING;
INSERT INTO "ClinicalRecord" ("id", "patientId")
SELECT 'seed-record-maria', "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789'
ON CONFLICT ("patientId") DO NOTHING;
INSERT INTO "ClinicalRecord" ("id", "patientId")
SELECT 'seed-record-juan', "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '79845123'
ON CONFLICT ("patientId") DO NOTHING;
INSERT INTO "ClinicalRecord" ("id", "patientId")
SELECT 'seed-record-sofia', "id" FROM "Patient" WHERE "documentType" = 'TI' AND "documentNumber" = '1010101010'
ON CONFLICT ("patientId") DO NOTHING;
INSERT INTO "ClinicalRecord" ("id", "patientId")
SELECT 'seed-record-andres', "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '52987654'
ON CONFLICT ("patientId") DO NOTHING;
INSERT INTO "ClinicalRecord" ("id", "patientId")
SELECT 'seed-record-laura', "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1122334455'
ON CONFLICT ("patientId") DO NOTHING;

-- ── Notas clínicas y diagnósticos ────────────────────────────────────────────
INSERT INTO "ClinicalNote" ("id", "clinicalRecordId", "authorId", "content", "signedAt") VALUES
  ('seed-note-carlos-1',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050')),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'Paciente con hipertensión arterial en control. Refiere adherencia al tratamiento y sin síntomas nuevos.',
   now() - interval '5 days'),
  ('seed-note-maria-1',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789')),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'Diabetes mellitus tipo 2. Se ajusta esquema de metformina y se refuerzan recomendaciones de dieta.',
   now() - interval '10 days'),
  ('seed-note-juan-1',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '79845123')),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'Cuadro compatible con neumonía adquirida en la comunidad. Se solicita laboratorio y radiografía de tórax.',
   now() - interval '1 day'),
  ('seed-note-andres-1',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '52987654')),
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'),
   'Valoración inicial de enfermería: paciente estable, afebril, sin signos de dificultad respiratoria.',
   NULL)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Diagnosis" ("id", "clinicalRecordId", "code", "codeSystem", "description", "registeredById") VALUES
  ('seed-diag-carlos-1',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050')),
   'I10', 'CIE-10', 'Hipertensión esencial (primaria)', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local')),
  ('seed-diag-maria-1',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789')),
   'E11', 'CIE-10', 'Diabetes mellitus tipo 2', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local')),
  ('seed-diag-juan-1',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '79845123')),
   'J18', 'CIE-10', 'Neumonía, organismo no especificado', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local')),
  ('seed-diag-andres-1',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '52987654')),
   'R10', 'CIE-10', 'Dolor abdominal y pélvico', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'))
ON CONFLICT ("id") DO NOTHING;

-- ── Citas ────────────────────────────────────────────────────────────────────
INSERT INTO "Appointment" ("id", "patientId", "practitionerId", "startsAt", "endsAt", "status", "reason", "updatedAt") VALUES
  ('seed-appt-carlos-today',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   date_trunc('day', now()) + interval '8 hours',
   date_trunc('day', now()) + interval '8 hours 30 minutes',
   'COMPLETED', 'Control de hipertensión arterial', now()),
  ('seed-appt-maria-today',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   date_trunc('day', now()) + interval '9 hours 30 minutes',
   date_trunc('day', now()) + interval '10 hours',
   'CONFIRMED', 'Control de diabetes', now()),
  ('seed-appt-juan-today',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '79845123'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   date_trunc('day', now()) + interval '11 hours',
   date_trunc('day', now()) + interval '11 hours 30 minutes',
   'SCHEDULED', 'Seguimiento de neumonía', now()),
  ('seed-appt-andres-today',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '52987654'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   date_trunc('day', now()) + interval '15 hours',
   date_trunc('day', now()) + interval '15 hours 30 minutes',
   'CONFIRMED', 'Dolor abdominal', now()),
  ('seed-appt-laura-future',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1122334455'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   date_trunc('day', now()) + interval '2 days 10 hours',
   date_trunc('day', now()) + interval '2 days 10 hours 30 minutes',
   'SCHEDULED', 'Consulta de primera vez', now()),
  ('seed-appt-sofia-future',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'TI' AND "documentNumber" = '1010101010'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   date_trunc('day', now()) + interval '3 days 9 hours',
   date_trunc('day', now()) + interval '3 days 9 hours 30 minutes',
   'SCHEDULED', 'Consulta de control', now()),
  ('seed-appt-carlos-past',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   date_trunc('day', now()) - interval '5 days' + interval '9 hours',
   date_trunc('day', now()) - interval '5 days' + interval '9 hours 30 minutes',
   'COMPLETED', 'Consulta de control', now()),
  ('seed-appt-maria-past',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   date_trunc('day', now()) - interval '10 days' + interval '14 hours',
   date_trunc('day', now()) - interval '10 days' + interval '14 hours 30 minutes',
   'NO_SHOW', 'Consulta de seguimiento', now()),
  ('seed-appt-juan-past',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '79845123'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   date_trunc('day', now()) - interval '1 day' + interval '16 hours',
   date_trunc('day', now()) - interval '1 day' + interval '16 hours 30 minutes',
   'CANCELLED', 'Consulta reprogramada', now())
ON CONFLICT ("id") DO NOTHING;

-- ── Consultas médicas ────────────────────────────────────────────────────────
INSERT INTO "Consultation" ("id", "appointmentId", "clinicalRecordId", "practitionerId", "reason", "findings", "plan") VALUES
  ('seed-consult-carlos', 'seed-appt-carlos-past',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050')),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'Control de hipertensión arterial',
   'TA 128/82 mmHg. Sin edemas. Ruidos cardiacos rítmicos sin soplos.',
   'Continuar losartán 50 mg/día. Control en 3 meses con perfil lipídico.'),
  ('seed-consult-maria', 'seed-appt-maria-past',
   (SELECT "id" FROM "ClinicalRecord" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789')),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'Control de diabetes',
   'Glucemia capilar 142 mg/dl. Peso estable.',
   'Ajustar metformina a 850 mg cada 12 h. Educación en dieta.')
ON CONFLICT ("id") DO NOTHING;

-- ── Órdenes médicas ──────────────────────────────────────────────────────────
INSERT INTO "MedicalOrder" ("id", "patientId", "consultationId", "requestedById", "type", "description", "status", "updatedAt") VALUES
  ('seed-order-carlos-lab',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'),
   'seed-consult-carlos', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'LABORATORY', 'Hemograma y glucemia en ayunas', 'COMPLETED', now()),
  ('seed-order-carlos-imaging',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'),
   'seed-consult-carlos', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'IMAGING', 'Radiografía de tórax PA', 'COMPLETED', now()),
  ('seed-order-juan-lab',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '79845123'),
   NULL, (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'LABORATORY', 'Hemograma IV y PCR', 'IN_PROGRESS', now()),
  ('seed-order-maria-proc',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789'),
   NULL, (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'PROCEDURE', 'Electrocardiograma de control', 'REQUESTED', now())
ON CONFLICT ("id") DO NOTHING;

-- ── Laboratorio ──────────────────────────────────────────────────────────────
INSERT INTO "LabRequest" ("id", "medicalOrderId", "status", "sampleCollectedAt") VALUES
  ('seed-lab-carlos', 'seed-order-carlos-lab', 'VALIDATED', now() - interval '4 days'),
  ('seed-lab-juan', 'seed-order-juan-lab', 'SAMPLE_COLLECTED', date_trunc('day', now()) + interval '7 hours 30 minutes')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "LabResult" ("id", "labRequestId", "parameter", "value", "unit", "referenceRange", "validatedById", "validatedAt") VALUES
  ('seed-res-carlos-hb',   'seed-lab-carlos', 'Hemoglobina', '14.2', 'g/dL',       '13.0 - 17.0', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'), now() - interval '4 days'),
  ('seed-res-carlos-leu',  'seed-lab-carlos', 'Leucocitos',  '7.800', '10^3/uL',   '4.0 - 11.0',  (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'), now() - interval '4 days'),
  ('seed-res-carlos-plaq', 'seed-lab-carlos', 'Plaquetas',   '250.000', '10^3/uL', '150 - 450',   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'), now() - interval '4 days'),
  ('seed-res-carlos-glu',  'seed-lab-carlos', 'Glucemia',    '98', 'mg/dL',        '70 - 110',    (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'), now() - interval '4 days')
ON CONFLICT ("id") DO NOTHING;

-- ── Imagenología ─────────────────────────────────────────────────────────────
INSERT INTO "ImagingRequest" ("id", "medicalOrderId", "modality", "status") VALUES
  ('seed-img-carlos', 'seed-order-carlos-imaging', 'RX', 'REPORTED')
ON CONFLICT ("id") DO NOTHING;
INSERT INTO "ImagingReport" ("id", "imagingRequestId", "reportedById", "findings") VALUES
  ('seed-rep-carlos', 'seed-img-carlos', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'Campos pulmonares sin opacidades. Silueta cardiaca de tamaño normal. Senos costofrénicos libres.')
ON CONFLICT ("id") DO NOTHING;

-- ── Medicamentos y stock de farmacia ─────────────────────────────────────────
INSERT INTO "Medication" ("id", "name", "presentation") VALUES
  ('seed-med-paracetamol', 'Paracetamol 500 mg', 'Tableta'),
  ('seed-med-omeprazol',   'Omeprazol 20 mg',    'Cápsula'),
  ('seed-med-amoxicilina', 'Amoxicilina 500 mg', 'Cápsula'),
  ('seed-med-ibuprofeno',  'Ibuprofeno 400 mg',  'Tableta'),
  ('seed-med-metformina',  'Metformina 850 mg',  'Tableta')
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "PharmacyStock" ("id", "medicationId", "batchNumber", "quantity", "expiresAt") VALUES
  ('seed-stock-paracetamol', (SELECT "id" FROM "Medication" WHERE "name" = 'Paracetamol 500 mg'), 'L-2401', 200, '2027-06-30'),
  ('seed-stock-omeprazol',   (SELECT "id" FROM "Medication" WHERE "name" = 'Omeprazol 20 mg'),    'L-2405', 120, '2027-03-31'),
  ('seed-stock-amoxicilina', (SELECT "id" FROM "Medication" WHERE "name" = 'Amoxicilina 500 mg'), 'L-2410',  80, '2026-12-31'),
  ('seed-stock-ibuprofeno',  (SELECT "id" FROM "Medication" WHERE "name" = 'Ibuprofeno 400 mg'),  'L-2412', 150, '2027-09-30'),
  ('seed-stock-metformina',  (SELECT "id" FROM "Medication" WHERE "name" = 'Metformina 850 mg'),  'L-2415',  90, '2027-01-31')
ON CONFLICT ("medicationId", "batchNumber") DO NOTHING;

-- ── Prescripciones y sus ítems ───────────────────────────────────────────────
INSERT INTO "Prescription" ("id", "patientId", "consultationId", "prescribedById", "status") VALUES
  ('seed-presc-carlos', (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'),
   'seed-consult-carlos', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'), 'ACTIVE'),
  ('seed-presc-maria', (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789'),
   'seed-consult-maria', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'), 'ACTIVE'),
  ('seed-presc-juan', (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '79845123'),
   NULL, (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'), 'DISPENSED')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "PrescriptionItem" ("id", "prescriptionId", "medicationId", "dosageInstructions") VALUES
  ('seed-item-carlos-paracetamol', 'seed-presc-carlos', (SELECT "id" FROM "Medication" WHERE "name" = 'Paracetamol 500 mg'), '1 tableta cada 8 horas por 5 días, vía oral.'),
  ('seed-item-carlos-omeprazol',   'seed-presc-carlos', (SELECT "id" FROM "Medication" WHERE "name" = 'Omeprazol 20 mg'),    '1 cápsula en ayunas por 14 días.'),
  ('seed-item-maria-metformina',   'seed-presc-maria',  (SELECT "id" FROM "Medication" WHERE "name" = 'Metformina 850 mg'),  '1 tableta cada 12 horas con las comidas.'),
  ('seed-item-juan-amoxicilina',   'seed-presc-juan',   (SELECT "id" FROM "Medication" WHERE "name" = 'Amoxicilina 500 mg'), '1 cápsula cada 8 horas por 7 días.')
ON CONFLICT ("id") DO NOTHING;

-- ── Inventario y movimientos ─────────────────────────────────────────────────
INSERT INTO "InventoryItem" ("id", "name", "category", "quantity") VALUES
  ('seed-inv-guantes',  'Guantes de nitrilo (caja x100)', 'Insumos', 500),
  ('seed-inv-jeringas', 'Jeringas 5 ml',                  'Insumos', 300),
  ('seed-inv-gasa',     'Gasas estériles 10x10',          'Insumos', 400),
  ('seed-inv-suero',    'Suero fisiológico 500 ml',       'Insumos', 120)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "InventoryMovement" ("id", "inventoryItemId", "type", "quantity", "registeredById") VALUES
  ('seed-mov-guantes-in',  'seed-inv-guantes',  'IN', 500, (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local')),
  ('seed-mov-jeringas-in', 'seed-inv-jeringas', 'IN', 300, (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local')),
  ('seed-mov-gasa-in',     'seed-inv-gasa',     'IN', 400, (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local')),
  ('seed-mov-suero-in',    'seed-inv-suero',    'IN', 120, (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local')),
  ('seed-mov-guantes-out', 'seed-inv-guantes',  'OUT', 50, (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'))
ON CONFLICT ("id") DO NOTHING;

-- ── Pabellón, camas y admisiones ─────────────────────────────────────────────
INSERT INTO "Ward" ("id", "name") VALUES
  ('seed-ward-demo', 'Hospitalización — Piso 2 (demo)')
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "Bed" ("id", "wardId", "code") VALUES
  ('seed-bed-201', (SELECT "id" FROM "Ward" WHERE "name" = 'Hospitalización — Piso 2 (demo)'), '201'),
  ('seed-bed-202', (SELECT "id" FROM "Ward" WHERE "name" = 'Hospitalización — Piso 2 (demo)'), '202'),
  ('seed-bed-203', (SELECT "id" FROM "Ward" WHERE "name" = 'Hospitalización — Piso 2 (demo)'), '203')
ON CONFLICT ("wardId", "code") DO NOTHING;

-- Admisión de Carlos (solo si no tiene una admisión activa).
INSERT INTO "Admission" ("id", "patientId", "bedId", "status")
SELECT 'seed-adm-carlos',
       (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'),
       (SELECT "id" FROM "Bed" WHERE "wardId" = (SELECT "id" FROM "Ward" WHERE "name" = 'Hospitalización — Piso 2 (demo)') AND "code" = '201'),
       'ADMITTED'
WHERE NOT EXISTS (
  SELECT 1 FROM "Admission"
  WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050')
    AND "status" = 'ADMITTED'
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Admission" ("id", "patientId", "bedId", "status") VALUES
  ('seed-adm-maria',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789'),
   (SELECT "id" FROM "Bed" WHERE "wardId" = (SELECT "id" FROM "Ward" WHERE "name" = 'Hospitalización — Piso 2 (demo)') AND "code" = '202'),
   'ADMITTED'),
  ('seed-adm-juan',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '79845123'),
   (SELECT "id" FROM "Bed" WHERE "wardId" = (SELECT "id" FROM "Ward" WHERE "name" = 'Hospitalización — Piso 2 (demo)') AND "code" = '203'),
   'ADMITTED'),
  ('seed-adm-laura',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1122334455'),
   NULL, 'DISCHARGED')
ON CONFLICT ("id") DO NOTHING;

-- La admisión de Laura se ingresó hace 7 días y egresó hace 3.
UPDATE "Admission"
SET "admittedAt" = now() - interval '7 days', "dischargedAt" = now() - interval '3 days'
WHERE "id" = 'seed-adm-laura' AND "status" = 'DISCHARGED';

-- Marcar camas ocupadas.
UPDATE "Bed" SET "isOccupied" = true
WHERE "id" IN (
  SELECT "id" FROM "Bed"
  WHERE "wardId" = (SELECT "id" FROM "Ward" WHERE "name" = 'Hospitalización — Piso 2 (demo)')
    AND "code" IN ('201', '202', '203')
);

INSERT INTO "Transfer" ("id", "admissionId", "fromBedId", "toBedId", "reason") VALUES
  ('seed-transfer-maria',
   (SELECT "id" FROM "Admission" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789') AND "status" = 'ADMITTED' LIMIT 1),
   NULL,
   (SELECT "id" FROM "Bed" WHERE "wardId" = (SELECT "id" FROM "Ward" WHERE "name" = 'Hospitalización — Piso 2 (demo)') AND "code" = '202'),
   'Ingreso a hospitalización para control metabólico.')
ON CONFLICT ("id") DO NOTHING;

-- ── Enfermería: notas, plan de cuidados y administración de medicamentos ─────
INSERT INTO "NursingNote" ("id", "admissionId", "authorId", "observation", "vitalSigns") VALUES
  ('seed-nn-carlos-1',
   (SELECT "id" FROM "Admission" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050') AND "status" = 'ADMITTED' LIMIT 1),
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'),
   'Paciente consciente, orientado, afebril. Sin dolor referido.',
   '{"ta":"120/80","fc":78,"fr":16,"temperatura":36.8,"spo2":97}'::jsonb),
  ('seed-nn-carlos-2',
   (SELECT "id" FROM "Admission" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050') AND "status" = 'ADMITTED' LIMIT 1),
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'),
   'Buena evolución. Tolera vía oral. Se administra medicación prescrita.',
   '{"ta":"124/82","fc":74,"fr":15,"temperatura":36.6,"spo2":98}'::jsonb),
  ('seed-nn-maria-1',
   (SELECT "id" FROM "Admission" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789') AND "status" = 'ADMITTED' LIMIT 1),
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'),
   'Paciente estable. Glucemia capilar en rango. Se refuerza educación en dieta.',
   '{"ta":"130/84","fc":80,"fr":18,"temperatura":36.9,"spo2":98}'::jsonb)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "CarePlanItem" ("id", "admissionId", "description", "scheduledFor", "status", "createdById", "completedById", "completedAt") VALUES
  ('seed-cp-carlos-1',
   (SELECT "id" FROM "Admission" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050') AND "status" = 'ADMITTED' LIMIT 1),
   'Control de signos vitales cada 4 horas', date_trunc('day', now()) + interval '12 hours', 'PENDIENTE',
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'), NULL, NULL),
  ('seed-cp-carlos-2',
   (SELECT "id" FROM "Admission" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050') AND "status" = 'ADMITTED' LIMIT 1),
   'Administrar medicación según prescripción médica', date_trunc('day', now()) + interval '8 hours', 'COMPLETADA',
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'),
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'),
   date_trunc('day', now()) + interval '8 hours 5 minutes'),
  ('seed-cp-carlos-3',
   (SELECT "id" FROM "Admission" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050') AND "status" = 'ADMITTED' LIMIT 1),
   'Fomentar movilización y deambulación asistida', date_trunc('day', now()) + interval '16 hours', 'PENDIENTE',
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'), NULL, NULL)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "MedicationAdministration" ("id", "prescriptionItemId", "admissionId", "administeredById", "notes") VALUES
  ('seed-admin-carlos-paracetamol', 'seed-item-carlos-paracetamol',
   (SELECT "id" FROM "Admission" WHERE "patientId" = (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050') AND "status" = 'ADMITTED' LIMIT 1),
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'),
   'Administrado por vía oral sin complicaciones.')
ON CONFLICT ("id") DO NOTHING;

-- ── Dispensación desde farmacia ──────────────────────────────────────────────
INSERT INTO "DispensationRecord" ("id", "prescriptionItemId", "dispensedById", "quantity") VALUES
  ('seed-disp-carlos-paracetamol', 'seed-item-carlos-paracetamol', (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'), 1),
  ('seed-disp-juan-amoxicilina',   'seed-item-juan-amoxicilina',   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'), 1)
ON CONFLICT ("id") DO NOTHING;

-- ── Urgencias ────────────────────────────────────────────────────────────────
INSERT INTO "EmergencyVisit" ("id", "patientId", "arrivalAt", "triageLevel", "triageNotes", "triagedById", "status", "registeredById") VALUES
  ('seed-ev-laura',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1122334455'),
   date_trunc('day', now()) + interval '6 hours 40 minutes', 'NARANJA',
   'Dolor torácico opresivo; pasa a valoración médica prioritaria.',
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'), 'EN_ATENCION',
   (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local')),
  ('seed-ev-andres',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '52987654'),
   date_trunc('day', now()) + interval '7 hours 15 minutes', 'AMARILLO',
   'Dolor abdominal; en espera de atención.',
   (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'), 'ESPERANDO_ATENCION',
   (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local')),
  ('seed-ev-sofia',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'TI' AND "documentNumber" = '1010101010'),
   date_trunc('day', now()) + interval '7 hours 50 minutes', NULL,
   NULL, NULL, 'ESPERANDO_TRIAGE',
   (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local'))
ON CONFLICT ("id") DO NOTHING;

-- ── Certificados ─────────────────────────────────────────────────────────────
INSERT INTO "Certificate" ("id", "patientId", "type", "issuedById", "content") VALUES
  ('seed-cert-carlos-incapacidad',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'),
   'INCAPACIDAD', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'Se certifica incapacidad médica de 3 días a partir de la fecha.'),
  ('seed-cert-maria-constancia',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1032456789'),
   'CONSTANCIA_ATENCION', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'Se certifica la atención prestada al paciente en el servicio de consulta externa.')
ON CONFLICT ("id") DO NOTHING;

-- ── Lista de espera ──────────────────────────────────────────────────────────
INSERT INTO "AppointmentWaitlistEntry" ("id", "patientId", "practitionerId", "reason", "status", "requestedById") VALUES
  ('seed-wl-andres',
   (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '52987654'),
   (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'Consulta de control por dolor abdominal recurrente.', 'WAITING',
   (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local'))
ON CONFLICT ("id") DO NOTHING;

-- ── Notificaciones ───────────────────────────────────────────────────────────
INSERT INTO "Notification" ("id", "recipientPatientId", "recipientUserId", "channel", "title", "body") VALUES
  ('seed-notif-paciente-cita', NULL, (SELECT "id" FROM "User" WHERE "email" = 'paciente@hisdata.local'),
   'IN_APP', 'Cita confirmada', 'Tu consulta de control quedó programada. Revisa el detalle en la agenda.'),
  ('seed-notif-medico-orden', NULL, (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'IN_APP', 'Nueva orden de laboratorio', 'Se registró una orden de laboratorio pendiente de resultados para un paciente.'),
  ('seed-notif-carlos-resultados', (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'), NULL,
   'IN_APP', 'Resultados de laboratorio disponibles', 'Tus resultados de laboratorio ya fueron validados por el profesional.'),
  ('seed-notif-admin-inventario', NULL, (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local'),
   'IN_APP', 'Recordatorio de inventario', 'Hay insumos con stock por debajo del mínimo definido. Revisa el módulo de inventario.')
ON CONFLICT ("id") DO NOTHING;

-- ── Auditoría ────────────────────────────────────────────────────────────────
INSERT INTO "AuditLog" ("id", "actorUserId", "action", "entityType", "entityId", "ipAddress") VALUES
  ('seed-audit-login', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'LOGIN', 'User', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'), '10.0.0.15'),
  ('seed-audit-patient-read', (SELECT "id" FROM "User" WHERE "email" = 'medico@hisdata.local'),
   'PATIENT_READ', 'Patient', (SELECT "id" FROM "Patient" WHERE "documentType" = 'CC' AND "documentNumber" = '1020304050'), '10.0.0.15'),
  ('seed-audit-vitals', (SELECT "id" FROM "User" WHERE "email" = 'enfermeria@hisdata.local'),
   'VITAL_SIGNS_CREATE', 'NursingNote', 'seed-nn-carlos-1', '10.0.0.22'),
  ('seed-audit-inventory', (SELECT "id" FROM "User" WHERE "email" = 'administrativo@hisdata.local'),
   'INVENTORY_MOVEMENT_CREATE', 'InventoryMovement', 'seed-mov-guantes-in', '10.0.0.30'),
  ('seed-audit-audit-read', (SELECT "id" FROM "User" WHERE "email" = 'auditor@hisdata.local'),
   'AUDIT_READ', 'AuditLog', NULL, '10.0.0.40')
ON CONFLICT ("id") DO NOTHING;

-- ── Catálogos CIE-10 / CUPS (muestra reducida) ───────────────────────────────
INSERT INTO "DiagnosisCatalogEntry" ("id", "code", "description") VALUES
  ('seed-cie-A09', 'A09', 'Diarrea y gastroenteritis de presunto origen infeccioso'),
  ('seed-cie-E11', 'E11', 'Diabetes mellitus tipo 2'),
  ('seed-cie-I10', 'I10', 'Hipertensión esencial (primaria)'),
  ('seed-cie-J00', 'J00', 'Rinofaringitis aguda (resfriado común)'),
  ('seed-cie-J18', 'J18', 'Neumonía, organismo no especificado'),
  ('seed-cie-J45', 'J45', 'Asma'),
  ('seed-cie-K29', 'K29', 'Gastritis y duodenitis'),
  ('seed-cie-K35', 'K35', 'Apendicitis aguda'),
  ('seed-cie-M54', 'M54', 'Dorsalgia'),
  ('seed-cie-N39', 'N39', 'Infección de vías urinarias, sitio no especificado'),
  ('seed-cie-O80', 'O80', 'Parto único espontáneo'),
  ('seed-cie-R10', 'R10', 'Dolor abdominal y pélvico'),
  ('seed-cie-R50', 'R50', 'Fiebre, no especificada'),
  ('seed-cie-S06', 'S06', 'Traumatismo intracraneal'),
  ('seed-cie-T78', 'T78', 'Reacción alérgica, no especificada')
ON CONFLICT ("code") DO UPDATE SET "description" = EXCLUDED."description";

INSERT INTO "ProcedureCatalogEntry" ("id", "code", "description") VALUES
  ('seed-cups-890201', '890201', 'Consulta de primera vez por medicina general'),
  ('seed-cups-890301', '890301', 'Consulta de control o de seguimiento por medicina general'),
  ('seed-cups-902210', '902210', 'Hemograma IV (hemoglobina, hematocrito, leucograma, plaquetas)'),
  ('seed-cups-903841', '903841', 'Glucemia'),
  ('seed-cups-906035', '906035', 'Parcial de orina'),
  ('seed-cups-871121', '871121', 'Radiografía de tórax'),
  ('seed-cups-881302', '881302', 'Ecografía abdominal total'),
  ('seed-cups-391002', '391002', 'Electrocardiograma'),
  ('seed-cups-997200', '997200', 'Aplicación de inyección intramuscular'),
  ('seed-cups-930601', '930601', 'Curación de heridas')
ON CONFLICT ("code") DO UPDATE SET "description" = EXCLUDED."description";

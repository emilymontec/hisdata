# HISDATA — Roadmap de evolución 2.0

**Producto:** HISDATA  
**Categoría:** Hospital Information System (HIS)  
**Versión objetivo:** 2.0  
**Tipo de evolución:** Evolución funcional, técnica y arquitectónica.  
**Estado:** Planificación y desarrollo progresivo.  
**Organización de respaldo:** One Common Foundation (propuesta de afiliación).  
**Arquitectura:** Modular Monolith.  
**Backend:** NestJS + TypeScript.  
**Frontend:** React + TypeScript + Vite.  
**Base de datos:** PostgreSQL + Prisma.

---

# 1. Visión del producto

HISDATA es un sistema de información hospitalaria diseñado para centralizar, organizar y gestionar los procesos clínicos, administrativos y operativos de una institución sanitaria.

Su evolución busca convertirlo en una plataforma hospitalaria modular, segura, trazable e interoperable, capaz de conectar los diferentes procesos de atención y administración hospitalaria.

HISDATA 2.0 debe fortalecer cuatro pilares:

1. **Clinical Intelligence:** historia clínica electrónica y gestión asistencial.
2. **Hospital Operations:** administración de procesos y recursos hospitalarios.
3. **Interoperability:** intercambio estructurado de información sanitaria.
4. **Security & Traceability:** protección de información, control de acceso y auditoría.

## 1.1. Objetivos

- Fortalecer los módulos existentes.
- Mejorar la seguridad y privacidad de los datos clínicos.
- Completar los flujos asistenciales.
- Ampliar la historia clínica electrónica.
- Incorporar un portal del paciente.
- Mejorar la gestión hospitalaria.
- Implementar interoperabilidad mediante HL7 FHIR.
- Mejorar la experiencia de profesionales y pacientes.
- Preparar el sistema para integraciones institucionales.
- Mantener una arquitectura mantenible y extensible.

## 1.2. Principios de desarrollo

- No reconstruir funcionalidades existentes sin justificación.
- No duplicar módulos.
- No eliminar funcionalidades existentes sin una decisión documentada.
- Mantener compatibilidad con la base de datos y API actuales cuando sea posible.
- Priorizar seguridad, privacidad e integridad clínica.
- Aplicar autorización en backend.
- Registrar operaciones sensibles.
- Mantener trazabilidad de cambios clínicos.
- Implementar pruebas para cada funcionalidad.
- Documentar decisiones arquitectónicas.
- No introducir IA clínica autónoma.
- No utilizar datos clínicos reales para pruebas o entrenamiento sin autorización y garantías adecuadas.

---

# 2. Estado inicial y módulos existentes

Antes de implementar cualquier fase, reconocer la estructura actual del proyecto.

## 2.1. Módulos identificados

### Administración
- Auth.
- Users.
- Dashboard.
- Audit.
- Notifications.
- Catálogos.

### Gestión de pacientes
- Patients.
- Appointments.
- Clinical Record.
- Clinical Notes.

### Atención asistencial
- Medical Consultation.
- Nursing.
- Emergency.
- Orders.

### Hospitalización
- Admissions.
- Beds.
- Transfers.
- Care Plans.

### Diagnóstico
- Laboratory.
- Imaging.

### Medicamentos
- Prescriptions.
- Pharmacy.
- Medication Administration.

### Operaciones
- Inventory.
- Certificates.

Estos módulos constituyen la base funcional de HISDATA. Las fases posteriores deben ampliar sus capacidades y no reemplazarlos innecesariamente.

## 2.2. Stack tecnológico

Mantener inicialmente:

- NestJS.
- TypeScript.
- React.
- Vite.
- PostgreSQL.
- Prisma.
- Docker.
- Render o infraestructura equivalente.

Evaluar herramientas adicionales únicamente cuando exista una necesidad técnica demostrable.

## 2.3. Arquitectura

Mantener un monolito modular.

Separar responsabilidades por dominio y establecer contratos entre módulos.

No migrar a microservicios durante esta evolución inicial.

---

# 3. Roadmap general

| Fase | Nombre | Prioridad |
|---|---|---|
| 0 | Technical Audit & Stabilization | Crítica |
| 1 | Security & Clinical Data Integrity | Crítica |
| 2 | Clinical Core 2.0 | Muy alta |
| 3 | Medication Management 2.0 | Muy alta |
| 4 | Patient Experience Portal | Alta |
| 5 | Hospital Operations 2.0 | Alta |
| 6 | Diagnostic Services 2.0 | Alta |
| 7 | Interoperability Gateway | Estratégica |
| 8 | Reporting & Hospital Intelligence | Media-alta |
| 9 | Enterprise Readiness | Media-alta |
| 10 | Release & Production Validation | Crítica |

Las fases deben ejecutarse progresivamente. La prioridad puede modificarse cuando una dependencia técnica o una necesidad institucional lo justifique.

---

# FASE 0 — TECHNICAL AUDIT & STABILIZATION

**Prioridad:** CRÍTICA  
**Objetivo:** conocer y estabilizar completamente el estado actual del sistema antes de introducir cambios importantes.

## 0.1. Auditoría funcional

- [ ] Inspeccionar todos los módulos del backend.
- [ ] Inspeccionar las páginas y componentes del frontend.
- [ ] Revisar todos los controladores.
- [ ] Revisar servicios y reglas de negocio.
- [ ] Revisar DTO y validaciones.
- [ ] Revisar modelos y relaciones de Prisma.
- [ ] Revisar migraciones.
- [ ] Revisar endpoints.
- [ ] Revisar autenticación y autorización.
- [ ] Revisar integración entre módulos.
- [ ] Revisar documentación.
- [ ] Identificar código duplicado.
- [ ] Identificar funcionalidades incompletas.
- [ ] Identificar errores y riesgos.
- [ ] Identificar funcionalidades documentadas que no estén implementadas.

Crear un inventario de funcionalidades con estos estados:

- Implementada y verificada.
- Implementada, pendiente de pruebas.
- Parcialmente implementada.
- Defectuosa.
- No implementada.
- Obsoleta.

## 0.2. Auditoría de arquitectura

- [ ] Verificar límites entre módulos.
- [ ] Detectar dependencias circulares.
- [ ] Revisar acceso a Prisma.
- [ ] Revisar transacciones.
- [ ] Revisar servicios compartidos.
- [ ] Revisar manejo de errores.
- [ ] Revisar validaciones.
- [ ] Revisar configuración global.
- [ ] Revisar versionado de API.
- [ ] Revisar gestión de archivos.

## 0.3. Auditoría de despliegue

- [ ] Revisar Dockerfile.
- [ ] Revisar docker-compose.
- [ ] Revisar render.yaml.
- [ ] Revisar variables de entorno.
- [ ] Revisar configuración de PostgreSQL.
- [ ] Revisar generación de Prisma Client.
- [ ] Revisar ejecución de migraciones.
- [ ] Verificar persistencia de datos.
- [ ] Verificar logs.
- [ ] Verificar health checks.
- [ ] Verificar proceso de inicio.
- [ ] Verificar recuperación ante errores.

## 0.4. Calidad del repositorio

- [ ] Corregir enlaces de documentación.
- [ ] Crear la documentación faltante.
- [ ] Revisar archivos innecesarios.
- [ ] Revisar dependencias.
- [ ] Verificar lockfiles.
- [ ] Revisar .gitignore.
- [ ] Incorporar CI.
- [ ] Incorporar validaciones automáticas.
- [ ] Documentar instalación local.
- [ ] Documentar despliegue.
- [ ] Documentar restauración de base de datos.

## 0.5. Pruebas

Crear o completar:

- [ ] Tests unitarios.
- [ ] Tests de integración.
- [ ] Tests de endpoints.
- [ ] Tests de autenticación.
- [ ] Tests de autorización.
- [ ] Tests de base de datos.
- [ ] Tests de operaciones transaccionales.
- [ ] Tests de frontend.
- [ ] Tests E2E.

**Entregables:**
- Auditoría técnica.
- Inventario funcional.
- Registro de riesgos.
- Plan de correcciones.
- CI funcional.
- Documentación técnica inicial.

**Criterio de salida:** conocer el estado real del sistema y disponer de una base de pruebas que permita evolucionarlo sin perder funcionalidades.

---

# FASE 1 — SECURITY & CLINICAL DATA INTEGRITY

**Prioridad:** CRÍTICA  
**Objetivo:** garantizar que HISDATA proteja la información clínica y mantenga la integridad de las operaciones.

## 1.1. CORS

- [ ] Corregir la política de orígenes permitidos.
- [ ] Rechazar orígenes no autorizados.
- [ ] Configurar orígenes por entorno.
- [ ] Revisar credentials.
- [ ] Probar preflight OPTIONS.
- [ ] Documentar configuración.

## 1.2. Authentication

- [ ] Revisar JWT.
- [ ] Validar expiración de tokens.
- [ ] Revisar rotación de refresh tokens.
- [ ] Implementar revocación.
- [ ] Revisar sesiones activas.
- [ ] Revisar recuperación de contraseñas.
- [ ] Revisar MFA.
- [ ] Incorporar políticas de bloqueo.
- [ ] Mejorar registro de intentos fallidos.

## 1.3. Authorization

Implementar autorización contextual además de roles.

- [ ] Validar acceso a pacientes.
- [ ] Validar acceso a historias clínicas.
- [ ] Validar relación profesional-atención.
- [ ] Validar acceso a admisiones.
- [ ] Validar acceso a órdenes.
- [ ] Validar acceso a resultados.
- [ ] Validar acceso a documentos.
- [ ] Aplicar permisos por acción.
- [ ] Evitar exposición de información no autorizada.

Los permisos deben verificarse en el backend y no depender únicamente de la interfaz.

## 1.4. Audit System

Ampliar el sistema de auditoría.

Registrar:

- Usuario.
- Acción.
- Recurso.
- Identificador del recurso.
- Fecha y hora.
- IP cuando corresponda.
- Resultado.
- Contexto mínimo necesario.

Incorporar auditoría de:

- [ ] Lectura de pacientes.
- [ ] Lectura de historias clínicas.
- [ ] Lectura de consultas.
- [ ] Lectura de notas de enfermería.
- [ ] Lectura de órdenes.
- [ ] Lectura de resultados.
- [ ] Lectura de imágenes.
- [ ] Lectura de prescripciones.
- [ ] Acceso a documentos.
- [ ] Exportaciones.
- [ ] Cambios administrativos.

Agregar:

- [ ] Filtros.
- [ ] Paginación.
- [ ] Consulta por usuario.
- [ ] Consulta por paciente.
- [ ] Consulta por módulo.
- [ ] Consulta por período.
- [ ] Exportación autorizada.
- [ ] Protección contra alteración de registros.
- [ ] Política de retención.

## 1.5. Database Integrity

- [ ] Revisar claves foráneas.
- [ ] Revisar restricciones.
- [ ] Revisar índices.
- [ ] Revisar unicidad.
- [ ] Revisar relaciones paciente-admisión.
- [ ] Revisar relaciones paciente-prescripción.
- [ ] Revisar relaciones entre órdenes y resultados.
- [ ] Revisar concurrencia.
- [ ] Corregir transacciones incompletas.
- [ ] Evitar actualizaciones simultáneas inconsistentes.

## 1.6. Data Privacy

- [ ] Clasificar información sensible.
- [ ] Evitar exposición innecesaria de datos.
- [ ] Revisar respuestas de API.
- [ ] Revisar logs.
- [ ] Establecer políticas de retención.
- [ ] Establecer mecanismos de respaldo.
- [ ] Probar restauración.
- [ ] Documentar acceso excepcional.
- [ ] Establecer protección de archivos.

**Criterio de salida:** seguridad y trazabilidad verificadas mediante pruebas automatizadas.

---

# FASE 2 — CLINICAL CORE 2.0

**Prioridad:** MUY ALTA  
**Objetivo:** convertir la historia clínica en un registro longitudinal, estructurado y trazable.

## 2.1. Patient Medical Profile

Ampliar el perfil del paciente.

Incorporar:

- [ ] Antecedentes personales.
- [ ] Antecedentes familiares.
- [ ] Antecedentes quirúrgicos.
- [ ] Antecedentes patológicos.
- [ ] Antecedentes farmacológicos.
- [ ] Alergias.
- [ ] Reacciones adversas.
- [ ] Enfermedades crónicas.
- [ ] Hábitos relevantes.
- [ ] Información clínica relevante.
- [ ] Documentos asociados.

Mantener la información estructurada y evitar concentrar todos los datos en campos de texto libre.

## 2.2. Clinical Timeline

Crear una línea de tiempo clínica.

Mostrar:

- Consultas.
- Atenciones.
- Diagnósticos.
- Hospitalizaciones.
- Traslados.
- Prescripciones.
- Resultados.
- Procedimientos.
- Notas.
- Evoluciones.
- Documentos.

Incorporar:

- [ ] Filtros por tipo.
- [ ] Filtros por período.
- [ ] Búsqueda.
- [ ] Orden cronológico.
- [ ] Acceso al detalle.
- [ ] Identificación del profesional.
- [ ] Origen de cada evento.

## 2.3. Clinical Notes & Evolution

Ampliar las notas clínicas.

- [ ] Crear borradores.
- [ ] Editar borradores.
- [ ] Firmar notas.
- [ ] Bloquear notas firmadas.
- [ ] Crear adendas.
- [ ] Mantener versiones.
- [ ] Registrar autor.
- [ ] Registrar fecha y hora.
- [ ] Registrar especialidad.
- [ ] Relacionar notas con atenciones.
- [ ] Consultar historial.

Una nota firmada no debe modificarse silenciosamente.

## 2.4. Vital Signs

Crear un módulo estructurado de signos vitales.

Variables iniciales:

- Presión arterial.
- Frecuencia cardíaca.
- Frecuencia respiratoria.
- Temperatura.
- Saturación de oxígeno.
- Peso.
- Talla.
- IMC.
- Glucemia cuando corresponda.

Funciones:

- [ ] Registro.
- [ ] Validación de valores.
- [ ] Historial.
- [ ] Gráficas.
- [ ] Asociación a consulta.
- [ ] Asociación a admisión.
- [ ] Identificación del responsable.

Los rangos de referencia deben ser configurables y validados clínicamente según edad, población y contexto.

## 2.5. Clinical Documents

- [ ] Adjuntar documentos.
- [ ] Adjuntar resultados.
- [ ] Adjuntar informes.
- [ ] Clasificar documentos.
- [ ] Controlar permisos.
- [ ] Registrar versiones.
- [ ] Registrar autoría.
- [ ] Descargar documentos autorizados.
- [ ] Auditar accesos.

## 2.6. Diagnoses & Clinical Catalogs

- [ ] Ampliar catálogo de diagnósticos.
- [ ] Identificar sistema de codificación.
- [ ] Evitar duplicados.
- [ ] Relacionar diagnósticos con consultas.
- [ ] Distinguir diagnósticos activos e históricos.
- [ ] Registrar estado y fecha.
- [ ] Documentar procedencia.

Evaluar posteriormente terminologías como CIE-10 y SNOMED CT según disponibilidad, licenciamiento y requisitos institucionales.

**Criterio de salida:** disponer de una historia clínica cronológica, estructurada, firmada y auditable.

---

# FASE 3 — MEDICATION MANAGEMENT 2.0

**Prioridad:** MUY ALTA  
**Objetivo:** fortalecer el circuito de prescripción, validación, dispensación y administración de medicamentos.

## 3.1. Medication Catalog

Ampliar el catálogo.

- [ ] Nombre.
- [ ] Principio activo.
- [ ] Concentración.
- [ ] Presentación.
- [ ] Forma farmacéutica.
- [ ] Vía de administración.
- [ ] Unidad de medida.
- [ ] Estado.
- [ ] Clasificación.
- [ ] Código de referencia cuando exista.

## 3.2. Prescriptions

Ampliar las prescripciones.

- [ ] Dosis.
- [ ] Frecuencia.
- [ ] Duración.
- [ ] Vía.
- [ ] Cantidad.
- [ ] Indicaciones.
- [ ] Fecha de inicio.
- [ ] Fecha de finalización.
- [ ] Profesional responsable.
- [ ] Estado.
- [ ] Historial de cambios.

## 3.3. Medication Reconciliation

Implementar conciliación de medicamentos.

- [ ] Medicación habitual.
- [ ] Medicación al ingreso.
- [ ] Medicación durante hospitalización.
- [ ] Medicación al egreso.
- [ ] Diferencias detectadas.
- [ ] Motivo de modificación.
- [ ] Responsable de validación.

## 3.4. Pharmacy & Batch Management

Ampliar farmacia.

- [ ] Gestión de lotes.
- [ ] Fecha de vencimiento.
- [ ] Trazabilidad de lotes.
- [ ] Alertas de vencimiento.
- [ ] Bloqueo de lotes vencidos.
- [ ] Dispensación parcial.
- [ ] Devoluciones.
- [ ] Historial de dispensación.
- [ ] Inventario por lote.
- [ ] Control de concurrencia.

## 3.5. Medication Administration Record

Crear un registro MAR completo.

- [ ] Paciente.
- [ ] Admisión.
- [ ] Prescripción.
- [ ] Medicamento.
- [ ] Dosis prescrita.
- [ ] Dosis administrada.
- [ ] Fecha y hora.
- [ ] Profesional.
- [ ] Estado.
- [ ] Motivo de omisión.
- [ ] Observaciones.
- [ ] Lote cuando corresponda.

## 3.6. Medication Safety

Incorporar validaciones de seguridad.

- [ ] Verificar prescripción vigente.
- [ ] Verificar paciente.
- [ ] Verificar admisión.
- [ ] Verificar medicamento.
- [ ] Verificar disponibilidad.
- [ ] Verificar lote.
- [ ] Evitar administraciones duplicadas.
- [ ] Registrar incidencias.

Las alertas farmacológicas y sus reglas deben ser validadas por profesionales competentes. No implementar decisiones terapéuticas autónomas.

**Criterio de salida:** circuito de medicamentos consistente y trazable.

---

# FASE 4 — PATIENT EXPERIENCE PORTAL

**Prioridad:** ALTA  
**Objetivo:** habilitar un canal seguro de interacción entre pacientes y la institución.

## 4.1. Patient Authentication

- [ ] Habilitar acceso del rol PACIENTE.
- [ ] Vincular usuarios con pacientes.
- [ ] Verificar identidad.
- [ ] Recuperación de acceso.
- [ ] Gestión de sesiones.
- [ ] MFA según política institucional.
- [ ] Control de acceso a información propia.

## 4.2. Patient Dashboard

- [ ] Próximas citas.
- [ ] Historial de citas.
- [ ] Notificaciones.
- [ ] Resultados publicados.
- [ ] Prescripciones autorizadas.
- [ ] Documentos disponibles.
- [ ] Información personal.

## 4.3. Appointment Self-Service

- [ ] Consultar disponibilidad.
- [ ] Solicitar citas.
- [ ] Reprogramar.
- [ ] Cancelar según políticas.
- [ ] Consultar estado.
- [ ] Consultar lista de espera.
- [ ] Recibir confirmaciones.

## 4.4. Clinical Results

- [ ] Consultar resultados publicados.
- [ ] Descargar informes autorizados.
- [ ] Consultar fecha.
- [ ] Consultar profesional o servicio responsable.
- [ ] Consultar estado.

No mostrar resultados no validados ni notas internas.

## 4.5. Patient Notifications

- [ ] Confirmaciones.
- [ ] Recordatorios.
- [ ] Cambios de citas.
- [ ] Resultados disponibles.
- [ ] Comunicaciones institucionales.
- [ ] Preferencias de notificación.

## 4.6. Personal Information

- [ ] Consultar datos personales.
- [ ] Solicitar correcciones.
- [ ] Actualizar información permitida.
- [ ] Consultar historial de solicitudes.

**Criterio de salida:** portal funcional con acceso restringido a los datos propios del paciente.

---

# FASE 5 — HOSPITAL OPERATIONS 2.0

**Prioridad:** ALTA  
**Objetivo:** mejorar la gestión operativa del hospital.

## 5.1. Bed Management

Ampliar el módulo de camas.

- [ ] Mapa visual.
- [ ] Estado de camas.
- [ ] Disponibilidad.
- [ ] Ocupación.
- [ ] Reservas.
- [ ] Bloqueos.
- [ ] Limpieza.
- [ ] Desinfección.
- [ ] Historial de ocupación.
- [ ] Tiempo de estancia.
- [ ] Alertas de capacidad.

Estados sugeridos:

- Disponible.
- Ocupada.
- Reservada.
- En limpieza.
- En mantenimiento.
- Bloqueada.

## 5.2. Emergency Management

Ampliar el módulo de urgencias.

- [ ] Tablero de pacientes.
- [ ] Estado de atención.
- [ ] Hora de llegada.
- [ ] Hora de triage.
- [ ] Hora de inicio de atención.
- [ ] Hora de egreso.
- [ ] Tiempo de espera.
- [ ] Historial de cambios.
- [ ] Indicadores operativos.
- [ ] Filtros por prioridad y estado.

La prioridad clínica continúa siendo asignada por personal autorizado.

## 5.3. Inventory Management

Ampliar inventario.

- [ ] Clasificación de insumos.
- [ ] Existencias mínimas.
- [ ] Existencias máximas.
- [ ] Alertas.
- [ ] Movimientos.
- [ ] Lotes cuando corresponda.
- [ ] Historial.
- [ ] Consumo.
- [ ] Reposición.
- [ ] Reportes.
- [ ] Control de pérdidas.

## 5.4. Appointment Intelligence

- [ ] Recordatorios.
- [ ] Confirmaciones.
- [ ] Inasistencias.
- [ ] Reprogramaciones.
- [ ] Ocupación de agendas.
- [ ] Lista de espera.
- [ ] Reportes por profesional.
- [ ] Indicadores de demanda.

**Criterio de salida:** gestión operativa más completa y con indicadores verificables.

---

# FASE 6 — DIAGNOSTIC SERVICES 2.0

**Prioridad:** ALTA  
**Objetivo:** fortalecer los flujos de laboratorio e imágenes.

## 6.1. Laboratory Workflow

- [ ] Gestión de solicitudes.
- [ ] Registro de toma de muestras.
- [ ] Identificación de muestras.
- [ ] Seguimiento de muestras.
- [ ] Registro de resultados.
- [ ] Validación.
- [ ] Publicación.
- [ ] Corrección de resultados.
- [ ] Historial de versiones.
- [ ] Identificación del responsable.
- [ ] Notificación de resultados críticos según protocolo institucional.

Estados propuestos:

- Solicitada.
- Muestra pendiente.
- Muestra recolectada.
- En procesamiento.
- Resultado registrado.
- En validación.
- Validada.
- Publicada.
- Cancelada.

Las transiciones deben estar controladas por reglas de negocio.

## 6.2. Imaging Workflow

- [ ] Solicitud.
- [ ] Programación.
- [ ] Realización.
- [ ] Registro de informe.
- [ ] Validación.
- [ ] Publicación.
- [ ] Documentos adjuntos.
- [ ] Historial.
- [ ] Responsable.
- [ ] Estado.

## 6.3. Diagnostic Integration

Preparar interfaces para:

- Sistemas de laboratorio.
- Sistemas de imágenes.
- Sistemas RIS.
- Sistemas PACS.
- Equipos médicos compatibles.

La integración con DICOM y sistemas externos debe planificarse como un trabajo independiente.

## 6.4. Diagnostic Roles

Evaluar la incorporación de roles específicos:

- Personal de laboratorio.
- Profesional de imágenes.
- Radiólogo.
- Personal técnico autorizado.

Definir permisos de acuerdo con las responsabilidades institucionales.

**Criterio de salida:** solicitudes, resultados y validaciones con trazabilidad completa.

---

# FASE 7 — INTEROPERABILITY GATEWAY

**Prioridad:** ESTRATÉGICA  
**Objetivo:** permitir el intercambio estandarizado de información sanitaria.

## 7.1. HL7 FHIR Foundation

Adoptar HL7 FHIR R4 como primera versión objetivo, sujeto a validación de perfiles y requisitos de interoperabilidad aplicables.

Crear un módulo independiente:

`interoperability`

Responsabilidades:

- Recursos FHIR.
- Serialización.
- Validación.
- Transformación.
- Mapeo.
- APIs.
- Auditoría.
- Autorización.
- Registro de intercambios.

## 7.2. Recursos iniciales

Primera etapa:

- [ ] Patient.
- [ ] Practitioner.
- [ ] Organization.
- [ ] Encounter.
- [ ] Appointment.
- [ ] Observation.

Segunda etapa:

- [ ] Condition.
- [ ] MedicationRequest.
- [ ] MedicationAdministration.
- [ ] ServiceRequest.
- [ ] DiagnosticReport.
- [ ] ImagingStudy.

Tercera etapa:

- [ ] Provenance.
- [ ] AuditEvent.
- [ ] CarePlan.
- [ ] AllergyIntolerance.
- [ ] Procedure.
- [ ] DocumentReference.

## 7.3. FHIR API

- [ ] Endpoints de lectura.
- [ ] Endpoints de búsqueda.
- [ ] Validación de recursos.
- [ ] Identificadores.
- [ ] Paginación.
- [ ] Control de versiones.
- [ ] Manejo de errores.
- [ ] Registro de intercambios.
- [ ] Autorización.
- [ ] Documentación OpenAPI.

## 7.4. Mapping Engine

Crear un motor de transformación.

- [ ] Modelo interno a FHIR.
- [ ] FHIR a modelo interno.
- [ ] Mapeo de identificadores.
- [ ] Mapeo de terminologías.
- [ ] Normalización.
- [ ] Validación.
- [ ] Gestión de incompatibilidades.
- [ ] Registro de transformaciones.

## 7.5. Interoperability Security

- [ ] Autenticación de sistemas externos.
- [ ] Autorización por recurso.
- [ ] OAuth 2.0 cuando corresponda.
- [ ] Protección de credenciales.
- [ ] Consentimientos.
- [ ] Registro de accesos.
- [ ] Auditoría de intercambios.
- [ ] Límites de solicitudes.
- [ ] Validación de datos externos.

## 7.6. Integraciones institucionales

Preparar conectores para instituciones y sistemas externos.

No asumir compatibilidad con cualquier implementación FHIR sin validar perfiles, terminologías, contratos y políticas de cada institución.

**Criterio de salida:** HISDATA puede intercambiar recursos FHIR validados mediante interfaces controladas y documentadas.

---

# FASE 8 — REPORTING & HOSPITAL INTELLIGENCE

**Prioridad:** MEDIA-ALTA  
**Objetivo:** ofrecer información operativa y administrativa para la gestión hospitalaria.

## 8.1. Clinical Reporting

- [ ] Consultas atendidas.
- [ ] Atenciones por período.
- [ ] Diagnósticos.
- [ ] Hospitalizaciones.
- [ ] Resultados.
- [ ] Ocupación.
- [ ] Indicadores clínicos autorizados.

## 8.2. Operational Reporting

- [ ] Ocupación de camas.
- [ ] Tiempo de estancia.
- [ ] Tiempo de espera.
- [ ] Demanda de urgencias.
- [ ] Ocupación de agendas.
- [ ] Inasistencias.
- [ ] Consumo de inventario.

## 8.3. Administrative Reporting

- [ ] Actividad por servicio.
- [ ] Actividad por profesional.
- [ ] Reportes por período.
- [ ] Indicadores de capacidad.
- [ ] Informes institucionales.

## 8.4. Dashboard Improvements

- [ ] Indicadores configurables.
- [ ] Filtros por período.
- [ ] Comparaciones.
- [ ] Gráficos.
- [ ] Exportaciones.
- [ ] Permisos por rol.
- [ ] Actualización controlada.

## 8.5. Data Protection

Los reportes deben aplicar:

- Mínimo privilegio.
- Agregación cuando sea suficiente.
- Protección de datos personales.
- Restricción de exportaciones.
- Auditoría.
- Control de acceso.

No incorporar predicciones clínicas ni recomendaciones diagnósticas automáticas en esta fase.

**Criterio de salida:** indicadores hospitalarios reproducibles, auditables y accesibles únicamente a usuarios autorizados.

---

# FASE 9 — ENTERPRISE READINESS

**Prioridad:** MEDIA-ALTA  
**Objetivo:** preparar HISDATA para despliegues institucionales y crecimiento.

## 9.1. Multi-Institution Architecture

Evaluar el soporte de múltiples instituciones.

- [ ] Modelo de institución.
- [ ] Sedes.
- [ ] Servicios.
- [ ] Usuarios.
- [ ] Profesionales.
- [ ] Configuración institucional.
- [ ] Separación de información.
- [ ] Permisos.
- [ ] Auditoría.

No introducir multi-tenancy mediante cambios superficiales. Diseñar primero las reglas de aislamiento y las implicaciones de migración.

## 9.2. Configuration Management

- [ ] Parámetros institucionales.
- [ ] Catálogos configurables.
- [ ] Roles.
- [ ] Permisos.
- [ ] Servicios.
- [ ] Horarios.
- [ ] Plantillas.
- [ ] Políticas operativas.

## 9.3. Observability

- [ ] Logs estructurados.
- [ ] Métricas.
- [ ] Health checks.
- [ ] Monitoreo.
- [ ] Alertas técnicas.
- [ ] Seguimiento de errores.
- [ ] Identificadores de correlación.
- [ ] Monitoreo de base de datos.

## 9.4. Backup & Recovery

- [ ] Backups automáticos.
- [ ] Retención.
- [ ] Cifrado.
- [ ] Restauración.
- [ ] Pruebas de recuperación.
- [ ] Documentación de contingencia.
- [ ] Definición de RPO y RTO.

## 9.5. Deployment

- [ ] Entornos separados.
- [ ] Migraciones controladas.
- [ ] Health checks.
- [ ] Variables seguras.
- [ ] HTTPS.
- [ ] Gestión de secretos.
- [ ] Despliegue reproducible.
- [ ] Procedimiento de rollback.

**Criterio de salida:** despliegue repetible, monitoreado y con recuperación documentada.

---

# FASE 10 — RELEASE & PRODUCTION VALIDATION

**Prioridad:** CRÍTICA  
**Objetivo:** verificar la versión antes de declararla oficialmente publicada.

## 10.1. Functional Validation

- [ ] Autenticación.
- [ ] Usuarios.
- [ ] Pacientes.
- [ ] Historia clínica.
- [ ] Consultas.
- [ ] Citas.
- [ ] Enfermería.
- [ ] Hospitalización.
- [ ] Urgencias.
- [ ] Laboratorio.
- [ ] Imágenes.
- [ ] Prescripciones.
- [ ] Farmacia.
- [ ] Inventario.
- [ ] Auditoría.
- [ ] Portal del paciente.
- [ ] Interoperabilidad.

## 10.2. Security Validation

- [ ] Autenticación.
- [ ] Autorización.
- [ ] Acceso cruzado.
- [ ] Privacidad.
- [ ] CORS.
- [ ] Protección de archivos.
- [ ] Seguridad de API.
- [ ] Gestión de sesiones.
- [ ] Auditoría.
- [ ] Restauración.

## 10.3. Performance Validation

- [ ] Consultas de base de datos.
- [ ] Paginación.
- [ ] Índices.
- [ ] Carga concurrente.
- [ ] Operaciones transaccionales.
- [ ] Rendimiento del frontend.
- [ ] Procesamiento de reportes.

## 10.4. Documentation

- [ ] README actualizado.
- [ ] Arquitectura.
- [ ] Manual de instalación.
- [ ] Manual de despliegue.
- [ ] Manual administrativo.
- [ ] Manual profesional.
- [ ] Manual del paciente.
- [ ] API.
- [ ] Seguridad.
- [ ] Interoperabilidad.
- [ ] Changelog.

## 10.5. Release

- [ ] Validar criterios de aceptación.
- [ ] Confirmar pruebas.
- [ ] Confirmar migraciones.
- [ ] Confirmar backups.
- [ ] Confirmar despliegue.
- [ ] Preparar notas de versión.
- [ ] Etiquetar versión.
- [ ] Publicar documentación.
- [ ] Registrar incidencias conocidas.

**Criterio de salida:** versión publicada con pruebas, documentación y procedimiento de recuperación.

---

# 4. Arquitectura objetivo

Mantener el monolito modular actual.

## 4.1. Dominios

```text
hisdata/
├── identity/
├── administration/
├── patients/
├── clinical/
│   ├── records/
│   ├── consultations/
│   ├── notes/
│   ├── diagnoses/
│   ├── vital-signs/
│   └── documents/
├── appointments/
├── nursing/
├── emergency/
├── admissions/
├── beds/
├── transfers/
├── care-plans/
├── laboratory/
├── imaging/
├── prescriptions/
├── medication-management/
├── pharmacy/
├── inventory/
├── interoperability/
│   ├── fhir/
│   ├── mappings/
│   ├── validation/
│   └── exchange-logs/
├── reporting/
├── notifications/
└── audit/
```

Esta estructura es conceptual. No mover módulos existentes sin justificarlo mediante una decisión arquitectónica.

## 4.2. Contratos entre módulos

- Los módulos no deben acceder arbitrariamente a las tablas de otros dominios.
- Las operaciones deben realizarse mediante servicios o interfaces definidos.
- Las transacciones deben abarcar las operaciones que deban ser atómicas.
- Los eventos deben tener identificadores y trazabilidad.
- Las reglas de negocio deben residir en backend.

## 4.3. Seguridad

- Autenticación centralizada.
- Autorización contextual.
- Roles y permisos.
- Auditoría.
- Protección de información sensible.
- Gestión de sesiones.
- Validación de entrada.
- Control de acceso a archivos.

---

# 5. Integración con One Common

**Modelo propuesto:** producto independiente respaldado por One Common Foundation.

HISDATA conserva:

- Nombre.
- Identidad visual.
- Repositorio.
- Arquitectura.
- Equipo.
- Documentación.
- Dirección funcional.

OneCommon aporta:

- Catálogo de proyectos.
- Visibilidad.
- Comunidad.
- Difusión.
- Buenas prácticas.
- Recursos compartidos cuando sea conveniente.

## 5.1. Límites de integración

No compartir automáticamente:

- Historias clínicas.
- Datos personales de pacientes.
- Credenciales clínicas.
- Bases de datos institucionales.
- Información sanitaria identificable.

Nura Intelligence solo podrá analizar datos sanitarios cuando exista una base jurídica y autorización apropiadas, con minimización, controles de acceso y garantías de privacidad. Para desarrollo y demostración, utilizar datos sintéticos.

Connector no debe obtener acceso irrestricto a la infraestructura clínica.

La integración entre proyectos será mediante contratos explícitos y permisos controlados.

## 5.2. Identidad

Nombre oficial:

HISDATA

Descriptor:

Hospital Information System

Afiliación propuesta:

A One Common Foundation Project

No renombrar el producto como OneHIS o OneHealth durante esta evolución.

---

# 6. Reglas para agentes de IA y Codex

1. Actuar como desarrollador senior especializado en sistemas hospitalarios, NestJS, React, PostgreSQL, Prisma y seguridad de información sanitaria.
2. Inspeccionar el repositorio antes de modificar archivos.
3. Revisar el estado real de cada módulo.
4. No asumir que la documentación refleja la implementación.
5. No duplicar funcionalidades.
6. No reconstruir módulos que ya funcionan.
7. No realizar migraciones masivas sin justificación.
8. No introducir dependencias innecesarias.
9. No cambiar el stack sin una justificación técnica.
10. Mantener la arquitectura modular.
11. Implementar por tareas pequeñas.
12. Incorporar pruebas.
13. Revisar permisos en cada endpoint.
14. Proteger información clínica.
15. Auditar operaciones sensibles.
16. Documentar decisiones arquitectónicas.
17. Actualizar documentación técnica.
18. Verificar migraciones.
19. Verificar lint, tests y build.
20. No marcar tareas como completadas sin evidencia.
21. No utilizar datos clínicos reales en pruebas.
22. No implementar recomendaciones clínicas autónomas.
23. No inventar requisitos normativos.
24. No declarar interoperabilidad certificada sin validación.
25. Informar los riesgos y dependencias antes de ejecutar cambios sensibles.

## 6.1. Flujo de trabajo obligatorio

Para cada tarea:

1. Inspeccionar.
2. Analizar.
3. Proponer solución.
4. Identificar archivos afectados.
5. Identificar riesgos.
6. Implementar.
7. Crear o actualizar pruebas.
8. Ejecutar validaciones.
9. Revisar regresiones.
10. Actualizar documentación.
11. Registrar resultado.

## 6.2. Definition of Done

Una tarea solo está terminada cuando:

- Implementación completa.
- Integración funcional.
- Validaciones.
- Permisos.
- Pruebas satisfactorias.
- Documentación actualizada.
- Migraciones verificadas cuando correspondan.
- Sin regresiones conocidas.

---

# 7. Versionado y releases

El roadmap representa la dirección de evolución, no una única publicación.

Propuesta de versiones intermedias:

| Versión | Alcance |
|---|---|
| 1.1.x | Estabilización y correcciones |
| 1.2.x | Seguridad y trazabilidad |
| 1.3.x | Historia clínica avanzada |
| 1.4.x | Medicamentos y farmacia |
| 1.5.x | Portal del paciente |
| 1.6.x | Operaciones hospitalarias |
| 1.7.x | Laboratorio e imágenes |
| 1.8.x | Interoperabilidad inicial |
| 1.9.x | Reportes y preparación institucional |
| 2.0.0 | Consolidación de la evolución |

Las versiones son objetivos orientativos. No publicar una versión únicamente porque se completó una fase; debe superar sus criterios de aceptación.

Mantener un `CHANGELOG.md` con:

- Added.
- Changed.
- Fixed.
- Security.
- Deprecated.
- Removed.

---

# 8. Orden inmediato de ejecución

No comenzar desarrollando todas las funcionalidades de manera paralela.

Orden recomendado:

1. Completar Fase 0.
2. Corregir CORS y seguridad.
3. Completar auditoría y permisos contextuales.
4. Corregir farmacia y administración de medicamentos.
5. Fortalecer la integridad transaccional.
6. Implementar Clinical Core 2.0.
7. Implementar Medication Management 2.0.
8. Desarrollar Patient Portal.
9. Ampliar operaciones hospitalarias.
10. Iniciar interoperabilidad FHIR.

---

# 9. Objetivo final

HISDATA debe evolucionar hacia una plataforma de información hospitalaria que integre los procesos clínicos y operativos, proteja los datos sanitarios y facilite la interoperabilidad con otros sistemas.

Su diferenciación debe apoyarse en:

- Historia clínica estructurada y trazable.
- Operaciones hospitalarias integradas.
- Gestión segura de medicamentos.
- Experiencia digital del paciente.
- Interoperabilidad basada en estándares.
- Arquitectura modular y extensible.

**La evolución de HISDATA debe priorizar la confiabilidad clínica, la seguridad y la interoperabilidad antes que la cantidad de funcionalidades.**
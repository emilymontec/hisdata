# Decisiones pendientes de HISDATA

Este documento lista lo que **deliberadamente no se implementó** en el código actual, y qué se
necesita para destrabarlo. No son tareas olvidadas: son puntos que requieren una decisión o
validación de alguien que no es el equipo de desarrollo.

A partir de este incremento, los pendientes se separan en dos categorías distintas, porque su
bloqueo es de naturaleza diferente:

- **Depende de una herramienta/servicio externo**: la lógica ya está construida en HISDATA: solo
  falta contratar, configurar o conectar algo de un tercero (una cuenta, una credencial, un
  convenio técnico). No requiere que nadie del equipo de desarrollo tome una decisión de negocio.
- **Depende de una aprobación regulatoria, legal o clínica**: construir la pantalla o el campo no
  resuelve el problema de fondo — alguien con la autoridad correspondiente (área legal, un
  profesional de la salud, un contador/tributarista) tiene que definir la regla antes de que
  automatizarla sea seguro o válido.

## A) Depende de una herramienta o servicio externo

| Elemento | Qué ya está construido | Qué falta contratar/configurar |
|---|---|---|
| Envío de correo (restablecimiento de contraseña, código de verificación/2FA, bienvenida de usuario nuevo, canal EMAIL de notificaciones) | **Implementado.** `apps/api/src/common/mail` envía todos estos correos vía **Mailjet** | Crear una cuenta de Mailjet, verificar el dominio de envío y cargar `MAILJET_API_KEY`, `MAILJET_API_SECRET`, `MAILJET_FROM_EMAIL` en el `.env` de cada entorno (ver `.env.example`). Sin esas credenciales, el backend no falla: registra un aviso y omite el envío |
| Almacenamiento de archivos (resultados de imagenología, documentos adjuntos) | El campo `documentUrl` está preparado en el modelo de datos | Elegir y conectar una solución de almacenamiento de objetos (S3-compatible u otra) y su ADR correspondiente |
| Integraciones e interoperabilidad con sistemas hospitalarios externos reales (HL7/FHIR, laboratorio/imagenología tercerizados) | Los módulos de Laboratorio/Imagenología ya registran estados y resultados internamente | Identificar los sistemas externos reales a integrar, sus contratos técnicos y credenciales de acceso |
| Notificaciones por canales adicionales (SMS, push) | El modelo de `Notification` ya soporta múltiples canales | Contratar un proveedor de SMS/push y repetir el patrón ya usado para Mailjet |
| Pasarela de pagos (si Facturación llega a cobrar en línea) | No aplica todavía (ver sección B) | Depende primero de que Facturación esté aprobada |

## B) Depende de aprobación regulatoria, legal o clínica

| Módulo/elemento | Por qué sigue sin implementarse | Qué se necesita |
|---|---|---|
| Facturación fiscal/tarifaria (cargos, tarifas, impuestos, facturación electrónica DIAN) | Requiere reglas tarifarias, contables y tributarias aprobadas; es un riesgo legal/financiero real, no solo técnico | Responsable financiero/administrativo que defina tarifas, impuestos aplicables, flujo de cobro y el proveedor de facturación electrónica homologado |
| Glosas | Depende de que exista primero Facturación | Sin cambios respecto a la exclusión de Facturación |
| Cirugía (programación quirúrgica, checklist de seguridad, nota operatoria) | Alcance y reglas de seguridad del paciente aún no aprobadas por un responsable clínico | Definir con cirugía/anestesia el flujo exacto antes de modelarlo |
| Interacciones medicamentosas, dosis máximas, contraindicaciones en Prescripciones | Es una decisión clínica automatizada de alto riesgo — **no se implementa a propósito** sin supervisión profesional | Validación de un responsable clínico/farmacéutico sobre qué puede advertirse automáticamente y qué no |
| Catálogo CIE-10/CUPS oficial y completo | Se cargó un catálogo inicial reducido (~25 códigos) solo para habilitar búsqueda asistida, ver `prisma/seed.ts` — **no es el catálogo oficial** | Decidir si se licencia/carga el catálogo oficial completo y quién lo mantiene actualizado |
| Validación obligatoria de diagnósticos/procedimientos contra el catálogo | Los campos `code`/`codeSystem` siguen siendo texto libre | Decisión de negocio: ¿se vuelve obligatorio una vez se cargue el catálogo oficial? |
| Firma electrónica de consentimientos informados con validez legal | Se implementó una **aceptación registrada** (nombre + fecha/hora en `Certificate`), explícitamente rotulada como NO equivalente a una firma electrónica legal | Definir con el área legal el mecanismo de firma con validez plena (ej. certificado digital) |
| Plantillas formales de certificados/remisiones/incapacidades/epicrisis | El contenido sigue siendo texto libre aprobado por quien lo emite | Definir con las áreas legal/clínica las plantillas y requisitos obligatorios por tipo de documento |
| Mecanismo de firma y enmienda de notas clínicas ya firmadas | Las notas se registran y auditan, pero no hay firma clínica formal ni flujo de corrección de una nota firmada | Definir con un responsable clínico el flujo de firma/enmienda |
| Autoridad para validar/publicar resultados de laboratorio | Hoy se reutiliza el rol `MEDICO` para todo el flujo | Definir si se requiere un rol más específico (ej. "bacteriólogo") con un alcance de permisos distinto |
| Roles de personal más específicos (técnico de laboratorio, farmacéutico, etc.) | Los roles actuales (`ADMIN`, `MEDICO`, `ENFERMERIA`, `ADMINISTRATIVO`, `PACIENTE`, `AUDITOR`) son un punto de partida razonable pero genérico | Definir la estructura real de personal con el área de talento humano |
| Reportes e indicadores clínicos/administrativos avanzados | Depende de tener datos reales circulando en los módulos operativos | Definir indicadores prioritarios con el área administrativa/clínica antes de construir el módulo de reportes |
| Portal del paciente | Depende de que los módulos base estén operando con datos reales y de decidir qué puede ver un paciente directamente sobre su propia historia | Validar con el área clínica/legal qué información exacta se expone y con qué controles |

## Resultado de la auditoría de vistas (checklist de pantallas por módulo)

En un incremento anterior se contrastó un listado de pantallas esperadas por módulo (acceso,
pacientes, historia clínica, citas, urgencias, hospitalización, apoyo diagnóstico, farmacia,
cirugía, facturación, administración y transversales) contra el backend y frontend existentes.
Este incremento construyó la mayoría de lo que solo dependía de trabajo de desarrollo (ver más
abajo); lo que queda abierto se trasladó a las tablas A/B de arriba.

### Agregado en este incremento

**Backend (NestJS + Prisma, migración `20261125060000_v2_modulos_adicionales`):**
- Envío de correo real vía Mailjet (`common/mail`), conectado a restablecimiento de contraseña,
  código de verificación (2FA), bienvenida de usuario nuevo y canal EMAIL de notificaciones.
- Segundo factor por correo (`LoginChallenge`) para roles sensibles (`ADMIN`, `AUDITOR`) en el login.
- Cambio de contraseña propia (`PATCH /users/me/password`) — el servicio ya existía, solo faltaba
  exponerlo en el controlador.
- Estructura física: CRUD de pabellones y camas (`POST/DELETE /admissions/estructura/...`, solo ADMIN).
- Catálogos CIE-10/CUPS iniciales con búsqueda (`/catalogs/cie10`, `/catalogs/cups`) — ver tabla B
  sobre por qué no son el catálogo oficial.
- Lista de espera de citas (`/appointments/lista-espera`).
- Urgencias: registro de llegada, triage **manual** (nunca automático), tablero ordenado por nivel
  y tiempo de espera, e inicio de atención/egreso/conversión a hospitalización (`/emergency/*`).
- Enfermería: tablero de tareas del turno/kardex simple (`/nursing-notes/plan-cuidados`) y registro
  de administración de medicamentos — MAR (`/nursing-notes/administraciones`).
- Certificados: tipos `CONSENTIMIENTO_INFORMADO` y `EPICRISIS`, con campo de aceptación registrada
  (nombre + fecha/hora) para el consentimiento — ver tabla B sobre su límite legal.

**Frontend:**
- Landing institucional pública (`LandingPage`, ruta `/bienvenida`) con acceso a login; la raíz `/`
  sigue siendo el dashboard autenticado — solo un visitante sin sesión ve la landing.
- `EmergencyPage` (tablero + triage), `FacilitiesAdminPage` (estructura física, solo ADMIN).
- `NursingPage` ampliada con kardex y MAR; `AppointmentsPage` ampliada con lista de espera;
  `CertificatesPage` ampliada con consentimiento informado y epicrisis.
- `ClinicalRecordPage`: autocompletado de diagnóstico contra el catálogo CIE-10 inicial.
- Flujo de login con segundo factor (código por correo) para roles sensibles.
- `ProfilePage`: cambio de contraseña propia funcional (antes solo existía el flujo de recuperación).

### Lo que sigue excluido queda en las tablas A y B de arriba

Se eliminaron de este documento las entradas ya resueltas (urgencias, kardex/MAR, consentimientos,
epicrisis, lista de espera, landing, catálogos iniciales, estructura física editable, canal EMAIL).
Lo que sigue abierto es genuinamente dependiente de un tercero (tabla A) o de una aprobación que
el equipo de desarrollo no puede dar por sí mismo (tabla B).

### Implementado parcialmente — aproximación de interfaz, sin inventar datos clínicos

| Vista | Qué sí se hizo | Limitación real que queda documentada |
|---|---|---|
| Nota de evolución SOAP | Los campos de `ConsultationsPage` se re-etiquetaron como Subjetivo / Objetivo-Análisis / Plan | El modelo de datos (`Consultation.reason/findings/plan`) sigue teniendo 3 campos, no 4 separados; formalizarlo a un SOAP estricto requiere migración de esquema y validación clínica |
| Signos vitales | `NursingPage` ya captura signos vitales como objeto libre (JSON) | No hay gráficas de tendencia porque no hay un modelo estructurado (presión, temperatura, FC como campos propios) para poder graficar series de tiempo de forma confiable |
| Alergias y antecedentes en la ficha del paciente | `PatientProfilePage` muestra un aviso explícito de que el dato no existe, en vez de omitirlo silenciosamente | No hay campo `allergies`/`antecedents` en el modelo `Patient` ni en historia clínica — agregarlo implica decidir su estructura con un responsable clínico, dado que es información seguridad-crítica |
| Estado actual del paciente (ambulatorio/urgencias/hospitalizado) en la ficha | No se fabricó este dato | Urgencias y Admisiones ya existen por separado; consolidar "estado actual" en un solo campo de lectura requiere una vista agregada nueva (no implementada todavía) |
| Resultados de laboratorio/imágenes "en la ficha del paciente" | La línea de tiempo de `PatientProfilePage` sí incluye las órdenes con su estado | Los resultados detallados de laboratorio/imágenes siguen consultándose por ID de solicitud; unificar requiere un endpoint "resultados por paciente" que hoy no existe |

**Regla seguida en todo este incremento:** cuando el backend ya tenía (o podía construirse sin una
decisión clínica/legal/tarifaria) el soporte necesario, se construyó la pantalla real conectada a
datos reales. Cuando la decisión de fondo no le correspondía al equipo de desarrollo, se documentó
aquí en vez de simular datos o maquetar una pantalla sin función.

# ADR-005 — Proveedor de correo transaccional: Mailjet

**Estado:** Aceptado (decisión del propietario del proyecto).

## Contexto

Varios flujos de HISDATA requieren enviar correo transaccional real:
restablecimiento de contraseña, código de verificación (segundo factor para roles sensibles),
correo de bienvenida con contraseña temporal al crear un usuario, y el canal `EMAIL` del módulo
de notificaciones. Antes de esta decisión, estos flujos solo registraban la intención de envío
(o, en el caso de restablecimiento de contraseña, devolvían el token directamente en la respuesta
en entornos no productivos) sin enviar nada realmente.

## Decisión

Se usa **Mailjet** (https://www.mailjet.com) como proveedor de correo transaccional para todo
HISDATA, a través del paquete `node-mailjet` y un servicio propio (`apps/api/src/common/mail`)
que centraliza el envío.

## Por qué Mailjet

- Tiene plan gratuito suficiente para desarrollo y para instituciones pequeñas en etapa inicial.
- SDK oficial en Node/TypeScript, mantenido activamente.
- API transaccional simple (texto + HTML), sin necesidad de plantillas complejas para el alcance
  actual.
- No es una dependencia de infraestructura (no requiere servidor SMTP propio ni contenedor
  adicional), lo cual es coherente con la decisión de monolito modular (ADR-002).

## Consecuencias

- El dominio de envío (`MAILJET_FROM_EMAIL`) debe verificarse en la cuenta de Mailjet antes de
  producción, o los correos pueden marcarse como spam o rechazarse.
- El servicio de correo **nunca** lanza una excepción que interrumpa la operación original: si
  Mailjet no está configurado o falla, se registra un aviso técnico (sin contenido sensible) y el
  flujo continúa. Esto evita que un problema del proveedor externo bloquee, por ejemplo, la
  creación de un usuario o el registro de una notificación interna.
- Cambiar de proveedor en el futuro (ej. a Amazon SES, SendGrid) implica reemplazar únicamente
  `apps/api/src/common/mail/mail.service.ts`; el resto del código llama a una interfaz propia
  (`MailService.send(...)`), no a la API de Mailjet directamente.
- Las credenciales (`MAILJET_API_KEY`, `MAILJET_API_SECRET`) se gestionan por entorno vía
  variables de entorno (ver `.env.example`), nunca se versionan.

## Alternativas consideradas

- **Amazon SES**: más barato a gran escala, pero requiere más configuración inicial (verificación
  de dominio más compleja, salir del sandbox) y acoplaría el despliegue a AWS innecesariamente
  pronto para el tamaño actual del proyecto.
- **SendGrid**: opción equivalente a Mailjet en complejidad; se eligió Mailjet por ser la opción
  que el propietario del proyecto ya tenía decidido usar.

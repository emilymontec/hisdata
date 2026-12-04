/**
 * HISDATA — Web App de envío de correo con Google Apps Script.
 *
 * Qué hace
 *   Expone un endpoint HTTPS (el "Web App") que la API de HISDATA invoca para enviar correos
 *   transaccionales. El envío real lo hace MailApp.sendEmail() desde la cuenta de Google
 *   propietaria de este script. Esto permite enviar correo desde Render (que bloquea los
 *   puertos SMTP 25/465/587) sin dominio propio y sin guardar contraseñas en la API.
 *
 * Despliegue (una sola vez)
 *   1. Entra en https://script.google.com -> "Nuevo proyecto".
 *   2. Pega TODO este archivo en el editor (reemplaza el contenido de Código.gs).
 *   3. En "Configuración del proyecto" (icono de engranaje) -> "Propiedades de la secuencia
 *      de comandos" -> añade una propiedad:
 *         Nombre:  HISDATA_MAIL_TOKEN
 *         Valor:   <un secreto largo y aleatorio>
 *      Es el mismo valor que pondrás en la API como APPS_SCRIPT_TOKEN.
 *   4. "Implementar" -> "Nueva implementación" -> tipo "Aplicación web".
 *         - Ejecutar como:  Yo (tu cuenta de Gmail)
 *         - Quién tiene acceso:  Cualquiera
 *      Copia la URL que termina en /exec y pégala en la API como APPS_SCRIPT_WEBAPP_URL.
 *
 * Cuota
 *   Cuenta Gmail personal: ~100 destinatarios/día. Google Workspace: ~1500/día.
 *   La respuesta incluye "remainingQuota" para poder observarlo.
 *
 * Seguridad
 *   El endpoint es público, pero solo envía si el cuerpo trae el token correcto. No registres
 *   el token ni el contenido de los correos en logs.
 */

var TOKEN_PROPERTY = 'HISDATA_MAIL_TOKEN';

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Petición vacía: falta el cuerpo.' });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseError) {
      return jsonResponse({ ok: false, error: 'El cuerpo no es JSON válido.' });
    }

    var expectedToken = PropertiesService.getScriptProperties().getProperty(TOKEN_PROPERTY);
    if (!expectedToken) {
      return jsonResponse({
        ok: false,
        error: 'El script no tiene configurada la propiedad ' + TOKEN_PROPERTY + '.',
      });
    }
    if (!payload.token || payload.token !== expectedToken) {
      return jsonResponse({ ok: false, error: 'Token inválido.' });
    }

    var to = (payload.to || '').trim();
    if (!to) {
      return jsonResponse({ ok: false, error: 'Falta el destinatario (to).' });
    }

    var subject = payload.subject || '(sin asunto)';
    var text = payload.text || '';
    var html = payload.html || '';

    var options = {};
    if (payload.fromName) {
      options.name = payload.fromName;
    }
    if (payload.replyTo) {
      options.replyTo = payload.replyTo;
    }

    var body = text;
    if (html) {
      options.htmlBody = html;
      // Si no hay texto plano, se usa una versión sin etiquetas como alternativa.
      if (!body) {
        body = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      }
    }

    MailApp.sendEmail(to, subject, body, options);

    return jsonResponse({ ok: true, remainingQuota: MailApp.getRemainingDailyQuota() });
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: error && error.message ? error.message : String(error),
    });
  }
}

/**
 * GET de comprobación: permite verificar desde el navegador que el Web App está desplegado.
 * No expone el token ni envía correo.
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: 'HISDATA mail Web App',
    remainingQuota: MailApp.getRemainingDailyQuota(),
  });
}

/**
 * Utilidad opcional: ejecútala una vez desde el editor para fijar el token sin pasar por la UI.
 * Reemplaza el valor por tu secreto y luego borra ese valor del código.
 */
function guardarToken() {
  var token = 'CAMBIA_ESTO_POR_UN_SECRETO_LARGO';
  PropertiesService.getScriptProperties().setProperty(TOKEN_PROPERTY, token);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

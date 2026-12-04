/**
 * Plantillas de correo transaccional de HISDATA.
 *
 * Cada función devuelve `{ subject, textPart, htmlPart }`, listo para `MailService.send()`.
 * El HTML replica el sistema visual de la aplicación (ver apps/web/src/styles/global.css):
 * marca azul #1868DB, superficie clara, bordes de 1px y botones tipo píldora.
 *
 * Notas de implementación:
 *  - Los estilos van EN LÍNEA (inline): los clientes de correo no cargan hojas de estilo.
 *  - El maquetado usa tablas: es lo único que renderiza igual en Gmail, Outlook y Apple Mail.
 *  - El texto plano se genera en paralelo como alternativa para clientes que no usan HTML.
 */

export interface MailContent {
  subject: string;
  textPart: string;
  htmlPart: string;
}

const COLORS = {
  primary: '#1868db',
  ink: '#101214',
  muted: '#44546f',
  faint: '#626f86',
  surface: '#ffffff',
  canvas: '#f7f8f9',
  sunken: '#f1f2f4',
  border: '#dfe1e6',
  borderSubtle: '#ebecf0',
  link: '#0055cc',
};

const FONT_BODY =
  "'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const FONT_MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,monospace";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderButton(label: string, url: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 0 0;">
    <tr>
      <td style="border-radius:999px;background-color:${COLORS.primary};">
        <a href="${url}" target="_blank" rel="noopener"
           style="display:inline-block;padding:12px 26px;font-family:${FONT_BODY};font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">
          ${escapeHtml(label)}
        </a>
      </td>
    </tr>
  </table>`;
}

/** Enlace alternativo para clientes que bloquean los botones o los degradan. */
function renderFallbackLink(url: string): string {
  return `<p style="margin:18px 0 0 0;font-family:${FONT_BODY};font-size:12px;line-height:1.6;color:${COLORS.faint};">
    Si el botón no funciona, copia y pega este enlace en tu navegador:<br>
    <a href="${url}" style="color:${COLORS.link};word-break:break-all;">${url}</a>
  </p>`;
}

/** Código de un solo uso (segundo factor), en tipografía monoespaciada. */
function renderCodeBlock(code: string): string {
  return `<div style="margin:4px 0 0 0;padding:18px;background-color:${COLORS.sunken};border:1px solid ${COLORS.border};border-radius:12px;text-align:center;">
    <span style="font-family:${FONT_MONO};font-size:30px;font-weight:700;letter-spacing:0.35em;color:${COLORS.ink};">${escapeHtml(code)}</span>
  </div>`;
}

interface LayoutParams {
  heading: string;
  intro: string;
  bodyHtml?: string;
  cta?: { label: string; url: string };
  footerNote?: string;
}

function renderLayout({ heading, intro, bodyHtml, cta, footerNote }: LayoutParams): string {
  const body = bodyHtml ? `<tr><td style="padding:0 32px 8px 32px;">${bodyHtml}</td></tr>` : '';
  const button = cta
    ? `<tr><td style="padding:4px 32px 8px 32px;">${renderButton(cta.label, cta.url)}${renderFallbackLink(
        cta.url,
      )}</td></tr>`
    : '';
  const note = footerNote
    ? `<p style="margin:18px 0 0 0;font-family:${FONT_BODY};font-size:13px;line-height:1.6;color:${COLORS.muted};">${escapeHtml(
        footerNote,
      )}</p>`
    : '';

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light only">
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:${COLORS.canvas};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${COLORS.canvas};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:${COLORS.surface};border:1px solid ${COLORS.border};border-radius:16px;overflow:hidden;">
          <tr>
            <td style="height:4px;line-height:4px;font-size:0;background-color:${COLORS.primary};">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:28px 32px 0 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <span style="display:inline-block;width:28px;height:28px;background-color:${COLORS.primary};border-radius:8px;color:#ffffff;font-family:${FONT_BODY};font-size:19px;font-weight:700;line-height:28px;text-align:center;">+</span>
                  </td>
                  <td style="padding-left:10px;vertical-align:middle;font-family:${FONT_BODY};font-size:16px;font-weight:700;letter-spacing:0.06em;color:${COLORS.ink};">
                    HISDATA
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 32px 0 32px;">
              <h1 style="margin:0 0 10px 0;font-family:${FONT_BODY};font-size:22px;line-height:1.3;font-weight:700;color:${COLORS.ink};">${escapeHtml(
                heading,
              )}</h1>
              <p style="margin:0;font-family:${FONT_BODY};font-size:14px;line-height:1.6;color:${COLORS.muted};">${escapeHtml(
                intro,
              )}</p>
            </td>
          </tr>
          <tr><td style="height:16px;line-height:16px;font-size:0;">&nbsp;</td></tr>
          ${body}
          ${button}
          <tr>
            <td style="padding:8px 32px 0 32px;">${note}</td>
          </tr>
          <tr>
            <td style="padding:22px 32px 28px 32px;">
              <hr style="border:none;border-top:1px solid ${COLORS.borderSubtle};margin:0 0 14px 0;">
              <p style="margin:0;font-family:${FONT_BODY};font-size:12px;line-height:1.6;color:${COLORS.faint};">
                Este mensaje se envió automáticamente. No respondas a este correo.
              </p>
            </td>
          </tr>
        </table>
        <p style="max-width:560px;margin:16px auto 0 auto;font-family:${FONT_BODY};font-size:11px;line-height:1.6;color:${COLORS.faint};text-align:center;">
          HISDATA · Sistema de información hospitalario
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function passwordResetEmail(params: {
  firstName: string;
  resetLink: string;
  expiresInMinutes: number;
}): MailContent {
  const { firstName, resetLink, expiresInMinutes } = params;
  const heading = 'Restablece tu contraseña';

  return {
    subject: 'Restablece tu contraseña de HISDATA',
    textPart:
      `Hola ${firstName},\n\n` +
      `Recibimos una solicitud para restablecer la contraseña de tu cuenta de HISDATA.\n` +
      `Abre este enlace para elegir una nueva (válido por ${expiresInMinutes} minutos):\n` +
      `${resetLink}\n\n` +
      'Si no solicitaste este cambio, ignora este mensaje: tu contraseña actual sigue siendo válida.',
    htmlPart: renderLayout({
      heading,
      intro: `Hola ${firstName}, recibimos una solicitud para restablecer la contraseña de tu cuenta.`,
      cta: { label: 'Restablecer contraseña', url: resetLink },
      footerNote:
        `El enlace es válido por ${expiresInMinutes} minutos y solo puede usarse una vez. ` +
        'Si no solicitaste este cambio, ignora este mensaje.',
    }),
  };
}

export function loginVerificationEmail(params: {
  firstName: string;
  code: string;
  expiresInMinutes: number;
}): MailContent {
  const { firstName, code, expiresInMinutes } = params;

  return {
    subject: 'Tu código de verificación de HISDATA',
    textPart:
      `Hola ${firstName},\n\n` +
      `Tu código de verificación para ingresar a HISDATA es: ${code}\n` +
      `Expira en ${expiresInMinutes} minutos.\n\n` +
      'Si no intentaste iniciar sesión, ignora este mensaje y contacta al administrador.',
    htmlPart: renderLayout({
      heading: 'Verifica tu identidad',
      intro: `Hola ${firstName}, usa este código para completar tu inicio de sesión.`,
      bodyHtml: renderCodeBlock(code),
      footerNote:
        `El código expira en ${expiresInMinutes} minutos. ` +
        'Si no intentaste iniciar sesión, cambia tu contraseña y contacta al administrador.',
    }),
  };
}

export function welcomeEmail(params: {
  firstName: string;
  email: string;
  temporaryPassword: string;
  loginLink: string;
}): MailContent {
  const { firstName, email, temporaryPassword, loginLink } = params;

  const credentials = `<div style="margin:4px 0 0 0;padding:18px;background-color:${COLORS.sunken};border:1px solid ${COLORS.border};border-radius:12px;">
    <p style="margin:0 0 4px 0;font-family:${FONT_BODY};font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${COLORS.faint};">Correo</p>
    <p style="margin:0 0 14px 0;font-family:${FONT_BODY};font-size:14px;font-weight:600;color:${COLORS.ink};">${escapeHtml(
      email,
    )}</p>
    <p style="margin:0 0 4px 0;font-family:${FONT_BODY};font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${COLORS.faint};">Contraseña temporal</p>
    <p style="margin:0;font-family:${FONT_MONO};font-size:16px;font-weight:700;color:${COLORS.ink};">${escapeHtml(
      temporaryPassword,
    )}</p>
  </div>`;

  return {
    subject: 'Tu cuenta en HISDATA fue creada',
    textPart:
      `Hola ${firstName},\n\n` +
      'Se creó una cuenta para ti en HISDATA.\n' +
      `Correo: ${email}\n` +
      `Contraseña temporal: ${temporaryPassword}\n` +
      `Ingresa en: ${loginLink}\n\n` +
      'Por seguridad, deberás cambiar la contraseña la primera vez que ingreses.',
    htmlPart: renderLayout({
      heading: 'Bienvenido a HISDATA',
      intro: `Hola ${firstName}, se creó una cuenta para ti. Estos son tus datos de acceso.`,
      bodyHtml: credentials,
      cta: { label: 'Iniciar sesión', url: loginLink },
      footerNote:
        'Por seguridad, deberás cambiar la contraseña temporal la primera vez que ingreses.',
    }),
  };
}

export function notificationEmail(params: {
  title: string;
  body: string;
  recipientName?: string;
}): MailContent {
  const { title, body, recipientName } = params;

  const bodyHtml = `<div style="margin:4px 0 0 0;padding:18px;background-color:${COLORS.sunken};border:1px solid ${COLORS.border};border-radius:12px;">
    <p style="margin:0;font-family:${FONT_BODY};font-size:14px;line-height:1.7;color:${COLORS.ink};white-space:pre-line;">${escapeHtml(
      body,
    )}</p>
  </div>`;

  return {
    subject: title,
    textPart: recipientName ? `Hola ${recipientName},\n\n${body}` : body,
    htmlPart: renderLayout({
      heading: title,
      intro: recipientName ? `Hola ${recipientName}:` : 'Tienes una nueva notificación.',
      bodyHtml,
    }),
  };
}

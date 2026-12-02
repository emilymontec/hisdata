# Despliegue en Render

El Blueprint [render.yaml](../../render.yaml) define dos servicios: la API NestJS como servicio Docker y el frontend Vite como sitio estático. La base de datos continúa en Supabase.

## Antes del primer deploy

1. Confirma que el repositorio esté subido a GitHub y conecta ese repositorio en Render con **New > Blueprint**.
2. Render detecta `render.yaml` y solicita los valores marcados `sync: false`. Configura:
   - `DATABASE_URL`: URL del pooler de Supabase en modo Transaction.
   - `DIRECT_URL`: conexión Direct o pooler en modo Session.
   - `MAILJET_API_KEY`, `MAILJET_API_SECRET` y `MAILJET_FROM_EMAIL`: credenciales y remitente verificado de Mailjet.
3. Render genera `JWT_ACCESS_SECRET`. No reutilices el secreto local ni añadas archivos `.env` al repositorio.
4. Comprueba que las URLs `hisdata-api.onrender.com` y `hisdata-web.onrender.com` coincidan con los dominios asignados por Render. Si cambian, actualiza `CORS_ORIGIN`, `APP_PUBLIC_URL` y `VITE_API_URL` en el Blueprint y sincroniza los cambios.

## Migraciones y comprobación

Las migraciones existentes se aplican manualmente antes del deploy, desde la raíz del repositorio:

```bash
npm run db:validate
npm run db:deploy
```

No se ejecutan migraciones automáticamente al iniciar el contenedor. Render debe recibir las variables de entorno en la configuración del servicio; el `.env` local está excluido de la imagen.

Después del deploy, comprueba el servicio en:

```text
https://hisdata-api.onrender.com/api/v1/health
```

El endpoint confirma que NestJS inició; Prisma conecta con la base al arrancar la API.

## Separación de pruebas y producción

La base Supabase usada para probar contiene datos sintéticos y cuentas demo con contraseñas conocidas. No la conectes a una instancia pública de producción. Para producción, usa un proyecto Supabase separado, aplica sus migraciones, y no ejecutes el seed demo. Antes de registrar datos reales de pacientes, completa las revisiones de privacidad, seguridad, backups y cumplimiento.

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Notification, listMyNotifications, markRead } from '../services/notifications';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  async function load() {
    if (!user) return;
    const data = await listMyNotifications(user.id);
    setNotifications(data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function handleMarkRead(id: string) {
    await markRead(id);
    await load();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administración"
        eyebrowIcon="bell"
        title="Notificaciones"
        description="Avisos internos y recordatorios asociados a tu usuario."
        notice="Interfaz provisional — solo canal interno (IN_APP); el canal EMAIL todavía no envía nada realmente (pendiente de proveedor de correo, ver pendientes manuales)."
      />

      {notifications.length > 0 ? (
        <div className="section-gap">
          {notifications.map((n) => (
            <div key={n.id} className="card section-gap">
              <p>
                <strong>{n.title}</strong> <span className="badge badge-primary">{n.channel}</span>{' '}
                {!n.readAt && <span className="badge badge-warning">no leída</span>}
              </p>
              <p>{n.body}</p>
              <p className="badge">{new Date(n.createdAt).toLocaleString('es-CO')}</p>
              {!n.readAt && (
                <button className="btn-secondary" onClick={() => handleMarkRead(n.id)}>Marcar como leída</button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="bell" title="Sin notificaciones" description="No tienes notificaciones por el momento." />
      )}
    </div>
  );
}

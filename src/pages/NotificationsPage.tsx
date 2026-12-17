import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';

export function NotificationsPage() {
  const { myNotifications, markNotificationRead, markAllNotificationsRead } = usePlatform();

  return (
    <AppShell>
      <PageHeader
        badge="Notification Center"
        title="Notifications"
        subtitle="Real-time updates for referrals, mentorship confirmations, verification, and messages."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <CheckCheck className="h-4 w-4" /> Mark All Read
            </button>
            <Link
              to="/settings"
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
            >
              Preferences
            </Link>
          </div>
        }
      />

      {myNotifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="All caught up"
          description="You have no notifications right now."
        />
      ) : (
        <div className="space-y-3">
          {myNotifications.map((notif) => (
            <Card
              key={notif.id}
              className={`flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                !notif.isRead ? 'border-violet-200 bg-violet-50/30' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={!notif.isRead ? 'violet' : 'neutral'}>
                    {notif.eventType}
                  </Badge>
                  <p className="text-sm font-bold text-slate-900">{notif.title}</p>
                </div>
                <p className="mt-1 text-xs text-slate-600">{notif.body}</p>
              </div>
              <div className="flex items-center gap-2">
                {!notif.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(notif.id)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                  >
                    Mark Read
                  </button>
                )}
                <Link
                  to={notif.linkUrl}
                  onClick={() => markNotificationRead(notif.id)}
                  className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white"
                >
                  Open →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}

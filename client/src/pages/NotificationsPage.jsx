import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "../hooks/useNotifications";
import { useAuthStore } from "../store/authStore";

export function NotificationsPage() {
  const user = useAuthStore((state) => state.user);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const notificationsQuery = useNotifications({ unreadOnly });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const notifications = notificationsQuery.data?.notifications || [];

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Inbox</p>
        <h1 className="text-2xl font-semibold text-foreground">Notifications</h1>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
        <label className="inline-flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={unreadOnly} onChange={(event) => setUnreadOnly(event.target.checked)} />
          Unread only
        </label>
        <button className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-60" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending || notifications.length === 0}>
          {markAllRead.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}
          Mark all read
        </button>
      </section>

      {notificationsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading notifications...</p> : null}
      {notificationsQuery.isError ? <p className="text-sm font-medium text-red-600">{notificationsQuery.error.message}</p> : null}

      {!notificationsQuery.isLoading && notifications.length === 0 ? (
        <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">No notifications</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Course, order, certificate, and message updates will appear here.</p>
        </section>
      ) : null}

      <section className="grid gap-3">
        {notifications.map((notification) => (
          <article key={notification._id} className="grid gap-2 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold">{notification.title}</h2>
                {!notification.readAt ? <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">New</span> : null}
              </div>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{notification.body}</p>
              <p className="mt-2 text-xs text-muted-foreground">{notification.type}</p>
            </div>
            {!notification.readAt ? (
              <button className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-60" onClick={() => markRead.mutate(notification._id)} disabled={markRead.isPending}>
                {markRead.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}
                Read
              </button>
            ) : null}
          </article>
        ))}
      </section>
    </main>
  );
}

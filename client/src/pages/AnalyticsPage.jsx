import { Activity, BarChart3, BookOpen, GraduationCap, Users } from "lucide-react";
import { Navigate } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAnalyticsSummary } from "../hooks/useAnalytics";
import { useAuthStore } from "../store/authStore";

function Metric({ label, value, icon: Icon }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </section>
  );
}

export function AnalyticsPage() {
  const user = useAuthStore((state) => state.user);
  const summaryQuery = useAnalyticsSummary();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  const summary = summaryQuery.data;
  const eventData = (summary?.eventCounts || []).map((item) => ({
    type: item._id,
    count: item.count
  }));
  const revenue = summary?.revenue || [];

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Reporting</p>
        <h1 className="text-2xl font-semibold text-foreground">Analytics</h1>
      </div>

      {summaryQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading analytics...</p> : null}
      {summaryQuery.isError ? <p className="text-sm font-medium text-red-600">{summaryQuery.error.message}</p> : null}

      <section className="grid gap-4 md:grid-cols-4">
        <Metric label="Users" value={summary?.users || 0} icon={Users} />
        <Metric label="Students" value={summary?.students || 0} icon={GraduationCap} />
        <Metric label="Courses" value={summary?.courses || 0} icon={BookOpen} />
        <Metric label="Enrollments" value={summary?.enrollments || 0} icon={Activity} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Event Activity</h2>
          </div>
          <div className="h-80">
            {eventData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={eventData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No analytics events tracked yet.
              </div>
            )}
          </div>
        </section>

        <aside className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <h2 className="font-semibold">Revenue</h2>
          <div className="mt-4 grid gap-3">
            {revenue.map((item) => (
              <div key={item._id} className="rounded-md border border-border bg-background p-3">
                <p className="text-sm font-semibold">{item._id} {item.revenue}</p>
                <p className="text-xs text-muted-foreground">{item.orders} paid orders</p>
              </div>
            ))}
            {revenue.length === 0 ? <p className="text-sm text-muted-foreground">No paid orders yet.</p> : null}
          </div>
        </aside>
      </section>
    </main>
  );
}

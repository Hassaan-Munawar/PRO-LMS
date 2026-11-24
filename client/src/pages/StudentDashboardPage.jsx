import { Award, BookOpenCheck, Loader2, PlayCircle } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useCertificates, useEnrollments, useIssueCertificate } from "../hooks/useLearning";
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

function EnrollmentRow({ enrollment, onIssue, issuing }) {
  const course = enrollment.course;

  return (
    <article className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
      <div className="grid gap-1">
        <h2 className="font-semibold">{course?.title || "Course"}</h2>
        <p className="text-sm text-muted-foreground">{enrollment.status} · {enrollment.progressPercent}% complete</p>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${enrollment.progressPercent}%` }} />
        </div>
      </div>
      {enrollment.status === "completed" ? (
        <button
          className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-60"
          onClick={() => onIssue(enrollment._id)}
          disabled={issuing}
        >
          {issuing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Award className="h-4 w-4" />}
          Certificate
        </button>
      ) : (
        <Link to={`/learn/${enrollment._id}`} className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground">
          <PlayCircle className="h-4 w-4" />
          Continue
        </Link>
      )}
    </article>
  );
}

export function StudentDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const enrollmentsQuery = useEnrollments("", true, { limit: 50 });
  const certificatesQuery = useCertificates();
  const issueCertificate = useIssueCertificate();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const enrollments = enrollmentsQuery.data?.enrollments || [];
  const certificates = certificatesQuery.data?.certificates || [];
  const completedCount = enrollments.filter((enrollment) => enrollment.status === "completed").length;

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Learning workspace</p>
        <h1 className="text-2xl font-semibold text-foreground">Student Dashboard</h1>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <Metric label="Enrollments" value={enrollments.length} icon={BookOpenCheck} />
        <Metric label="Completed" value={completedCount} icon={PlayCircle} />
        <Link to="/certificates" className="rounded-lg transition hover:-translate-y-0.5 hover:shadow-md"><Metric label="Certificates" value={certificates.length} icon={Award} /></Link>
      </section>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">My Courses</h2>
        {enrollmentsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading enrollments...</p> : null}
        {enrollmentsQuery.isError ? <p className="text-sm font-medium text-red-600">{enrollmentsQuery.error.message}</p> : null}
        {!enrollmentsQuery.isLoading && enrollments.length === 0 ? (
          <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h3 className="font-semibold">No enrollments yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">Enroll in a course from the catalog to begin learning.</p>
          </section>
        ) : null}
        {enrollments.map((enrollment) => (
          <EnrollmentRow
            key={enrollment._id}
            enrollment={enrollment}
            issuing={issueCertificate.isPending}
            onIssue={(enrollmentId) => issueCertificate.mutate(enrollmentId)}
          />
        ))}
      </section>
    </main>
  );
}

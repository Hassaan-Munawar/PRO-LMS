import { Award, BookOpen, BookOpenCheck, CheckCircle2, ChevronRight, ClipboardCheck, Loader2, MessagesSquare, PlayCircle, Sparkles } from "lucide-react";
import { useState } from "react";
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

function EnrollmentRow({ enrollment, onIssue, issuing, hasCertificate }) {
  const course = enrollment.course;
  const isCompleted = enrollment.status === "completed" || enrollment.progressPercent === 100;

  return (
    <article className="grid gap-4 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
      <div className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
            {course?.category?.name || "Course"}
          </span>
          <span className={`text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
            isCompleted
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
          }`}>
            {isCompleted ? "Completed" : "In Progress"}
          </span>
        </div>
        <h2 className="text-base font-semibold text-foreground">{course?.title || "Course"}</h2>
        <div className="grid gap-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span className="font-medium text-foreground">{enrollment.progressPercent}%</span>
          </div>
          <div className="h-2 w-full max-w-md overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${enrollment.progressPercent}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          to={`/learn/${enrollment._id}`}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
        >
          <PlayCircle className="h-4 w-4" />
          {isCompleted ? "Review Course" : "Continue"}
        </Link>

        {isCompleted ? (
          hasCertificate ? (
            <Link
              to="/certificates"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium transition hover:bg-muted"
            >
              <Award className="h-4 w-4 text-primary" />
              View Certificate
            </Link>
          ) : (
            <button
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-60"
              onClick={() => onIssue(enrollment._id)}
              disabled={issuing}
            >
              {issuing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Award className="h-4 w-4" />}
              Claim Certificate
            </button>
          )
        ) : null}

        <Link
          to="/activities"
          title="Quizzes & assignments"
          className="inline-flex h-9 items-center justify-center gap-1 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Tasks</span>
        </Link>
      </div>
    </article>
  );
}

export function StudentDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [filter, setFilter] = useState("all");
  const enrollmentsQuery = useEnrollments("", true, { limit: 50 });
  const certificatesQuery = useCertificates();
  const issueCertificate = useIssueCertificate();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const enrollments = enrollmentsQuery.data?.enrollments || [];
  const certificates = certificatesQuery.data?.certificates || [];
  const completedCount = enrollments.filter((enrollment) => enrollment.status === "completed" || enrollment.progressPercent === 100).length;
  const inProgressCount = enrollments.length - completedCount;

  const filteredEnrollments = enrollments.filter((enrollment) => {
    const isCompleted = enrollment.status === "completed" || enrollment.progressPercent === 100;
    if (filter === "completed") return isCompleted;
    if (filter === "in-progress") return !isCompleted;
    return true;
  });

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Learning workspace</p>
        <h1 className="text-2xl font-semibold text-foreground">My Learning</h1>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <Metric label="Enrolled Courses" value={enrollments.length} icon={BookOpenCheck} />
        <Metric label="Courses Completed" value={completedCount} icon={PlayCircle} />
        <Link to="/certificates" className="rounded-lg transition hover:-translate-y-0.5 hover:shadow-md">
          <Metric label="Certificates Earned" value={certificates.length} icon={Award} />
        </Link>
      </section>

      {/* Quick shortcuts banner */}
      <section className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/activities"
          className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-4 shadow-sm transition hover:border-primary/50 hover:bg-muted/30"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ClipboardCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Quizzes & Assignments</p>
              <p className="text-xs text-muted-foreground">Test knowledge and submit projects</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </Link>

        <Link
          to="/discussions"
          className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-4 shadow-sm transition hover:border-primary/50 hover:bg-muted/30"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MessagesSquare className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Community Discussions</p>
              <p className="text-xs text-muted-foreground">Ask questions and collaborate with peers</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </Link>
      </section>

      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setFilter("all")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                filter === "all"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              All Courses ({enrollments.length})
            </button>
            <button
              onClick={() => setFilter("in-progress")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                filter === "in-progress"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              In Progress ({inProgressCount})
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                filter === "completed"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              Completed ({completedCount})
            </button>
          </div>

          <Link to="/courses" className="text-xs font-medium text-primary hover:underline">
            Browse More Courses →
          </Link>
        </div>

        {enrollmentsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading enrollments...</p> : null}
        {enrollmentsQuery.isError ? <p className="text-sm font-medium text-red-600">{enrollmentsQuery.error.message}</p> : null}

        {!enrollmentsQuery.isLoading && filteredEnrollments.length === 0 ? (
          <section className="rounded-lg border border-border bg-card p-6 shadow-sm text-center">
            <BookOpen className="mx-auto h-8 w-8 text-muted-foreground" />
            <h3 className="mt-2 font-semibold">
              {filter === "completed" ? "No completed courses yet" : filter === "in-progress" ? "No courses currently in progress" : "No enrollments yet"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter === "all" ? "Explore our course catalog to find a course and start learning." : "Switch tabs or explore the catalog."}
            </p>
            <Link to="/courses" className="mt-4 inline-flex h-9 items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm">
              Explore catalog
            </Link>
          </section>
        ) : null}

        {filteredEnrollments.map((enrollment) => {
          const course = enrollment.course;
          const hasCertificate = certificates.some(
            (c) => (c.course?._id || c.course) === (course?._id || course) || c.enrollment === enrollment._id
          );

          return (
            <EnrollmentRow
              key={enrollment._id}
              enrollment={enrollment}
              hasCertificate={hasCertificate}
              issuing={issueCertificate.isPending}
              onIssue={(enrollmentId) => issueCertificate.mutate(enrollmentId)}
            />
          );
        })}
      </section>
    </main>
  );
}

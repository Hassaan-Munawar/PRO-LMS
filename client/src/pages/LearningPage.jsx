import { CheckCircle2, ChevronLeft, Circle, FileText, Loader2, PlayCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useEnrollments, useLearningProgress } from "../hooks/useLearning";
import { useAuthStore } from "../store/authStore";

function lessonEntries(course) {
  return (course?.sections || []).flatMap((section) => (section.lessons || []).map((lesson) => ({ ...lesson, sectionTitle: section.title })));
}

export function LearningPage() {
  const { enrollmentId } = useParams();
  const user = useAuthStore((state) => state.user);
  // Request the API maximum so a deep link still resolves when the student's
  // enrollment is beyond the dashboard's default first page.
  const enrollmentsQuery = useEnrollments("", true, { limit: 50 });
  const markComplete = useLearningProgress();
  const enrollment = (enrollmentsQuery.data?.enrollments || []).find((item) => item._id === enrollmentId);
  const lessons = useMemo(() => lessonEntries(enrollment?.course), [enrollment?.course]);
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [videoError, setVideoError] = useState(false);
  const selectedLesson = lessons.find((lesson) => lesson._id === selectedLessonId) || lessons[0];
  const completedIds = new Set((enrollment?.completedLessons || []).map((entry) => entry.lessonId?._id || entry.lessonId));

  useEffect(() => {
    if (!enrollment) {
      return;
    }

    const selectedLessonExists = lessons.some((lesson) => lesson._id === selectedLessonId);

    if (!selectedLessonExists) {
      const lastAccessedLessonId = enrollment.lastAccessedLesson?._id || enrollment.lastAccessedLesson;
      const lessonToSelect = lessons.find((lesson) => lesson._id === lastAccessedLessonId) || lessons[0];
      setSelectedLessonId(lessonToSelect?._id || "");
    }
  }, [enrollment, lessons, selectedLessonId]);

  useEffect(() => {
    setVideoError(false);
  }, [selectedLesson?._id]);

  if (!user) return <Navigate to="/login" replace />;
  if (enrollmentsQuery.isLoading) return <main className="mx-auto max-w-7xl px-4 py-8 text-sm text-muted-foreground">Loading learning space...</main>;
  if (enrollmentsQuery.isError) return <main className="mx-auto max-w-7xl px-4 py-8 text-sm font-medium text-red-600">{enrollmentsQuery.error.message}</main>;
  if (!enrollment) return <main className="mx-auto max-w-7xl px-4 py-8"><h1 className="text-xl font-semibold">Enrollment not found</h1><Link to="/student" className="mt-3 inline-flex text-sm font-medium text-primary hover:underline">Back to dashboard</Link></main>;

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
      <section className="grid gap-4">
        <Link to="/student" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"><ChevronLeft className="h-4 w-4" /> Back to dashboard</Link>
        <div><p className="text-sm font-medium text-primary">{selectedLesson?.sectionTitle || "Course"}</p><h1 className="mt-1 text-2xl font-semibold">{selectedLesson?.title || enrollment.course?.title}</h1></div>
        <div className="aspect-video overflow-hidden rounded-lg bg-slate-950 shadow-sm">
          {selectedLesson?.video?.url && !videoError ? (
            <video className="h-full w-full" controls playsInline src={selectedLesson.video.url} aria-label={`Lecture video: ${selectedLesson.title}`} onError={() => setVideoError(true)} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-slate-200">
              <PlayCircle className="h-12 w-12" />
              <p className="text-sm">{videoError ? "This video could not be played in the browser." : "A video is not available for this lesson yet."}</p>
              {videoError ? <a href={selectedLesson.video.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-white underline underline-offset-4">Open video in a new tab</a> : null}
            </div>
          )}
        </div>
        <section className="grid gap-3 rounded-lg border border-border bg-card p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{selectedLesson?.title}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{selectedLesson?.description || "Complete this lesson when you are ready to continue."}</p></div><button onClick={() => markComplete.mutate({ enrollmentId, lessonId: selectedLesson?._id })} disabled={completedIds.has(selectedLesson?._id) || markComplete.isPending || !selectedLesson} className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground disabled:opacity-60">{markComplete.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}{completedIds.has(selectedLesson?._id) ? "Completed" : "Mark complete"}</button></div>
          {(selectedLesson?.resources || []).length ? <div className="grid gap-2 border-t border-border pt-3"><h3 className="text-sm font-semibold">Resources</h3>{selectedLesson.resources.map((resource) => <a key={resource.url} href={resource.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-primary hover:underline"><FileText className="h-4 w-4" />{resource.title}</a>)}</div> : null}
        </section>
      </section>
      <aside className="h-fit overflow-hidden rounded-lg border border-border bg-card shadow-sm"><div className="border-b border-border p-4"><h2 className="font-semibold">{enrollment.course?.title}</h2><p className="mt-1 text-sm text-muted-foreground">{enrollment.progressPercent}% complete</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${enrollment.progressPercent}%` }} /></div></div><div className="grid divide-y divide-border">{(enrollment.course?.sections || []).map((section) => <section key={section._id} className="p-3"><h3 className="mb-2 text-sm font-semibold">{section.title}</h3><div className="grid gap-1">{(section.lessons || []).map((lesson) => { const completed = completedIds.has(lesson._id); const active = lesson._id === selectedLesson?._id; return <button key={lesson._id} onClick={() => setSelectedLessonId(lesson._id)} aria-current={active ? "step" : undefined} className={`flex items-center gap-2 rounded-md p-2 text-left text-sm ${active ? "bg-muted font-medium" : "hover:bg-muted/60"}`}>{completed ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> : <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />}<span className="line-clamp-2">{lesson.title}</span></button>; })}</div></section>)}</div></aside>
    </main>
  );
}

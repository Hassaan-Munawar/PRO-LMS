import {
  Award,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  Circle,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  Loader2,
  MessagesSquare,
  PenLine,
  PlayCircle,
  Plus,
  Trash2
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { CourseDiscussionsPanel } from "../components/CourseDiscussionsPanel";
import { useEnrollments, useLearningProgress } from "../hooks/useLearning";
import { useAuthStore } from "../store/authStore";

function lessonEntries(course) {
  return (course?.sections || []).flatMap((section) => (section.lessons || []).map((lesson) => ({ ...lesson, sectionTitle: section.title })));
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function LearningPage() {
  const { enrollmentId } = useParams();
  const user = useAuthStore((state) => state.user);
  const videoRef = useRef(null);

  // Request the API maximum so a deep link still resolves when the student's
  // enrollment is beyond the dashboard's default first page.
  const enrollmentsQuery = useEnrollments("", true, { limit: 50 });
  const markComplete = useLearningProgress();
  const enrollment = (enrollmentsQuery.data?.enrollments || []).find((item) => item._id === enrollmentId);
  const lessons = useMemo(() => lessonEntries(enrollment?.course), [enrollment?.course]);
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [videoError, setVideoError] = useState(false);
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "notes"
  const [notesFilter, setNotesFilter] = useState("current"); // "current" | "all"
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteText, setNewNoteText] = useState("");
  const [noteTimestamp, setNoteTimestamp] = useState(0);

  const [notes, setNotes] = useState(() => {
    try {
      const stored = localStorage.getItem(`prolms_notes_${enrollmentId}`);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const selectedLesson = lessons.find((lesson) => lesson._id === selectedLessonId) || lessons[0];
  const courseId = enrollment?.course?._id || enrollment?.course || "";
  const completedIds = new Set((enrollment?.completedLessons || []).map((entry) => entry.lessonId?._id || entry.lessonId));
  const isCompleted = enrollment?.status === "completed" || enrollment?.progressPercent === 100;

  useEffect(() => {
    try {
      localStorage.setItem(`prolms_notes_${enrollmentId}`, JSON.stringify(notes));
    } catch (e) {
      console.error("Failed to save notes", e);
    }
  }, [notes, enrollmentId]);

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

  function handleStartAddNote() {
    const current = Math.floor(videoRef.current?.currentTime || 0);
    setNoteTimestamp(current);
    setIsAddingNote(true);
    setActiveTab("notes");
  }

  function handleSaveNote(e) {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    const note = {
      id: Date.now().toString(),
      lessonId: selectedLesson?._id,
      lessonTitle: selectedLesson?.title || "Lesson",
      timestamp: noteTimestamp,
      text: newNoteText.trim(),
      createdAt: new Date().toISOString()
    };
    setNotes((prev) => [note, ...prev]);
    setNewNoteText("");
    setIsAddingNote(false);
  }

  function handleDeleteNote(noteId) {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }

  function handleSeekToNote(timestamp) {
    if (videoRef.current) {
      videoRef.current.currentTime = timestamp;
      videoRef.current.play().catch(() => {});
    }
  }

  function handleDownloadNotes() {
    const title = enrollment.course?.title || "Course Study Notes";
    let md = `# Study Notes: ${title}\nCourse Enrollment: ${enrollmentId}\nGenerated on: ${new Date().toLocaleDateString()}\n\n`;
    notes.forEach((n) => {
      md += `### ${n.lessonTitle} (${formatTime(n.timestamp)})\n${n.text}\n\n`;
    });
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-study-notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const displayedNotes = notes.filter((n) => {
    if (notesFilter === "current") return n.lessonId === selectedLesson?._id;
    return true;
  });

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_340px] lg:px-8">
      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/student" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ChevronLeft className="h-4 w-4" /> Back to dashboard
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/activities"
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ClipboardCheck className="h-3.5 w-3.5" /> Quizzes & Tasks
            </Link>
            <Link
              to={`/discussions?courseId=${courseId}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <MessagesSquare className="h-3.5 w-3.5" /> Discussion
            </Link>
          </div>
        </div>

        {isCompleted ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-900 dark:text-emerald-200">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <p className="font-semibold text-base">Course Completed! 🎉</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Congratulations on finishing all lessons. Access your official certificate of completion.
                </p>
              </div>
            </div>
            <Link
              to="/certificates"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-emerald-600 px-4 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
            >
              <Award className="h-4 w-4" />
              View Certificate
            </Link>
          </div>
        ) : null}

        <div>
          <p className="text-sm font-medium text-primary">{selectedLesson?.sectionTitle || "Course"}</p>
          <h1 className="mt-1 text-2xl font-semibold">{selectedLesson?.title || enrollment.course?.title}</h1>
        </div>

        <div className="aspect-video overflow-hidden rounded-lg bg-slate-950 shadow-sm relative">
          {selectedLesson?.video?.url && !videoError ? (
            <video
              ref={videoRef}
              className="h-full w-full"
              controls
              playsInline
              src={selectedLesson.video.url}
              aria-label={`Lecture video: ${selectedLesson.title}`}
              onError={() => setVideoError(true)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-slate-200">
              <PlayCircle className="h-12 w-12" />
              <p className="text-sm">{videoError ? "This video could not be played in the browser." : "A video is not available for this lesson yet."}</p>
              {videoError ? <a href={selectedLesson.video.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-white underline underline-offset-4">Open video in a new tab</a> : null}
            </div>
          )}
        </div>

        {/* Lesson Controls & Study Notes Tabs */}
        <section className="grid gap-3 rounded-lg border border-border bg-card p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("overview")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === "overview"
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                Overview & Resources
              </button>
              <button
                onClick={() => setActiveTab("notes")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition flex items-center gap-1.5 ${
                  activeTab === "notes"
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                Study Notes ({notes.length})
              </button>
              <button
                onClick={() => setActiveTab("discussions")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition flex items-center gap-1.5 ${
                  activeTab === "discussions"
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <MessagesSquare className="h-3.5 w-3.5" />
                Course Q&amp;A
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleStartAddNote}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium hover:bg-muted"
                title="Add a timestamped note at current video position"
              >
                <PenLine className="h-3.5 w-3.5 text-primary" />
                Add Note
              </button>
              <button
                onClick={() => markComplete.mutate({ enrollmentId, lessonId: selectedLesson?._id })}
                disabled={completedIds.has(selectedLesson?._id) || markComplete.isPending || !selectedLesson}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-60"
              >
                {markComplete.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                {completedIds.has(selectedLesson?._id) ? "Completed" : "Mark complete"}
              </button>
            </div>
          </div>

          {activeTab === "overview" ? (
            <div className="grid gap-3">
              <div>
                <h2 className="font-semibold">{selectedLesson?.title}</h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{selectedLesson?.description || "Complete this lesson when you are ready to continue."}</p>
              </div>
              {(selectedLesson?.resources || []).length ? (
                <div className="grid gap-2 border-t border-border pt-3">
                  <h3 className="text-sm font-semibold">Resources</h3>
                  {selectedLesson.resources.map((resource) => (
                    <a key={resource.url} href={resource.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-primary hover:underline">
                      <FileText className="h-4 w-4" />{resource.title}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          ) : activeTab === "discussions" ? (
            <CourseDiscussionsPanel
              courseId={courseId}
              lessonId={selectedLesson?._id}
              showSearch
              heading="Course Q&A Threads"
            />
          ) : (
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setNotesFilter("current")}
                    className={`rounded px-2 py-1 text-xs font-medium ${notesFilter === "current" ? "bg-muted text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    This Lesson ({notes.filter((n) => n.lessonId === selectedLesson?._id).length})
                  </button>
                  <button
                    onClick={() => setNotesFilter("all")}
                    className={`rounded px-2 py-1 text-xs font-medium ${notesFilter === "all" ? "bg-muted text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    All Course Notes ({notes.length})
                  </button>
                </div>
                {notes.length > 0 ? (
                  <button
                    onClick={handleDownloadNotes}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" /> Export Notes (.md)
                  </button>
                ) : null}
              </div>

              {isAddingNote ? (
                <form onSubmit={handleSaveNote} className="grid gap-2 rounded-lg border border-primary/30 bg-muted/20 p-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-2 py-0.5 text-xs font-mono font-semibold text-primary">
                      <Clock className="h-3 w-3" /> {formatTime(noteTimestamp)}
                    </span>
                    <span className="text-xs text-muted-foreground">Adding note for {selectedLesson?.title}</span>
                  </div>
                  <textarea
                    className="min-h-20 rounded-md border border-border bg-background px-3 py-2 text-xs outline-none ring-ring focus:ring-2 font-mono"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Capture key concepts, questions, or ideas at this moment..."
                    autoFocus
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={!newNoteText.trim()}
                      className="inline-flex h-7 items-center gap-1 rounded bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                    >
                      Save Note
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingNote(false)}
                      className="inline-flex h-7 items-center rounded border border-border px-2 text-xs font-medium hover:bg-muted"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : null}

              <div className="grid gap-2">
                {displayedNotes.length === 0 && !isAddingNote ? (
                  <div className="rounded border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                    No notes recorded yet. Click <strong>"Add Note"</strong> above to capture timestamped insights during the video!
                  </div>
                ) : null}

                {displayedNotes.map((note) => (
                  <article key={note.id} className="rounded-lg border border-border bg-background p-3 shadow-sm grid gap-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSeekToNote(note.timestamp)}
                          className="inline-flex items-center gap-1 rounded bg-primary/10 px-2 py-0.5 font-mono font-semibold text-primary hover:bg-primary/20 transition"
                          title="Jump video to this timestamp"
                        >
                          <PlayCircle className="h-3 w-3" />
                          {formatTime(note.timestamp)}
                        </button>
                        <span className="font-semibold text-muted-foreground truncate max-w-48 sm:max-w-xs">
                          {note.lessonTitle}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="text-muted-foreground hover:text-red-600 transition"
                        title="Delete note"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-foreground leading-relaxed pl-1 whitespace-pre-wrap">{note.text}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      </section>

      <aside className="h-fit overflow-hidden rounded-lg border border-border bg-card shadow-sm sticky top-24">
        <div className="border-b border-border p-4">
          <h2 className="font-semibold">{enrollment.course?.title}</h2>
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>{enrollment.status === "completed" ? "Completed" : "In Progress"}</span>
            <span className="font-semibold text-foreground">{enrollment.progressPercent}% complete</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${enrollment.progressPercent}%` }} />
          </div>
          {isCompleted ? (
            <Link
              to="/certificates"
              className="mt-3 flex h-8 items-center justify-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
            >
              <Award className="h-3.5 w-3.5" /> View Certificate
            </Link>
          ) : null}
        </div>
        <div className="grid divide-y divide-border max-h-[calc(100vh-250px)] overflow-y-auto">
          {(enrollment.course?.sections || []).map((section) => (
            <section key={section._id} className="p-3">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{section.title}</h3>
              <div className="grid gap-1">
                {(section.lessons || []).map((lesson) => {
                  const completed = completedIds.has(lesson._id);
                  const active = lesson._id === selectedLesson?._id;
                  return (
                    <button
                      key={lesson._id}
                      onClick={() => setSelectedLessonId(lesson._id)}
                      aria-current={active ? "step" : undefined}
                      className={`flex items-center gap-2 rounded-md p-2 text-left text-sm transition ${active ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted/60 text-muted-foreground hover:text-foreground"}`}
                    >
                      {completed ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />}
                      <span className="line-clamp-2 text-xs leading-relaxed">{lesson.title}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </aside>
    </main>
  );
}

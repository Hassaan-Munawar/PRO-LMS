import { zodResolver } from "@hookform/resolvers/zod";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Layers,
  Loader2,
  PlusCircle,
  TrendingUp,
  Users
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate } from "react-router-dom";
import { z } from "zod";
import { CurriculumBuilder } from "../components/CurriculumBuilder";
import {
  useAssignmentSubmissions,
  useCourseAssignments,
  useCreateAssignment,
  useCreateQuiz,
  useGradeAssignment
} from "../hooks/useActivities";
import { useCategories, useCreateCourse, useMyCourses, useUpdateCourse } from "../hooks/useCatalog";
import { useAuthStore } from "../store/authStore";

const videoSchema = z.object({
  url: z.string().url().or(z.literal("")),
  publicId: z.string().optional(),
  provider: z.enum(["cloudinary", "external", "local", "none"]).optional()
});

const resourceSchema = z.object({
  title: z.string().min(2, "Resource title is required").max(120),
  url: z.string().url("Enter a valid resource URL"),
  type: z.enum(["pdf", "link", "file"]).default("link")
});

const lessonSchema = z.object({
  title: z.string().min(2, "Lesson title is required").max(160),
  description: z.string().max(1000).optional(),
  durationMinutes: z.coerce.number().min(0),
  isPreview: z.boolean().default(false),
  video: videoSchema,
  resources: z.array(resourceSchema).max(20).default([])
});

const sectionSchema = z.object({
  title: z.string().min(2, "Section title is required").max(160),
  description: z.string().max(500).optional(),
  lessons: z.array(lessonSchema).min(1, "Add at least one lesson")
});

const courseSchema = z.object({
  title: z.string().min(3, "Title is required").max(180),
  subtitle: z.string().max(220).optional(),
  description: z.string().min(20, "Description must be at least 20 characters").max(10000),
  category: z.string().min(1, "Choose a category"),
  level: z.enum(["beginner", "intermediate", "advanced", "all-levels"]),
  language: z.string().min(2).max(12),
  price: z.coerce.number().min(0),
  currency: z.string().length(3),
  status: z.enum(["draft", "review", "published"]),
  outcomesText: z.string().optional(),
  requirementsText: z.string().optional(),
  tagsText: z.string().optional(),
  sections: z.array(sectionSchema).default([])
});

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function textList(value) {
  return (value || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function commaList(value) {
  return (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function Field({ label, error, children }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-foreground">
      {label}
      {children}
      {error ? <span className="text-xs font-medium text-red-600">{error}</span> : null}
    </label>
  );
}

export function InstructorDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [activeTab, setActiveTab] = useState("courses");
  const categoriesQuery = useCategories();
  const myCoursesQuery = useMyCourses();
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const createQuiz = useCreateQuiz();
  const createAssignment = useCreateAssignment();

  // Local form for quizzes
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [quizTitle, setQuizTitle] = useState("");
  const [quizDesc, setQuizDesc] = useState("");
  const [qPrompt, setQPrompt] = useState("");
  const [qOptions, setQOptions] = useState("Option 1, Option 2, Option 3, Option 4");
  const [qCorrect, setQCorrect] = useState("0");

  // Local form for assignments
  const [assignTitle, setAssignTitle] = useState("");
  const [assignInstructions, setAssignInstructions] = useState("");
  const [assignMaxScore, setAssignMaxScore] = useState(100);

  const form = useForm({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      description: "",
      category: "",
      level: "all-levels",
      language: "en",
      price: 0,
      currency: "USD",
      status: "draft",
      outcomesText: "",
      requirementsText: "",
      tagsText: "",
      sections: []
    }
  });

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!["instructor", "admin"].includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  const categories = categoriesQuery.data || [];
  const myCourses = myCoursesQuery.data?.courses || [];

  const totalEnrollments = myCourses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0);
  const publishedCount = myCourses.filter((c) => c.status === "published").length;

  function submitCourse(values) {
    createCourse.mutate(
      {
        title: values.title,
        subtitle: values.subtitle,
        description: values.description,
        category: values.category,
        level: values.level,
        language: values.language,
        price: values.price,
        currency: values.currency.toUpperCase(),
        status: values.status,
        outcomes: textList(values.outcomesText),
        requirements: textList(values.requirementsText),
        tags: commaList(values.tagsText),
        sections: values.sections.map((section, sectionIndex) => ({
          title: section.title,
          description: section.description,
          order: sectionIndex,
          lessons: section.lessons.map((lesson, lessonIndex) => ({
            title: lesson.title,
            slug: slugify(lesson.title),
            description: lesson.description,
            durationSeconds: Math.round(lesson.durationMinutes * 60),
            isPreview: lesson.isPreview,
            order: lessonIndex,
            video: lesson.video,
            resources: lesson.resources
          }))
        }))
      },
      {
        onSuccess: () => {
          form.reset();
          setActiveTab("courses");
        }
      }
    );
  }

  function handleCreateQuiz(e) {
    e.preventDefault();
    if (!selectedCourseId || !quizTitle.trim() || !qPrompt.trim()) return;

    const optionsList = qOptions
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const correctIdx = Number(qCorrect) || 0;

    createQuiz.mutate(
      {
        course: selectedCourseId,
        title: quizTitle.trim(),
        description: quizDesc.trim(),
        passingScore: 70,
        questions: [
          {
            prompt: qPrompt.trim(),
            type: "single-choice",
            options: optionsList.map((text, idx) => ({
              text,
              isCorrect: idx === correctIdx
            }))
          }
        ]
      },
      {
        onSuccess: () => {
          setQuizTitle("");
          setQuizDesc("");
          setQPrompt("");
        }
      }
    );
  }

  function handleCreateAssignment(e) {
    e.preventDefault();
    if (!selectedCourseId || !assignTitle.trim() || !assignInstructions.trim()) return;

    createAssignment.mutate(
      {
        course: selectedCourseId,
        title: assignTitle.trim(),
        instructions: assignInstructions.trim(),
        maxScore: Number(assignMaxScore) || 100
      },
      {
        onSuccess: () => {
          setAssignTitle("");
          setAssignInstructions("");
        }
      }
    );
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-primary">Creator Hub</p>
          <h1 className="text-2xl font-semibold text-foreground">Instructor Studio</h1>
        </div>
        <button
          onClick={() => setActiveTab("create")}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90"
        >
          <PlusCircle className="h-4 w-4" /> Create Course
        </button>
      </div>

      {/* Metric Cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">My Courses</span>
            <BookOpen className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold">{myCourses.length}</p>
          <p className="text-xs text-muted-foreground mt-1">{publishedCount} published live</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Students</span>
            <Users className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold">{totalEnrollments}</p>
          <p className="text-xs text-muted-foreground mt-1">Learners across all courses</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</span>
            <TrendingUp className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">Active</p>
          <p className="text-xs text-muted-foreground mt-1">Instructor profile verified</p>
        </div>
      </section>

      {/* Tabs */}
      <nav className="flex gap-2 border-b border-border pb-2 overflow-x-auto text-sm font-medium">
        {[
          { id: "courses", label: `My Courses (${myCourses.length})`, icon: BookOpen },
          { id: "create", label: "Create Course", icon: PlusCircle },
          { id: "activities", label: "Quizzes & Assignments", icon: ClipboardCheck },
          { id: "grading", label: "Grading & Submissions", icon: Award }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm transition shrink-0 ${
                active
                  ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Tab: Courses */}
      {activeTab === "courses" ? (
        <section className="grid gap-4">
          {myCoursesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading your courses...</p> : null}
          {myCourses.length === 0 && !myCoursesQuery.isLoading ? (
            <div className="rounded-lg border border-border bg-card p-8 text-center shadow-sm">
              <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
              <h2 className="font-semibold text-lg">No courses yet</h2>
              <p className="text-sm text-muted-foreground mt-1">Share your knowledge with millions by creating your first course.</p>
              <button
                onClick={() => setActiveTab("create")}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground"
              >
                <PlusCircle className="h-4 w-4" /> Start Teaching
              </button>
            </div>
          ) : null}

          <div className="grid gap-3">
            {myCourses.map((c) => (
              <article key={c._id} className="rounded-lg border border-border bg-card p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-base">{c.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {c.level} · {c.sections?.length || 0} sections · {c.enrollmentCount || 0} enrolled · {c.price === 0 ? "Free" : `$${c.price}`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                    c.status === "published"
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
                  }`}>
                    {c.status}
                  </span>
                  <button
                    onClick={() => updateCourse.mutate({ courseId: c._id, payload: { status: c.status === "published" ? "draft" : "published" } })}
                    className="h-8 rounded border border-border px-3 text-xs font-medium hover:bg-muted"
                  >
                    {c.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <Link
                    to={`/courses/${c.slug}`}
                    className="h-8 inline-flex items-center rounded bg-primary/10 px-3 text-xs font-semibold text-primary hover:bg-primary/20"
                  >
                    Preview
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* Tab: Create Course */}
      {activeTab === "create" ? (
        <section className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <form className="grid gap-4 rounded-lg border border-border bg-card p-5 shadow-sm" onSubmit={form.handleSubmit(submitCourse)}>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">New Course Information</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Title" error={form.formState.errors.title?.message}>
                <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" {...form.register("title")} />
              </Field>
              <Field label="Subtitle" error={form.formState.errors.subtitle?.message}>
                <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" {...form.register("subtitle")} />
              </Field>
            </div>

            <Field label="Description" error={form.formState.errors.description?.message}>
              <textarea className="min-h-28 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none ring-ring focus:ring-2" {...form.register("description")} />
            </Field>

            <div className="grid gap-4 md:grid-cols-4">
              <Field label="Category" error={form.formState.errors.category?.message}>
                <select className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" {...form.register("category")}>
                  <option value="">Choose category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Level" error={form.formState.errors.level?.message}>
                <select className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" {...form.register("level")}>
                  <option value="all-levels">All levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </Field>
              <Field label="Price (USD)" error={form.formState.errors.price?.message}>
                <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" type="number" min="0" step="1" {...form.register("price")} />
              </Field>
              <Field label="Status" error={form.formState.errors.status?.message}>
                <select className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" {...form.register("status")}>
                  <option value="draft">Draft</option>
                  <option value="review">Review</option>
                  <option value="published">Published</option>
                </select>
              </Field>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Learning Outcomes" error={form.formState.errors.outcomesText?.message}>
                <textarea className="min-h-24 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none ring-ring focus:ring-2" placeholder="One outcome per line" {...form.register("outcomesText")} />
              </Field>
              <Field label="Requirements" error={form.formState.errors.requirementsText?.message}>
                <textarea className="min-h-24 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none ring-ring focus:ring-2" placeholder="One requirement per line" {...form.register("requirementsText")} />
              </Field>
            </div>

            <Field label="Tags" error={form.formState.errors.tagsText?.message}>
              <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" placeholder="e.g. react, nodejs, webdev" {...form.register("tagsText")} />
            </Field>

            <CurriculumBuilder control={form.control} getValues={form.getValues} register={form.register} setValue={form.setValue} />

            <button
              className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
              disabled={createCourse.isPending || categories.length === 0}
            >
              {createCourse.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
              Publish / Save Course
            </button>
          </form>

          <aside className="h-fit rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-base font-semibold">Publishing Checklist</h2>
            <div className="mt-4 grid gap-3 text-xs text-muted-foreground leading-relaxed">
              <p>✓ Ensure you select an appropriate category and skill level.</p>
              <p>✓ Structure your curriculum into cohesive sections and video lessons.</p>
              <p>✓ Set free ($0) or priced with Stripe integration.</p>
              <p>✓ Courses published will immediately be available in the catalog.</p>
            </div>
          </aside>
        </section>
      ) : null}

      {/* Tab: Quizzes & Assignments */}
      {activeTab === "activities" ? (
        <section className="grid gap-6 md:grid-cols-2">
          {/* Quiz Creator */}
          <form onSubmit={handleCreateQuiz} className="rounded-lg border border-border bg-card p-5 shadow-sm grid gap-3 h-fit">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <ClipboardCheck className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-base">Add Course Quiz</h2>
            </div>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Target Course
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="h-9 rounded border border-border bg-background px-2 text-sm text-foreground"
                required
              >
                <option value="">Select course</option>
                {myCourses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Quiz Title
              <input
                type="text"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                placeholder="e.g. Module 1 Knowledge Check"
                className="h-9 rounded border border-border bg-background px-3 text-sm text-foreground"
                required
              />
            </label>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Question Prompt
              <input
                type="text"
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder="e.g. What is JSX?"
                className="h-9 rounded border border-border bg-background px-3 text-sm text-foreground"
                required
              />
            </label>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Options (comma-separated)
              <input
                type="text"
                value={qOptions}
                onChange={(e) => setQOptions(e.target.value)}
                className="h-9 rounded border border-border bg-background px-3 text-sm text-foreground"
                required
              />
            </label>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Correct Option Index (0 = 1st option)
              <input
                type="number"
                min="0"
                max="3"
                value={qCorrect}
                onChange={(e) => setQCorrect(e.target.value)}
                className="h-9 rounded border border-border bg-background px-3 text-sm text-foreground"
                required
              />
            </label>

            <button
              type="submit"
              disabled={createQuiz.isPending || !selectedCourseId || !quizTitle.trim()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50 mt-2"
            >
              {createQuiz.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlusCircle className="h-3.5 w-3.5" />}
              Create Quiz
            </button>
          </form>

          {/* Assignment Creator */}
          <form onSubmit={handleCreateAssignment} className="rounded-lg border border-border bg-card p-5 shadow-sm grid gap-3 h-fit">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <FileText className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-base">Add Assignment</h2>
            </div>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Target Course
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="h-9 rounded border border-border bg-background px-2 text-sm text-foreground"
                required
              >
                <option value="">Select course</option>
                {myCourses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Assignment Title
              <input
                type="text"
                value={assignTitle}
                onChange={(e) => setAssignTitle(e.target.value)}
                placeholder="e.g. Build a Responsive Portfolio"
                className="h-9 rounded border border-border bg-background px-3 text-sm text-foreground"
                required
              />
            </label>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Instructions
              <textarea
                value={assignInstructions}
                onChange={(e) => setAssignInstructions(e.target.value)}
                placeholder="Detailed instructions for students..."
                className="h-24 rounded border border-border bg-background px-3 py-2 text-sm text-foreground"
                required
              />
            </label>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Max Score Points
              <input
                type="number"
                min="10"
                value={assignMaxScore}
                onChange={(e) => setAssignMaxScore(e.target.value)}
                className="h-9 rounded border border-border bg-background px-3 text-sm text-foreground"
                required
              />
            </label>

            <button
              type="submit"
              disabled={createAssignment.isPending || !selectedCourseId || !assignTitle.trim()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50 mt-2"
            >
              {createAssignment.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlusCircle className="h-3.5 w-3.5" />}
              Create Assignment
            </button>
          </form>
        </section>
      ) : null}

      {/* Tab: Submissions & Grading */}
      {activeTab === "grading" ? (
        <SubmissionsGradingSection myCourses={myCourses} />
      ) : null}
    </main>
  );
}

function SubmissionsGradingSection({ myCourses }) {
  const [courseId, setCourseId] = useState(myCourses[0]?._id || "");
  const assignmentsQuery = useCourseAssignments(courseId);
  const assignments = assignmentsQuery.data || [];
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");

  useEffect(() => {
    if (assignments.length > 0 && !selectedAssignmentId) {
      setSelectedAssignmentId(assignments[0]._id);
    }
  }, [assignments, selectedAssignmentId]);

  const selectedAssignment = assignments.find((a) => a._id === selectedAssignmentId) || assignments[0];
  const submissionsQuery = useAssignmentSubmissions(selectedAssignment?._id);
  const submissions = submissionsQuery.data || [];
  const gradeMutation = useGradeAssignment();

  const [activeSubmissionId, setActiveSubmissionId] = useState("");
  const [scoreInput, setScoreInput] = useState(100);
  const [feedbackInput, setFeedbackInput] = useState("");

  function startGrading(sub) {
    setActiveSubmissionId(sub._id);
    setScoreInput(sub.score ?? (selectedAssignment?.maxScore || 100));
    setFeedbackInput(sub.feedback || "");
  }

  function handleSaveGrade(e) {
    e.preventDefault();
    if (!activeSubmissionId) return;
    gradeMutation.mutate(
      {
        submissionId: activeSubmissionId,
        score: Number(scoreInput),
        feedback: feedbackInput.trim()
      },
      {
        onSuccess: () => {
          setActiveSubmissionId("");
        }
      }
    );
  }

  return (
    <section className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 rounded-lg border border-border bg-card p-4 shadow-sm">
        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          Select Course
          <select
            value={courseId}
            onChange={(e) => {
              setCourseId(e.target.value);
              setSelectedAssignmentId("");
            }}
            className="h-10 rounded border border-border bg-background px-3 text-sm text-foreground"
          >
            {myCourses.map((c) => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          Select Assignment
          <select
            value={selectedAssignmentId}
            onChange={(e) => setSelectedAssignmentId(e.target.value)}
            disabled={assignments.length === 0}
            className="h-10 rounded border border-border bg-background px-3 text-sm text-foreground disabled:opacity-50"
          >
            {assignments.length === 0 ? (
              <option>No assignments for this course</option>
            ) : (
              assignments.map((a) => (
                <option key={a._id} value={a._id}>{a.title} (Max {a.maxScore} pts)</option>
              ))
            )}
          </select>
        </label>
      </div>

      {selectedAssignment ? (
        <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <h3 className="font-semibold text-base">{selectedAssignment.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{selectedAssignment.instructions}</p>
            </div>
            <span className="rounded bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
              Max Score: {selectedAssignment.maxScore} pts
            </span>
          </div>

          <div className="mt-4 grid gap-4">
            <h4 className="text-sm font-semibold text-muted-foreground">
              Student Submissions ({submissions.length})
            </h4>

            {submissionsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading submissions...</p> : null}

            {!submissionsQuery.isLoading && submissions.length === 0 ? (
              <div className="rounded border border-dashed border-border p-8 text-center text-muted-foreground text-sm">
                No submissions received for this assignment yet.
              </div>
            ) : null}

            {submissions.map((sub) => {
              const isGradingThis = activeSubmissionId === sub._id;
              const isGraded = sub.status === "graded";

              return (
                <article key={sub._id} className="rounded-lg border border-border bg-background p-4 shadow-sm grid gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs uppercase">
                        {sub.student?.name?.[0] || "S"}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{sub.student?.name || "Student"}</p>
                        <p className="text-xs text-muted-foreground">{sub.student?.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {new Date(sub.submittedAt).toLocaleDateString()}
                      </span>
                      {isGraded ? (
                        <span className="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-semibold">
                          Graded: {sub.score} / {selectedAssignment.maxScore}
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 px-2.5 py-0.5 text-xs font-semibold">
                          Needs Grading
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded border border-border/80 bg-muted/30 p-3 text-xs font-mono whitespace-pre-wrap text-foreground">
                    {sub.body}
                  </div>

                  {isGraded && !isGradingThis ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded bg-emerald-500/10 p-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                      <div>
                        <span className="font-semibold">Instructor Feedback: </span>
                        <span>{sub.feedback || "No feedback recorded."}</span>
                      </div>
                      <button
                        onClick={() => startGrading(sub)}
                        className="font-medium underline hover:text-emerald-700"
                      >
                        Edit Grade
                      </button>
                    </div>
                  ) : null}

                  {isGradingThis ? (
                    <form onSubmit={handleSaveGrade} className="rounded-lg border border-primary/30 bg-card p-4 grid gap-3 shadow-sm">
                      <h5 className="font-semibold text-xs text-primary uppercase tracking-wide">Evaluate Submission</h5>
                      <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
                        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
                          Score (Max {selectedAssignment.maxScore})
                          <input
                            type="number"
                            min="0"
                            max={selectedAssignment.maxScore}
                            value={scoreInput}
                            onChange={(e) => setScoreInput(e.target.value)}
                            className="h-9 rounded border border-border bg-background px-3 text-sm font-semibold"
                            required
                          />
                        </label>
                        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
                          Instructor Feedback & Advice
                          <input
                            type="text"
                            value={feedbackInput}
                            onChange={(e) => setFeedbackInput(e.target.value)}
                            placeholder="Constructive feedback for the student..."
                            className="h-9 rounded border border-border bg-background px-3 text-sm"
                          />
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          disabled={gradeMutation.isPending}
                          className="inline-flex h-8 items-center gap-1.5 rounded bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50"
                        >
                          {gradeMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
                          Save Evaluation
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveSubmissionId("")}
                          className="inline-flex h-8 items-center rounded border border-border px-3 text-xs font-medium hover:bg-muted"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : !isGraded ? (
                    <div>
                      <button
                        onClick={() => startGrading(sub)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90"
                      >
                        <Award className="h-3.5 w-3.5" /> Grade Submission
                      </button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}

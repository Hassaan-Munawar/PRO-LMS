import { CheckCircle2, ClipboardCheck, FileText, Loader2, Send, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  useCourseAssignments,
  useCourseQuizzes,
  useMyAssignmentSubmission,
  useQuiz,
  useSubmitAssignment,
  useSubmitQuiz
} from "../hooks/useActivities";
import { useEnrollments } from "../hooks/useLearning";
import { useAuthStore } from "../store/authStore";

function courseIdFromEnrollment(enrollment) {
  return enrollment.course?._id || enrollment.course;
}

function QuizPanel({ quizId }) {
  const quizQuery = useQuiz(quizId);
  const submitQuiz = useSubmitQuiz();
  const [answers, setAnswers] = useState({});
  const quiz = quizQuery.data;

  function toggleAnswer(question, optionId) {
    setAnswers((current) => {
      const existing = current[question._id] || [];
      const next =
        question.type === "multiple-choice"
          ? existing.includes(optionId)
            ? existing.filter((id) => id !== optionId)
            : [...existing, optionId]
          : [optionId];
      return { ...current, [question._id]: next };
    });
  }

  function submit(event) {
    event.preventDefault();
    submitQuiz.mutate({
      quizId,
      answers: Object.entries(answers).map(([questionId, optionIds]) => ({ questionId, optionIds }))
    });
  }

  if (!quizId) {
    return null;
  }

  if (quizQuery.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading quiz...</p>;
  }

  if (quizQuery.isError) {
    return <p className="text-sm font-medium text-red-600">{quizQuery.error.message}</p>;
  }

  return (
    <form className="grid gap-4 rounded-lg border border-border bg-card p-4 shadow-sm" onSubmit={submit}>
      <div>
        <h2 className="font-semibold">{quiz.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{quiz.description}</p>
      </div>
      {(quiz.questions || []).map((question) => (
        <fieldset key={question._id} className="grid gap-2 rounded-md border border-border bg-background p-3">
          <legend className="px-1 text-sm font-semibold">{question.prompt}</legend>
          {question.options.map((option) => (
            <label key={option._id} className="flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type={question.type === "multiple-choice" ? "checkbox" : "radio"}
                name={question._id}
                checked={(answers[question._id] || []).includes(option._id)}
                onChange={() => toggleAnswer(question, option._id)}
              />
              {option.text}
            </label>
          ))}
        </fieldset>
      ))}
      <button className="inline-flex h-10 w-fit items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60" disabled={submitQuiz.isPending}>
        {submitQuiz.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trophy className="h-4 w-4" />}
        Submit quiz
      </button>
      {submitQuiz.data ? (
        <section className="rounded-md bg-muted p-3 text-sm">
          <p className="font-semibold">Score: {submitQuiz.data.scorePercent}%</p>
          <p className="text-muted-foreground">{submitQuiz.data.passed ? "Passed" : "Keep practicing"}</p>
        </section>
      ) : null}
    </form>
  );
}

function AssignmentCard({ assignment }) {
  const submitAssignment = useSubmitAssignment();
  const submissionQuery = useMyAssignmentSubmission(assignment._id);
  const submission = submissionQuery.data;
  const [body, setBody] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (submission?.body && !body) {
      setBody(submission.body);
    }
  }, [submission]);

  function submit(event) {
    event.preventDefault();
    submitAssignment.mutate({ assignmentId: assignment._id, body }, {
      onSuccess: () => setIsEditing(false)
    });
  }

  const isGraded = submission?.status === "graded";
  const isSubmitted = submission?.status === "submitted";

  return (
    <article className="grid gap-3 rounded-lg border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-foreground">{assignment.title}</h2>
            {isGraded ? (
              <span className="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-semibold">
                Score: {submission.score} / {assignment.maxScore}
              </span>
            ) : isSubmitted ? (
              <span className="rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 px-2.5 py-0.5 text-xs font-semibold">
                Submitted · Pending Review
              </span>
            ) : (
              <span className="rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-2.5 py-0.5 text-xs font-semibold">
                Max {assignment.maxScore} pts
              </span>
            )}
          </div>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{assignment.instructions}</p>
        </div>
      </div>

      {isGraded ? (
        <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-900 dark:text-emerald-200">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm">Instructor Evaluation</span>
            <span className="text-xs text-emerald-700 dark:text-emerald-400">
              Graded {submission.gradedAt ? new Date(submission.gradedAt).toLocaleDateString() : ""}
            </span>
          </div>
          {submission.feedback ? (
            <p className="mt-2 text-sm italic bg-background/60 p-2.5 rounded border border-emerald-500/20 text-foreground">
              "{submission.feedback}"
            </p>
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">Good work on completing this assignment.</p>
          )}
          <div className="mt-3 text-xs">
            <span className="font-medium text-muted-foreground">Your Submission:</span>
            <p className="mt-1 rounded bg-background/50 p-2 text-foreground font-mono whitespace-pre-wrap">{submission.body}</p>
          </div>
        </div>
      ) : isSubmitted && !isEditing ? (
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Submitted on {new Date(submission.submittedAt).toLocaleString()}
            </span>
            <button
              onClick={() => {
                setBody(submission.body);
                setIsEditing(true);
              }}
              className="text-xs font-medium text-primary hover:underline"
            >
              Edit Submission
            </button>
          </div>
          <p className="mt-2 text-sm font-mono whitespace-pre-wrap bg-background p-2.5 rounded border border-border">
            {submission.body}
          </p>
        </div>
      ) : (
        <form className="grid gap-3" onSubmit={submit}>
          <textarea
            className="min-h-24 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none ring-ring focus:ring-2 font-mono"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Type your assignment submission or answers here..."
          />
          <div className="flex items-center gap-2">
            <button
              className="inline-flex h-9 w-fit items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
              disabled={submitAssignment.isPending || body.trim().length === 0}
            >
              {submitAssignment.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {isEditing ? "Update Submission" : "Submit Assignment"}
            </button>
            {isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      )}
    </article>
  );
}

export function ActivitiesPage() {
  const user = useAuthStore((state) => state.user);
  const enrollmentsQuery = useEnrollments();
  const [courseId, setCourseId] = useState("");
  const [selectedQuizId, setSelectedQuizId] = useState("");
  const quizzesQuery = useCourseQuizzes(courseId);
  const assignmentsQuery = useCourseAssignments(courseId);
  const enrollments = enrollmentsQuery.data?.enrollments || [];

  useEffect(() => {
    if (!courseId && enrollments.length > 0) {
      setCourseId(courseIdFromEnrollment(enrollments[0]));
    }
  }, [courseId, enrollments]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const quizzes = quizzesQuery.data || [];
  const assignments = assignmentsQuery.data || [];

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Learning checks</p>
        <h1 className="text-2xl font-semibold text-foreground">Quizzes & Assignments</h1>
      </div>

      <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <label className="grid gap-2 text-sm font-medium md:max-w-sm">
          Course
          <select className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" value={courseId} onChange={(event) => setCourseId(event.target.value)}>
            {enrollments.map((enrollment) => (
              <option key={enrollment._id} value={courseIdFromEnrollment(enrollment)}>
                {enrollment.course?.title || "Course"}
              </option>
            ))}
          </select>
        </label>
      </section>

      {!enrollmentsQuery.isLoading && enrollments.length === 0 ? (
        <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="font-semibold">No enrolled courses</h2>
          <p className="mt-2 text-sm text-muted-foreground">Enroll in a course to access quizzes and assignments.</p>
        </section>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <aside className="grid h-fit gap-4">
          <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Quizzes</h2>
            </div>
            <div className="mt-3 grid gap-2">
              {quizzesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading quizzes...</p> : null}
              {quizzes.map((quiz) => (
                <button key={quiz._id} className="rounded-md border border-border bg-background p-3 text-left text-sm font-medium hover:bg-muted" onClick={() => setSelectedQuizId(quiz._id)}>
                  {quiz.title}
                </button>
              ))}
              {!quizzesQuery.isLoading && courseId && quizzes.length === 0 ? <p className="text-sm text-muted-foreground">No published quizzes.</p> : null}
            </div>
          </section>
        </aside>

        <section className="grid gap-4">
          <QuizPanel quizId={selectedQuizId} />

          <section className="grid gap-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Assignments</h2>
            </div>
            {assignmentsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading assignments...</p> : null}
            {assignments.map((assignment) => (
              <AssignmentCard key={assignment._id} assignment={assignment} />
            ))}
            {!assignmentsQuery.isLoading && courseId && assignments.length === 0 ? (
              <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
                <h3 className="font-semibold">No assignments</h3>
                <p className="mt-2 text-sm text-muted-foreground">Published assignments for this course will appear here.</p>
              </section>
            ) : null}
          </section>
        </section>
      </section>
    </main>
  );
}

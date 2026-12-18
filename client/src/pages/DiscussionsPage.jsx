import { Loader2, MessageSquarePlus, MessagesSquare, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useCourseDiscussions, useCreateDiscussion, useReplyDiscussion } from "../hooks/useDiscussions";
import { useEnrollments } from "../hooks/useLearning";
import { useAuthStore } from "../store/authStore";
import { getSocket } from "../lib/socket";

function courseIdFromEnrollment(enrollment) {
  return enrollment.course?._id || enrollment.course;
}

export function DiscussionsPage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const enrollmentsQuery = useEnrollments();
  const [courseId, setCourseId] = useState("");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [replyBodies, setReplyBodies] = useState({});
  const discussionsQuery = useCourseDiscussions(courseId, search);
  const createDiscussion = useCreateDiscussion();
  const replyDiscussion = useReplyDiscussion();

  const enrollments = enrollmentsQuery.data?.enrollments || [];

  useEffect(() => {
    if (!courseId && enrollments.length > 0) {
      setCourseId(courseIdFromEnrollment(enrollments[0]));
    }
  }, [courseId, enrollments]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !courseId) return;

    const joinCourseRoom = () => socket.emit("course:join", courseId);
    joinCourseRoom();

    function handleCourseDiscussionEvent(payload) {
      if (!payload?.courseId || String(payload.courseId) === String(courseId)) {
        queryClient.invalidateQueries({ queryKey: ["discussions", courseId] });
      }
    }

    socket.on("connect", joinCourseRoom);
    socket.on("discussion:new", handleCourseDiscussionEvent);
    socket.on("discussion:reply", handleCourseDiscussionEvent);

    return () => {
      socket.emit("course:leave", courseId);
      socket.off("connect", joinCourseRoom);
      socket.off("discussion:new", handleCourseDiscussionEvent);
      socket.off("discussion:reply", handleCourseDiscussionEvent);
    };
  }, [courseId, queryClient]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  function submitDiscussion(event) {
    event.preventDefault();

    createDiscussion.mutate(
      { courseId, title, body },
      {
        onSuccess() {
          setTitle("");
          setBody("");
        }
      }
    );
  }

  function submitReply(event, discussionId) {
    event.preventDefault();
    const replyBody = replyBodies[discussionId] || "";

    replyDiscussion.mutate(
      { discussionId, body: replyBody },
      {
        onSuccess() {
          setReplyBodies((current) => ({ ...current, [discussionId]: "" }));
        }
      }
    );
  }

  const discussions = discussionsQuery.data?.discussions || [];

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Course community</p>
        <h1 className="text-2xl font-semibold text-foreground">Discussions</h1>
      </div>

      <section className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-[260px_1fr]">
        <label className="grid gap-1 text-sm font-medium">
          Course
          <select
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
            value={courseId}
            onChange={(event) => setCourseId(event.target.value)}
          >
            {enrollments.map((enrollment) => (
              <option key={enrollment._id} value={courseIdFromEnrollment(enrollment)}>
                {enrollment.course?.title || "Course"}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Search
          <input
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search threads"
          />
        </label>
      </section>

      {enrollmentsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading enrolled courses...</p> : null}
      {!enrollmentsQuery.isLoading && enrollments.length === 0 ? (
        <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <MessagesSquare className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">No course discussions yet</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Enroll in a course to join its discussion forum.</p>
        </section>
      ) : null}

      {courseId ? (
        <form className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm" onSubmit={submitDiscussion}>
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Start a Thread</h2>
          </div>
          <input
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Thread title"
            required
          />
          <textarea
            className="min-h-24 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none ring-ring focus:ring-2"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Ask a question or share a thought"
            required
          />
          <button className="inline-flex h-10 w-fit items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60" disabled={createDiscussion.isPending}>
            {createDiscussion.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Post discussion
          </button>
        </form>
      ) : null}

      <section className="grid gap-4">
        {discussionsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading discussions...</p> : null}
        {discussionsQuery.isError ? <p className="text-sm font-medium text-red-600">{discussionsQuery.error.message}</p> : null}
        {!discussionsQuery.isLoading && courseId && discussions.length === 0 ? (
          <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h2 className="font-semibold">No threads found</h2>
            <p className="mt-2 text-sm text-muted-foreground">Start the first discussion for this course.</p>
          </section>
        ) : null}
        {discussions.map((discussion) => (
          <article key={discussion._id} className="grid gap-4 rounded-lg border border-border bg-card p-4 shadow-sm">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">{discussion.title}</h2>
                {discussion.isPinned ? <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">Pinned</span> : null}
                {discussion.isLocked ? <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">Locked</span> : null}
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{discussion.body}</p>
              <p className="mt-2 text-xs text-muted-foreground">By {discussion.author?.name || "Learner"}</p>
            </div>

            <div className="grid gap-2 border-l border-border pl-3">
              {(discussion.replies || []).map((reply) => (
                <div key={reply._id} className="rounded-md bg-background p-3">
                  <p className="text-sm leading-6 text-muted-foreground">{reply.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{reply.author?.name || "Learner"}</p>
                </div>
              ))}
            </div>

            {!discussion.isLocked ? (
              <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(event) => submitReply(event, discussion._id)}>
                <input
                  className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
                  value={replyBodies[discussion._id] || ""}
                  onChange={(event) => setReplyBodies((current) => ({ ...current, [discussion._id]: event.target.value }))}
                  placeholder="Write a reply"
                  required
                />
                <button className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border px-4 text-sm font-medium hover:bg-muted disabled:opacity-60" disabled={replyDiscussion.isPending}>
                  {replyDiscussion.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Reply
                </button>
              </form>
            ) : null}
          </article>
        ))}
      </section>
    </main>
  );
}

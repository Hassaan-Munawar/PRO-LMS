import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Lock,
  MessageSquarePlus,
  MessagesSquare,
  Pin,
  Search,
  Send,
  Unlock
} from "lucide-react";
import {
  useCourseDiscussions,
  useCreateDiscussion,
  useModerateDiscussion,
  useReplyDiscussion
} from "../hooks/useDiscussions";
import { getSocket } from "../lib/socket";

function RoleBadge({ role }) {
  if (!role || role === "student") return null;
  const style =
    role === "admin"
      ? "bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300"
      : "bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300";

  return (
    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${style}`}>
      {role}
    </span>
  );
}

export function CourseDiscussionsPanel({
  courseId,
  lessonId = "",
  externalSearch,
  showSearch = false,
  canModerate = false,
  heading = "Course Discussions"
}) {
  const queryClient = useQueryClient();
  const [localSearch, setLocalSearch] = useState("");
  const [page, setPage] = useState(1);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [replyBodies, setReplyBodies] = useState({});

  const search = externalSearch !== undefined ? externalSearch : localSearch;
  const discussionsQuery = useCourseDiscussions(courseId, search, page);
  const createDiscussion = useCreateDiscussion();
  const replyDiscussion = useReplyDiscussion();
  const moderateDiscussion = useModerateDiscussion();

  useEffect(() => {
    setPage(1);
  }, [courseId, search]);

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

  if (!courseId) return null;

  const discussions = discussionsQuery.data?.discussions || [];
  const meta = discussionsQuery.data?.meta;

  function submitDiscussion(event) {
    event.preventDefault();
    const payload = { courseId, title: title.trim(), body: body.trim() };
    if (lessonId) {
      payload.lessonId = lessonId;
    }

    createDiscussion.mutate(payload, {
      onSuccess() {
        setTitle("");
        setBody("");
      }
    });
  }

  function submitReply(event, discussionId) {
    event.preventDefault();
    const replyBody = (replyBodies[discussionId] || "").trim();
    if (!replyBody) return;

    replyDiscussion.mutate(
      { discussionId, body: replyBody },
      {
        onSuccess() {
          setReplyBodies((current) => ({ ...current, [discussionId]: "" }));
        }
      }
    );
  }

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessagesSquare className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">{heading}</h2>
        </div>
        <span className="text-sm text-muted-foreground">
          {meta?.total ?? discussions.length} thread{(meta?.total ?? discussions.length) === 1 ? "" : "s"}
        </span>
      </div>

      {showSearch ? (
        <label className="relative block">
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
          <input
            className="h-10 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none ring-ring focus:ring-2"
            value={localSearch}
            onChange={(event) => setLocalSearch(event.target.value)}
            placeholder="Search course threads..."
          />
        </label>
      ) : null}

      <form className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm" onSubmit={submitDiscussion}>
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Start a Thread</h3>
        </div>
        <input
          className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Thread title"
          minLength={3}
          maxLength={180}
          required
        />
        <textarea
          className="min-h-20 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none ring-ring focus:ring-2"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Ask a question or share a thought with everyone enrolled in this course..."
          minLength={2}
          maxLength={10000}
          required
        />
        <button
          className="inline-flex h-9 w-fit items-center gap-2 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-60"
          disabled={createDiscussion.isPending}
        >
          {createDiscussion.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          Post thread
        </button>
      </form>

      {discussionsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading threads...</p> : null}
      {discussionsQuery.isError ? <p className="text-sm font-medium text-red-600">{discussionsQuery.error.message}</p> : null}

      {!discussionsQuery.isLoading && !discussionsQuery.isError && discussions.length === 0 ? (
        <section className="rounded-lg border border-border bg-card p-6 text-center shadow-sm">
          <h3 className="font-semibold">No threads found</h3>
          <p className="mt-1 text-sm text-muted-foreground">Start the first discussion thread for this course.</p>
        </section>
      ) : null}

      <div className="grid gap-4">
        {discussions.map((discussion) => (
          <article key={discussion._id} className="grid gap-4 rounded-lg border border-border bg-card p-4 shadow-sm">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-foreground">{discussion.title}</h3>
                  {discussion.isPinned ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                      <Pin className="h-3 w-3" /> Pinned
                    </span>
                  ) : null}
                  {discussion.isLocked ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                      <Lock className="h-3 w-3" /> Locked
                    </span>
                  ) : null}
                </div>

                {canModerate ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={moderateDiscussion.isPending}
                      onClick={() =>
                        moderateDiscussion.mutate({
                          discussionId: discussion._id,
                          isPinned: !discussion.isPinned
                        })
                      }
                      className="inline-flex h-7 items-center gap-1 rounded border border-border px-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Pin className="h-3 w-3" />
                      {discussion.isPinned ? "Unpin" : "Pin"}
                    </button>
                    <button
                      type="button"
                      disabled={moderateDiscussion.isPending}
                      onClick={() =>
                        moderateDiscussion.mutate({
                          discussionId: discussion._id,
                          isLocked: !discussion.isLocked
                        })
                      }
                      className="inline-flex h-7 items-center gap-1 rounded border border-border px-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      {discussion.isLocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                      {discussion.isLocked ? "Unlock" : "Lock"}
                    </button>
                  </div>
                ) : null}
              </div>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{discussion.body}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{discussion.author?.name || "Learner"}</span>
                <RoleBadge role={discussion.author?.role} />
                <span>·</span>
                <span>{new Date(discussion.createdAt || discussion.lastActivityAt).toLocaleDateString()}</span>
                <span>·</span>
                <span>{(discussion.replies || []).length} {(discussion.replies || []).length === 1 ? "reply" : "replies"}</span>
              </div>
            </div>

            {(discussion.replies || []).length > 0 ? (
              <div className="grid gap-2 border-l-2 border-border pl-3">
                {discussion.replies.map((reply) => (
                  <div key={reply._id} className="rounded-md bg-muted/40 p-3">
                    <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">{reply.body}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{reply.author?.name || "Learner"}</span>
                      <RoleBadge role={reply.author?.role} />
                      {reply.createdAt ? (
                        <>
                          <span>·</span>
                          <span>{new Date(reply.createdAt).toLocaleDateString()}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {!discussion.isLocked ? (
              <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(event) => submitReply(event, discussion._id)}>
                <input
                  className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
                  value={replyBodies[discussion._id] || ""}
                  onChange={(event) => setReplyBodies((current) => ({ ...current, [discussion._id]: event.target.value }))}
                  placeholder="Write a reply..."
                  required
                />
                <button
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-border px-3 text-xs font-semibold hover:bg-muted disabled:opacity-60"
                  disabled={replyDiscussion.isPending}
                >
                  {replyDiscussion.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                  Reply
                </button>
              </form>
            ) : null}
          </article>
        ))}
      </div>

      {meta?.pages > 1 ? (
        <nav aria-label="Discussions pagination" className="flex items-center justify-between border-t border-border pt-4 text-xs">
          <span className="text-muted-foreground">
            Page {meta.page} of {meta.pages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={meta.page <= 1}
              className="inline-flex h-8 items-center gap-1 rounded border border-border px-2.5 font-medium hover:bg-muted disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(meta.pages, p + 1))}
              disabled={meta.page >= meta.pages}
              className="inline-flex h-8 items-center gap-1 rounded border border-border px-2.5 font-medium hover:bg-muted disabled:opacity-50"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </nav>
      ) : null}
    </section>
  );
}

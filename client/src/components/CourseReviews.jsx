import { Loader2, Star } from "lucide-react";
import { useState } from "react";
import { useCourseReviews, useSaveReview } from "../hooks/useReviews";

function Stars({ rating, interactive = false, onChange }) {
  return <div className="inline-flex items-center gap-1">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" disabled={!interactive} onClick={() => onChange?.(value)} aria-label={`${value} star${value === 1 ? "" : "s"}`} className={interactive ? "rounded p-0.5 hover:scale-110 disabled:hover:scale-100" : "cursor-default"}><Star className={`h-4 w-4 ${value <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} /></button>)}</div>;
}

export function CourseReviews({ courseId, canReview }) {
  const reviewsQuery = useCourseReviews(courseId);
  const saveReview = useSaveReview(courseId);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const reviews = reviewsQuery.data?.reviews || [];

  function submit(event) {
    event.preventDefault();
    saveReview.mutate({ courseId, rating, title: title.trim(), comment: comment.trim() }, { onSuccess: () => { setTitle(""); setComment(""); } });
  }

  return <section className="grid gap-4">
    <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Student Reviews</h2><span className="text-sm text-muted-foreground">{reviewsQuery.data?.meta?.total || reviews.length} reviews</span></div>
    {canReview ? <form className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm" onSubmit={submit}><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold">Leave a review</h3><p className="mt-1 text-sm text-muted-foreground">Your review can help other learners choose confidently.</p></div><Stars rating={rating} interactive onChange={setRating} /></div><input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="Review title (optional)" /><textarea className="min-h-24 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none ring-ring focus:ring-2" value={comment} onChange={(event) => setComment(event.target.value)} maxLength={2000} placeholder="Share your learning experience (optional)" /><button disabled={saveReview.isPending} className="inline-flex h-9 w-fit items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground disabled:opacity-60">{saveReview.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}Save review</button></form> : null}
    {reviewsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading reviews...</p> : null}
    {reviewsQuery.isError ? <p className="text-sm font-medium text-red-600">{reviewsQuery.error.message}</p> : null}
    {!reviewsQuery.isLoading && reviews.length === 0 ? <section className="rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground shadow-sm">No reviews yet. Be the first learner to share feedback.</section> : null}
    <div className="grid gap-3">{reviews.map((review) => <article key={review._id} className="rounded-lg border border-border bg-card p-4 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{review.title || "Course review"}</h3><p className="mt-1 text-sm text-muted-foreground">{review.student?.name || "Learner"}</p></div><Stars rating={review.rating} /></div>{review.comment ? <p className="mt-3 text-sm leading-6 text-muted-foreground">{review.comment}</p> : null}</article>)}</div>
  </section>;
}

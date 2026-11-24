import { BookOpen, Heart, Loader2, PlayCircle, ShoppingCart, Star } from "lucide-react";
import { useParams } from "react-router-dom";
import { useCourse } from "../hooks/useCatalog";
import { useAddToCart, useAddToWishlist, useEnroll } from "../hooks/useCommerce";
import { useAuthStore } from "../store/authStore";
import { CourseReviews } from "../components/CourseReviews";
import { useEnrollments } from "../hooks/useLearning";

function ActionButton({ children, icon: Icon, loading, disabled, ...props }) {
  return (
    <button
      className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
      disabled={loading || disabled}
      aria-busy={loading || undefined}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function CourseDetailPage() {
  const { slug } = useParams();
  const user = useAuthStore((state) => state.user);
  const courseQuery = useCourse(slug);
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const enroll = useEnroll();
  const enrollmentsQuery = useEnrollments("", user?.role === "student" || user?.role === "admin");
  const course = courseQuery.data;
  const needsAuth = !user;
  const hasEnrollment = (enrollmentsQuery.data?.enrollments || []).some((enrollment) => (enrollment.course?._id || enrollment.course) === course?._id);
  const canReview = user?.role === "admin" || (user?.role === "student" && hasEnrollment);

  if (courseQuery.isLoading) {
    return <main className="mx-auto max-w-7xl px-4 py-8 text-sm text-muted-foreground">Loading course...</main>;
  }

  if (courseQuery.isError) {
    return <main className="mx-auto max-w-7xl px-4 py-8 text-sm font-medium text-red-600">{courseQuery.error.message}</main>;
  }

  if (!course) {
    return null;
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
      <section className="grid gap-6">
        <div className="grid gap-3">
          <p className="text-sm font-medium text-primary">{course.category?.name || "Course"}</p>
          <h1 className="text-3xl font-semibold text-foreground">{course.title}</h1>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">{course.subtitle || course.description}</p>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Star className="h-4 w-4 text-amber-500" />
              {course.ratingAverage?.toFixed?.(1) || "0.0"} ({course.ratingCount || 0})
            </span>
            <span>{course.level}</span>
            <span>{course.language?.toUpperCase()}</span>
            <span>{course.enrollmentCount || 0} learners</span>
          </div>
        </div>

        <section className="grid gap-3 rounded-lg border border-border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-semibold">What you will learn</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {(course.outcomes || []).map((outcome) => (
              <p key={outcome} className="text-sm leading-6 text-muted-foreground">
                {outcome}
              </p>
            ))}
          </div>
        </section>

        <section className="grid gap-3">
          <h2 className="text-lg font-semibold">Course Content</h2>
          {(course.sections || []).map((section) => (
            <details key={section._id} className="rounded-lg border border-border bg-card p-4 shadow-sm">
              <summary className="cursor-pointer text-sm font-semibold">{section.title}</summary>
              <div className="mt-3 grid gap-2">
                {(section.lessons || []).map((lesson) => (
                  <div key={lesson._id} className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <PlayCircle className="h-4 w-4" />
                      {lesson.title}
                    </span>
                    <span>{Math.ceil((lesson.durationSeconds || 0) / 60)} min</span>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </section>

        <CourseReviews courseId={course._id} canReview={canReview} />
      </section>

      <aside className="h-fit rounded-lg border border-border bg-card p-4 shadow-sm">
        <div className="aspect-video overflow-hidden rounded-md bg-muted">
          {course.thumbnail?.url ? (
            <img src={course.thumbnail.url} alt={`${course.title} course thumbnail`} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <BookOpen className="h-10 w-10" />
            </div>
          )}
        </div>
        <div className="mt-4 grid gap-3">
          <p className="text-2xl font-semibold">{course.price === 0 ? "Free" : `${course.currency} ${course.price}`}</p>
          <ActionButton icon={ShoppingCart} loading={addToCart.isPending} disabled={needsAuth} onClick={() => addToCart.mutate(course._id)}>
            Add to cart
          </ActionButton>
          <ActionButton icon={Heart} loading={addToWishlist.isPending} disabled={needsAuth} onClick={() => addToWishlist.mutate(course._id)}>
            Wishlist
          </ActionButton>
          {course.price === 0 ? (
            <ActionButton icon={BookOpen} loading={enroll.isPending} disabled={needsAuth} onClick={() => enroll.mutate(course._id)}>
              Enroll free
            </ActionButton>
          ) : null}
          {needsAuth ? <p className="text-xs text-muted-foreground">Sign in to enroll, save, or add this course to cart.</p> : null}
        </div>
      </aside>
    </main>
  );
}

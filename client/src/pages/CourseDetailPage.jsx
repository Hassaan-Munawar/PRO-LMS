import { Award, BookOpen, CheckCircle2, ClipboardCheck, Heart, Loader2, MessageCircle, MessagesSquare, PlayCircle, ShoppingCart, Star, UserCheck } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useCourse } from "../hooks/useCatalog";
import { useAddToCart, useAddToWishlist, useEnroll } from "../hooks/useCommerce";
import { useCreateConversation } from "../hooks/useMessages";
import { useAuthStore } from "../store/authStore";
import { CourseDiscussionsPanel } from "../components/CourseDiscussionsPanel";
import { CourseReviews } from "../components/CourseReviews";
import { useEnrollments } from "../hooks/useLearning";

function ActionButton({ children, icon: Icon, loading, disabled, className = "", ...props }) {
  return (
    <button
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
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
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const courseQuery = useCourse(slug);
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const enroll = useEnroll();
  const createConversation = useCreateConversation();
  const enrollmentsQuery = useEnrollments("", Boolean(user));
  const course = courseQuery.data;
  const needsAuth = !user;

  const matchingEnrollment = (enrollmentsQuery.data?.enrollments || []).find(
    (enrollment) => (enrollment.course?._id || enrollment.course) === course?._id
  );
  const hasEnrollment = Boolean(matchingEnrollment);
  const isInstructorOwner = Boolean(
    user && (user.role === "instructor" || user.role === "admin") &&
    (course?.instructor?._id === user._id || course?.instructor === user._id)
  );
  const canReview = user?.role === "admin" || (user?.role === "student" && hasEnrollment);

  function handleBuyNow() {
    addToCart.mutate(course._id, {
      onSuccess: () => {
        navigate("/cart");
      }
    });
  }

  function handleMessageInstructor() {
    const instructorId = course?.instructor?._id || course?.instructor;
    if (!instructorId) return;
    createConversation.mutate(
      { participantIds: [instructorId], course: course._id, type: "direct" },
      {
        onSuccess: (conversation) => {
          navigate(`/messages?conversationId=${conversation._id}`);
        }
      }
    );
  }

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
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              {course.category?.name || "Course"}
            </span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs font-medium text-muted-foreground">
              By {course.instructor?.name || "PROLMS Instructor"}
            </span>
          </div>
          <h1 className="text-3xl font-semibold text-foreground">{course.title}</h1>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">{course.subtitle || course.description}</p>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Star className="h-4 w-4 text-amber-500" />
              {course.ratingAverage?.toFixed?.(1) || "0.0"} ({course.ratingCount || 0})
            </span>
            <span>·</span>
            <span className="capitalize">{course.level}</span>
            <span>·</span>
            <span>{course.language?.toUpperCase()}</span>
            <span>·</span>
            <span>{course.enrollmentCount || 0} learners</span>
          </div>
        </div>

        <section className="grid gap-3 rounded-lg border border-border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-semibold">What you will learn</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {(course.outcomes || []).map((outcome) => (
              <p key={outcome} className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-1" />
                <span>{outcome}</span>
              </p>
            ))}
          </div>
        </section>

        <section className="grid gap-3">
          <h2 className="text-lg font-semibold">Course Content</h2>
          {(course.sections || []).map((section) => (
            <details key={section._id} className="rounded-lg border border-border bg-card p-4 shadow-sm" open>
              <summary className="cursor-pointer text-sm font-semibold select-none">{section.title}</summary>
              <div className="mt-3 grid gap-2">
                {(section.lessons || []).map((lesson) => (
                  <div key={lesson._id} className="flex items-center justify-between gap-3 text-sm text-muted-foreground border-b border-border/40 pb-2 last:border-0 last:pb-0">
                    <span className="inline-flex items-center gap-2">
                      <PlayCircle className="h-4 w-4 text-primary" />
                      {lesson.title}
                    </span>
                    <span>{Math.ceil((lesson.durationSeconds || 0) / 60)} min</span>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </section>

        {hasEnrollment || isInstructorOwner || user?.role === "admin" ? (
          <CourseDiscussionsPanel
            courseId={course._id}
            showSearch
            canModerate={isInstructorOwner || user?.role === "admin"}
            heading="Course Discussions"
          />
        ) : null}

        <CourseReviews courseId={course._id} canReview={canReview} />
      </section>

      <aside className="h-fit rounded-lg border border-border bg-card p-4 shadow-sm sticky top-24">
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
          {hasEnrollment ? (
            <>
              <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-900 dark:text-emerald-200">
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>You are enrolled in this course</span>
                </div>
                <div className="mt-2 text-xs">
                  <div className="flex justify-between font-medium mb-1">
                    <span>Progress</span>
                    <span>{matchingEnrollment.progressPercent || 0}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-emerald-950/20">
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${matchingEnrollment.progressPercent || 0}%` }} />
                  </div>
                </div>
              </div>

              <Link
                to={`/learn/${matchingEnrollment._id}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
              >
                <PlayCircle className="h-5 w-5" />
                Continue Learning
              </Link>

              {matchingEnrollment.status === "completed" ? (
                <Link
                  to="/certificates"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium transition hover:bg-muted"
                >
                  <Award className="h-4 w-4 text-primary" />
                  View Certificate
                </Link>
              ) : null}

              <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Link
                  to="/activities"
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border p-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" /> Quizzes
                </Link>
                <Link
                  to={`/discussions?courseId=${course._id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border p-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <MessagesSquare className="h-3.5 w-3.5" /> Q&A Forum
                </Link>
              </div>

              {user?.role === "student" && (course.instructor?._id || course.instructor) ? (
                <button
                  type="button"
                  onClick={handleMessageInstructor}
                  disabled={createConversation.isPending}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
                >
                  {createConversation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MessageCircle className="h-3.5 w-3.5 text-primary" />}
                  Message Instructor
                </button>
              ) : null}
            </>
          ) : isInstructorOwner ? (
            <>
              <div className="rounded-md border border-blue-500/30 bg-blue-500/10 p-3 text-blue-900 dark:text-blue-200 text-xs">
                <div className="flex items-center gap-2 font-medium">
                  <UserCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                  <span>Instructor Access</span>
                </div>
                <p className="mt-1 leading-relaxed">You created this course. Update curriculum, assignments, and quizzes in your studio.</p>
              </div>

              <Link
                to="/instructor"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
              >
                <BookOpen className="h-5 w-5" />
                Manage in Studio
              </Link>
            </>
          ) : (
            <>
              <p className="text-2xl font-bold">{course.price === 0 ? "Free" : `${course.currency} ${course.price}`}</p>
              
              {course.price === 0 ? (
                needsAuth ? (
                  <Link
                    to="/login"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
                  >
                    Sign in to Enroll
                  </Link>
                ) : (
                  <ActionButton
                    icon={BookOpen}
                    loading={enroll.isPending}
                    onClick={() => enroll.mutate(course._id)}
                    className="bg-primary text-primary-foreground hover:opacity-90 font-semibold h-11"
                  >
                    Enroll Now (Free)
                  </ActionButton>
                )
              ) : (
                needsAuth ? (
                  <Link
                    to="/login"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
                  >
                    Sign in to Purchase
                  </Link>
                ) : (
                  <>
                    <button
                      onClick={handleBuyNow}
                      disabled={addToCart.isPending}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-60"
                    >
                      {addToCart.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
                      Buy Now
                    </button>
                    <ActionButton
                      icon={ShoppingCart}
                      loading={addToCart.isPending}
                      onClick={() => addToCart.mutate(course._id)}
                    >
                      Add to cart
                    </ActionButton>
                  </>
                )
              )}

              <ActionButton
                icon={Heart}
                loading={addToWishlist.isPending}
                disabled={needsAuth}
                onClick={() => addToWishlist.mutate(course._id)}
              >
                Save to Wishlist
              </ActionButton>

              {needsAuth ? (
                <p className="text-center text-xs text-muted-foreground">
                  New to PROLMS? <Link to="/register" className="text-primary hover:underline font-medium">Create an account</Link>
                </p>
              ) : null}
            </>
          )}
        </div>
      </aside>
    </main>
  );
}

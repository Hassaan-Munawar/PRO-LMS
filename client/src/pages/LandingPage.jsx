import { ArrowRight, BookOpen, GraduationCap, LayoutDashboard, Search, ShieldCheck, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { getRoleRedirect } from "../hooks/useAuth";
import { useCategories, useCourses } from "../hooks/useCatalog";
import { useAuthStore } from "../store/authStore";

function CoursePreview({ course }) {
  return (
    <Link
      to={`/courses/${course.slug}`}
      className="group grid overflow-hidden rounded-lg border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-video bg-muted">
        {course.thumbnail?.url ? (
          <img src={course.thumbnail.url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <BookOpen className="h-9 w-9 text-muted-foreground" />
          </div>
        )}
      </div>
      <div className="grid gap-2 p-4">
        <h3 className="line-clamp-2 font-semibold group-hover:text-primary">{course.title}</h3>
        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{course.subtitle || course.description}</p>
        <div className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Star className="h-4 w-4 text-amber-500" />
            {course.ratingAverage?.toFixed?.(1) || "0.0"}
          </span>
          <span className="font-semibold">{course.price === 0 ? "Free" : `${course.currency} ${course.price}`}</span>
        </div>
      </div>
    </Link>
  );
}

export function LandingPage() {
  const user = useAuthStore((state) => state.user);
  const coursesQuery = useCourses({ limit: 6, sort: "-ratingAverage" });
  const categoriesQuery = useCategories();
  const courses = coursesQuery.data?.courses || [];
  const categories = categoriesQuery.data || [];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-14 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="grid items-center gap-8 rounded-2xl bg-slate-950 px-6 py-12 text-slate-50 shadow-sm sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-14 lg:py-16">
        <div className="grid gap-5">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">Learn with purpose</p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">Build skills that move your work forward.</h1>
          <p className="max-w-xl text-base leading-7 text-slate-300">
            Explore focused courses, learn at your own pace, and keep every milestone—from enrollment to certificate—in one learning workspace.
          </p>
          <div className="flex flex-wrap gap-3">
            {user ? (
              <>
                <Link
                  to={getRoleRedirect(user.role)}
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-emerald-400 px-5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Go to {user.role === "admin" ? "Admin Console" : user.role === "instructor" ? "Instructor Studio" : "My Learning"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/courses"
                  className="inline-flex h-11 items-center rounded-md border border-slate-600 px-4 text-sm font-semibold transition hover:bg-slate-800"
                >
                  Browse Catalog
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/courses"
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-emerald-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
                >
                  Browse courses <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-11 items-center rounded-md border border-slate-600 px-4 text-sm font-semibold transition hover:bg-slate-800"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {[
            [BookOpen, "Browse", "Find industry-vetted courses aligned to your career goals."],
            [GraduationCap, "Learn", "Track progress lesson by lesson with exercises and quizzes."],
            [ShieldCheck, "Achieve", "Earn official verifiable certificates of completion."]
          ].map(([Icon, title, description]) => (
            <div key={title} className="rounded-lg border border-slate-700 bg-slate-900/70 p-4">
              <Icon className="h-5 w-5 text-emerald-300" />
              <h2 className="mt-3 font-semibold">{title}</h2>
              <p className="mt-1 text-sm leading-6 text-slate-300">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="grid gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-primary">Explore</p>
            <h2 className="mt-1 text-2xl font-semibold">Popular learning paths</h2>
          </div>
          <Link to="/courses" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View all courses <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {coursesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading courses...</p> : null}
        {coursesQuery.isError ? <p className="text-sm font-medium text-red-600">{coursesQuery.error.message}</p> : null}
        {!coursesQuery.isLoading && courses.length === 0 ? (
          <section className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground shadow-sm">
            Published courses will appear here soon.
          </section>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CoursePreview key={course._id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="grid gap-5">
        <div>
          <p className="text-sm font-medium text-primary">Subjects</p>
          <h2 className="mt-1 text-2xl font-semibold">Choose your starting point</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {categoriesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading categories...</p> : null}
          {categories.slice(0, 12).map((category) => (
            <Link
              key={category._id}
              to={`/courses?category=${category._id}`}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-3 text-sm font-medium shadow-sm transition hover:bg-muted"
            >
              <Search className="h-4 w-4 text-primary" />
              {category.name}
            </Link>
          ))}
          {!categoriesQuery.isLoading && categories.length === 0 ? (
            <p className="text-sm text-muted-foreground">Categories will appear once they are available.</p>
          ) : null}
        </div>
      </section>
    </main>
  );
}

import { BookOpen, ChevronLeft, ChevronRight, Clock, Search, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCategories, useCourses } from "../hooks/useCatalog";

function CatalogToolbar({ filters, setFilters, categories }) {
  return (
    <section className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-2 xl:grid-cols-[1fr_180px_180px_180px]">
      <label className="relative grid gap-1">
        <span className="text-xs font-medium text-muted-foreground">Search</span>
        <Search className="pointer-events-none absolute bottom-2.5 left-3 h-4 w-4 text-muted-foreground" />
        <input
          className="h-10 rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none ring-ring focus:ring-2"
          value={filters.search}
          onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value, page: 1 }))}
          placeholder="Find a course"
        />
      </label>
      <label className="grid gap-1">
        <span className="text-xs font-medium text-muted-foreground">Category</span>
        <select
          className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
          value={filters.category}
          onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value, page: 1 }))}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        <span className="text-xs font-medium text-muted-foreground">Sort by</span>
        <select
          className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
          value={filters.sort}
          onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value, page: 1 }))}
        >
          <option value="-publishedAt">Newest</option>
          <option value="ratingAverage">Rating: low to high</option>
          <option value="-ratingAverage">Rating: high to low</option>
          <option value="price">Price: low to high</option>
          <option value="-price">Price: high to low</option>
        </select>
      </label>
      <label className="grid gap-1">
        <span className="text-xs font-medium text-muted-foreground">Level</span>
        <select
          className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
          value={filters.level}
          onChange={(event) => setFilters((current) => ({ ...current, level: event.target.value, page: 1 }))}
        >
          <option value="">All levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
          <option value="all-levels">All levels</option>
        </select>
      </label>
    </section>
  );
}

function CourseCard({ course }) {
  return (
    <Link to={`/courses/${course.slug}`} className="group grid overflow-hidden rounded-lg border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="aspect-video bg-muted">
        {course.thumbnail?.url ? (
          <img src={course.thumbnail.url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <BookOpen className="h-8 w-8" />
          </div>
        )}
      </div>
      <div className="grid gap-3 p-4">
        <div className="grid gap-1">
          <h2 className="line-clamp-2 text-base font-semibold text-card-foreground group-hover:text-primary">{course.title}</h2>
          <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{course.subtitle || course.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-amber-500" />
            {course.ratingAverage?.toFixed?.(1) || "0.0"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {course.level}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">{course.price === 0 ? "Free" : `${course.currency} ${course.price}`}</span>
          <span className="text-xs text-muted-foreground">{course.enrollmentCount || 0} enrolled</span>
        </div>
      </div>
    </Link>
  );
}

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({ search: searchParams.get("search") || "", category: searchParams.get("category") || "", level: searchParams.get("level") || "", sort: searchParams.get("sort") || "-publishedAt", page: 1, limit: 12 }));
  const queryFilters = useMemo(
    () => Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== "")),
    [filters]
  );
  const categoriesQuery = useCategories();
  const coursesQuery = useCourses(queryFilters);
  const categories = categoriesQuery.data || [];
  const courses = coursesQuery.data?.courses || [];
  const meta = coursesQuery.data?.meta;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Learning marketplace</p>
        <h1 className="text-2xl font-semibold text-foreground">Course Catalog</h1>
      </div>
      <CatalogToolbar filters={filters} setFilters={setFilters} categories={categories} />
      {coursesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading courses...</p> : null}
      {coursesQuery.isError ? <p className="text-sm font-medium text-red-600">{coursesQuery.error.message}</p> : null}
      {!coursesQuery.isLoading && !coursesQuery.isError && courses.length === 0 ? (
        <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">No published courses yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Courses will appear here as soon as instructors publish them.</p>
        </section>
      ) : null}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course._id} course={course} />
        ))}
      </section>
      {meta?.pages > 1 ? (
        <nav aria-label="Catalog pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <p className="text-sm text-muted-foreground">Page {meta.page} of {meta.pages} · {meta.total} courses</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilters((current) => ({ ...current, page: Math.max(1, current.page - 1) }))}
              disabled={meta.page <= 1 || coursesQuery.isFetching}
              className="inline-flex h-9 items-center gap-1 rounded-md border border-border px-3 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <button
              onClick={() => setFilters((current) => ({ ...current, page: Math.min(meta.pages, current.page + 1) }))}
              disabled={meta.page >= meta.pages || coursesQuery.isFetching}
              className="inline-flex h-9 items-center gap-1 rounded-md border border-border px-3 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </nav>
      ) : null}
    </main>
  );
}

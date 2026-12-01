import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FilterX,
  Search,
  Sparkles,
  Star,
  Users
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCategories, useCourses } from "../hooks/useCatalog";

function CatalogToolbar({ filters, setFilters, categories, totalCount, onReset }) {
  const hasActiveFilters = Boolean(
    filters.search || filters.category || filters.level || filters.priceType || filters.minRating
  );

  return (
    <section className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_170px_170px_160px_140px_140px]">
        {/* Search */}
        <label className="relative grid gap-1">
          <span className="text-xs font-medium text-muted-foreground">Search</span>
          <Search className="pointer-events-none absolute bottom-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <input
            className="h-10 rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none ring-ring focus:ring-2"
            value={filters.search}
            onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value, page: 1 }))}
            placeholder="Search title, skills..."
          />
        </label>

        {/* Category */}
        <label className="grid gap-1">
          <span className="text-xs font-medium text-muted-foreground">Category</span>
          <select
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
            value={filters.category}
            onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value, page: 1 }))}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        {/* Level */}
        <label className="grid gap-1">
          <span className="text-xs font-medium text-muted-foreground">Level</span>
          <select
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
            value={filters.level}
            onChange={(event) => setFilters((current) => ({ ...current, level: event.target.value, page: 1 }))}
          >
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="all-levels">All Levels</option>
          </select>
        </label>

        {/* Price */}
        <label className="grid gap-1">
          <span className="text-xs font-medium text-muted-foreground">Pricing</span>
          <select
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
            value={filters.priceType}
            onChange={(event) => setFilters((current) => ({ ...current, priceType: event.target.value, page: 1 }))}
          >
            <option value="">All Prices</option>
            <option value="free">Free Courses</option>
            <option value="paid">Paid Courses</option>
          </select>
        </label>

        {/* Rating */}
        <label className="grid gap-1">
          <span className="text-xs font-medium text-muted-foreground">Min Rating</span>
          <select
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
            value={filters.minRating}
            onChange={(event) => setFilters((current) => ({ ...current, minRating: event.target.value, page: 1 }))}
          >
            <option value="">All Ratings</option>
            <option value="4.5">4.5 & up ★</option>
            <option value="4.0">4.0 & up ★</option>
            <option value="3.0">3.0 & up ★</option>
          </select>
        </label>

        {/* Sort by */}
        <label className="grid gap-1">
          <span className="text-xs font-medium text-muted-foreground">Sort By</span>
          <select
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
            value={filters.sort}
            onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value, page: 1 }))}
          >
            <option value="-publishedAt">Newest</option>
            <option value="-ratingAverage">Highest Rated</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
          </select>
        </label>
      </div>

      {hasActiveFilters ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
          <span className="text-muted-foreground">
            Filters active · Showing {totalCount} results
          </span>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            <FilterX className="h-3.5 w-3.5" />
            Reset all filters
          </button>
        </div>
      ) : null}
    </section>
  );
}

function CourseCard({ course }) {
  const isFree = course.price === 0;
  const isTopRated = course.ratingAverage >= 4.7 && (course.ratingCount || 0) > 0;
  const isPopular = (course.enrollmentCount || 0) >= 3;

  return (
    <Link
      to={`/courses/${course.slug}`}
      className="group grid overflow-hidden rounded-lg border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-video bg-muted relative overflow-hidden">
        {course.thumbnail?.url ? (
          <img
            src={course.thumbnail.url}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <BookOpen className="h-8 w-8 text-muted-foreground" />
          </div>
        )}

        {/* Floating Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {isFree ? (
            <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
              Free
            </span>
          ) : null}
          {isTopRated ? (
            <span className="rounded bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-950 shadow-sm flex items-center gap-0.5">
              <Sparkles className="h-2.5 w-2.5" /> Top Rated
            </span>
          ) : isPopular ? (
            <span className="rounded bg-blue-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm flex items-center gap-0.5">
              <Users className="h-2.5 w-2.5" /> Popular
            </span>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 p-4">
        <div className="grid gap-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-semibold text-primary">{course.category?.name || "General"}</span>
            <span className="capitalize">{course.level}</span>
          </div>
          <h2 className="line-clamp-2 text-base font-semibold text-card-foreground group-hover:text-primary">
            {course.title}
          </h2>
          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {course.subtitle || course.description}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground border-t border-border/60 pt-2.5">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            <span className="font-bold text-foreground">{course.ratingAverage?.toFixed?.(1) || "0.0"}</span>
            <span>({course.ratingCount || 0})</span>
          </span>
          <span>{course.enrollmentCount || 0} students</span>
        </div>

        <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
          <span className="text-base font-bold text-foreground">
            {isFree ? "Free" : `${course.currency} ${course.price}`}
          </span>
          <span className="text-xs font-medium text-primary group-hover:underline">
            View Course →
          </span>
        </div>
      </div>
    </Link>
  );
}

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const initialFilters = {
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    level: searchParams.get("level") || "",
    priceType: searchParams.get("priceType") || "",
    minRating: searchParams.get("minRating") || "",
    sort: searchParams.get("sort") || "-publishedAt",
    page: 1,
    limit: 12
  };

  const [filters, setFilters] = useState(initialFilters);
  const queryFilters = useMemo(
    () => Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== "")),
    [filters]
  );

  const categoriesQuery = useCategories();
  const coursesQuery = useCourses(queryFilters);
  const categories = categoriesQuery.data || [];
  const courses = coursesQuery.data?.courses || [];
  const meta = coursesQuery.data?.meta;

  function handleReset() {
    setFilters({
      search: "",
      category: "",
      level: "",
      priceType: "",
      minRating: "",
      sort: "-publishedAt",
      page: 1,
      limit: 12
    });
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Learning marketplace</p>
        <h1 className="text-2xl font-semibold text-foreground">Course Catalog</h1>
      </div>

      <CatalogToolbar
        filters={filters}
        setFilters={setFilters}
        categories={categories}
        totalCount={meta?.total || courses.length}
        onReset={handleReset}
      />

      {coursesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading courses...</p> : null}
      {coursesQuery.isError ? <p className="text-sm font-medium text-red-600">{coursesQuery.error.message}</p> : null}

      {!coursesQuery.isLoading && !coursesQuery.isError && courses.length === 0 ? (
        <section className="rounded-lg border border-border bg-card p-8 text-center shadow-sm">
          <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
          <h2 className="text-lg font-semibold">No matching courses found</h2>
          <p className="mt-1 text-sm text-muted-foreground">Try adjusting your filters or search keywords.</p>
          <button
            onClick={handleReset}
            className="mt-4 inline-flex h-9 items-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            Reset Filters
          </button>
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

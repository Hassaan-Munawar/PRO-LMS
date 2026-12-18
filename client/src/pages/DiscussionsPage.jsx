import { MessagesSquare } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { CourseDiscussionsPanel } from "../components/CourseDiscussionsPanel";
import { useCourses, useMyCourses } from "../hooks/useCatalog";
import { useEnrollments } from "../hooks/useLearning";
import { useAuthStore } from "../store/authStore";

export function DiscussionsPage() {
  const user = useAuthStore((state) => state.user);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCourseId = searchParams.get("courseId") || "";

  const isStudent = user?.role === "student";
  const isInstructor = user?.role === "instructor";
  const isAdmin = user?.role === "admin";

  const enrollmentsQuery = useEnrollments("", Boolean(user && isStudent), { limit: 50 });
  const myCoursesQuery = useMyCourses({ limit: 50 }, Boolean(user && isInstructor));
  const adminCoursesQuery = useCourses({ limit: 50 }, Boolean(user && isAdmin));

  const [courseId, setCourseId] = useState(initialCourseId);
  const [search, setSearch] = useState("");

  const accessibleCourses = useMemo(() => {
    const map = new Map();

    if (isStudent) {
      for (const enrollment of enrollmentsQuery.data?.enrollments || []) {
        const c = enrollment.course;
        const id = c?._id || c;
        if (id && !map.has(String(id))) {
          map.set(String(id), { _id: String(id), title: c?.title || "Course" });
        }
      }
    }

    if (isInstructor) {
      for (const course of myCoursesQuery.data?.courses || []) {
        if (course?._id && !map.has(String(course._id))) {
          map.set(String(course._id), { _id: String(course._id), title: course.title });
        }
      }
    }

    if (isAdmin) {
      for (const course of adminCoursesQuery.data?.courses || []) {
        if (course?._id && !map.has(String(course._id))) {
          map.set(String(course._id), { _id: String(course._id), title: course.title });
        }
      }
    }

    return Array.from(map.values());
  }, [
    isStudent,
    isInstructor,
    isAdmin,
    enrollmentsQuery.data?.enrollments,
    myCoursesQuery.data?.courses,
    adminCoursesQuery.data?.courses
  ]);

  useEffect(() => {
    const requested = searchParams.get("courseId");
    if (requested && accessibleCourses.some((c) => c._id === requested)) {
      setCourseId(requested);
      return;
    }

    if ((!courseId || !accessibleCourses.some((c) => c._id === courseId)) && accessibleCourses.length > 0) {
      setCourseId(accessibleCourses[0]._id);
    }
  }, [accessibleCourses, courseId, searchParams]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isLoadingCourses =
    (isStudent && enrollmentsQuery.isLoading) ||
    (isInstructor && myCoursesQuery.isLoading) ||
    (isAdmin && adminCoursesQuery.isLoading);

  function handleCourseChange(nextCourseId) {
    setCourseId(nextCourseId);
    if (nextCourseId) {
      setSearchParams({ courseId: nextCourseId });
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Course community</p>
        <h1 className="text-2xl font-semibold text-foreground">Discussions</h1>
      </div>

      <section className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-[280px_1fr]">
        <label className="grid gap-1 text-sm font-medium">
          Course
          <select
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2"
            value={courseId}
            onChange={(event) => handleCourseChange(event.target.value)}
          >
            {accessibleCourses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.title}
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
            placeholder="Search threads in this course"
          />
        </label>
      </section>

      {isLoadingCourses ? <p className="text-sm text-muted-foreground">Loading your courses...</p> : null}
      {!isLoadingCourses && accessibleCourses.length === 0 ? (
        <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <MessagesSquare className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">No course discussions yet</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {isInstructor
              ? "Create or publish a course in your studio to participate in course discussions."
              : "Enroll in a course to view and participate in all discussion threads for that course."}
          </p>
        </section>
      ) : null}

      {courseId ? (
        <CourseDiscussionsPanel
          courseId={courseId}
          externalSearch={search}
          canModerate={isInstructor || isAdmin}
        />
      ) : null}
    </main>
  );
}

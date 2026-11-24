import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { Category } from "../models/category.model.js";
import { Certificate } from "../models/certificate.model.js";
import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { Review } from "../models/review.model.js";
import { User } from "../models/user.model.js";

const demoPassword = "DemoPass123";

async function findOrCreateUser(payload) {
  const existing = await User.findOne({ email: payload.email }).select("+password");
  return existing || User.create(payload);
}

async function findOrCreateCourse(payload) {
  const existing = await Course.findOne({ slug: payload.slug });
  return existing || Course.create(payload);
}

async function findOrCreateEnrollment(payload) {
  const existing = await Enrollment.findOne({ student: payload.student, course: payload.course });
  return existing || Enrollment.create(payload);
}

async function seed() {
  await connectDatabase();

  const [development, data] = await Promise.all([
    Category.findOneAndUpdate(
      { slug: "development" },
      { $setOnInsert: { name: "Development", slug: "development", description: "Software and web development courses", isActive: true } },
      { new: true, upsert: true }
    ),
    Category.findOneAndUpdate(
      { slug: "data-science" },
      { $setOnInsert: { name: "Data Science", slug: "data-science", description: "Data analysis and visualization courses", isActive: true } },
      { new: true, upsert: true }
    )
  ]);

  const instructor = await findOrCreateUser({
    name: "Maya Chen",
    email: "maya.chen+demo@prolms.local",
    password: demoPassword,
    role: "instructor",
    bio: "Frontend engineer and course instructor.",
    isEmailVerified: true
  });
  const student = await findOrCreateUser({
    name: "Alex Morgan",
    email: "alex.morgan+demo@prolms.local",
    password: demoPassword,
    role: "student",
    bio: "Learning modern web development and data skills.",
    isEmailVerified: true
  });

  const reactCourse = await findOrCreateCourse({
    title: "Modern React Foundations",
    slug: "modern-react-foundations",
    subtitle: "Build practical, accessible React interfaces from first principles.",
    description: "A hands-on introduction to modern React, component design, state management, and accessible interface patterns. You will build confidence by creating reusable pieces of a polished application.",
    level: "beginner",
    language: "en",
    price: 0,
    currency: "USD",
    status: "published",
    category: development._id,
    instructor: instructor._id,
    outcomes: ["Build reusable React components", "Manage state with hooks", "Design accessible user interfaces"],
    requirements: ["Basic JavaScript familiarity", "A modern web browser"],
    tags: ["react", "javascript", "frontend"],
    sections: [
      {
        title: "Getting started",
        description: "Set up your React learning environment.",
        order: 0,
        lessons: [
          { title: "Welcome to the course", slug: "welcome-to-the-course", description: "Understand the course structure and learning goals.", durationSeconds: 420, isPreview: true, order: 0 },
          { title: "How React thinks", slug: "how-react-thinks", description: "Learn how components describe application interfaces.", durationSeconds: 720, order: 1 }
        ]
      },
      {
        title: "Components and state",
        description: "Create interactive and reusable UI pieces.",
        order: 1,
        lessons: [
          { title: "Component composition", slug: "component-composition", description: "Organize an interface from small, focused components.", durationSeconds: 840, order: 0 },
          { title: "State with hooks", slug: "state-with-hooks", description: "Use state to make interfaces respond to people.", durationSeconds: 960, order: 1 }
        ]
      }
    ],
    ratingAverage: 4.8,
    ratingCount: 1,
    enrollmentCount: 1,
    publishedAt: new Date()
  });

  const dataCourse = await findOrCreateCourse({
    title: "Data Storytelling with Dashboards",
    slug: "data-storytelling-with-dashboards",
    subtitle: "Turn raw metrics into useful, well-explained decisions.",
    description: "Learn a practical process for analyzing data, choosing meaningful visualizations, and presenting dashboards that help teams understand what matters most.",
    level: "intermediate",
    language: "en",
    price: 49,
    compareAtPrice: 79,
    currency: "USD",
    status: "published",
    category: data._id,
    instructor: instructor._id,
    outcomes: ["Choose effective chart types", "Create clear dashboard narratives", "Communicate data-backed recommendations"],
    requirements: ["Comfort with spreadsheets", "Interest in data-driven decisions"],
    tags: ["analytics", "data", "dashboards"],
    sections: [
      {
        title: "Dashboard essentials",
        description: "Understand the foundations of useful reporting.",
        order: 0,
        lessons: [
          { title: "Define the decision", slug: "define-the-decision", description: "Start dashboards with the question they must answer.", durationSeconds: 600, isPreview: true, order: 0 },
          { title: "Select the right metric", slug: "select-the-right-metric", description: "Identify metrics that provide actionable context.", durationSeconds: 780, order: 1 }
        ]
      }
    ],
    ratingAverage: 4.6,
    ratingCount: 1,
    enrollmentCount: 1,
    publishedAt: new Date()
  });

  const activeEnrollment = await findOrCreateEnrollment({
    student: student._id,
    course: reactCourse._id,
    status: "active",
    progressPercent: 25,
    completedLessons: [{ lessonId: reactCourse.sections[0].lessons[0]._id }],
    lastAccessedLesson: reactCourse.sections[0].lessons[0]._id
  });
  const completedLessonIds = dataCourse.sections.flatMap((section) => section.lessons.map((lesson) => ({ lessonId: lesson._id })));
  const completedEnrollment = await findOrCreateEnrollment({
    student: student._id,
    course: dataCourse._id,
    status: "completed",
    progressPercent: 100,
    completedLessons: completedLessonIds,
    lastAccessedLesson: dataCourse.sections.at(-1).lessons.at(-1)._id,
    completedAt: new Date()
  });

  await Promise.all([
    Review.findOneAndUpdate(
      { course: reactCourse._id, student: student._id },
      { $setOnInsert: { course: reactCourse._id, student: student._id, rating: 5, title: "Clear and practical", comment: "A focused introduction with approachable lessons and useful exercises.", isPublished: true } },
      { upsert: true, new: true }
    ),
    Review.findOneAndUpdate(
      { course: dataCourse._id, student: student._id },
      { $setOnInsert: { course: dataCourse._id, student: student._id, rating: 4, title: "Useful framework", comment: "The dashboard approach made it easier to communicate insights to my team.", isPublished: true } },
      { upsert: true, new: true }
    ),
    Certificate.findOneAndUpdate(
      { enrollment: completedEnrollment._id },
      {
        $setOnInsert: {
          student: student._id,
          course: dataCourse._id,
          enrollment: completedEnrollment._id,
          metadata: { studentName: student.name, courseTitle: dataCourse.title, instructorName: instructor.name },
          status: "active"
        }
      },
      { upsert: true, new: true }
    )
  ]);

  console.log("Demo data is ready.");
  console.log("Student login: alex.morgan+demo@prolms.local / DemoPass123");
  console.log("Instructor login: maya.chen+demo@prolms.local / DemoPass123");
  console.log(`Active enrollment: ${activeEnrollment.id}`);
}

seed()
  .catch((error) => {
    console.error("Demo seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);

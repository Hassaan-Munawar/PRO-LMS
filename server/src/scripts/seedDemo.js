import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { Assignment } from "../models/assignment.model.js";
import { Category } from "../models/category.model.js";
import { Certificate } from "../models/certificate.model.js";
import { Conversation } from "../models/conversation.model.js";
import { Coupon } from "../models/coupon.model.js";
import { Course } from "../models/course.model.js";
import { Discussion } from "../models/discussion.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { Message } from "../models/message.model.js";
import { Notification } from "../models/notification.model.js";
import { Order } from "../models/order.model.js";
import { Quiz } from "../models/quiz.model.js";
import { Review } from "../models/review.model.js";
import { User } from "../models/user.model.js";

const demoPassword = "DemoPass123";

async function findOrCreateUser(payload) {
  const existing = await User.findOne({ email: payload.email }).select("+password");
  if (existing) {
    existing.role = payload.role;
    existing.isEmailVerified = payload.isEmailVerified ?? true;
    if (payload.bio) existing.bio = payload.bio;
    await existing.save();
    return existing;
  }
  return User.create(payload);
}

async function findOrCreateCourse(payload) {
  const existing = await Course.findOne({ slug: payload.slug });
  if (existing) {
    Object.assign(existing, payload);
    return existing.save();
  }
  return Course.create(payload);
}

async function findOrCreateEnrollment(payload) {
  const existing = await Enrollment.findOne({ student: payload.student, course: payload.course });
  if (existing) {
    Object.assign(existing, payload);
    return existing.save();
  }
  return Enrollment.create(payload);
}

async function seed() {
  console.log("Connecting to MongoDB...");
  await connectDatabase();

  console.log("Seeding Categories...");
  const [development, dataScience, design, devops, business] = await Promise.all([
    Category.findOneAndUpdate(
      { slug: "development" },
      { $setOnInsert: { name: "Development", slug: "development", description: "Software, full-stack, and web development courses", isActive: true } },
      { new: true, upsert: true }
    ),
    Category.findOneAndUpdate(
      { slug: "data-science" },
      { $setOnInsert: { name: "Data Science", slug: "data-science", description: "Data analysis, machine learning, and visualization", isActive: true } },
      { new: true, upsert: true }
    ),
    Category.findOneAndUpdate(
      { slug: "design" },
      { $setOnInsert: { name: "Design & UI/UX", slug: "design", description: "Interface design, UX research, Figma, and design systems", isActive: true } },
      { new: true, upsert: true }
    ),
    Category.findOneAndUpdate(
      { slug: "cloud-devops" },
      { $setOnInsert: { name: "Cloud & DevOps", slug: "cloud-devops", description: "Docker, Kubernetes, AWS, CI/CD, and infrastructure", isActive: true } },
      { new: true, upsert: true }
    ),
    Category.findOneAndUpdate(
      { slug: "business" },
      { $setOnInsert: { name: "Business & Management", slug: "business", description: "Product management, agile workflows, and team leadership", isActive: true } },
      { new: true, upsert: true }
    )
  ]);

  console.log("Seeding Users (Admin, Instructors, Students)...");
  const admin = await findOrCreateUser({
    name: "Eleanor Vance",
    email: "admin@prolms.local",
    password: demoPassword,
    role: "admin",
    bio: "Chief Academic Officer and platform superadministrator.",
    isEmailVerified: true
  });

  const instructorMaya = await findOrCreateUser({
    name: "Maya Chen",
    email: "maya.chen+demo@prolms.local",
    password: demoPassword,
    role: "instructor",
    bio: "Senior Frontend Engineer & open-source author with 10+ years experience building modern web apps.",
    isEmailVerified: true
  });

  const instructorMarcus = await findOrCreateUser({
    name: "Marcus Ray",
    email: "marcus.ray+demo@prolms.local",
    password: demoPassword,
    role: "instructor",
    bio: "Principal Cloud Architect specializing in distributed systems, Kubernetes, and Node.js microservices.",
    isEmailVerified: true
  });

  const instructorSarah = await findOrCreateUser({
    name: "Sarah Jenkins",
    email: "sarah.jenkins+demo@prolms.local",
    password: demoPassword,
    role: "instructor",
    bio: "Design Director & Design System architect. Passionate about Figma tokens and accessible product design.",
    isEmailVerified: true
  });

  const studentAlex = await findOrCreateUser({
    name: "Alex Morgan",
    email: "alex.morgan+demo@prolms.local",
    password: demoPassword,
    role: "student",
    bio: "Enthusiastic full-stack student learning modern React and cloud architectures.",
    isEmailVerified: true
  });

  const studentDavid = await findOrCreateUser({
    name: "David Kim",
    email: "david.kim+demo@prolms.local",
    password: demoPassword,
    role: "student",
    bio: "Aspiring backend developer transitioning into microservices and cloud engineering.",
    isEmailVerified: true
  });

  const studentEmma = await findOrCreateUser({
    name: "Emma Watson",
    email: "emma.watson+demo@prolms.local",
    password: demoPassword,
    role: "student",
    bio: "Product designer leveling up in UI/UX systems and design engineering.",
    isEmailVerified: true
  });

  console.log("Seeding Courses...");
  const reactCourse = await findOrCreateCourse({
    title: "Modern React Foundations",
    slug: "modern-react-foundations",
    subtitle: "Build practical, accessible React 19 interfaces from first principles.",
    description: "A hands-on introduction to modern React, component architecture, state management with hooks, and accessible UI patterns. You will build confidence by creating reusable pieces of a polished application.",
    level: "beginner",
    language: "en",
    price: 0,
    compareAtPrice: 29,
    currency: "USD",
    status: "published",
    category: development._id,
    instructor: instructorMaya._id,
    outcomes: ["Build reusable React 19 components", "Manage state with custom hooks", "Design accessible user interfaces"],
    requirements: ["Basic JavaScript familiarity", "A modern web browser"],
    tags: ["react", "javascript", "frontend"],
    sections: [
      {
        title: "Getting started",
        description: "Set up your React learning environment.",
        order: 0,
        lessons: [
          {
            title: "Welcome to the course",
            slug: "welcome-to-the-course",
            description: "Understand the course structure, tooling, and key learning milestones.",
            durationSeconds: 420,
            isPreview: true,
            order: 0,
            video: { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", provider: "external" },
            resources: [{ title: "Course Syllabus PDF", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", type: "pdf" }]
          },
          {
            title: "How React thinks",
            slug: "how-react-thinks",
            description: "Learn how declarative components describe application interfaces.",
            durationSeconds: 720,
            isPreview: true,
            order: 1,
            video: { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", provider: "external" }
          }
        ]
      },
      {
        title: "Components and State",
        description: "Create interactive and reusable UI components.",
        order: 1,
        lessons: [
          {
            title: "Component composition",
            slug: "component-composition",
            description: "Organize an interface from small, focused, maintainable components.",
            durationSeconds: 840,
            order: 0,
            video: { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4", provider: "external" }
          },
          {
            title: "State with hooks",
            slug: "state-with-hooks",
            description: "Use useState and useEffect to build dynamic interfaces that respond to user actions.",
            durationSeconds: 960,
            order: 1,
            video: { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4", provider: "external" }
          }
        ]
      }
    ],
    ratingAverage: 4.9,
    ratingCount: 3,
    enrollmentCount: 2,
    publishedAt: new Date()
  });

  const dataCourse = await findOrCreateCourse({
    title: "Data Storytelling with Dashboards",
    slug: "data-storytelling-with-dashboards",
    subtitle: "Turn raw metrics into clear, actionable, executive-ready decisions.",
    description: "Learn a practical process for analyzing data, choosing meaningful visualizations, and presenting dashboards that help product teams understand what matters most.",
    level: "intermediate",
    language: "en",
    price: 49,
    compareAtPrice: 79,
    currency: "USD",
    status: "published",
    category: dataScience._id,
    instructor: instructorMaya._id,
    outcomes: ["Choose effective chart types", "Create clear dashboard narratives", "Communicate data-backed recommendations"],
    requirements: ["Comfort with spreadsheets", "Interest in data-driven decisions"],
    tags: ["analytics", "data", "dashboards"],
    sections: [
      {
        title: "Dashboard essentials",
        description: "Understand the foundations of actionable analytics reporting.",
        order: 0,
        lessons: [
          {
            title: "Define the core decision",
            slug: "define-the-decision",
            description: "Start dashboards with the fundamental strategic question they must answer.",
            durationSeconds: 600,
            isPreview: true,
            order: 0,
            video: { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4", provider: "external" }
          },
          {
            title: "Select the right visual metric",
            slug: "select-the-right-metric",
            description: "Identify leading indicators that provide actionable decision context.",
            durationSeconds: 780,
            order: 1,
            video: { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4", provider: "external" }
          }
        ]
      }
    ],
    ratingAverage: 4.8,
    ratingCount: 2,
    enrollmentCount: 1,
    publishedAt: new Date()
  });

  const nodeCourse = await findOrCreateCourse({
    title: "Full-Stack Node.js & Microservices",
    slug: "full-stack-node-microservices",
    subtitle: "Architect scalable backend services, message queues, and REST APIs.",
    description: "Master enterprise backend engineering using Node.js, Express, MongoDB, event-driven architecture, caching strategies, and robust authentication patterns.",
    level: "advanced",
    language: "en",
    price: 89,
    compareAtPrice: 129,
    currency: "USD",
    status: "published",
    category: development._id,
    instructor: instructorMarcus._id,
    outcomes: ["Design microservice boundaries", "Implement JWT auth & refresh token rotations", "Optimize database indexing and queries"],
    requirements: ["JavaScript ES6+ mastery", "Basic command line fluency"],
    tags: ["nodejs", "backend", "microservices", "mongodb"],
    sections: [
      {
        title: "Architecture & Express Setup",
        description: "Clean architecture, repositories, and error handling.",
        order: 0,
        lessons: [
          {
            title: "Clean Architecture Principles",
            slug: "clean-architecture-principles",
            description: "Decoupling controllers, services, repositories, and data models.",
            durationSeconds: 750,
            isPreview: true,
            order: 0,
            video: { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4", provider: "external" }
          },
          {
            title: "Robust Request Validation with Zod",
            slug: "robust-request-validation-zod",
            description: "Sanitize and validate schemas before reaching business layers.",
            durationSeconds: 820,
            order: 1,
            video: { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4", provider: "external" }
          }
        ]
      }
    ],
    ratingAverage: 4.9,
    ratingCount: 2,
    enrollmentCount: 1,
    publishedAt: new Date()
  });

  const designCourse = await findOrCreateCourse({
    title: "UI/UX Design Systems with Figma",
    slug: "ui-ux-design-systems-figma",
    subtitle: "From atomic design components to production-ready design tokens.",
    description: "Step-by-step masterclass on architecting scalable design systems in Figma. Cover design tokens, responsive auto-layout, variables, dark mode switching, and developer handoff.",
    level: "intermediate",
    language: "en",
    price: 59,
    compareAtPrice: 89,
    currency: "USD",
    status: "published",
    category: design._id,
    instructor: instructorSarah._id,
    outcomes: ["Build scalable Figma design tokens", "Master Auto Layout and component variants", "Facilitate seamless developer handoff"],
    requirements: ["Basic Figma familiarity"],
    tags: ["figma", "uiux", "design-systems"],
    sections: [
      {
        title: "Design Tokens Foundations",
        description: "Colors, typography, spacing, and elevation.",
        order: 0,
        lessons: [
          {
            title: "Semantic Color Systems",
            slug: "semantic-color-systems",
            description: "Structuring palettes for light and dark modes with Figma variables.",
            durationSeconds: 680,
            isPreview: true,
            order: 0,
            video: { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4", provider: "external" }
          }
        ]
      }
    ],
    ratingAverage: 5.0,
    ratingCount: 1,
    enrollmentCount: 1,
    publishedAt: new Date()
  });

  console.log("Seeding Enrollments & Progress...");
  const activeEnrollmentReact = await findOrCreateEnrollment({
    student: studentAlex._id,
    course: reactCourse._id,
    status: "active",
    progressPercent: 50,
    completedLessons: [
      { lessonId: reactCourse.sections[0].lessons[0]._id },
      { lessonId: reactCourse.sections[0].lessons[1]._id }
    ],
    lastAccessedLesson: reactCourse.sections[0].lessons[1]._id
  });

  const completedLessonIdsData = dataCourse.sections.flatMap((section) =>
    section.lessons.map((lesson) => ({ lessonId: lesson._id }))
  );
  const completedEnrollmentData = await findOrCreateEnrollment({
    student: studentAlex._id,
    course: dataCourse._id,
    status: "completed",
    progressPercent: 100,
    completedLessons: completedLessonIdsData,
    lastAccessedLesson: dataCourse.sections.at(-1).lessons.at(-1)._id,
    completedAt: new Date()
  });

  const activeEnrollmentDesign = await findOrCreateEnrollment({
    student: studentAlex._id,
    course: designCourse._id,
    status: "active",
    progressPercent: 100,
    completedLessons: [{ lessonId: designCourse.sections[0].lessons[0]._id }],
    lastAccessedLesson: designCourse.sections[0].lessons[0]._id
  });

  const completedLessonIdsReact = reactCourse.sections.flatMap((section) =>
    section.lessons.map((lesson) => ({ lessonId: lesson._id }))
  );
  const completedEnrollmentReactDavid = await findOrCreateEnrollment({
    student: studentDavid._id,
    course: reactCourse._id,
    status: "completed",
    progressPercent: 100,
    completedLessons: completedLessonIdsReact,
    lastAccessedLesson: reactCourse.sections.at(-1).lessons.at(-1)._id,
    completedAt: new Date()
  });

  const activeEnrollmentNodeDavid = await findOrCreateEnrollment({
    student: studentDavid._id,
    course: nodeCourse._id,
    status: "active",
    progressPercent: 50,
    completedLessons: [{ lessonId: nodeCourse.sections[0].lessons[0]._id }],
    lastAccessedLesson: nodeCourse.sections[0].lessons[0]._id
  });

  console.log("Seeding Certificates...");
  await Promise.all([
    Certificate.findOneAndUpdate(
      { enrollment: completedEnrollmentData._id },
      {
        $setOnInsert: {
          student: studentAlex._id,
          course: dataCourse._id,
          enrollment: completedEnrollmentData._id,
          metadata: { studentName: studentAlex.name, courseTitle: dataCourse.title, instructorName: instructorMaya.name },
          status: "active"
        }
      },
      { upsert: true, new: true }
    ),
    Certificate.findOneAndUpdate(
      { enrollment: completedEnrollmentReactDavid._id },
      {
        $setOnInsert: {
          student: studentDavid._id,
          course: reactCourse._id,
          enrollment: completedEnrollmentReactDavid._id,
          metadata: { studentName: studentDavid.name, courseTitle: reactCourse.title, instructorName: instructorMaya.name },
          status: "active"
        }
      },
      { upsert: true, new: true }
    )
  ]);

  console.log("Seeding Reviews...");
  await Promise.all([
    Review.findOneAndUpdate(
      { course: reactCourse._id, student: studentAlex._id },
      {
        $setOnInsert: {
          course: reactCourse._id,
          student: studentAlex._id,
          rating: 5,
          title: "Clear, practical, and up to date!",
          comment: "A fantastic, hands-on introduction to React 19. The composition section cleared up concepts I struggled with for months.",
          isPublished: true
        }
      },
      { upsert: true, new: true }
    ),
    Review.findOneAndUpdate(
      { course: reactCourse._id, student: studentDavid._id },
      {
        $setOnInsert: {
          course: reactCourse._id,
          student: studentDavid._id,
          rating: 5,
          title: "Top tier instruction",
          comment: "Maya explains every concept with clarity. Highly recommended for beginners and intermediate devs alike.",
          isPublished: true
        }
      },
      { upsert: true, new: true }
    ),
    Review.findOneAndUpdate(
      { course: dataCourse._id, student: studentAlex._id },
      {
        $setOnInsert: {
          course: dataCourse._id,
          student: studentAlex._id,
          rating: 5,
          title: "Essential for product teams",
          comment: "The dashboard design framework made it effortless to communicate complex metrics to our executive team.",
          isPublished: true
        }
      },
      { upsert: true, new: true }
    ),
    Review.findOneAndUpdate(
      { course: nodeCourse._id, student: studentDavid._id },
      {
        $setOnInsert: {
          course: nodeCourse._id,
          student: studentDavid._id,
          rating: 5,
          title: "Production architecture done right",
          comment: "Marcus demonstrates clean architecture and repository patterns with exceptional real-world depth.",
          isPublished: true
        }
      },
      { upsert: true, new: true }
    )
  ]);

  console.log("Seeding Quizzes...");
  await Promise.all([
    Quiz.findOneAndUpdate(
      { title: "React Core Concepts Quiz" },
      {
        $setOnInsert: {
          course: reactCourse._id,
          title: "React Core Concepts Quiz",
          description: "Test your understanding of component state, declarative rendering, and props.",
          passingScorePercent: 70,
          isPublished: true,
          createdBy: instructorMaya._id,
          questions: [
            {
              prompt: "What is the primary benefit of React's virtual DOM reconciliation?",
              type: "single-choice",
              points: 1,
              order: 0,
              options: [
                { text: "It replaces JavaScript entirely with HTML", isCorrect: false },
                { text: "It computes minimal DOM changes before updating the browser layout", isCorrect: true },
                { text: "It allows direct database queries from the frontend", isCorrect: false },
                { text: "It compiles JSX into machine bytecode", isCorrect: false }
              ]
            },
            {
              prompt: "Which hook should be used to manage local component state?",
              type: "single-choice",
              points: 1,
              order: 1,
              options: [
                { text: "useMemo", isCorrect: false },
                { text: "useState", isCorrect: true },
                { text: "useRef", isCorrect: false },
                { text: "useCallback", isCorrect: false }
              ]
            }
          ]
        }
      },
      { upsert: true, new: true }
    ),
    Quiz.findOneAndUpdate(
      { title: "Dashboard KPI Evaluation" },
      {
        $setOnInsert: {
          course: dataCourse._id,
          title: "Dashboard KPI Evaluation",
          description: "Assess your ability to select meaningful visualizations for key product indicators.",
          passingScorePercent: 70,
          isPublished: true,
          createdBy: instructorMaya._id,
          questions: [
            {
              prompt: "When communicating change over time, which visualization is typically preferred?",
              type: "single-choice",
              points: 1,
              order: 0,
              options: [
                { text: "3D Pie Chart", isCorrect: false },
                { text: "Line Chart or Area Chart", isCorrect: true },
                { text: "Radar Chart", isCorrect: false },
                { text: "Bubble Matrix", isCorrect: false }
              ]
            }
          ]
        }
      },
      { upsert: true, new: true }
    )
  ]);

  console.log("Seeding Assignments...");
  await Promise.all([
    Assignment.findOneAndUpdate(
      { title: "Build a Responsive Card Component" },
      {
        $setOnInsert: {
          course: reactCourse._id,
          title: "Build a Responsive Card Component",
          instructions: "Create a reusable CourseCard component that receives title, price, thumbnail, and author props. Style it using Tailwind CSS with dark mode support.",
          maxScore: 100,
          isPublished: true,
          createdBy: instructorMaya._id
        }
      },
      { upsert: true, new: true }
    ),
    Assignment.findOneAndUpdate(
      { title: "Figma Token Definition System" },
      {
        $setOnInsert: {
          course: designCourse._id,
          title: "Figma Token Definition System",
          instructions: "Define a 5-step semantic color scale and typography hierarchy in Figma variables.",
          maxScore: 100,
          isPublished: true,
          createdBy: instructorSarah._id
        }
      },
      { upsert: true, new: true }
    )
  ]);

  console.log("Seeding Coupons...");
  await Promise.all([
    Coupon.findOneAndUpdate(
      { code: "WELCOME10" },
      {
        $setOnInsert: {
          code: "WELCOME10",
          discountType: "percentage",
          discountAmount: 10,
          minPurchaseAmount: 0,
          usageLimit: 500,
          usedCount: 14,
          isActive: true,
          createdBy: admin._id
        }
      },
      { upsert: true, new: true }
    ),
    Coupon.findOneAndUpdate(
      { code: "SAVE20" },
      {
        $setOnInsert: {
          code: "SAVE20",
          discountType: "percentage",
          discountAmount: 20,
          minPurchaseAmount: 30,
          maxDiscountAmount: 40,
          usageLimit: 200,
          usedCount: 28,
          isActive: true,
          createdBy: admin._id
        }
      },
      { upsert: true, new: true }
    ),
    Coupon.findOneAndUpdate(
      { code: "BLACKFRIDAY50" },
      {
        $setOnInsert: {
          code: "BLACKFRIDAY50",
          discountType: "percentage",
          discountAmount: 50,
          minPurchaseAmount: 50,
          maxDiscountAmount: 60,
          usageLimit: 100,
          usedCount: 45,
          isActive: true,
          createdBy: admin._id
        }
      },
      { upsert: true, new: true }
    ),
    Coupon.findOneAndUpdate(
      { code: "PROLMS15" },
      {
        $setOnInsert: {
          code: "PROLMS15",
          discountType: "fixed",
          discountAmount: 15,
          minPurchaseAmount: 40,
          usageLimit: 300,
          usedCount: 8,
          isActive: true,
          createdBy: admin._id
        }
      },
      { upsert: true, new: true }
    )
  ]);

  console.log("Seeding Orders...");
  await Promise.all([
    Order.findOneAndUpdate(
      { student: studentAlex._id, "items.course": dataCourse._id },
      {
        $setOnInsert: {
          student: studentAlex._id,
          items: [{ course: dataCourse._id, title: dataCourse.title, price: 49, currency: "USD" }],
          subtotal: 49,
          discountTotal: 9.8,
          total: 39.2,
          currency: "USD",
          couponCode: "SAVE20",
          status: "paid",
          paymentProvider: "stripe",
          paymentReference: "pi_demo_alex_data",
          paidAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      },
      { upsert: true, new: true }
    ),
    Order.findOneAndUpdate(
      { student: studentDavid._id, "items.course": nodeCourse._id },
      {
        $setOnInsert: {
          student: studentDavid._id,
          items: [{ course: nodeCourse._id, title: nodeCourse.title, price: 89, currency: "USD" }],
          subtotal: 89,
          discountTotal: 0,
          total: 89,
          currency: "USD",
          status: "paid",
          paymentProvider: "stripe",
          paymentReference: "pi_demo_david_node",
          paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        }
      },
      { upsert: true, new: true }
    )
  ]);

  console.log("Seeding Discussions...");
  await Discussion.findOneAndUpdate(
    { title: "Best approach for async state in React 19?" },
    {
      $setOnInsert: {
        course: reactCourse._id,
        author: studentAlex._id,
        title: "Best approach for async state in React 19?",
        body: "Now that useActionState and Server Actions are gaining traction, when should we still prefer traditional client-side TanStack Query vs React Server Actions?",
        isPinned: true,
        lastActivityAt: new Date(),
        replies: [
          {
            author: instructorMaya._id,
            body: "Great question Alex! In pure client SPAs or when dealing with complex caching and optimistic updates, TanStack Query is still unmatched. For full-stack Next.js or form mutations, action hooks shine.",
            isAcceptedAnswer: true
          }
        ]
      }
    },
    { upsert: true, new: true }
  );

  console.log("Seeding Conversations & Messages...");
  let conversation = await Conversation.findOne({
    participants: { $all: [studentAlex._id, instructorMaya._id] }
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [studentAlex._id, instructorMaya._id],
      course: reactCourse._id,
      type: "course-support",
      lastMessageAt: new Date()
    });
  }

  const sampleMessage = await Message.findOneAndUpdate(
    { conversation: conversation._id, sender: studentAlex._id },
    {
      $setOnInsert: {
        conversation: conversation._id,
        sender: studentAlex._id,
        body: "Hi Maya! Thank you for the course. I had a quick question regarding custom hooks in module 2.",
        readBy: [{ user: studentAlex._id }, { user: instructorMaya._id }]
      }
    },
    { upsert: true, new: true }
  );

  conversation.lastMessage = sampleMessage._id;
  await conversation.save();

  console.log("Seeding Notifications...");
  await Promise.all([
    Notification.findOneAndUpdate(
      { recipient: studentAlex._id, title: "Certificate of Completion Ready" },
      {
        $setOnInsert: {
          recipient: studentAlex._id,
          actor: instructorMaya._id,
          type: "certificate",
          title: "Certificate of Completion Ready",
          body: "Congratulations on completing Data Storytelling with Dashboards! Your certificate is ready to view and share.",
          actionUrl: "/certificates",
          readAt: new Date()
        }
      },
      { upsert: true, new: true }
    ),
    Notification.findOneAndUpdate(
      { recipient: studentAlex._id, title: "Welcome to PROLMS" },
      {
        $setOnInsert: {
          recipient: studentAlex._id,
          actor: admin._id,
          type: "system",
          title: "Welcome to PROLMS",
          body: "Welcome to your new learning workspace. Explore courses, complete activities, and build skills.",
          actionUrl: "/courses",
          readAt: null
        }
      },
      { upsert: true, new: true }
    )
  ]);

  console.log("\n==========================================");
  console.log("✨ MongoDB Sample Data Seeded Successfully!");
  console.log("==========================================");
  console.log("Available Demo Logins (Password for all: DemoPass123):");
  console.log("👑 Admin:      admin@prolms.local");
  console.log("🧑‍🏫 Instructor: maya.chen+demo@prolms.local");
  console.log("🧑‍🏫 Instructor: marcus.ray+demo@prolms.local");
  console.log("🧑‍🏫 Instructor: sarah.jenkins+demo@prolms.local");
  console.log("🎓 Student:    alex.morgan+demo@prolms.local");
  console.log("🎓 Student:    david.kim+demo@prolms.local");
  console.log("🎓 Student:    emma.watson+demo@prolms.local");
  console.log("==========================================\n");
}

seed()
  .catch((error) => {
    console.error("Demo seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);

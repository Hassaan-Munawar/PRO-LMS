# PROLMS — Full-Stack Learning Management System

PROLMS is a role-based Learning Management System built with **React 19**, **Node.js**, **Express**, **MongoDB**, and **Socket.IO**. It provides dedicated workflows and dashboards for **Students**, **Instructors**, and **Administrators**.

## ✨ Key Features

- **Role-Based Dashboards & Flows**
  - **Students**: Course catalog discovery, wishlist & cart checkout, video learning workspace, quizzes, assignment submissions, community discussions, direct messaging, and verifiable certificates.
  - **Instructors**: Course & curriculum builder (sections, lessons, videos, resources), quiz and assignment authoring, and a **Grading & Submissions** workspace with scores and feedback.
  - **Admins**: User role & status management, course review/publishing moderation, category & discount coupon CMS, platform analytics charts, and CSV revenue/platform reporting.
- **Interactive Learning Space**
  - Lesson progress tracking, timestamped **Study Notes** with click-to-seek and Markdown export, plus direct links to course quizzes and discussions.
- **Commerce & Promotions**
  - Shopping cart, wishlist, percentage/fixed discount coupons (`POST /api/v1/coupons`), checkout & order payment fulfillment, and order history.
- **Assessments & Credentials**
  - Auto-graded quizzes, instructor-graded assignments with student status badges, and completion certificates with public number verification and a printable diploma modal.
- **Real-Time & Security**
  - Live notifications and messaging via Socket.IO, JWT authentication (access/refresh tokens, email verification & password reset), Zod request validation, Swagger API docs, Helmet, CORS, and rate limiting.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, TanStack Query, Zustand, React Hook Form, Zod, Recharts, Lucide Icons, Sonner, Socket.IO Client
- **Backend**: Node.js, Express, MongoDB & Mongoose, Socket.IO, JWT, Nodemailer, Cloudinary/Multer, Winston, Swagger UI, Zod
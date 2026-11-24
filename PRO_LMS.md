# MASTER LMS GENERATION PROMPT

You are a Senior Full-Stack Software Architect.

## Goal

Build a production-ready Learning Management System comparable to
Udemy/Coursera.

## Frontend

-   Vite + React 19 (JSX only)
-   Tailwind CSS
-   shadcn/ui
-   React Router DOM
-   Axios
-   TanStack Query
-   Zustand
-   React Hook Form
-   Zod
-   Framer Motion
-   Lucide React
-   Recharts
-   Sonner
-   Embla Carousel
-   date-fns

Requirements: - API-first architecture. - Axios instance using
`VITE_API_BASE_URL`. - Pages -\> Hooks -\> Services -\> Axios -\>
Backend. - No hardcoded data. - Responsive, dark/light mode, reusable
components. - Guest, Student, Instructor and Admin dashboards. - Landing
page, auth, courses, video learning, quizzes, assignments, certificates,
cart, checkout, analytics, messaging, notifications, profile, settings
and search.

## Backend

Use: - Node.js - Express.js - MongoDB + Mongoose

Libraries allowed whenever appropriate: express, mongoose, dotenv, cors,
helmet, morgan, compression, cookie-parser, jsonwebtoken, bcryptjs,
multer, cloudinary, nodemailer, express-rate-limit, express-validator
(or Zod), socket.io, swagger, uuid, nanoid, winston, xss-clean, hpp,
express-mongo-sanitize.

Architecture: config/ controllers/ services/ repositories/ models/
routes/ middlewares/ validators/ utils/ helpers/ emails/ templates/
uploads/ docs/ tests/

Features: - JWT auth - Refresh tokens - Email verification -
Forgot/reset password - RBAC (Admin/Instructor/Student) - Course CRUD -
Categories - Lessons - Sections - Video uploads (Cloudinary) - Quizzes -
Assignments - Certificates - Reviews - Wishlist - Cart - Checkout
(Stripe-ready) - Coupons - Notifications - Analytics - Reports - Admin
CMS - Socket.IO-ready chat - Discussion forums

API: Follow REST conventions with centralized error handling and
consistent JSON responses.

Environment: Create .env.example with: PORT MONGODB_URI JWT_SECRET
JWT_REFRESH_SECRET CLIENT_URL CLOUDINARY_CLOUD_NAME CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET EMAIL_HOST EMAIL_PORT EMAIL_USER EMAIL_PASS

Quality: - Clean Architecture - SOLID - DRY - Repository + Service
pattern - Proper validation - Security best practices - Swagger
documentation - Production-ready code

Generation Rules: - Never generate more than 5 files per response. -
Generate files in dependency order. - Wait until I reply 'Continue'
before generating the next files. - Every file must be complete and
runnable. - Never leave TODOs or placeholder implementations unless
absolutely unavoidable.

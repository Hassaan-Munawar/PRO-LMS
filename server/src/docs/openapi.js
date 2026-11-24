export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "PROLMS API",
    version: "1.0.0",
    description: "Production-ready Udemy/Coursera-grade Learning Management System REST API documentation."
  },
  servers: [
    {
      url: "/api/v1",
      description: "API Version 1 Endpoint"
    }
  ],
  tags: [
    { name: "Auth", description: "Authentication, verification, and password management" },
    { name: "Catalog", description: "Courses, curricula, and categories" },
    { name: "Learning", description: "Enrollments, progress tracking, and certificates" },
    { name: "Activities", description: "Quizzes, submissions, and assignment grading" },
    { name: "Commerce", description: "Cart, checkout, coupons, and orders" },
    { name: "Community", description: "Course discussion boards and reviews" },
    { name: "Messages", description: "Real-time direct and course messaging" },
    { name: "Notifications", description: "Real-time user alerts and notifications" },
    { name: "Reports", description: "Platform and financial reporting and CSV exports" },
    { name: "Admin", description: "Platform moderation, CMS, and role management" },
    { name: "Media", description: "Cloudinary and local asset uploads" }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    schemas: {
      ApiSuccess: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: { type: "object" },
          meta: { type: "object" }
        }
      },
      ApiError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
          details: { type: "array", items: { type: "object" } }
        }
      }
    }
  },
  paths: {
    "/health": {
      get: {
        tags: ["Admin"],
        summary: "Check API health",
        responses: { 200: { description: "API health status" } }
      }
    },
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user account (student or instructor)",
        responses: { 201: { description: "Account created" }, 409: { description: "Email already exists" } }
      }
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Authenticate with email and password",
        responses: { 200: { description: "Login successful with tokens" }, 401: { description: "Invalid credentials" } }
      }
    },
    "/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Rotate refresh token and issue a fresh access token",
        responses: { 200: { description: "Token refreshed" } }
      }
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Revoke refresh token and log out",
        responses: { 200: { description: "Logged out" } }
      }
    },
    "/auth/verify-email": {
      post: {
        tags: ["Auth"],
        summary: "Verify user email with cryptographic token",
        responses: { 200: { description: "Email verified" } }
      }
    },
    "/auth/forgot-password": {
      post: {
        tags: ["Auth"],
        summary: "Request a password reset email link",
        responses: { 200: { description: "Reset email dispatched" } }
      }
    },
    "/auth/reset-password": {
      post: {
        tags: ["Auth"],
        summary: "Reset user password with valid reset token",
        responses: { 200: { description: "Password reset complete" } }
      }
    },
    "/catalog/categories": {
      get: {
        tags: ["Catalog"],
        summary: "List active categories",
        responses: { 200: { description: "Categories returned" } }
      },
      post: {
        tags: ["Catalog"],
        security: [{ bearerAuth: [] }],
        summary: "Create a new category (Admin only)",
        responses: { 201: { description: "Category created" } }
      }
    },
    "/catalog/courses": {
      get: {
        tags: ["Catalog"],
        summary: "List published courses with filter & pagination",
        responses: { 200: { description: "Course catalog" } }
      },
      post: {
        tags: ["Catalog"],
        security: [{ bearerAuth: [] }],
        summary: "Create a new course (Instructor/Admin)",
        responses: { 201: { description: "Course created" } }
      }
    },
    "/catalog/courses/{slug}": {
      get: {
        tags: ["Catalog"],
        summary: "Get full course details by slug",
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Course found" }, 404: { description: "Not found" } }
      }
    },
    "/cart": {
      get: {
        tags: ["Commerce"],
        security: [{ bearerAuth: [] }],
        summary: "Get active student cart",
        responses: { 200: { description: "Cart details" } }
      },
      delete: {
        tags: ["Commerce"],
        security: [{ bearerAuth: [] }],
        summary: "Clear all items from cart",
        responses: { 200: { description: "Cart emptied" } }
      }
    },
    "/cart/items": {
      post: {
        tags: ["Commerce"],
        security: [{ bearerAuth: [] }],
        summary: "Add a course to cart",
        responses: { 200: { description: "Item added" } }
      }
    },
    "/coupons/validate": {
      post: {
        tags: ["Commerce"],
        security: [{ bearerAuth: [] }],
        summary: "Validate coupon applicability against cart",
        responses: { 200: { description: "Coupon valid" } }
      }
    },
    "/coupons/apply": {
      post: {
        tags: ["Commerce"],
        security: [{ bearerAuth: [] }],
        summary: "Apply coupon discount to student cart",
        responses: { 200: { description: "Coupon applied" } }
      }
    },
    "/coupons/remove": {
      delete: {
        tags: ["Commerce"],
        security: [{ bearerAuth: [] }],
        summary: "Remove applied coupon from student cart",
        responses: { 200: { description: "Coupon removed" } }
      }
    },
    "/checkout": {
      post: {
        tags: ["Commerce"],
        security: [{ bearerAuth: [] }],
        summary: "Create a Stripe-ready checkout order from cart",
        responses: { 201: { description: "Order created" } }
      }
    },
    "/checkout/orders/{orderId}/pay": {
      post: {
        tags: ["Commerce"],
        security: [{ bearerAuth: [] }],
        summary: "Complete payment and fulfill order enrollments",
        parameters: [{ name: "orderId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Payment confirmed, courses enrolled" } }
      }
    },
    "/enrollments": {
      get: {
        tags: ["Learning"],
        security: [{ bearerAuth: [] }],
        summary: "Get enrolled courses for student",
        responses: { 200: { description: "Enrollments list" } }
      },
      post: {
        tags: ["Learning"],
        security: [{ bearerAuth: [] }],
        summary: "Enroll in a published course",
        responses: { 201: { description: "Enrolled" } }
      }
    },
    "/certificates": {
      get: {
        tags: ["Learning"],
        security: [{ bearerAuth: [] }],
        summary: "List user earned certificates",
        responses: { 200: { description: "Certificates" } }
      }
    },
    "/quizzes": {
      get: {
        tags: ["Activities"],
        security: [{ bearerAuth: [] }],
        summary: "List quizzes for course",
        responses: { 200: { description: "Quizzes list" } }
      },
      post: {
        tags: ["Activities"],
        security: [{ bearerAuth: [] }],
        summary: "Create a course quiz (Instructor)",
        responses: { 201: { description: "Quiz created" } }
      }
    },
    "/assignments": {
      get: {
        tags: ["Activities"],
        security: [{ bearerAuth: [] }],
        summary: "List course assignments",
        responses: { 200: { description: "Assignments list" } }
      },
      post: {
        tags: ["Activities"],
        security: [{ bearerAuth: [] }],
        summary: "Create course assignment (Instructor)",
        responses: { 201: { description: "Assignment created" } }
      }
    },
    "/reports/platform": {
      get: {
        tags: ["Reports"],
        security: [{ bearerAuth: [] }],
        summary: "Get overall platform analytics & KPIs (Admin)",
        responses: { 200: { description: "Platform report" } }
      }
    },
    "/reports/export/{type}": {
      get: {
        tags: ["Reports"],
        security: [{ bearerAuth: [] }],
        summary: "Export downloadable CSV report for revenue, courses, or users",
        parameters: [{ name: "type", in: "path", required: true, schema: { type: "string", enum: ["revenue", "courses", "users"] } }],
        responses: { 200: { description: "CSV file download" } }
      }
    },
    "/admin/users": {
      get: {
        tags: ["Admin"],
        security: [{ bearerAuth: [] }],
        summary: "List users with role filters",
        responses: { 200: { description: "Users list" } }
      }
    },
    "/admin/users/{userId}": {
      patch: {
        tags: ["Admin"],
        security: [{ bearerAuth: [] }],
        summary: "Update user role or status (Admin only)",
        parameters: [{ name: "userId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "User updated" } }
      }
    }
  }
};

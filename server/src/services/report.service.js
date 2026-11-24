import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { Order } from "../models/order.model.js";
import { User } from "../models/user.model.js";
import { Certificate } from "../models/certificate.model.js";

export class ReportService {
  async getPlatformReport() {
    const [
      totalUsers,
      totalStudents,
      totalInstructors,
      totalCourses,
      publishedCourses,
      totalEnrollments,
      completedEnrollments,
      totalCertificates,
      orders
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "instructor" }),
      Course.countDocuments(),
      Course.countDocuments({ status: "published" }),
      Enrollment.countDocuments(),
      Enrollment.countDocuments({ status: "completed" }),
      Certificate.countDocuments(),
      Order.find({ status: "paid" })
    ]);

    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalDiscounts = orders.reduce((sum, o) => sum + (o.discountTotal || 0), 0);
    const grossSales = orders.reduce((sum, o) => sum + (o.subtotal || 0), 0);

    const topCourses = await Course.find({ status: "published" })
      .select("title slug price ratingAverage ratingCount enrollmentCount")
      .sort("-enrollmentCount")
      .limit(5);

    const completionRate = totalEnrollments > 0
      ? Math.round((completedEnrollments / totalEnrollments) * 100)
      : 0;

    return {
      metrics: {
        totalUsers,
        totalStudents,
        totalInstructors,
        totalCourses,
        publishedCourses,
        totalEnrollments,
        completedEnrollments,
        completionRate,
        totalCertificates,
        grossSales,
        totalDiscounts,
        totalRevenue
      },
      topCourses
    };
  }

  async getRevenueReport(query = {}) {
    const filters = { status: "paid" };
    if (query.startDate || query.endDate) {
      filters.createdAt = {};
      if (query.startDate) filters.createdAt.$gte = new Date(query.startDate);
      if (query.endDate) filters.createdAt.$lte = new Date(query.endDate);
    }

    const orders = await Order.find(filters)
      .populate("student", "name email")
      .sort("-createdAt")
      .limit(100);

    const summary = orders.reduce(
      (acc, o) => {
        acc.totalOrders += 1;
        acc.grossSales += o.subtotal || 0;
        acc.discounts += o.discountTotal || 0;
        acc.netRevenue += o.total || 0;
        return acc;
      },
      { totalOrders: 0, grossSales: 0, discounts: 0, netRevenue: 0 }
    );

    return { summary, orders };
  }

  async exportReportCsv(type = "revenue") {
    if (type === "courses") {
      const courses = await Course.find()
        .populate("instructor", "name email")
        .populate("category", "name");
      const headers = ["ID", "Title", "Instructor", "Category", "Level", "Price", "Status", "Enrollments", "Rating"];
      const rows = courses.map(c => [
        `"${c._id}"`,
        `"${(c.title || "").replace(/"/g, '""')}"`,
        `"${(c.instructor?.name || "").replace(/"/g, '""')}"`,
        `"${(c.category?.name || "").replace(/"/g, '""')}"`,
        `"${c.level}"`,
        c.price,
        `"${c.status}"`,
        c.enrollmentCount || 0,
        c.ratingAverage || 0
      ]);
      return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    }

    if (type === "users") {
      const users = await User.find().select("name email role isEmailVerified createdAt");
      const headers = ["ID", "Name", "Email", "Role", "EmailVerified", "CreatedAt"];
      const rows = users.map(u => [
        `"${u._id}"`,
        `"${(u.name || "").replace(/"/g, '""')}"`,
        `"${(u.email || "").replace(/"/g, '""')}"`,
        `"${u.role}"`,
        u.isEmailVerified,
        `"${u.createdAt.toISOString()}"`
      ]);
      return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    }

    // Default: revenue orders
    const orders = await Order.find().populate("student", "name email").sort("-createdAt");
    const headers = ["OrderID", "Date", "CustomerName", "CustomerEmail", "CoursesCount", "Subtotal", "Discount", "Total", "Status", "Coupon"];
    const rows = orders.map(o => [
      `"${o._id}"`,
      `"${o.createdAt.toISOString()}"`,
      `"${(o.student?.name || "").replace(/"/g, '""')}"`,
      `"${(o.student?.email || "").replace(/"/g, '""')}"`,
      (o.items || []).length,
      o.subtotal || 0,
      o.discountTotal || 0,
      o.total || 0,
      `"${o.status}"`,
      `"${o.couponCode || ""}"`
    ]);
    return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  }
}

export const reportService = new ReportService();

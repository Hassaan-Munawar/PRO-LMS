import {
  BookOpen,
  CheckCircle,
  Download,
  FolderPlus,
  Layers,
  Loader2,
  PlusCircle,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Trash2,
  UserCheck,
  Users
} from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import {
  useAdminCourses,
  useAdminCoupons,
  useAdminOrders,
  useAdminUsers,
  useCreateCategory,
  useCreateCoupon,
  useDeleteCategory,
  useDeleteCoupon,
  usePlatformReport,
  useUpdateCourseStatus,
  useUpdateUser
} from "../hooks/useAdmin";
import { useCategories } from "../hooks/useCatalog";
import { adminService } from "../services/admin.service";
import { useAuthStore } from "../store/authStore";

function Stat({ label, value, icon: Icon, subtext }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      {subtext ? <p className="mt-1 text-xs text-muted-foreground">{subtext}</p> : null}
    </section>
  );
}

export function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [activeTab, setActiveTab] = useState("overview");

  // Queries
  const usersQuery = useAdminUsers({ limit: 50 });
  const coursesQuery = useAdminCourses({ limit: 50 });
  const ordersQuery = useAdminOrders({ limit: 50 });
  const couponsQuery = useAdminCoupons({ limit: 50 });
  const categoriesQuery = useCategories();
  const reportQuery = usePlatformReport();

  // Mutations
  const updateUser = useUpdateUser();
  const updateCourseStatus = useUpdateCourseStatus();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();
  const createCoupon = useCreateCoupon();
  const deleteCoupon = useDeleteCoupon();

  // Local form states
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState("percentage");
  const [couponAmount, setCouponAmount] = useState(15);
  const [couponLimit, setCouponLimit] = useState(100);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  const users = usersQuery.data?.users || [];
  const courses = coursesQuery.data?.courses || [];
  const orders = ordersQuery.data?.orders || [];
  const coupons = couponsQuery.data?.coupons || [];
  const categories = categoriesQuery.data || [];
  const report = reportQuery.data?.metrics || {};

  function handleCreateCategory(e) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    createCategory.mutate(
      { name: newCatName.trim(), description: newCatDesc.trim() },
      {
        onSuccess: () => {
          setNewCatName("");
          setNewCatDesc("");
        }
      }
    );
  }

  function handleCreateCoupon(e) {
    e.preventDefault();
    if (!couponCode.trim()) return;
    createCoupon.mutate(
      {
        code: couponCode.trim().toUpperCase(),
        discountType: couponType,
        discountAmount: Number(couponAmount),
        usageLimit: Number(couponLimit) || null
      },
      {
        onSuccess: () => {
          setCouponCode("");
          setCouponAmount(15);
        }
      }
    );
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-primary">Platform Administration</p>
          <h1 className="text-2xl font-semibold text-foreground">Admin CMS & Operations</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => adminService.exportReport("revenue")}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-muted shadow-sm transition"
          >
            <Download className="h-3.5 w-3.5" /> Export Revenue CSV
          </button>
          <button
            onClick={() => adminService.exportReport("courses")}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-muted shadow-sm transition"
          >
            <Download className="h-3.5 w-3.5" /> Export Courses CSV
          </button>
        </div>
      </div>

      {/* Admin Tabs */}
      <nav className="flex gap-2 border-b border-border pb-2 overflow-x-auto text-sm font-medium">
        {[
          { id: "overview", label: "Overview & Reports", icon: Layers },
          { id: "users", label: `Users (${users.length})`, icon: Users },
          { id: "courses", label: `Courses (${courses.length})`, icon: BookOpen },
          { id: "categories", label: `Categories (${categories.length})`, icon: FolderPlus },
          { id: "coupons", label: `Coupons (${coupons.length})`, icon: Tag },
          { id: "orders", label: `Orders (${orders.length})`, icon: Receipt }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm transition shrink-0 ${
                active
                  ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Tab: Overview */}
      {activeTab === "overview" ? (
        <section className="grid gap-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Total Users" value={report.totalUsers ?? users.length} icon={Users} subtext={`${report.totalStudents || 0} students · ${report.totalInstructors || 0} instructors`} />
            <Stat label="Published Courses" value={report.publishedCourses ?? courses.filter(c => c.status === "published").length} icon={BookOpen} subtext={`of ${report.totalCourses ?? courses.length} total created`} />
            <Stat label="Total Enrollments" value={report.totalEnrollments ?? 0} icon={CheckCircle} subtext={`${report.completionRate ?? 0}% overall completion`} />
            <Stat label="Gross Revenue" value={`$${report.totalRevenue ?? 0}`} icon={Receipt} subtext={`$${report.totalDiscounts ?? 0} in discounts`} />
          </div>

          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="font-semibold text-lg mb-3">System Health & RBAC</h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              <span>Full administrator authority active. You can manage roles, approve courses, configure catalog categories, and generate reports.</span>
            </div>
          </section>
        </section>
      ) : null}

      {/* Tab: Users */}
      {activeTab === "users" ? (
        <section className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="p-4 border-b border-border flex justify-between items-center">
            <h2 className="font-semibold">Manage Users & Roles</h2>
            <span className="text-xs text-muted-foreground">Showing {users.length} users</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs uppercase font-semibold text-muted-foreground border-b border-border">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Verified</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((item) => (
                  <tr key={item._id} className="hover:bg-muted/50 transition">
                    <td className="p-3">
                      <p className="font-medium text-foreground">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.email}</p>
                    </td>
                    <td className="p-3">
                      <select
                        value={item.role}
                        onChange={(e) => updateUser.mutate({ userId: item._id, data: { role: e.target.value } })}
                        disabled={item._id === (user._id || user.id)}
                        className="h-8 rounded border border-border bg-background px-2 text-xs font-medium"
                      >
                        <option value="student">Student</option>
                        <option value="instructor">Instructor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                        item.isEmailVerified ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}>
                        {item.isEmailVerified ? "Verified" : "Pending"}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => updateUser.mutate({ userId: item._id, data: { isEmailVerified: !item.isEmailVerified } })}
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <UserCheck className="h-3.5 w-3.5" /> Toggle Verify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Tab: Courses */}
      {activeTab === "courses" ? (
        <section className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="p-4 border-b border-border flex justify-between items-center">
            <h2 className="font-semibold">Course Moderation & Status</h2>
            <span className="text-xs text-muted-foreground">Showing {courses.length} courses</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs uppercase font-semibold text-muted-foreground border-b border-border">
                <tr>
                  <th className="p-3">Course</th>
                  <th className="p-3">Instructor</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Moderate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {courses.map((course) => (
                  <tr key={course._id} className="hover:bg-muted/50 transition">
                    <td className="p-3">
                      <p className="font-medium text-foreground">{course.title}</p>
                      <p className="text-xs text-muted-foreground">{course.level} · {course.category?.name || "General"}</p>
                    </td>
                    <td className="p-3 text-xs">{course.instructor?.name || "Instructor"}</td>
                    <td className="p-3 font-medium text-xs">{course.price === 0 ? "Free" : `$${course.price}`}</td>
                    <td className="p-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                        course.status === "published"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : course.status === "review"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          : "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
                      }`}>
                        {course.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        {course.status !== "published" ? (
                          <button
                            onClick={() => updateCourseStatus.mutate({ courseId: course._id, status: "published" })}
                            className="h-7 rounded bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
                          >
                            Approve & Publish
                          </button>
                        ) : null}
                        {course.status === "published" ? (
                          <button
                            onClick={() => updateCourseStatus.mutate({ courseId: course._id, status: "draft" })}
                            className="h-7 rounded border border-border px-2.5 text-xs font-medium hover:bg-muted"
                          >
                            Unpublish
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Tab: Categories */}
      {activeTab === "categories" ? (
        <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold">Categories ({categories.length})</h2>
            </div>
            <div className="divide-y divide-border">
              {categories.map((cat) => (
                <div key={cat._id} className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">{cat.name}</h3>
                    <p className="text-xs text-muted-foreground">{cat.description || "No description"} · Slug: {cat.slug}</p>
                  </div>
                  <button
                    onClick={() => deleteCategory.mutate(cat._id)}
                    disabled={deleteCategory.isPending}
                    className="h-8 w-8 rounded text-muted-foreground hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleCreateCategory} className="h-fit rounded-lg border border-border bg-card p-5 shadow-sm grid gap-3">
            <h3 className="font-semibold text-base flex items-center gap-1.5">
              <FolderPlus className="h-4 w-4 text-primary" /> Add Category
            </h3>
            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Name
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Artificial Intelligence"
                className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none ring-ring focus:ring-2"
                required
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Description
              <textarea
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Brief category summary"
                className="h-20 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none ring-ring focus:ring-2"
              />
            </label>
            <button
              type="submit"
              disabled={createCategory.isPending || !newCatName.trim()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50"
            >
              {createCategory.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlusCircle className="h-3.5 w-3.5" />}
              Create Category
            </button>
          </form>
        </section>
      ) : null}

      {/* Tab: Coupons */}
      {activeTab === "coupons" ? (
        <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold">Discount Coupons ({coupons.length})</h2>
            </div>
            <div className="divide-y divide-border">
              {coupons.map((coupon) => (
                <div key={coupon._id} className="p-4 flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold text-sm bg-muted px-2 py-0.5 rounded text-foreground">
                      {coupon.code}
                    </span>
                    <p className="text-xs text-muted-foreground mt-1">
                      {coupon.discountType === "percentage" ? `${coupon.discountAmount}% off` : `$${coupon.discountAmount} off`} · Used: {coupon.usedCount} {coupon.usageLimit ? `/ ${coupon.usageLimit}` : ""}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteCoupon.mutate(coupon._id)}
                    className="h-8 w-8 rounded text-muted-foreground hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {coupons.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground text-center">No coupons configured yet.</p>
              ) : null}
            </div>
          </div>

          <form onSubmit={handleCreateCoupon} className="h-fit rounded-lg border border-border bg-card p-5 shadow-sm grid gap-3">
            <h3 className="font-semibold text-base flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-primary" /> Add Coupon
            </h3>
            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Coupon Code
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. BLACKFRIDAY50"
                className="h-9 rounded-md border border-border bg-background px-3 text-sm font-mono text-foreground outline-none ring-ring focus:ring-2 uppercase"
                required
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
                Type
                <select
                  value={couponType}
                  onChange={(e) => setCouponType(e.target.value)}
                  className="h-9 rounded-md border border-border bg-background px-2 text-sm text-foreground"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed ($)</option>
                </select>
              </label>
              <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
                Amount
                <input
                  type="number"
                  min="1"
                  value={couponAmount}
                  onChange={(e) => setCouponAmount(e.target.value)}
                  className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground"
                  required
                />
              </label>
            </div>
            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Usage Limit
              <input
                type="number"
                min="1"
                value={couponLimit}
                onChange={(e) => setCouponLimit(e.target.value)}
                placeholder="Optional max uses"
                className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground"
              />
            </label>
            <button
              type="submit"
              disabled={createCoupon.isPending || !couponCode.trim()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50"
            >
              {createCoupon.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlusCircle className="h-3.5 w-3.5" />}
              Create Coupon
            </button>
          </form>
        </section>
      ) : null}

      {/* Tab: Orders */}
      {activeTab === "orders" ? (
        <section className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="p-4 border-b border-border flex justify-between items-center">
            <h2 className="font-semibold">Platform Orders ({orders.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs uppercase font-semibold text-muted-foreground border-b border-border">
                <tr>
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Student</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-muted/50 transition">
                    <td className="p-3 font-mono text-xs">{order._id.slice(-8).toUpperCase()}</td>
                    <td className="p-3">
                      <p className="font-medium text-foreground">{order.student?.name || "Student"}</p>
                      <p className="text-xs text-muted-foreground">{order.student?.email}</p>
                    </td>
                    <td className="p-3 font-semibold text-xs">{order.currency} {order.total}</td>
                    <td className="p-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                        order.status === "paid" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </main>
  );
}

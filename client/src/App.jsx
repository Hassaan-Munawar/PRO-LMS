import { Award, Bell, BookOpen, ChartNoAxesCombined, ClipboardCheck, GraduationCap, Heart, LayoutDashboard, LogOut, Menu, MessagesSquare, Moon, ReceiptText, Search, Settings, ShieldCheck, ShoppingCart, Sun, UserCircle, X } from "lucide-react";
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { lazy, Suspense, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Toaster, toast } from "sonner";
import { useAuthStore } from "./store/authStore";
import { useLogout } from "./hooks/useAuth";
import { useCart } from "./hooks/useCommerce";
import { useNotifications } from "./hooks/useNotifications";
import { setAuthExpiredHandler } from "./lib/apiClient";
import { connectSocket, disconnectSocket } from "./lib/socket";

const lazyPage = (loader, exportName) => lazy(() => loader().then((module) => ({ default: module[exportName] })));

const LoginPage = lazyPage(() => import("./pages/AuthPages.jsx"), "LoginPage");
const RegisterPage = lazyPage(() => import("./pages/AuthPages.jsx"), "RegisterPage");
const ForgotPasswordPage = lazyPage(() => import("./pages/AuthPages.jsx"), "ForgotPasswordPage");
const ResetPasswordPage = lazyPage(() => import("./pages/AuthPages.jsx"), "ResetPasswordPage");
const VerifyEmailPage = lazyPage(() => import("./pages/AuthPages.jsx"), "VerifyEmailPage");
const SettingsPage = lazyPage(() => import("./pages/SettingsPage.jsx"), "SettingsPage");
const AdminDashboardPage = lazyPage(() => import("./pages/AdminDashboardPage.jsx"), "AdminDashboardPage");
const AnalyticsPage = lazyPage(() => import("./pages/AnalyticsPage.jsx"), "AnalyticsPage");
const ActivitiesPage = lazyPage(() => import("./pages/ActivitiesPage.jsx"), "ActivitiesPage");
const CartPage = lazyPage(() => import("./pages/CartPage.jsx"), "CartPage");
const CatalogPage = lazyPage(() => import("./pages/CatalogPage.jsx"), "CatalogPage");
const CourseDetailPage = lazyPage(() => import("./pages/CourseDetailPage.jsx"), "CourseDetailPage");
const DiscussionsPage = lazyPage(() => import("./pages/DiscussionsPage.jsx"), "DiscussionsPage");
const InstructorDashboardPage = lazyPage(() => import("./pages/InstructorDashboardPage.jsx"), "InstructorDashboardPage");
const NotificationsPage = lazyPage(() => import("./pages/NotificationsPage.jsx"), "NotificationsPage");
const ProfilePage = lazyPage(() => import("./pages/ProfilePage.jsx"), "ProfilePage");
const StudentDashboardPage = lazyPage(() => import("./pages/StudentDashboardPage.jsx"), "StudentDashboardPage");
const WishlistPage = lazyPage(() => import("./pages/WishlistPage.jsx"), "WishlistPage");
const LearningPage = lazyPage(() => import("./pages/LearningPage.jsx"), "LearningPage");
const MessagesPage = lazyPage(() => import("./pages/MessagesPage.jsx"), "MessagesPage");
const CertificatesPage = lazyPage(() => import("./pages/CertificatesPage.jsx"), "CertificatesPage");
const LandingPage = lazyPage(() => import("./pages/LandingPage.jsx"), "LandingPage");
const OrdersPage = lazyPage(() => import("./pages/OrdersPage.jsx"), "OrdersPage");

function getNavigation(user) {
  if (!user) {
    return [{ href: "/courses", label: "Explore Courses", icon: Search }];
  }

  if (user.role === "student") {
    return [
      { href: "/courses", label: "Explore", icon: Search },
      { href: "/student", label: "My Learning", icon: GraduationCap },
      { href: "/activities", label: "Activities", icon: ClipboardCheck },
      { href: "/discussions", label: "Community", icon: MessagesSquare }
    ];
  }

  if (user.role === "instructor") {
    return [
      { href: "/instructor", label: "Studio & Courses", icon: BookOpen },
      { href: "/discussions", label: "Community Q&A", icon: MessagesSquare },
      { href: "/courses", label: "Explore Catalog", icon: Search }
    ];
  }

  if (user.role === "admin") {
    return [
      { href: "/admin", label: "Admin Console", icon: ShieldCheck },
      { href: "/analytics", label: "Platform Analytics", icon: ChartNoAxesCombined },
      { href: "/courses", label: "Explore Catalog", icon: Search }
    ];
  }

  return [{ href: "/courses", label: "Explore", icon: Search }];
}

function getUtilityNavigation(user) {
  if (!user) {
    return [
      { href: "/cart", label: "Cart", icon: ShoppingCart, hasBadge: false }
    ];
  }

  if (user.role === "student") {
    return [
      { href: "/wishlist", label: "Wishlist", icon: Heart },
      { href: "/cart", label: "Cart", icon: ShoppingCart, badgeType: "cart" },
      { href: "/orders", label: "Orders", icon: ReceiptText },
      { href: "/certificates", label: "Certificates", icon: Award },
      { href: "/messages", label: "Messages", icon: MessagesSquare },
      { href: "/notifications", label: "Notifications", icon: Bell, badgeType: "notifications" },
      { href: "/settings", label: "Settings", icon: Settings }
    ];
  }

  if (user.role === "instructor" || user.role === "admin") {
    return [
      { href: "/messages", label: "Messages", icon: MessagesSquare },
      { href: "/notifications", label: "Notifications", icon: Bell, badgeType: "notifications" },
      { href: "/settings", label: "Settings", icon: Settings }
    ];
  }

  return [];
}

const roleBadgeStyles = {
  admin: "bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300 border border-purple-300 dark:border-purple-800",
  instructor: "bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-300 dark:border-blue-800",
  student: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
};

function PageFrame({ title, eyebrow, children }) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">{eyebrow}</p>
        <h1 className="text-2xl font-semibold tracking-normal text-foreground">{title}</h1>
      </div>
      {children}
    </main>
  );
}

function EmptyState({ title, body }) {
  return (
    <section className="rounded-lg border border-border bg-card p-6 text-card-foreground shadow-sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{body}</p>
    </section>
  );
}

function NavItem({ item, compact = false, badge = 0, onClick }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.href}
      onClick={onClick}
      title={compact ? item.label : undefined}
      className={({ isActive }) =>
        compact
          ? `relative inline-flex h-9 w-9 items-center justify-center rounded-md transition ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
          : `inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
      }
    >
      <Icon className="h-4 w-4" />
      {badge > 0 ? (
        <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground shadow-sm">
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
      {!compact ? item.label : <span className="sr-only">{item.label}</span>}
    </NavLink>
  );
}

function Shell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => window.localStorage.getItem("prolms_theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const logout = useLogout();
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  const cartQuery = useCart();
  const unreadNotificationsQuery = useNotifications({ unreadOnly: true, limit: 1 });
  const primaryNavigation = getNavigation(user);
  const utilityNavigation = getUtilityNavigation(user);
  const cartCount = cartQuery.data?.cart?.items?.length || 0;
  const unreadNotificationsCount = unreadNotificationsQuery.data?.meta?.total || unreadNotificationsQuery.data?.notifications?.length || 0;

  function badgeCountFor(item) {
    if (item.badgeType === "cart") return cartCount;
    if (item.badgeType === "notifications") return unreadNotificationsCount;
    return 0;
  }

  useEffect(() => {
    setAuthExpiredHandler(() => {
      queryClient.clear();
      if (!window.location.pathname.startsWith("/login")) {
        navigate("/login?expired=1", { replace: true });
      }
    });
    return () => setAuthExpiredHandler(null);
  }, [navigate, queryClient]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("prolms_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (accessToken) {
      const socket = connectSocket(accessToken);

      function handleNotification(notification) {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        toast.info(notification.title || "New notification", {
          description: notification.body || notification.message,
          action: notification.actionUrl
            ? {
                label: "View",
                onClick: () => navigate(notification.actionUrl)
              }
            : undefined
        });
      }

      function handleMessageNotification(payload) {
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
        if (payload?.conversationId) {
          queryClient.invalidateQueries({ queryKey: ["messages", payload.conversationId] });
        }
        if (!location.pathname.startsWith("/messages")) {
          toast.message(`New message from ${payload?.senderName || "Member"}`, {
            description: payload?.message?.body,
            action: {
              label: "Open",
              onClick: () => navigate("/messages")
            }
          });
        }
      }

      socket.on("notification:new", handleNotification);
      socket.on("message:notification", handleMessageNotification);
      return () => {
        socket.off("notification:new", handleNotification);
        socket.off("message:notification", handleMessageNotification);
      };
    } else {
      disconnectSocket();
    }
  }, [accessToken, queryClient, navigate, location.pathname]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster richColors position="top-right" />
      <header className="sticky top-0 z-30 border-b border-border/80 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={closeMenu}>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm"><LayoutDashboard className="h-5 w-5" /></span>
            <span className="text-base font-bold tracking-tight">PROLMS</span>
          </Link>
          <nav aria-label="Primary navigation" className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
            {primaryNavigation.map((item) => <NavItem key={item.href} item={item} />)}
          </nav>
          <div className="flex shrink-0 items-center gap-1.5">
            <nav aria-label="Account navigation" className="hidden items-center gap-0.5 xl:flex">
              {utilityNavigation.map((item) => (
                <NavItem
                  key={item.href}
                  item={item}
                  badge={badgeCountFor(item)}
                  compact
                />
              ))}
            </nav>
            <span className="mx-1 hidden h-5 w-px bg-border xl:block" />
            <button aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")} className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {user ? (
              <>
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `hidden h-9 items-center gap-2 rounded-md px-2 text-sm font-medium transition sm:inline-flex ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`
                  }
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <UserCircle className="h-4 w-4" />
                  </span>
                  <span className="hidden max-w-28 truncate lg:inline">{user.name}</span>
                  <span className={`hidden text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded sm:inline capitalize ${roleBadgeStyles[user.role] || "bg-muted text-muted-foreground"}`}>
                    {user.role}
                  </span>
                </NavLink>
                <button
                  aria-label="Sign out"
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hidden h-9 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground sm:inline-flex">Sign in</Link>
                <Link to="/register" className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90">Get started</Link>
              </>
            )}
            <button aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen((current) => !current)} className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground lg:hidden">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menuOpen ? (
          <div className="border-t border-border bg-card px-4 py-3 shadow-lg lg:hidden">
            <nav aria-label="Mobile navigation" className="mx-auto grid max-w-7xl gap-1">
              <p className="px-3 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Navigate</p>
              {primaryNavigation.map((item) => <NavItem key={item.href} item={item} onClick={closeMenu} />)}
              {user ? (
                <>
                  <p className="mt-2 border-t border-border px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Workspace</p>
                  {utilityNavigation.map((item) => (
                    <NavItem
                      key={item.href}
                      item={item}
                      badge={badgeCountFor(item)}
                      onClick={closeMenu}
                    />
                  ))}
                  <NavItem item={{ href: "/profile", label: `Profile (${user.role})`, icon: UserCircle }} onClick={closeMenu} />
                </>
              ) : (
                <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                  <Link to="/login" onClick={closeMenu} className="flex h-9 items-center justify-center rounded-md border border-border text-sm font-medium">
                    Sign in
                  </Link>
                  <Link to="/register" onClick={closeMenu} className="flex h-9 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                    Get started
                  </Link>
                </div>
              )}
            </nav>
          </div>
        ) : null}
      </header>
      <Suspense fallback={<main className="mx-auto flex min-h-[50vh] w-full max-w-7xl items-center justify-center px-4 text-sm text-muted-foreground">Loading workspace...</main>}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/learn/:enrollmentId" element={<LearningPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/certificates" element={<CertificatesPage />} />
        <Route path="/courses/:slug" element={<CourseDetailPage />} />
        <Route path="/discussions" element={<DiscussionsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/" element={<LandingPage />} />
        <Route path="/courses" element={<CatalogPage />} />
        <Route
          path="/student"
          element={<StudentDashboardPage />}
        />
        <Route
          path="/instructor"
          element={<InstructorDashboardPage />}
        />
        <Route
          path="/admin"
          element={<AdminDashboardPage />}
        />
        <Route
          path="/analytics"
          element={<AnalyticsPage />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </div>
  );
}

export default function App() {
  return <Shell />;
}

import { Award, Bell, BookOpen, ChartNoAxesCombined, ClipboardCheck, GraduationCap, Heart, LayoutDashboard, LogOut, Menu, MessagesSquare, Moon, ReceiptText, Search, Settings, ShieldCheck, ShoppingCart, Sun, UserCircle, X } from "lucide-react";
import { Link, Navigate, NavLink, Route, Routes } from "react-router-dom";
import { lazy, Suspense, useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import { useAuthStore } from "./store/authStore";
import { useLogout } from "./hooks/useAuth";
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
  const primary = [{ href: "/courses", label: "Explore", icon: Search }];

  if (user?.role === "student") {
    primary.push(
      { href: "/student", label: "My Learning", icon: GraduationCap },
      { href: "/activities", label: "Activities", icon: ClipboardCheck },
      { href: "/discussions", label: "Community", icon: MessagesSquare }
    );
  }

  if (user?.role === "instructor") {
    primary.push({ href: "/instructor", label: "Teach", icon: BookOpen }, { href: "/discussions", label: "Community", icon: MessagesSquare });
  }

  if (user?.role === "admin") {
    primary.push({ href: "/admin", label: "Admin", icon: ShieldCheck }, { href: "/analytics", label: "Analytics", icon: ChartNoAxesCombined });
  }

  return primary;
}

const utilityNavigation = [
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/cart", label: "Cart", icon: ShoppingCart },
  { href: "/orders", label: "Orders", icon: ReceiptText },
  { href: "/messages", label: "Messages", icon: MessagesSquare },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/certificates", label: "Certificates", icon: Award },
  { href: "/settings", label: "Settings", icon: Settings }
];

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

function NavItem({ item, compact = false, onClick }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.href}
      onClick={onClick}
      title={compact ? item.label : undefined}
      className={({ isActive }) =>
        compact
          ? `inline-flex h-9 w-9 items-center justify-center rounded-md transition ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
          : `inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
      }
    >
      <Icon className="h-4 w-4" />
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
  const primaryNavigation = getNavigation(user);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("prolms_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (accessToken) {
      const socket = connectSocket(accessToken);
      function handleNotification(notification) {
        toast.info(notification.title || "New notification", {
          description: notification.message
        });
      }
      socket.on("notification:new", handleNotification);
      return () => {
        socket.off("notification:new", handleNotification);
      };
    } else {
      disconnectSocket();
    }
  }, [accessToken]);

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
          <div className="flex shrink-0 items-center gap-1">
            {user ? <nav aria-label="Account navigation" className="hidden items-center gap-0.5 xl:flex">{utilityNavigation.map((item) => <NavItem key={item.href} item={item} compact />)}</nav> : null}
            <span className="mx-1 hidden h-5 w-px bg-border xl:block" />
            <button aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")} className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {user ? <><NavLink to="/profile" className={({ isActive }) => `hidden h-9 items-center gap-2 rounded-md px-2 text-sm font-medium transition sm:inline-flex ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}><span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary"><UserCircle className="h-4 w-4" /></span><span className="hidden max-w-24 truncate lg:inline">{user.name}</span></NavLink><button aria-label="Sign out" onClick={() => logout.mutate()} disabled={logout.isPending} className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-60"><LogOut className="h-4 w-4" /></button></> : <><Link to="/login" className="hidden h-9 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground sm:inline-flex">Sign in</Link><Link to="/register" className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90">Get started</Link></>}
            <button aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen((current) => !current)} className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground lg:hidden">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menuOpen ? <div className="border-t border-border bg-card px-4 py-3 shadow-lg lg:hidden"><nav aria-label="Mobile navigation" className="mx-auto grid max-w-7xl gap-1"><p className="px-3 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Navigate</p>{primaryNavigation.map((item) => <NavItem key={item.href} item={item} onClick={closeMenu} />)}{user ? <><p className="mt-2 border-t border-border px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Workspace</p>{utilityNavigation.map((item) => <NavItem key={item.href} item={item} onClick={closeMenu} />)}<NavItem item={{ href: "/profile", label: "Profile", icon: UserCircle }} onClick={closeMenu} /></> : null}</nav></div> : null}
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

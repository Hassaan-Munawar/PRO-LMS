import { Bell, Check, Laptop, Moon, PlaySquare, Save, Settings, Shield, Sun, Volume2 } from "lucide-react";
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuthStore } from "../store/authStore";

export function SettingsPage() {
  const user = useAuthStore((state) => state.user);

  const [theme, setTheme] = useState(
    () => window.localStorage.getItem("prolms_theme") || "system"
  );
  const [autoplay, setAutoplay] = useState(
    () => window.localStorage.getItem("prolms_autoplay") !== "false"
  );
  const [playbackSpeed, setPlaybackSpeed] = useState(
    () => window.localStorage.getItem("prolms_speed") || "1.0"
  );
  const [emailAnnouncements, setEmailAnnouncements] = useState(true);
  const [emailGrades, setEmailGrades] = useState(true);
  const [emailMessages, setEmailMessages] = useState(true);
  const [emailCoupons, setEmailCoupons] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  function handleSave(e) {
    e.preventDefault();
    window.localStorage.setItem("prolms_theme", theme);
    window.localStorage.setItem("prolms_autoplay", String(autoplay));
    window.localStorage.setItem("prolms_speed", playbackSpeed);

    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (theme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", isDark);
    }

    toast.success("Preferences updated successfully");
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-primary">Preferences</p>
          <h1 className="text-2xl font-semibold text-foreground">Account & System Settings</h1>
        </div>

        <form onSubmit={handleSave} className="grid gap-6">
          {/* Appearance Section */}
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm grid gap-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Sun className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-base">Appearance & Interface</h2>
            </div>
            <div className="grid gap-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Theme Mode</span>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "light", label: "Light", icon: Sun },
                  { id: "dark", label: "Dark", icon: Moon },
                  { id: "system", label: "System", icon: Laptop }
                ].map((item) => {
                  const Icon = item.icon;
                  const active = theme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      className={`flex flex-col items-center justify-center gap-2 rounded-lg border p-4 text-sm font-medium transition ${
                        active
                          ? "border-primary bg-primary/10 text-primary font-semibold shadow-sm"
                          : "border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Learning & Video Playback */}
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm grid gap-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <PlaySquare className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-base">Lecture Video Player</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-lg border border-border p-3 cursor-pointer hover:bg-muted/50 transition">
                <input
                  type="checkbox"
                  checked={autoplay}
                  onChange={(e) => setAutoplay(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <div>
                  <p className="text-sm font-medium text-foreground">Autoplay Next Lecture</p>
                  <p className="text-xs text-muted-foreground">Advance automatically when a lesson finishes</p>
                </div>
              </label>

              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                Default Playback Speed
                <select
                  value={playbackSpeed}
                  onChange={(e) => setPlaybackSpeed(e.target.value)}
                  className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground"
                >
                  <option value="0.75">0.75x</option>
                  <option value="1.0">1.0x (Normal)</option>
                  <option value="1.25">1.25x</option>
                  <option value="1.5">1.5x</option>
                  <option value="2.0">2.0x</option>
                </select>
              </label>
            </div>
          </section>

          {/* Notification Preferences */}
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm grid gap-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Bell className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-base">Email & Push Notifications</h2>
            </div>
            <div className="grid gap-3">
              {[
                { checked: emailAnnouncements, setter: setEmailAnnouncements, label: "Course Announcements", desc: "Important updates from instructors of courses you are enrolled in" },
                { checked: emailGrades, setter: setEmailGrades, label: "Grading & Activity Feedback", desc: "Notifications when your quizzes or assignments are evaluated" },
                { checked: emailMessages, setter: setEmailMessages, label: "Direct Messages", desc: "Alerts when someone messages you on the platform" },
                { checked: emailCoupons, setter: setEmailCoupons, label: "Promotions & Discounts", desc: "Periodic coupons and course discounts tailored to your interests" }
              ].map((item, index) => (
                <label key={index} className="flex items-center gap-3 rounded-lg border border-border p-3 cursor-pointer hover:bg-muted/50 transition">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => item.setter(e.target.checked)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          <button
            type="submit"
            className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            <Save className="h-4 w-4" /> Save Preferences
          </button>
        </form>
      </div>

      {/* Aside Summary */}
      <aside className="h-fit rounded-lg border border-border bg-card p-5 shadow-sm grid gap-4">
        <h2 className="font-semibold text-base">Quick Links</h2>
        <div className="grid gap-2 text-sm">
          <Link to="/profile" className="rounded-md border border-border p-3 text-muted-foreground hover:bg-muted hover:text-foreground transition flex items-center justify-between">
            <span>Edit Profile & Password</span>
            <span className="text-xs text-primary font-medium">Profile →</span>
          </Link>
          <Link to="/orders" className="rounded-md border border-border p-3 text-muted-foreground hover:bg-muted hover:text-foreground transition flex items-center justify-between">
            <span>Billing & Invoices</span>
            <span className="text-xs text-primary font-medium">Orders →</span>
          </Link>
          <Link to="/certificates" className="rounded-md border border-border p-3 text-muted-foreground hover:bg-muted hover:text-foreground transition flex items-center justify-between">
            <span>My Certificates</span>
            <span className="text-xs text-primary font-medium">View →</span>
          </Link>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Account Role</h3>
          <p className="text-sm font-medium capitalize text-foreground">{user.role}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{user.email}</p>
        </div>
      </aside>
    </main>
  );
}

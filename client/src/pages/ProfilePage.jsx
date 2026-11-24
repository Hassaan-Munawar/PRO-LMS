import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, Save, UserCircle } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Navigate } from "react-router-dom";
import { z } from "zod";
import { useChangePassword, useUpdateProfile } from "../hooks/useAuth";
import { useAuthStore } from "../store/authStore";

const profileSchema = z.object({
  name: z.string().min(2, "Name is required").max(80),
  bio: z.string().max(500).optional()
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Add a lowercase letter")
    .regex(/[A-Z]/, "Add an uppercase letter")
    .regex(/[0-9]/, "Add a number")
});

function Field({ label, error, children }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-foreground">
      {label}
      {children}
      {error ? <span className="text-xs font-medium text-red-600">{error}</span> : null}
    </label>
  );
}

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || "", bio: user?.bio || "" }
  });
  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "" }
  });

  useEffect(() => {
    profileForm.reset({ name: user?.name || "", bio: user?.bio || "" });
  }, [profileForm, user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
      <section className="grid gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-primary">Account</p>
          <h1 className="text-2xl font-semibold text-foreground">Profile</h1>
        </div>

        <form className="grid gap-4 rounded-lg border border-border bg-card p-5 shadow-sm" onSubmit={profileForm.handleSubmit((values) => updateProfile.mutate(values))}>
          <div className="flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Personal Details</h2>
          </div>
          <Field label="Name" error={profileForm.formState.errors.name?.message}>
            <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" {...profileForm.register("name")} />
          </Field>
          <Field label="Bio" error={profileForm.formState.errors.bio?.message}>
            <textarea className="min-h-28 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none ring-ring focus:ring-2" {...profileForm.register("bio")} />
          </Field>
          <button className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60" disabled={updateProfile.isPending}>
            {updateProfile.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save profile
          </button>
        </form>

        <form className="grid gap-4 rounded-lg border border-border bg-card p-5 shadow-sm" onSubmit={passwordForm.handleSubmit((values) => changePassword.mutate(values))}>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Security</h2>
          </div>
          <Field label="Current password" error={passwordForm.formState.errors.currentPassword?.message}>
            <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" type="password" {...passwordForm.register("currentPassword")} />
          </Field>
          <Field label="New password" error={passwordForm.formState.errors.newPassword?.message}>
            <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" type="password" {...passwordForm.register("newPassword")} />
          </Field>
          <button className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-md border border-border px-4 text-sm font-medium hover:bg-muted disabled:opacity-60" disabled={changePassword.isPending}>
            {changePassword.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Change password
          </button>
        </form>
      </section>

      <aside className="h-fit rounded-lg border border-border bg-card p-5 shadow-sm">
        <h2 className="font-semibold">Account Summary</h2>
        <div className="mt-4 grid gap-3 text-sm">
          <div><span className="text-muted-foreground">Email</span><p className="font-medium">{user.email}</p></div>
          <div><span className="text-muted-foreground">Role</span><p className="font-medium capitalize">{user.role}</p></div>
          <div><span className="text-muted-foreground">Email verified</span><p className="font-medium">{user.isEmailVerified ? "Yes" : "No"}</p></div>
        </div>
      </aside>
    </main>
  );
}

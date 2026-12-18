import { BadgeCheck, BookOpenCheck, KeyRound, Loader2, LogIn, UserPlus } from "lucide-react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { getRoleRedirect, useForgotPasswordForm, useLoginForm, useRegisterForm, useResetPasswordForm, useVerifyEmail } from "../hooks/useAuth";
import { useAuthStore } from "../store/authStore";

function Field({ label, error, children }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-foreground">
      {label}
      {children}
      {error ? <span className="text-xs font-medium text-red-600">{error}</span> : null}
    </label>
  );
}

function AuthLayout({ title, subtitle, icon: Icon, children }) {
  return (
    <main className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-7xl place-items-center px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid w-full max-w-md gap-6 rounded-lg border border-border bg-card p-6 shadow-sm">
        <div className="grid gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Icon className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="text-sm leading-6 text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </section>
    </main>
  );
}

export function LoginPage() {
  const user = useAuthStore((state) => state.user);
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get("expired") === "1";
  const { form, mutation } = useLoginForm();

  if (user) {
    return <Navigate to={getRoleRedirect(user.role)} replace />;
  }

  return (
    <AuthLayout title="Sign in" subtitle="Use your PROLMS account to continue learning." icon={LogIn}>
      {sessionExpired ? (
        <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-xs font-medium text-amber-900 dark:text-amber-200">
          Your session expired or could not be verified. Please sign in again to continue.
        </div>
      ) : null}
      <form className="grid gap-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <Field label="Email" error={form.formState.errors.email?.message}>
          <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" type="email" {...form.register("email")} />
        </Field>
        <Field label="Password" error={form.formState.errors.password?.message}>
          <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" type="password" {...form.register("password")} />
        </Field>
        <button className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
          Sign in
        </button>
        <Link to="/forgot-password" className="text-center text-sm font-medium text-primary hover:underline">Forgot your password?</Link>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const user = useAuthStore((state) => state.user);
  const { form, mutation } = useRegisterForm();

  if (user) {
    return <Navigate to={getRoleRedirect(user.role)} replace />;
  }

  return (
    <AuthLayout title="Create account" subtitle="Join as a learner or instructor." icon={BookOpenCheck}>
      <form className="grid gap-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <Field label="Name" error={form.formState.errors.name?.message}>
          <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" {...form.register("name")} />
        </Field>
        <Field label="Email" error={form.formState.errors.email?.message}>
          <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" type="email" {...form.register("email")} />
        </Field>
        <Field label="Password" error={form.formState.errors.password?.message}>
          <input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" type="password" {...form.register("password")} />
        </Field>
        <Field label="Role" error={form.formState.errors.role?.message}>
          <select className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" {...form.register("role")}>
            <option value="student">Student</option>
            <option value="instructor">Instructor</option>
          </select>
        </Field>
        <button className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          Create account
        </button>
      </form>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const { form, mutation } = useForgotPasswordForm();

  return <AuthLayout title="Reset your password" subtitle="Enter your account email and we’ll send reset instructions if it exists." icon={KeyRound}><form className="grid gap-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}><Field label="Email" error={form.formState.errors.email?.message}><input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" type="email" autoComplete="email" {...form.register("email")} /></Field><button className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60" disabled={mutation.isPending}>{mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}Send reset instructions</button><Link to="/login" className="text-center text-sm font-medium text-primary hover:underline">Back to sign in</Link></form></AuthLayout>;
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const { form, mutation } = useResetPasswordForm(searchParams.get("token") || "");

  return <AuthLayout title="Choose a new password" subtitle="Use a strong password with uppercase, lowercase, and a number." icon={KeyRound}><form className="grid gap-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}><Field label="New password" error={form.formState.errors.password?.message}><input className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2" type="password" autoComplete="new-password" {...form.register("password")} /></Field><input type="hidden" {...form.register("token")} />{form.formState.errors.token?.message ? <p className="text-xs font-medium text-red-600">{form.formState.errors.token.message}</p> : null}<button className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60" disabled={mutation.isPending}>{mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}Reset password</button><Link to="/login" className="text-center text-sm font-medium text-primary hover:underline">Back to sign in</Link></form></AuthLayout>;
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const verifyEmail = useVerifyEmail();

  return <AuthLayout title="Verify your email" subtitle="Confirm your email address to secure your PROLMS account." icon={BadgeCheck}><div className="grid gap-4">{!token ? <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">The verification link is missing its token. Please open the link from your email again.</p> : <><p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">Ready to verify this email address.</p><button onClick={() => verifyEmail.mutate(token)} disabled={verifyEmail.isPending} className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60">{verifyEmail.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <BadgeCheck className="h-4 w-4" />}Verify email</button></>}<Link to="/" className="text-center text-sm font-medium text-primary hover:underline">Return to PROLMS</Link></div></AuthLayout>;
}

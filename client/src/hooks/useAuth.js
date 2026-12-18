import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { authService } from "../services/auth.service";
import { useAuthStore } from "../store/authStore";

export function getRoleRedirect(role) {
  if (role === "admin") return "/admin";
  if (role === "instructor") return "/instructor";
  return "/student";
}

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[a-z]/, "Add a lowercase letter")
  .regex(/[A-Z]/, "Add an uppercase letter")
  .regex(/[0-9]/, "Add a number");

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required")
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  password,
  role: z.enum(["student", "instructor"]).default("student")
});

const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email")
});

const resetPasswordSchema = z.object({
  token: z.string().min(32, "A valid reset token is required"),
  password
});

export function useLoginForm() {
  const setSession = useAuthStore((state) => state.setSession);
  const navigate = useNavigate();
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" }
  });
  const mutation = useMutation({
    mutationFn: authService.login,
    onSuccess(data) {
      setSession(data);
      toast.success("Signed in successfully");
      navigate(getRoleRedirect(data.user?.role));
    },
    onError(error) {
      toast.error(error.message);
    }
  });

  return { form, mutation };
}

export function useRegisterForm() {
  const setSession = useAuthStore((state) => state.setSession);
  const navigate = useNavigate();
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", role: "student" }
  });
  const mutation = useMutation({
    mutationFn: authService.register,
    onSuccess(data) {
      setSession(data);
      toast.success("Account created successfully");
      navigate(getRoleRedirect(data.user?.role));
    },
    onError(error) {
      toast.error(error.message);
    }
  });

  return { form, mutation };
}

export function useCurrentUser() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["current-user"],
    queryFn: authService.getProfile,
    enabled: Boolean(accessToken)
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useMutation({
    mutationFn: authService.updateProfile,
    onSuccess(user) {
      setSession({ user, tokens: { accessToken } });
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
      toast.success("Profile updated");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useChangePassword() {
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: authService.changePassword,
    onSuccess() {
      clearSession();
      toast.success("Password changed. Please sign in again.");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(refreshToken || undefined),
    onSuccess() {
      clearSession();
      queryClient.clear();
      toast.success("Signed out successfully");
    },
    onError(error) {
      clearSession();
      queryClient.clear();
      toast.error(error.message);
    }
  });
}

export function useForgotPasswordForm() {
  const form = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });
  const mutation = useMutation({
    mutationFn: ({ email }) => authService.requestPasswordReset(email),
    onSuccess() {
      toast.success("If an account exists, reset instructions have been sent.");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
  return { form, mutation };
}

export function useResetPasswordForm(token = "") {
  const form = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { token, password: "" } });
  const mutation = useMutation({
    mutationFn: authService.resetPassword,
    onSuccess() {
      toast.success("Password reset successfully. You can sign in now.");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
  return { form, mutation };
}

export function useVerifyEmail() {
  const setUser = useAuthStore((state) => state.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.verifyEmail,
    onSuccess(user) {
      setUser(user);
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
      toast.success("Email verified successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

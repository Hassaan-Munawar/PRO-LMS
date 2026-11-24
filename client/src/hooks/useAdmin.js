import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminService } from "../services/admin.service";
import { useAuthStore } from "../store/authStore";

function useAdminEnabled() {
  const user = useAuthStore((state) => state.user);
  return user?.role === "admin";
}

export function useAdminUsers(filters = {}) {
  const enabled = useAdminEnabled();

  return useQuery({
    queryKey: ["admin", "users", filters],
    queryFn: () => adminService.listUsers(filters),
    enabled
  });
}

export function useAdminCourses(filters = {}) {
  const enabled = useAdminEnabled();

  return useQuery({
    queryKey: ["admin", "courses", filters],
    queryFn: () => adminService.listCourses(filters),
    enabled
  });
}

export function useAdminOrders(filters = {}) {
  const enabled = useAdminEnabled();

  return useQuery({
    queryKey: ["admin", "orders", filters],
    queryFn: () => adminService.listOrders(filters),
    enabled
  });
}

export function useAdminCoupons(filters = {}) {
  const enabled = useAdminEnabled();

  return useQuery({
    queryKey: ["admin", "coupons", filters],
    queryFn: () => adminService.listCoupons(filters),
    enabled
  });
}

export function usePlatformReport() {
  const enabled = useAdminEnabled();

  return useQuery({
    queryKey: ["admin", "report"],
    queryFn: () => adminService.getPlatformReport(),
    enabled
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }) => adminService.updateUser(userId, data),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success("User updated successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useUpdateCourseStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ courseId, status }) => adminService.updateCourseStatus(courseId, status),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast.success("Course status updated");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminService.createCoupon,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
      toast.success("Coupon created successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminService.deleteCoupon,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
      toast.success("Coupon deleted");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminService.createCategory,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Category created successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminService.deleteCategory,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Category deleted");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

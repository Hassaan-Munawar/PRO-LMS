import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { notificationService } from "../services/notification.service";
import { useAuthStore } from "../store/authStore";

export function useNotifications(filters = {}) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["notifications", filters],
    queryFn: () => notificationService.list(filters),
    enabled: Boolean(accessToken)
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationService.markRead,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Notifications marked as read");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

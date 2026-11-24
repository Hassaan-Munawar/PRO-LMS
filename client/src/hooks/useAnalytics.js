import { useQuery } from "@tanstack/react-query";
import { analyticsService } from "../services/analytics.service";
import { useAuthStore } from "../store/authStore";

export function useAnalyticsSummary(filters = {}) {
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: ["analytics", "summary", filters],
    queryFn: () => analyticsService.getSummary(filters),
    enabled: user?.role === "admin"
  });
}

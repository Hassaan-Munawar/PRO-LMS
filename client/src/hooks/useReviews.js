import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { reviewService } from "../services/review.service";

export function useCourseReviews(courseId) {
  return useQuery({
    queryKey: ["reviews", courseId],
    queryFn: () => reviewService.listByCourse(courseId),
    enabled: Boolean(courseId)
  });
}

export function useSaveReview(courseId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reviewService.save,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["reviews", courseId] });
      queryClient.invalidateQueries({ queryKey: ["course"] });
      toast.success("Review saved");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

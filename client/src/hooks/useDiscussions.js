import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { discussionService } from "../services/discussion.service";
import { useAuthStore } from "../store/authStore";

export function useCourseDiscussions(courseId, search = "", page = 1) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["discussions", courseId, search, page],
    queryFn: () => discussionService.listByCourse({ courseId, search, page, limit: 50 }),
    enabled: Boolean(accessToken && courseId)
  });
}

export function useCreateDiscussion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: discussionService.create,
    onSuccess(discussion) {
      queryClient.invalidateQueries({ queryKey: ["discussions", discussion.course] });
      toast.success("Discussion started");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useReplyDiscussion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: discussionService.reply,
    onSuccess(discussion) {
      queryClient.invalidateQueries({ queryKey: ["discussions", discussion.course] });
      toast.success("Reply posted");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useModerateDiscussion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: discussionService.moderate,
    onSuccess(discussion) {
      queryClient.invalidateQueries({ queryKey: ["discussions", discussion.course] });
      toast.success("Discussion updated");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

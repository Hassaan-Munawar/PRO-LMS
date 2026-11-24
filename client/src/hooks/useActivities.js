import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { activityService } from "../services/activity.service";
import { useAuthStore } from "../store/authStore";

export function useCourseQuizzes(courseId) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["quizzes", courseId],
    queryFn: () => activityService.listQuizzes(courseId),
    enabled: Boolean(accessToken && courseId)
  });
}

export function useQuiz(quizId) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["quiz", quizId],
    queryFn: () => activityService.getQuiz(quizId),
    enabled: Boolean(accessToken && quizId)
  });
}

export function useSubmitQuiz() {
  return useMutation({
    mutationFn: activityService.submitQuiz,
    onSuccess(result) {
      toast.success(result.passed ? "Quiz passed" : "Quiz submitted");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useCreateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activityService.createQuiz,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      toast.success("Quiz created successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useCourseAssignments(courseId) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["assignments", courseId],
    queryFn: () => activityService.listAssignments(courseId),
    enabled: Boolean(accessToken && courseId)
  });
}

export function useCreateAssignment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activityService.createAssignment,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
      toast.success("Assignment created successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useSubmitAssignment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activityService.submitAssignment,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
      toast.success("Assignment submitted");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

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
      queryClient.invalidateQueries({ queryKey: ["my-submissions"] });
      queryClient.invalidateQueries({ queryKey: ["assignment-submissions"] });
      toast.success("Assignment submitted successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useAssignmentSubmissions(assignmentId) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["assignment-submissions", assignmentId],
    queryFn: () => activityService.listSubmissions(assignmentId),
    enabled: Boolean(accessToken && assignmentId)
  });
}

export function useGradeAssignment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ submissionId, score, feedback }) =>
      activityService.gradeSubmission(submissionId, { score, feedback }),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["assignment-submissions"] });
      queryClient.invalidateQueries({ queryKey: ["my-submissions"] });
      toast.success("Assignment graded successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useMyAssignmentSubmissions() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["my-submissions"],
    queryFn: () => activityService.getMySubmissions(),
    enabled: Boolean(accessToken)
  });
}

export function useMyAssignmentSubmission(assignmentId) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["my-submission", assignmentId],
    queryFn: () => activityService.getMySubmission(assignmentId),
    enabled: Boolean(accessToken && assignmentId)
  });
}

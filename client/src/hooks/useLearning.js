import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { learningService } from "../services/learning.service";
import { useAuthStore } from "../store/authStore";

export function useEnrollments(status = "", enabled = true, options = {}) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const params = {
    ...options,
    ...(status ? { status } : {})
  };

  return useQuery({
    queryKey: ["enrollments", params],
    queryFn: () => learningService.listEnrollments(params),
    enabled: Boolean(accessToken && enabled)
  });
}

export function useCertificates() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["certificates"],
    queryFn: () => learningService.listCertificates(),
    enabled: Boolean(accessToken)
  });
}

export function useIssueCertificate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: learningService.issueCertificate,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["certificates"] });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      toast.success("Certificate issued");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useLearningProgress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ enrollmentId, lessonId }) => learningService.completeLesson(enrollmentId, lessonId),
    onSuccess(updatedEnrollment) {
      queryClient.setQueriesData({ queryKey: ["enrollments"] }, (current) => {
        if (!current?.enrollments) {
          return current;
        }

        return {
          ...current,
          enrollments: current.enrollments.map((enrollment) => (
            enrollment._id === updatedEnrollment._id ? updatedEnrollment : enrollment
          ))
        };
      });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      toast.success("Lesson marked complete");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useVerifyCertificate() {
  return useMutation({
    mutationFn: learningService.verifyCertificate,
    onError(error) {
      toast.error(error.message);
    }
  });
}

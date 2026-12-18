import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { catalogService } from "../services/catalog.service";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: catalogService.listCategories
  });
}

export function useCourses(filters, enabled = true) {
  return useQuery({
    queryKey: ["courses", filters],
    queryFn: () => catalogService.listCourses(filters),
    enabled
  });
}

export function useMyCourses(filters = {}, enabled = true) {
  return useQuery({
    queryKey: ["my-courses", filters],
    queryFn: () => catalogService.listMyCourses(filters),
    enabled
  });
}

export function useCourse(slug) {
  return useQuery({
    queryKey: ["course", slug],
    queryFn: () => catalogService.getCourse(slug),
    enabled: Boolean(slug)
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: catalogService.createCourse,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["my-courses"] });
      toast.success("Course created successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useUpdateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ courseId, payload }) => catalogService.updateCourse(courseId, payload),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["my-courses"] });
      toast.success("Course updated successfully");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

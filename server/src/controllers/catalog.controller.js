import { catalogService } from "../services/catalog.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function listCategories(req, res) {
  const categories = await catalogService.listCategories();

  return sendSuccess(res, {
    message: "Categories retrieved successfully",
    data: { categories }
  });
}

export async function createCategory(req, res) {
  const category = await catalogService.createCategory(req.validated.body);

  return sendCreated(res, {
    message: "Category created successfully",
    data: { category }
  });
}

export async function updateCategory(req, res) {
  const category = await catalogService.updateCategory(req.params.categoryId, req.body);
  return sendSuccess(res, {
    message: "Category updated successfully",
    data: { category }
  });
}

export async function deleteCategory(req, res) {
  const result = await catalogService.deleteCategory(req.params.categoryId);
  return sendSuccess(res, {
    message: "Category deleted successfully",
    data: result
  });
}

export async function listCourses(req, res) {
  const result = await catalogService.listPublishedCourses(req.validated.query);

  return sendSuccess(res, {
    message: "Courses retrieved successfully",
    data: { courses: result.courses },
    meta: result.meta
  });
}

export async function getCourse(req, res) {
  const course = await catalogService.getCourseBySlug(req.validated.params.slug);

  return sendSuccess(res, {
    message: "Course retrieved successfully",
    data: { course }
  });
}

export async function listMyCourses(req, res) {
  const result = await catalogService.listMyCourses(req.user, req.validated.query);

  return sendSuccess(res, {
    message: "Instructor courses retrieved successfully",
    data: { courses: result.courses },
    meta: result.meta
  });
}

export async function createCourse(req, res) {
  const course = await catalogService.createCourse(req.validated.body, req.user);

  return sendCreated(res, {
    message: "Course created successfully",
    data: { course }
  });
}

export async function updateCourse(req, res) {
  const course = await catalogService.updateCourse(
    req.validated.params.courseId,
    req.validated.body,
    req.user
  );

  return sendSuccess(res, {
    message: "Course updated successfully",
    data: { course }
  });
}

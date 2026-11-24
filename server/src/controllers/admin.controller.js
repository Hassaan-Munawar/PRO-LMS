import { adminService } from "../services/admin.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function listUsers(req, res) {
  const result = await adminService.listUsers(req.validated.query);

  return sendSuccess(res, {
    message: "Users retrieved successfully",
    data: { users: result.users },
    meta: result.meta
  });
}

export async function updateUser(req, res) {
  const user = await adminService.updateUser(req.validated.params.userId, req.validated.body);

  return sendSuccess(res, {
    message: "User updated successfully",
    data: { user }
  });
}

export async function listCourses(req, res) {
  const result = await adminService.listCourses(req.validated.query);

  return sendSuccess(res, {
    message: "Courses retrieved successfully",
    data: { courses: result.courses },
    meta: result.meta
  });
}

export async function updateCourseStatus(req, res) {
  const course = await adminService.updateCourseStatus(req.params.courseId, req.body.status);
  return sendSuccess(res, {
    message: "Course status updated successfully",
    data: { course }
  });
}

export async function listOrders(req, res) {
  const result = await adminService.listOrders(req.validated.query);

  return sendSuccess(res, {
    message: "Orders retrieved successfully",
    data: { orders: result.orders },
    meta: result.meta
  });
}

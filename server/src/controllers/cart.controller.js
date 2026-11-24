import { cartService } from "../services/cart.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function getCart(req, res) {
  const cart = await cartService.getCart(req.user);

  return sendSuccess(res, {
    message: "Cart retrieved successfully",
    data: { cart }
  });
}

export async function addCartItem(req, res) {
  const cart = await cartService.addCourse(req.user, req.validated.body.courseId);

  return sendSuccess(res, {
    message: "Course added to cart",
    data: { cart }
  });
}

export async function removeCartItem(req, res) {
  const cart = await cartService.removeCourse(req.user, req.validated.params.courseId);

  return sendSuccess(res, {
    message: "Course removed from cart",
    data: { cart }
  });
}

export async function clearCart(req, res) {
  const cart = await cartService.clear(req.user);

  return sendSuccess(res, {
    message: "Cart cleared successfully",
    data: { cart }
  });
}

import { checkoutService } from "../services/checkout.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function createCheckout(req, res) {
  const result = await checkoutService.createCheckout(req.user);

  return sendCreated(res, {
    message: "Checkout created successfully",
    data: result
  });
}

export async function payOrder(req, res) {
  const result = await checkoutService.payOrder(req.user, req.params.orderId, req.body);

  return sendSuccess(res, {
    message: result.message,
    data: result.order
  });
}

export async function listMyOrders(req, res) {
  const result = await checkoutService.listMyOrders(req.user, req.validated.query);

  return sendSuccess(res, {
    message: "Orders retrieved successfully",
    data: { orders: result.orders },
    meta: result.meta
  });
}

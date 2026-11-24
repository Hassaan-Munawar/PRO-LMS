import { wishlistService } from "../services/wishlist.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function listWishlist(req, res) {
  const result = await wishlistService.list(req.user, req.validated.query);

  return sendSuccess(res, {
    message: "Wishlist retrieved successfully",
    data: { items: result.items },
    meta: result.meta
  });
}

export async function addWishlistItem(req, res) {
  const item = await wishlistService.add(req.user, req.validated.body.courseId);

  return sendCreated(res, {
    message: "Course added to wishlist",
    data: { item }
  });
}

export async function removeWishlistItem(req, res) {
  await wishlistService.remove(req.user, req.validated.params.courseId);

  return sendSuccess(res, {
    message: "Course removed from wishlist"
  });
}

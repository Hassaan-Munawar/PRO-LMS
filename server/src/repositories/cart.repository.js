import { Cart } from "../models/cart.model.js";

export class CartRepository {
  findByStudent(studentId) {
    return Cart.findOne({ student: studentId }).populate("items.course", "title slug thumbnail instructor status");
  }

  async findOrCreateByStudent(studentId) {
    const cart = await Cart.findOne({ student: studentId });

    if (cart) {
      return cart;
    }

    return Cart.create({
      student: studentId,
      items: []
    });
  }

  save(cart) {
    return cart.save();
  }

  clear(studentId) {
    return Cart.findOneAndUpdate(
      { student: studentId },
      {
        items: [],
        couponCode: "",
        subtotal: 0,
        discountTotal: 0,
        total: 0
      },
      { new: true }
    );
  }
}

export const cartRepository = new CartRepository();

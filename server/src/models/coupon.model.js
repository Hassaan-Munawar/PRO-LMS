import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 30,
      index: true
    },
    discountType: {
      type: String,
      enum: ["percentage", "fixed"],
      default: "percentage"
    },
    discountAmount: {
      type: Number,
      required: true,
      min: 0
    },
    minPurchaseAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    maxDiscountAmount: {
      type: Number,
      default: null
    },
    expirationDate: {
      type: Date,
      default: null
    },
    usageLimit: {
      type: Number,
      default: null
    },
    usedCount: {
      type: Number,
      default: 0,
      min: 0
    },
    applicableCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course"
      }
    ],
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
);

couponSchema.methods.isValidFor = function (cartSubtotal, courseIds = []) {
  if (!this.isActive) return { valid: false, message: "Coupon is not active" };
  if (this.expirationDate && new Date() > this.expirationDate) {
    return { valid: false, message: "Coupon has expired" };
  }
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit) {
    return { valid: false, message: "Coupon usage limit reached" };
  }
  if (cartSubtotal < this.minPurchaseAmount) {
    return { valid: false, message: `Minimum purchase of $${this.minPurchaseAmount} required` };
  }
  if (this.applicableCourses && this.applicableCourses.length > 0) {
    const applicable = this.applicableCourses.map(id => id.toString());
    const matches = courseIds.some(cId => applicable.includes(cId.toString()));
    if (!matches) {
      return { valid: false, message: "Coupon does not apply to any item in your cart" };
    }
  }
  return { valid: true };
};

couponSchema.methods.calculateDiscount = function (subtotal) {
  let discount = 0;
  if (this.discountType === "percentage") {
    discount = (subtotal * this.discountAmount) / 100;
  } else {
    discount = this.discountAmount;
  }
  if (this.maxDiscountAmount && discount > this.maxDiscountAmount) {
    discount = this.maxDiscountAmount;
  }
  return Math.min(Math.max(0, discount), subtotal);
};

export const Coupon = mongoose.model("Coupon", couponSchema);

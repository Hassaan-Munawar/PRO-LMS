import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator(items) {
          return items.length > 0;
        },
        message: "Order must include at least one course"
      }
    },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded", "cancelled"],
      default: "pending",
      index: true
    },
    paymentProvider: {
      type: String,
      enum: ["stripe", "manual", "none"],
      default: "stripe"
    },
    paymentReference: {
      type: String,
      trim: true,
      default: ""
    },
    subtotal: { type: Number, min: 0, required: true },
    discountTotal: { type: Number, min: 0, default: 0 },
    total: { type: Number, min: 0, required: true },
    currency: {
      type: String,
      uppercase: true,
      trim: true,
      required: true
    },
    couponCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: ""
    },
    paidAt: Date
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);

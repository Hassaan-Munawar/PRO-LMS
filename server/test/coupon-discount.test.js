import assert from "node:assert/strict";
import test from "node:test";
import { Coupon } from "../src/models/coupon.model.js";

test("Coupon discount calculation for percentage", () => {
  const coupon = new Coupon({
    code: "SAVE20",
    discountType: "percentage",
    discountAmount: 20
  });

  assert.equal(coupon.calculateDiscount(100), 20);
  assert.equal(coupon.calculateDiscount(50), 10);
  assert.equal(coupon.calculateDiscount(0), 0);
});

test("Coupon discount calculation for fixed amount with ceiling", () => {
  const coupon = new Coupon({
    code: "SAVE50",
    discountType: "fixed",
    discountAmount: 50
  });

  assert.equal(coupon.calculateDiscount(100), 50);
  // Discount cannot exceed subtotal
  assert.equal(coupon.calculateDiscount(30), 30);
});

test("Coupon discount calculation with maxDiscountAmount", () => {
  const coupon = new Coupon({
    code: "BIGSALE",
    discountType: "percentage",
    discountAmount: 50,
    maxDiscountAmount: 40
  });

  // 50% of 200 is 100, but capped at 40
  assert.equal(coupon.calculateDiscount(200), 40);
});

test("Coupon validity checks minPurchaseAmount, expiration, and usage limit", () => {
  const coupon = new Coupon({
    code: "TEST10",
    discountType: "fixed",
    discountAmount: 10,
    minPurchaseAmount: 50,
    usageLimit: 5,
    usedCount: 5,
    isActive: true
  });

  // Reached usage limit
  const checkLimit = coupon.isValidFor(60);
  assert.equal(checkLimit.valid, false);
  assert.match(checkLimit.message, /usage limit reached/);

  // Below min purchase
  coupon.usedCount = 2;
  const checkMin = coupon.isValidFor(40);
  assert.equal(checkMin.valid, false);
  assert.match(checkMin.message, /Minimum purchase/);

  // Expired
  coupon.expirationDate = new Date("2020-01-01");
  const checkExpired = coupon.isValidFor(100);
  assert.equal(checkExpired.valid, false);
  assert.match(checkExpired.message, /expired/);

  // Valid
  coupon.expirationDate = new Date("2099-01-01");
  const checkValid = coupon.isValidFor(100);
  assert.equal(checkValid.valid, true);
});

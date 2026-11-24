import { Check, Loader2, ShoppingCart, Tag, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  useApplyCoupon,
  useCart,
  useCheckout,
  useClearCart,
  useRemoveCoupon,
  useRemoveFromCart
} from "../hooks/useCommerce";
import { useAuthStore } from "../store/authStore";

export function CartPage() {
  const user = useAuthStore((state) => state.user);
  const cartQuery = useCart();
  const removeFromCart = useRemoveFromCart();
  const clearCart = useClearCart();
  const checkout = useCheckout();
  const applyCoupon = useApplyCoupon();
  const removeCoupon = useRemoveCoupon();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState("");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const cart = cartQuery.data;
  const items = cart?.items || [];

  function handleApplyCoupon(e) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    applyCoupon.mutate(couponInput.trim(), {
      onSuccess: () => setCouponInput("")
    });
  }

  function handleCheckout() {
    checkout.mutate(undefined, {
      onSuccess: (data) => {
        if (data?.order?.status === "paid") {
          navigate("/student");
        } else {
          navigate("/orders");
        }
      }
    });
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
      <section className="grid gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-primary">Checkout</p>
          <h1 className="text-2xl font-semibold text-foreground">Cart</h1>
        </div>

        {cartQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading cart...</p> : null}
        {cartQuery.isError ? <p className="text-sm font-medium text-red-600">{cartQuery.error.message}</p> : null}

        {!cartQuery.isLoading && items.length === 0 ? (
          <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h2 className="font-semibold">Your cart is empty</h2>
            <p className="mt-2 text-sm text-muted-foreground">Add courses from the catalog to prepare checkout.</p>
            <Link className="mt-4 inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground" to="/courses">
              Browse catalog
            </Link>
          </section>
        ) : null}

        {items.map((item) => (
          <article key={item.course?._id || item.course} className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <h2 className="font-semibold">{item.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{item.currency} {item.price}</p>
            </div>
            <button
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-60"
              onClick={() => removeFromCart.mutate(item.course?._id || item.course)}
              disabled={removeFromCart.isPending}
            >
              {removeFromCart.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              Remove
            </button>
          </article>
        ))}
      </section>

      <aside className="h-fit rounded-lg border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Order Summary</h2>
        </div>

        <div className="mt-4 grid gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{cart?.currency || "USD"} {cart?.subtotal || 0}</span>
          </div>

          {cart?.discountTotal > 0 ? (
            <div className="flex justify-between text-emerald-600 font-medium">
              <span className="flex items-center gap-1">
                <Tag className="h-3.5 w-3.5" /> Discount ({cart.couponCode})
              </span>
              <span>-{cart.currency || "USD"} {cart.discountTotal}</span>
            </div>
          ) : null}

          <div className="flex justify-between border-t border-border pt-2 font-semibold text-base">
            <span>Total</span>
            <span>{cart?.currency || "USD"} {cart?.total || 0}</span>
          </div>
        </div>

        {/* Coupon Code Section */}
        <div className="mt-5 border-t border-border pt-4">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">
            Coupon Code
          </label>
          {cart?.couponCode ? (
            <div className="flex items-center justify-between rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
              <span className="font-mono font-medium flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                {cart.couponCode}
              </span>
              <button
                type="button"
                onClick={() => removeCoupon.mutate()}
                disabled={removeCoupon.isPending}
                aria-label="Remove coupon"
                className="text-emerald-800 dark:text-emerald-200 hover:text-red-600 dark:hover:text-red-400 p-0.5 rounded transition"
              >
                {removeCoupon.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-4 w-4" />}
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="PROMO CODE"
                className="flex-1 h-9 rounded-md border border-border bg-background px-3 text-sm uppercase placeholder:normal-case font-mono outline-none ring-ring focus:ring-2"
              />
              <button
                type="submit"
                disabled={!couponInput.trim() || applyCoupon.isPending}
                className="inline-flex h-9 items-center justify-center rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
              >
                {applyCoupon.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 grid gap-2">
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-60"
            disabled={items.length === 0 || checkout.isPending}
            onClick={handleCheckout}
          >
            {checkout.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
            {cart?.total === 0 ? "Enroll Now (Free)" : "Checkout (Stripe)"}
          </button>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border px-4 text-sm font-medium hover:bg-muted disabled:opacity-60"
            disabled={items.length === 0 || clearCart.isPending}
            onClick={() => clearCart.mutate()}
          >
            Clear cart
          </button>
        </div>
      </aside>
    </main>
  );
}

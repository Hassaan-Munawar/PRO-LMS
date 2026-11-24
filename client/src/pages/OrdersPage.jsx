import { CheckCircle2, Clock3, CreditCard, Loader2, PackageOpen, ReceiptText } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useOrders, usePayOrder } from "../hooks/useCommerce";
import { useAuthStore } from "../store/authStore";

const statusStyles = {
  paid: "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300",
  pending: "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300",
  failed: "bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300",
  refunded: "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
  cancelled: "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
};

export function OrdersPage() {
  const user = useAuthStore((state) => state.user);
  const ordersQuery = useOrders();
  const payOrder = usePayOrder();
  const orders = ordersQuery.data?.orders || [];

  if (!user) return <Navigate to="/login" replace />;

  function handlePay(orderId) {
    payOrder.mutate({
      orderId,
      paymentData: {
        provider: "stripe",
        brand: "visa",
        last4: "4242"
      }
    });
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Commerce</p>
        <h1 className="text-2xl font-semibold">Order History</h1>
      </div>

      {ordersQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading orders...</p> : null}
      {ordersQuery.isError ? <p className="text-sm font-medium text-red-600">{ordersQuery.error.message}</p> : null}

      {!ordersQuery.isLoading && orders.length === 0 ? (
        <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <PackageOpen className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">No orders yet</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Courses you purchase will appear here.</p>
          <Link to="/courses" className="mt-4 inline-flex text-sm font-medium text-primary hover:underline">
            Browse courses
          </Link>
        </section>
      ) : null}

      <section className="grid gap-4">
        {orders.map((order) => (
          <article key={order._id} className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <ReceiptText className="h-5 w-5 text-primary" />
                <div>
                  <h2 className="font-semibold">Order {order._id.slice(-8).toUpperCase()}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Placed {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {order.couponCode ? (
                  <span className="rounded-md border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-xs font-mono font-medium text-emerald-700 dark:text-emerald-300">
                    Coupon: {order.couponCode} (-{order.currency} {order.discountTotal})
                  </span>
                ) : null}
                <span className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[order.status] || "bg-muted text-muted-foreground"}`}>
                  {order.status}
                </span>
              </div>
            </div>

            <div className="grid gap-3 py-4">
              {(order.items || []).map((item) => (
                <div key={item.course?._id || item.course} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    {item.course?.slug ? (
                      <Link to={`/courses/${item.course.slug}`} className="text-primary hover:underline text-xs">
                        View course
                      </Link>
                    ) : null}
                  </div>
                  <span className="font-medium">{item.currency} {item.price}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                {order.status === "paid" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Clock3 className="h-4 w-4 text-amber-500" />
                )}
                {order.status === "paid" ? "Enrollment activated" : "Payment pending"}
              </span>

              <div className="flex items-center gap-4">
                <span className="text-base font-semibold">Total: {order.currency} {order.total}</span>
                {order.status === "pending" ? (
                  <button
                    onClick={() => handlePay(order._id)}
                    disabled={payOrder.isPending}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-500 transition disabled:opacity-50"
                  >
                    {payOrder.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CreditCard className="h-3.5 w-3.5" />}
                    Complete Payment
                  </button>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

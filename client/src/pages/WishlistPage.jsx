import { Heart, Loader2, ShoppingCart, Trash2 } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useAddToCart, useRemoveFromWishlist, useWishlist } from "../hooks/useCommerce";
import { useAuthStore } from "../store/authStore";

export function WishlistPage() {
  const user = useAuthStore((state) => state.user);
  const wishlistQuery = useWishlist();
  const addToCart = useAddToCart();
  const removeFromWishlist = useRemoveFromWishlist();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const items = wishlistQuery.data?.items || [];

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Saved courses</p>
        <h1 className="text-2xl font-semibold text-foreground">Wishlist</h1>
      </div>

      {wishlistQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading wishlist...</p> : null}
      {wishlistQuery.isError ? <p className="text-sm font-medium text-red-600">{wishlistQuery.error.message}</p> : null}

      {!wishlistQuery.isLoading && items.length === 0 ? (
        <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">No saved courses yet</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Save courses from the catalog and revisit them here.</p>
          <Link className="mt-4 inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground" to="/">
            Browse catalog
          </Link>
        </section>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const course = item.course;
          return (
            <article key={item._id} className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
              <div>
                <Link className="font-semibold hover:text-primary" to={`/courses/${course.slug}`}>{course.title}</Link>
                <p className="mt-1 text-sm text-muted-foreground">{course.currency} {course.price}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground disabled:opacity-60" disabled={addToCart.isPending} onClick={() => addToCart.mutate(course._id)}>
                  {addToCart.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
                  Cart
                </button>
                <button className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-60" disabled={removeFromWishlist.isPending} onClick={() => removeFromWishlist.mutate(course._id)}>
                  {removeFromWishlist.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  Remove
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}

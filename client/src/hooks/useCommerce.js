import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { commerceService } from "../services/commerce.service";
import { useAuthStore } from "../store/authStore";

export function useCart() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["cart"],
    queryFn: commerceService.getCart,
    enabled: Boolean(accessToken)
  });
}

export function useWishlist() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["wishlist"],
    queryFn: () => commerceService.listWishlist(),
    enabled: Boolean(accessToken)
  });
}

export function useOrders() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["orders"],
    queryFn: () => commerceService.listOrders(),
    enabled: Boolean(accessToken)
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: commerceService.addToCart,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Course added to cart");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useRemoveFromCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: commerceService.removeFromCart,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Course removed from cart");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: commerceService.clearCart,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Cart cleared");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useApplyCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code) => commerceService.applyCoupon(code),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Coupon applied");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useRemoveCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: commerceService.removeCoupon,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Coupon removed");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useAddToWishlist() {
  return useMutation({
    mutationFn: commerceService.addToWishlist,
    onSuccess() {
      toast.success("Course saved to wishlist");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useRemoveFromWishlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: commerceService.removeFromWishlist,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Course removed from wishlist");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: commerceService.checkout,
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      if (data?.order?.status === "paid") {
        toast.success("Checkout completed! Courses enrolled.");
      } else {
        toast.success("Order created! Ready for payment.");
      }
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function usePayOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, paymentData }) => commerceService.payOrder(orderId, paymentData),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      toast.success("Payment successful! Courses enrolled.");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useEnroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: commerceService.enroll,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      toast.success("Enrollment created! Welcome to the course.");
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

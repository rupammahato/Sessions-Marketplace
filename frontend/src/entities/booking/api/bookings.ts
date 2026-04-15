import { apiRequest } from "@/shared/api/client";
import { BookingEntity } from "@/shared/types/domain";

export function createBooking(sessionId: number) {
  return apiRequest<BookingEntity>("/bookings/", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ session_id: sessionId }),
  });
}

export function fetchMyBookings(scope: "all" | "active" | "past" = "all") {
  return apiRequest<BookingEntity[]>(`/bookings/history/?scope=${scope}`, {
    auth: true,
  });
}

export function fetchCreatorBookings() {
  return apiRequest<BookingEntity[]>("/bookings/", { auth: true });
}

export function createRazorpayOrder(sessionId: number) {
  return apiRequest<{
    order_id: string;
    amount: number;
    currency: string;
    key_id: string;
    booking_id: number;
    name: string;
    description: string;
    prefill: {
      name: string;
      email: string;
    };
  }>("/payments/razorpay/order/", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ session_id: sessionId }),
  });
}

export function verifyRazorpayPayment(payload: {
  booking_id: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  return apiRequest<{ detail: string; booking_id: number }>(
    "/payments/razorpay/verify/",
    {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    },
  );
}

export function fetchCreatorDashboard() {
  return apiRequest<{
    total_sessions: number;
    active_sessions: number;
    total_bookings: number;
    paid_bookings: number;
    estimated_revenue_cents: number;
    bookings_by_session: {
      session__id: number;
      session__title: string;
      total: number;
    }[];
  }>("/creator/dashboard/", { auth: true });
}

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

export function createStripeCheckout(sessionId: number, frontendUrl: string) {
  return apiRequest<{ checkout_url: string }>("/payments/checkout/", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ session_id: sessionId, frontend_url: frontendUrl }),
  });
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

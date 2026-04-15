"use client";

import { useState } from "react";
import {
  createBooking,
  createStripeCheckout,
} from "@/entities/booking/api/bookings";

interface Props {
  sessionId: number;
}

export function BookNowButton({ sessionId }: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const onBook = async () => {
    setLoading(true);
    setMessage("");
    try {
      await createBooking(sessionId);
      setMessage("Booking created.");
      const checkout = await createStripeCheckout(
        sessionId,
        window.location.origin,
      );
      window.location.href = checkout.checkout_url;
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Booking failed.";
      setMessage(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button className="action" onClick={onBook} disabled={loading}>
        {loading ? "Processing..." : "Book Now"}
      </button>
      {message ? <p>{message}</p> : null}
    </div>
  );
}

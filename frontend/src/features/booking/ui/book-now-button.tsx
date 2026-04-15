"use client";

import { useState } from "react";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "@/entities/booking/api/bookings";

interface Props {
  sessionId: number;
}

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

async function loadRazorpayScript(): Promise<boolean> {
  if (window.Razorpay) {
    return true;
  }

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function BookNowButton({ sessionId }: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const onBook = async () => {
    setLoading(true);
    setMessage("");

    try {
      const order = await createRazorpayOrder(sessionId);
      const sdkLoaded = await loadRazorpayScript();

      if (!sdkLoaded || !window.Razorpay) {
        throw new Error("Failed to load Razorpay checkout SDK.");
      }

      const razorpay = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: order.name,
        description: order.description,
        order_id: order.order_id,
        prefill: order.prefill,
        theme: {
          color: "#dc6e4f",
        },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            await verifyRazorpayPayment({
              booking_id: order.booking_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setMessage("Payment successful. Booking confirmed.");
            window.location.href = "/dashboard?payment=success";
          } catch {
            setMessage("Payment captured but verification failed. Please contact support.");
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      );
      razorpay.open();
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Booking failed.";
      setMessage(detail);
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

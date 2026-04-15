"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { exchangeOAuthToken } from "@/features/auth/model/oauth";

export default function AuthCallbackPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [message, setMessage] = useState("Signing you in...");

  useEffect(() => {
    const provider = searchParams.get("provider") as "google" | "github" | null;
    const token = searchParams.get("access_token");
    const role =
      (searchParams.get("role") as "user" | "creator" | null) ?? "user";

    if (!provider || !token) {
      setMessage("Missing OAuth payload.");
      return;
    }

    exchangeOAuthToken(provider, token, role)
      .then((user) => {
        if (user.role === "creator") {
          router.replace("/creator");
        } else {
          router.replace("/dashboard");
        }
      })
      .catch((error: Error) => {
        setMessage(`Login failed: ${error.message}`);
      });
  }, [router, searchParams]);

  return (
    <main className="container">
      <h1>Authentication</h1>
      <p>{message}</p>
    </main>
  );
}

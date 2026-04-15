"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fetchSessionById } from "@/entities/session/api/sessions";
import { BookNowButton } from "@/features/booking/ui/book-now-button";
import { SessionEntity } from "@/shared/types/domain";
import { TopNav } from "@/widgets/nav/top-nav";

export default function SessionDetailPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [session, setSession] = useState<SessionEntity | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("Missing session id");
      return;
    }
    fetchSessionById(id)
      .then(setSession)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <main className="container">
        <TopNav />
        <p>Failed: {error}</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="container">
        <TopNav />
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="container">
      <TopNav />
      <article className="card">
        <h1>{session.title}</h1>
        <p>{session.description}</p>
        <p>Creator: {session.creator_name}</p>
        <p>Starts: {new Date(session.starts_at).toLocaleString()}</p>
        <p>Price: ${(session.price_cents / 100).toFixed(2)}</p>
        <BookNowButton sessionId={session.id} />
      </article>
    </main>
  );
}

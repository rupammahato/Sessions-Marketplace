"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchSessions } from "@/entities/session/api/sessions";
import { SessionEntity } from "@/shared/types/domain";

export function SessionList() {
  const [sessions, setSessions] = useState<SessionEntity[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSessions()
      .then(setSessions)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return <p>Could not load sessions: {error}</p>;
  }

  return (
    <section className="grid">
      {sessions.map((session) => (
        <article key={session.id} className="card">
          <h3>{session.title}</h3>
          <p>{session.description}</p>
          <p>
            <strong>${(session.price_cents / 100).toFixed(2)}</strong> ·{" "}
            {new Date(session.starts_at).toLocaleString()}
          </p>
          <Link className="action" href={`/sessions?id=${session.id}`}>
            View Session
          </Link>
        </article>
      ))}
    </section>
  );
}

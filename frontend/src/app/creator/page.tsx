"use client";

import { FormEvent, useEffect, useState } from "react";
import { fetchCreatorDashboard } from "@/entities/booking/api/bookings";
import {
  createSession,
  deleteSession,
  fetchMySessions,
} from "@/entities/session/api/sessions";
import { SessionEntity } from "@/shared/types/domain";
import { TopNav } from "@/widgets/nav/top-nav";

interface CreatorStats {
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
}

export default function CreatorPage() {
  const [sessions, setSessions] = useState<SessionEntity[]>([]);
  const [stats, setStats] = useState<CreatorStats | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [priceCents, setPriceCents] = useState(2500);
  const [status, setStatus] = useState("");

  const load = async () => {
    try {
      const [allSessions, dashboard] = await Promise.all([
        fetchMySessions(),
        fetchCreatorDashboard(),
      ]);
      setSessions(allSessions);
      setStats(dashboard);
    } catch {
      setStatus("Could not load creator data.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await createSession({
        title,
        description,
        starts_at: startsAt,
        price_cents: priceCents,
        capacity: 12,
        duration_minutes: 90,
      });
      setTitle("");
      setDescription("");
      setStartsAt("");
      setStatus("Session created.");
      await load();
    } catch {
      setStatus("Create failed.");
    }
  };

  const onDelete = async (id: number) => {
    try {
      await deleteSession(id);
      setStatus("Session deleted.");
      await load();
    } catch {
      setStatus("Delete failed.");
    }
  };

  return (
    <main className="container">
      <TopNav />
      <h1>Creator Dashboard</h1>
      {stats ? (
        <section className="grid">
          <article className="card">
            <h2>KPIs</h2>
            <p>Total Sessions: {stats.total_sessions}</p>
            <p>Total Bookings: {stats.total_bookings}</p>
            <p>Revenue: ${(stats.estimated_revenue_cents / 100).toFixed(2)}</p>
          </article>
          <article className="card">
            <h2>Top Sessions</h2>
            {stats.bookings_by_session.map((item) => (
              <p key={item.session__id}>
                {item.session__title} - {item.total}
              </p>
            ))}
          </article>
        </section>
      ) : null}

      <article className="card" style={{ marginTop: "1rem" }}>
        <h2>Create Session</h2>
        <form onSubmit={onCreate}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            required
          />
          <input
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            required
          />
          <input
            type="number"
            value={priceCents}
            onChange={(e) => setPriceCents(Number(e.target.value))}
            required
          />
          <button className="action" type="submit">
            Create
          </button>
        </form>
      </article>

      <article className="card" style={{ marginTop: "1rem" }}>
        <h2>Manage Sessions</h2>
        {sessions.map((s) => (
          <p key={s.id}>
            {s.title}{" "}
            <button className="action ghost" onClick={() => onDelete(s.id)}>
              Delete
            </button>
          </p>
        ))}
      </article>

      {status ? <p>{status}</p> : null}
    </main>
  );
}

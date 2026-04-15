"use client";

import Link from "next/link";
import { SessionList } from "@/widgets/session-list/session-list";
import { TopNav } from "@/widgets/nav/top-nav";

export default function HomePage() {
  return (
    <main className="container">
      <TopNav />
      <section className="hero">
        <h1>Ahoum SpiritualTech Sessions Marketplace</h1>
        <p>
          Browse immersive sessions, reserve your spot, and grow through guided
          creator experiences.
        </p>
        <p>
          OAuth callback format:
          /auth/callback?provider=google&access_token=TOKEN&role=user
        </p>
        <div style={{ display: "flex", gap: "0.8rem", marginTop: "1rem" }}>
          <Link
            className="action"
            href="/auth/callback?provider=google&access_token=demo_google_token&role=user"
          >
            Demo Login as User
          </Link>
          <Link
            className="action ghost"
            href="/auth/callback?provider=github&access_token=demo_github_token&role=creator"
          >
            Demo Login as Creator
          </Link>
        </div>
      </section>
      <SessionList />
    </main>
  );
}

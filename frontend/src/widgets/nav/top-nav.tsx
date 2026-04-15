"use client";

import Link from "next/link";
import { tokenStorage } from "@/shared/api/storage";

export function TopNav() {
  const logout = () => {
    tokenStorage.clear();
    localStorage.removeItem("ahoum_user");
    window.location.href = "/";
  };

  return (
    <nav className="top-nav">
      <Link href="/">Ahoum Sessions</Link>
      <div>
        <Link href="/dashboard">User Dashboard</Link>
        <Link href="/creator">Creator Dashboard</Link>
        <button className="action ghost" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import { fetchMyBookings } from "@/entities/booking/api/bookings";
import { fetchProfile, updateProfile } from "@/entities/profile/api/profile";
import { BookingEntity, Profile } from "@/shared/types/domain";
import { TopNav } from "@/widgets/nav/top-nav";

export default function DashboardPage() {
  const [bookings, setBookings] = useState<BookingEntity[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    fetchMyBookings("all")
      .then(setBookings)
      .catch(() => setFeedback("Could not load bookings."));
    fetchProfile()
      .then(setProfile)
      .catch(() => setFeedback("Could not load profile."));
  }, []);

  const onSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    try {
      const next = await updateProfile(profile);
      setProfile(next);
      setFeedback("Profile updated.");
    } catch {
      setFeedback("Profile update failed.");
    }
  };

  return (
    <main className="container">
      <TopNav />
      <h1>User Dashboard</h1>
      <section className="grid">
        <article className="card">
          <h2>Profile</h2>
          {profile ? (
            <form onSubmit={onSaveProfile}>
              <input
                value={profile.first_name ?? ""}
                onChange={(e) =>
                  setProfile({ ...profile, first_name: e.target.value })
                }
                placeholder="First name"
              />
              <input
                value={profile.last_name ?? ""}
                onChange={(e) =>
                  setProfile({ ...profile, last_name: e.target.value })
                }
                placeholder="Last name"
              />
              <input
                value={profile.avatar ?? ""}
                onChange={(e) =>
                  setProfile({ ...profile, avatar: e.target.value })
                }
                placeholder="Avatar URL"
              />
              <button className="action" type="submit">
                Save
              </button>
            </form>
          ) : null}
        </article>

        <article className="card">
          <h2>My Bookings</h2>
          {bookings.map((booking) => (
            <p key={booking.id}>
              {booking.session.title} · {booking.status} ·{" "}
              {booking.paid ? "Paid" : "Pending"}
            </p>
          ))}
        </article>
      </section>
      {feedback ? <p>{feedback}</p> : null}
    </main>
  );
}

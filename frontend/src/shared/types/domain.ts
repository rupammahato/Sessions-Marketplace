export type UserRole = "user" | "creator";

export interface Profile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  avatar?: string | null;
}

export interface SessionEntity {
  id: number;
  creator: number;
  creator_name: string;
  title: string;
  description: string;
  image?: string | null;
  price_cents: number;
  starts_at: string;
  duration_minutes: number;
  capacity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BookingEntity {
  id: number;
  session: SessionEntity;
  status: "active" | "canceled" | "completed";
  paid: boolean;
  stripe_payment_intent?: string | null;
  created_at: string;
}

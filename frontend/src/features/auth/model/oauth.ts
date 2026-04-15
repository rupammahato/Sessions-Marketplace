import { apiRequest } from "@/shared/api/client";
import { tokenStorage } from "@/shared/api/storage";
import { Profile, UserRole } from "@/shared/types/domain";

interface OAuthLoginResponse {
  access: string;
  refresh: string;
  user: Profile;
}

export async function exchangeOAuthToken(
  provider: "google" | "github",
  accessToken: string,
  role: UserRole,
) {
  const payload = await apiRequest<OAuthLoginResponse>("/auth/oauth/", {
    method: "POST",
    body: JSON.stringify({ provider, access_token: accessToken, role }),
  });

  tokenStorage.set(payload.access, payload.refresh);
  localStorage.setItem("ahoum_user", JSON.stringify(payload.user));
  return payload.user;
}

export function getStoredUser(): Profile | null {
  const raw = localStorage.getItem("ahoum_user");
  return raw ? (JSON.parse(raw) as Profile) : null;
}

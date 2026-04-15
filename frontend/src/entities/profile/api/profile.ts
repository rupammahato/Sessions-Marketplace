import { apiRequest } from "@/shared/api/client";
import { Profile } from "@/shared/types/domain";

export function fetchProfile() {
  return apiRequest<Profile>("/auth/profile/", { auth: true });
}

export function updateProfile(payload: Partial<Profile>) {
  return apiRequest<Profile>("/auth/profile/", {
    method: "PUT",
    auth: true,
    body: JSON.stringify(payload),
  });
}

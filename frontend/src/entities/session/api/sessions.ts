import { apiRequest } from "@/shared/api/client";
import { SessionEntity } from "@/shared/types/domain";

export function fetchSessions() {
  return apiRequest<SessionEntity[]>("/sessions/");
}

export function fetchMySessions() {
  return apiRequest<SessionEntity[]>("/sessions/?mine=1", { auth: true });
}

export function fetchSessionById(id: string | number) {
  return apiRequest<SessionEntity>(`/sessions/${id}/`);
}

export function createSession(payload: Partial<SessionEntity>) {
  return apiRequest<SessionEntity>("/sessions/", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function updateSession(id: number, payload: Partial<SessionEntity>) {
  return apiRequest<SessionEntity>(`/sessions/${id}/`, {
    method: "PUT",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function deleteSession(id: number) {
  return apiRequest<void>(`/sessions/${id}/`, {
    method: "DELETE",
    auth: true,
  });
}

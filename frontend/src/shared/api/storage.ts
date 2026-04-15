const ACCESS = "ahoum_access_token";
const REFRESH = "ahoum_refresh_token";

export const tokenStorage = {
  set(access: string, refresh: string) {
    localStorage.setItem(ACCESS, access);
    localStorage.setItem(REFRESH, refresh);
  },
  getAccess() {
    return localStorage.getItem(ACCESS);
  },
  clear() {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
  },
};

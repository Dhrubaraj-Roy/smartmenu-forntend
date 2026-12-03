import { publicRequest, staffRequest } from "@/services/client";

export function loginStaff(credentials) {
  return publicRequest("/api/auth/login/", {
    method: "POST",
    body: credentials,
  });
}

export function fetchCurrentUser() {
  return staffRequest("/api/auth/me/");
}

export function updateCurrentUser(payload) {
  return staffRequest("/api/auth/me/", {
    method: "PATCH",
    body: payload,
  });
}

export function changePassword(payload) {
  return staffRequest("/api/auth/change-password/", {
    method: "POST",
    body: payload,
  });
}

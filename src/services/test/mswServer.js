import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

export const mockStaffUser = {
  id: 1,
  username: "priya",
  email: "priya@spicegarden.com",
  first_name: "Priya",
  last_name: "Sen",
  phone_number: "+919876543210",
  date_joined: "2026-12-01T10:00:00Z",
};

export const defaultHandlers = [
  http.post("http://127.0.0.1:8000/api/auth/login/", async ({ request }) => {
    const body = await request.json();
    if (body?.username === "priya" && body?.password === "StrongPass123!") {
      return HttpResponse.json({
        user: mockStaffUser,
        access: "access-token-initial",
        refresh: "refresh-token-initial",
      });
    }
    return HttpResponse.json({ detail: "Invalid username/email or password." }, { status: 401 });
  }),

  http.post("http://127.0.0.1:8000/api/auth/refresh/", async ({ request }) => {
    const body = await request.json();
    if (body?.refresh === "refresh-token-initial") {
      return HttpResponse.json({
        access: "access-token-refreshed",
        refresh: "refresh-token-rotated",
      });
    }
    return HttpResponse.json({ detail: "Token is invalid or expired." }, { status: 401 });
  }),

  http.get("http://127.0.0.1:8000/api/auth/me/", ({ request }) => {
    const authHeader = request.headers.get("authorization");
    if (
      authHeader === "Bearer access-token-initial" ||
      authHeader === "Bearer access-token-refreshed"
    ) {
      return HttpResponse.json(mockStaffUser);
    }
    return HttpResponse.json(
      { detail: "Authentication credentials were not provided." },
      { status: 401 }
    );
  }),
];

export const server = setupServer(...defaultHandlers);

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";
import { server } from "@/services/test/mswServer";

function renderAtRoute(initialEntries = ["/staff"]) {
  const router = createMemoryRouter(routes, { initialEntries });
  return render(
    <AppContainer>
      <RouterProvider router={router} />
    </AppContainer>
  );
}

describe("Staff authentication and PrivateRoute", () => {
  it("redirects unauthenticated staff visits from /staff to /staff/login", async () => {
    renderAtRoute(["/staff"]);

    expect(
      await screen.findByRole("heading", { name: "Sign in to Smart Menu" })
    ).toBeInTheDocument();
  });

  it("logs in a staff user, redirects to /staff, and allows signing out", async () => {
    renderAtRoute(["/staff/login"]);

    fireEvent.change(screen.getByLabelText("Username or email"), {
      target: { value: "priya" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "StrongPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByRole("heading", { name: "Daily Availability Board" })
    ).toBeInTheDocument();
    expect(tokenStorage.getAccessToken()).toBe("access-token-initial");
    expect(tokenStorage.getRefreshToken()).toBe("refresh-token-initial");

    fireEvent.click(screen.getByRole("button", { name: /Sign out/i }));

    expect(
      await screen.findByRole("heading", { name: "Sign in to Smart Menu" })
    ).toBeInTheDocument();
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });

  it("shows server authentication error on invalid credentials", async () => {
    renderAtRoute(["/staff/login"]);

    fireEvent.change(screen.getByLabelText("Username or email"), {
      target: { value: "priya" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrong-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid username/email or password."
    );
  });

  it("silently refreshes expired access token on session bootstrap", async () => {
    tokenStorage.setTokens({
      access: "expired-access",
      refresh: "refresh-token-initial",
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/auth/me/", ({ request }) => {
        if (request.headers.get("authorization") === "Bearer access-token-refreshed") {
          return HttpResponse.json({
            id: 1,
            username: "priya",
            email: "priya@spicegarden.com",
            first_name: "Priya",
            last_name: "Sen",
            phone_number: "",
            date_joined: "2026-12-01T10:00:00Z",
          });
        }
        return HttpResponse.json({ detail: "Token expired." }, { status: 401 });
      })
    );

    renderAtRoute(["/staff"]);

    expect(
      await screen.findByRole("heading", { name: "Daily Availability Board" })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(tokenStorage.getAccessToken()).toBe("access-token-refreshed");
      expect(tokenStorage.getRefreshToken()).toBe("refresh-token-rotated");
    });
  });
});

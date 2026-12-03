import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";
import { mockStaffUser, server } from "@/services/test/mswServer";

function renderStaffProfile(initialPath = "/staff/profile") {
  tokenStorage.setTokens({
    access: "access-token-initial",
    refresh: "refresh-token-initial",
  });

  const router = createMemoryRouter(routes, { initialEntries: [initialPath] });
  return render(
    <AppContainer>
      <RouterProvider router={router} />
    </AppContainer>
  );
}

describe("Staff Profile & Password Settings (/staff/profile)", () => {
  it("updates staff profile details and refreshes topbar display name", async () => {
    let currentUser = { ...mockStaffUser };

    server.use(
      http.get("http://127.0.0.1:8000/api/auth/me/", () => {
        return HttpResponse.json(currentUser);
      }),
      http.patch("http://127.0.0.1:8000/api/auth/me/", async ({ request }) => {
        const body = await request.json();
        if (body.email === "taken@spicegarden.com") {
          return HttpResponse.json(
            { email: ["A user with this email already exists."] },
            { status: 400 }
          );
        }
        currentUser = { ...currentUser, ...body };
        return HttpResponse.json(currentUser);
      })
    );

    renderStaffProfile();

    expect(await screen.findByRole("heading", { name: "Profile & Security" })).toBeInTheDocument();
    expect(screen.getByText("Priya Sen")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "taken@spicegarden.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(await screen.findByText("A user with this email already exists.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("First name"), {
      target: { value: "Aarav" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "aarav@spicegarden.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(await screen.findByText("Profile updated successfully.")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Aarav Sen")).toBeInTheDocument();
    });
  });

  it("validates password confirmation, surfaces server current-password errors, and updates password", async () => {
    renderStaffProfile();

    expect(await screen.findByRole("heading", { name: "Change Password" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Current password"), {
      target: { value: "WrongPass" },
    });
    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: "NewStrongPass123!" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "DifferentPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    expect(await screen.findByText("New passwords do not match.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "NewStrongPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    expect(await screen.findByText("Current password is incorrect.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Current password"), {
      target: { value: "StrongPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    expect(await screen.findByText("Password updated successfully.")).toBeInTheDocument();
    expect(screen.getByLabelText("Current password")).toHaveValue("");
    expect(screen.getByLabelText("New password")).toHaveValue("");
    expect(screen.getByLabelText("Confirm new password")).toHaveValue("");
  });
});

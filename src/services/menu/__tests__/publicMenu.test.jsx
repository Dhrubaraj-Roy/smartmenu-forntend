import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";
import { server } from "@/services/test/mswServer";

function renderMenuRoute(path = "/menu/spice-garden") {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(
    <AppContainer>
      <RouterProvider router={router} />
    </AppContainer>
  );
}

describe("Public QR Menu (/menu/:slug)", () => {
  it("renders Available Today above All Dishes and marks unavailable dishes clearly", async () => {
    renderMenuRoute("/menu/spice-garden");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();

    const availableSection = screen.getByRole("region", { name: "Available Today" });
    const allDishesSection = screen.getByRole("region", { name: "All Dishes" });

    expect(within(availableSection).getByText("Paneer Tikka")).toBeInTheDocument();
    expect(within(availableSection).getByText("Chicken Seekh Kebab")).toBeInTheDocument();
    expect(within(availableSection).queryByText("Gulab Jamun")).not.toBeInTheDocument();

    expect(within(allDishesSection).getByText("Gulab Jamun")).toBeInTheDocument();
    expect(within(allDishesSection).getByText("Unavailable today")).toBeInTheDocument();
    expect(within(allDishesSection).getByText(/Chef's Special/i)).toBeInTheDocument();
  });

  it("applies dietary, special, and debounced search filters and clears them cleanly", async () => {
    renderMenuRoute("/menu/spice-garden");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Veg" }));

    await waitFor(() => {
      const availableSection = screen.getByRole("region", { name: "Available Today" });
      expect(within(availableSection).getByText("Paneer Tikka")).toBeInTheDocument();
      expect(within(availableSection).queryByText("Chicken Seekh Kebab")).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Chef's Specials/i }));

    await waitFor(() => {
      const allDishesSection = screen.getByRole("region", { name: "All Dishes" });
      expect(within(allDishesSection).getByText("Paneer Tikka")).toBeInTheDocument();
      expect(within(allDishesSection).queryByText("Gulab Jamun")).not.toBeInTheDocument();
    });

    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), {
      target: { value: "does-not-exist" },
    });

    expect(
      await screen.findByRole("heading", { name: "No dishes match your filters" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Clear filters" })[0]);

    await waitFor(() => {
      const allDishesSection = screen.getByRole("region", { name: "All Dishes" });
      expect(within(allDishesSection).getByText("Chicken Seekh Kebab")).toBeInTheDocument();
      expect(within(allDishesSection).getByText("Gulab Jamun")).toBeInTheDocument();
    });
  });

  it("shows empty notice in Available Today while keeping All Dishes visible when closed for the day", async () => {
    renderMenuRoute("/menu/closed-cafe");

    expect(await screen.findByRole("heading", { name: "Closed Cafe" })).toBeInTheDocument();

    const availableSection = screen.getByRole("region", { name: "Available Today" });
    const allDishesSection = screen.getByRole("region", { name: "All Dishes" });

    expect(
      within(availableSection).getByText(/No dishes are marked available today right now/i)
    ).toBeInTheDocument();
    expect(within(allDishesSection).getByText("Cold Brew")).toBeInTheDocument();
    expect(within(allDishesSection).getByText("Unavailable today")).toBeInTheDocument();
  });

  it("renders a 404 not-found view for unknown or inactive restaurants", async () => {
    renderMenuRoute("/menu/unknown-place");

    expect(
      await screen.findByRole("heading", { name: "Restaurant menu not found" })
    ).toBeInTheDocument();
  });

  it("never sends an Authorization header even when staff tokens exist", async () => {
    tokenStorage.setTokens({ access: "staff-access-token", refresh: "staff-refresh" });

    let capturedAuthHeader = null;
    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/", ({ request }) => {
        capturedAuthHeader = request.headers.get("authorization");
        return HttpResponse.json({
          name: "Spice Garden",
          slug: "spice-garden",
          description: "",
          currency: "INR",
          available_today: [],
          all_dishes: [],
        });
      })
    );

    renderMenuRoute("/menu/spice-garden");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
    expect(capturedAuthHeader).toBeNull();
  });

  it("displays a retryable error state when loading fails and recovers on Try again", async () => {
    let attempt = 0;
    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/", () => {
        attempt += 1;
        if (attempt <= 2) {
          return HttpResponse.json({ detail: "Temporary gateway error." }, { status: 503 });
        }
        return HttpResponse.json({
          name: "Spice Garden",
          slug: "spice-garden",
          description: "Fresh plates daily.",
          currency: "INR",
          available_today: [],
          all_dishes: [],
        });
      })
    );

    renderMenuRoute("/menu/spice-garden");

    expect(
      await screen.findByRole("heading", { name: "Could not load menu" }, { timeout: 3000 })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
  });
});

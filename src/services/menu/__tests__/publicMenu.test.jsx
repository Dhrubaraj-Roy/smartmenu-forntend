import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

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
  it("renders category boxes, opens category popup modal on click, and marks unavailable dishes in All Dishes", async () => {
    renderMenuRoute("/menu/spice-garden");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();

    const startersBox = screen.getByRole("button", { name: /Open Starters/i });
    expect(startersBox).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Open Desserts/i })).not.toBeInTheDocument();

    fireEvent.click(startersBox);

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Starters" })).toBeInTheDocument();
    expect(within(dialog).getByText("Paneer Tikka")).toBeInTheDocument();
    expect(within(dialog).getByText("Chicken Seekh Kebab")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Close category menu" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /All Dishes/i }));

    const dessertsBox = await screen.findByRole("button", { name: /Open Desserts/i });
    fireEvent.click(dessertsBox);

    const dessertsDialog = await screen.findByRole("dialog");
    expect(within(dessertsDialog).getByText("Gulab Jamun")).toBeInTheDocument();
    expect(within(dessertsDialog).getByText("Unavailable today")).toBeInTheDocument();
  });

  it("groups multi-category menus into culinary super-sections with quick group pills", async () => {
    server.use(
      http.get("http://127.0.0.1:8000/api/menu/gupchup-cafe/", () =>
        HttpResponse.json({
          name: "Gupchup Cafe & Restaurant",
          slug: "gupchup-cafe",
          description: "Fresh tea, momos, and Indian classics.",
          currency: "INR",
          available_today: [
            {
              id: 1,
              name: "Tea & Coffee",
              display_order: 0,
              items: [
                {
                  id: 101,
                  name: "Special Elaichi Tea",
                  description: "",
                  price: "30.00",
                  dietary_type: "VEG",
                  is_available_today: true,
                  is_special: false,
                  display_order: 0,
                },
              ],
            },
            {
              id: 2,
              name: "Momo",
              display_order: 1,
              items: [
                {
                  id: 102,
                  name: "Veg Momo (Full)",
                  description: "",
                  price: "60.00",
                  dietary_type: "VEG",
                  is_available_today: true,
                  is_special: true,
                  display_order: 0,
                },
              ],
            },
            {
              id: 3,
              name: "Pizza",
              display_order: 2,
              items: [
                {
                  id: 103,
                  name: "Paneer Pizza",
                  description: "",
                  price: "150.00",
                  dietary_type: "VEG",
                  is_available_today: true,
                  is_special: false,
                  display_order: 0,
                },
              ],
            },
          ],
          all_dishes: [
            {
              id: 1,
              name: "Tea & Coffee",
              display_order: 0,
              items: [
                {
                  id: 101,
                  name: "Special Elaichi Tea",
                  description: "",
                  price: "30.00",
                  dietary_type: "VEG",
                  is_available_today: true,
                  is_special: false,
                  display_order: 0,
                },
              ],
            },
            {
              id: 2,
              name: "Momo",
              display_order: 1,
              items: [
                {
                  id: 102,
                  name: "Veg Momo (Full)",
                  description: "",
                  price: "60.00",
                  dietary_type: "VEG",
                  is_available_today: true,
                  is_special: true,
                  display_order: 0,
                },
              ],
            },
            {
              id: 3,
              name: "Pizza",
              display_order: 2,
              items: [
                {
                  id: 103,
                  name: "Paneer Pizza",
                  description: "",
                  price: "150.00",
                  dietary_type: "VEG",
                  is_available_today: true,
                  is_special: false,
                  display_order: 0,
                },
              ],
            },
          ],
        })
      )
    );

    renderMenuRoute("/menu/gupchup-cafe");

    expect(
      await screen.findByRole("heading", { name: "Gupchup Cafe & Restaurant" })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sips & Refreshments" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Starters, Momos & Soups" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Noodles, Pasta & Pizza" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Sips & Refreshments/i }));
    expect(screen.getByRole("button", { name: /Open Tea & Coffee/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Open Pizza/i })).not.toBeInTheDocument();
  });

  it("applies dietary, special, and debounced search filters and clears them cleanly", async () => {
    renderMenuRoute("/menu/spice-garden");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Veg" }));

    await waitFor(() => {
      const startersBox = screen.getByRole("button", { name: /Open Starters/i });
      expect(startersBox).toHaveAttribute("aria-label", "Open Starters (1 dish)");
    });

    fireEvent.click(screen.getByRole("button", { name: /Chef's Specials/i }));

    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), {
      target: { value: "Paneer" },
    });

    expect(await screen.findByText("Paneer Tikka")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), {
      target: { value: "does-not-exist" },
    });

    expect(
      await screen.findByRole("heading", { name: "No dishes match your filters" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Clear filters" })[0]);

    await waitFor(() => {
      const startersBox = screen.getByRole("button", { name: /Open Starters/i });
      expect(startersBox).toHaveAttribute("aria-label", "Open Starters (2 dishes)");
    });
  });

  it("shows empty notice in Available Today and switches smoothly to All Dishes when closed", async () => {
    renderMenuRoute("/menu/closed-cafe");

    expect(await screen.findByRole("heading", { name: "Closed Cafe" })).toBeInTheDocument();

    expect(screen.getByText(/No dishes are marked available today right now/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Browse All Dishes/i }));

    const drinksBox = await screen.findByRole("button", { name: /Open Drinks/i });
    fireEvent.click(drinksBox);

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Cold Brew")).toBeInTheDocument();
    expect(within(dialog).getByText("Unavailable today")).toBeInTheDocument();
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

    expect(
      await screen.findByRole("heading", { name: "Spice Garden" }, { timeout: 3000 })
    ).toBeInTheDocument();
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

  it("reveals a compact sticky restaurant bar when the header scrolls out of view", async () => {
    const originalObserver = window.IntersectionObserver;
    const originalScrollTo = window.scrollTo;
    let triggerIntersection;

    window.IntersectionObserver = class MockIntersectionObserver {
      constructor(callback) {
        triggerIntersection = callback;
      }
      observe() {}
      disconnect() {}
    };
    window.scrollTo = vi.fn();

    try {
      renderMenuRoute("/menu/spice-garden");

      expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Scroll to restaurant header" })
      ).not.toBeInTheDocument();

      act(() => {
        triggerIntersection([{ isIntersecting: false, boundingClientRect: { top: -120 } }]);
      });

      const scrollTopBtn = await screen.findByRole("button", {
        name: "Scroll to restaurant header",
      });
      expect(scrollTopBtn).toBeInTheDocument();
      expect(screen.getAllByText("Spice Garden").length).toBeGreaterThanOrEqual(2);

      fireEvent.click(scrollTopBtn);
      expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    } finally {
      window.IntersectionObserver = originalObserver;
      window.scrollTo = originalScrollTo;
    }
  });

  it("shows closed banner and lets home customers browse full menu and refresh live open status", async () => {
    let restaurantOpen = false;
    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/", () =>
        HttpResponse.json({
          name: "Spice Garden",
          slug: "spice-garden",
          description: "Seasonal Indian plates cooked fresh daily.",
          currency: "INR",
          is_open: restaurantOpen,
          updated_at: "2026-12-07T08:00:00Z",
          available_today: [
            {
              id: 1,
              name: "Starters",
              display_order: 0,
              items: [
                {
                  id: 10,
                  name: "Paneer Tikka",
                  description: "Chargrilled cottage cheese with mint chutney.",
                  price: "240.00",
                  dietary_type: "VEG",
                  is_available_today: true,
                  is_special: true,
                  display_order: 0,
                },
              ],
            },
          ],
          all_dishes: [
            {
              id: 1,
              name: "Starters",
              display_order: 0,
              items: [
                {
                  id: 10,
                  name: "Paneer Tikka",
                  description: "Chargrilled cottage cheese with mint chutney.",
                  price: "240.00",
                  dietary_type: "VEG",
                  is_available_today: true,
                  is_special: true,
                  display_order: 0,
                },
              ],
            },
          ],
        })
      )
    );

    renderMenuRoute("/menu/spice-garden");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
    expect(screen.getByText("Closed Now")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Spice Garden is currently closed" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Restaurant is currently closed" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Refresh status/i })).not.toBeInTheDocument();

    // Customers from home can still browse All Dishes while closed
    fireEvent.click(screen.getByRole("button", { name: /Browse All Dishes/i }));
    expect(await screen.findByRole("button", { name: /Open Starters/i })).toBeInTheDocument();

    // Restaurant reopens; returning to the tab updates the page automatically
    restaurantOpen = true;
    act(() => {
      window.dispatchEvent(new Event("visibilitychange"));
    });

    expect(await screen.findByText("Open Now · Live Menu")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Spice Garden is currently closed" })
    ).not.toBeInTheDocument();
  });

  it("records one QR visit per session, strips ?src=qr, and ignores filter clicks", async () => {
    const visitPayloads = [];
    server.use(
      http.post("http://127.0.0.1:8000/api/menu/spice-garden/visit/", async ({ request }) => {
        visitPayloads.push(await request.json());
        return new HttpResponse(null, { status: 204 });
      })
    );

    renderMenuRoute("/menu/spice-garden?src=qr");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();

    await waitFor(() => {
      expect(visitPayloads).toHaveLength(1);
    });
    expect(visitPayloads[0].source).toBe("qr");
    expect(visitPayloads[0].client_token).toBeTruthy();

    // Filtering should not trigger duplicate visit pings in the same session
    fireEvent.click(screen.getByRole("button", { name: "Veg" }));
    expect(await screen.findByRole("button", { name: "Clear filters" })).toBeInTheDocument();
    expect(visitPayloads).toHaveLength(1);
  });

  it("records an NFC visit when opened with ?src=nfc", async () => {
    const visitPayloads = [];
    server.use(
      http.post("http://127.0.0.1:8000/api/menu/spice-garden/visit/", async ({ request }) => {
        visitPayloads.push(await request.json());
        return new HttpResponse(null, { status: 204 });
      })
    );

    renderMenuRoute("/menu/spice-garden?src=nfc");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();

    await waitFor(() => {
      expect(visitPayloads).toHaveLength(1);
    });
    expect(visitPayloads[0].source).toBe("nfc");
    expect(visitPayloads[0].client_token).toBeTruthy();
  });

  it("refetches immediately on window focus even within 30s when dish availability changes", async () => {
    let chowmeinAvailable = true;
    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/", () => {
        const chowmeinItem = {
          id: 99,
          name: "Veg Chowmein",
          description: "Wok tossed noodles.",
          price: "140.00",
          dietary_type: "VEG",
          is_available_today: chowmeinAvailable,
          is_special: false,
          display_order: 0,
        };
        return HttpResponse.json({
          name: "Spice Garden",
          slug: "spice-garden",
          description: "Fresh plates daily.",
          currency: "INR",
          is_open: true,
          available_today: chowmeinAvailable
            ? [{ id: 1, name: "Noodles", display_order: 0, items: [chowmeinItem] }]
            : [],
          all_dishes: [{ id: 1, name: "Noodles", display_order: 0, items: [chowmeinItem] }],
        });
      })
    );

    renderMenuRoute("/menu/spice-garden");

    const noodlesBox = await screen.findByRole("button", { name: /Open Noodles/i });
    fireEvent.click(noodlesBox);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Veg Chowmein")).toBeInTheDocument();

    // Staff mark Veg Chowmein unavailable; customer switches back to the tab within 30s
    chowmeinAvailable = false;
    act(() => {
      window.dispatchEvent(new Event("visibilitychange"));
    });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: "No dishes marked available yet" })
      ).toBeInTheDocument();
    });
  });

  it("renders winter, diwali, and none adaptive backdrops based on /api/site-config/", async () => {
    let activeTheme = "winter";
    server.use(
      http.get("http://127.0.0.1:8000/api/site-config/", () =>
        HttpResponse.json({
          seasonal_theme: activeTheme,
          available_themes: ["none", "winter", "diwali"],
        })
      )
    );

    const { container, unmount } = renderMenuRoute("/menu/spice-garden");
    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();

    await waitFor(() => {
      expect(document.documentElement.dataset.seasonalTheme).toBe("winter");
      expect(container.querySelector(".sm-snowfall--adaptive")).toBeInTheDocument();
    });
    expect(container.querySelector(".sm-snowfall__bank")).toBeInTheDocument();
    expect(container.querySelectorAll(".sm-snowfall__flake").length).toBeGreaterThan(0);

    unmount();

    activeTheme = "diwali";
    const secondRender = renderMenuRoute("/menu/spice-garden");
    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
    await waitFor(() => {
      expect(document.documentElement.dataset.seasonalTheme).toBe("diwali");
      expect(secondRender.container.querySelector(".sm-diwali--adaptive")).toBeInTheDocument();
    });
    expect(secondRender.container.querySelector(".sm-diwali__horizon")).toBeInTheDocument();
    secondRender.unmount();

    activeTheme = "none";
    const thirdRender = renderMenuRoute("/menu/spice-garden");
    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
    await waitFor(() => {
      expect(document.documentElement.dataset.seasonalTheme).toBe("none");
    });
    expect(thirdRender.container.querySelector(".sm-snowfall")).not.toBeInTheDocument();
    expect(thirdRender.container.querySelector(".sm-diwali")).not.toBeInTheDocument();
  });
});

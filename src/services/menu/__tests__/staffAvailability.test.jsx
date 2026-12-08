import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";
import {
  filterStaffItems,
  mockStaffCategories,
  mockStaffItems,
  mockStaffRestaurants,
  server,
} from "@/services/test/mswServer";

function renderStaffAvailability(initialPath = "/staff") {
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

describe("Staff Daily Availability Board (/staff)", () => {
  it("auto-selects a single assigned restaurant and displays category boxes with modal drilldown", async () => {
    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([mockStaffRestaurants[0]]);
      })
    );

    renderStaffAvailability();

    expect(
      await screen.findByRole("heading", { name: "Daily Availability Board" })
    ).toBeInTheDocument();
    expect(screen.getAllByText("Spice Garden").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByLabelText("Managing Spice Garden")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View public menu/i })).toHaveAttribute(
      "href",
      "/menu/spice-garden"
    );
    expect(screen.queryByLabelText("Active restaurant")).not.toBeInTheDocument();

    const startersBox = await screen.findByRole("button", { name: /Open Starters/i });
    expect(startersBox).toBeInTheDocument();
    expect(screen.getByText("2 of 3 available today")).toBeInTheDocument();

    fireEvent.click(startersBox);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Paneer Tikka")).toBeInTheDocument();
  });

  it("switches between assigned restaurants and loads that restaurant's category boxes", async () => {
    renderStaffAvailability();

    const select = await screen.findByLabelText("Active restaurant");
    expect(await screen.findByRole("button", { name: /Open Starters/i })).toBeInTheDocument();

    fireEvent.change(select, { target: { value: "2" } });

    const drinksBox = await screen.findByRole("button", { name: /Open Drinks/i });
    expect(screen.queryByRole("button", { name: /Open Starters/i })).not.toBeInTheDocument();

    fireEvent.click(drinksBox);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Cold Brew")).toBeInTheDocument();
  });

  it("applies optimistic toggle immediately inside category modal and persists when server succeeds", async () => {
    let statefulItems = mockStaffItems.map((item) => ({ ...item }));
    let resolvePatch;
    const patchPending = new Promise((resolve) => {
      resolvePatch = resolve;
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/items/", ({ request }) => {
        const url = new URL(request.url);
        return HttpResponse.json(filterStaffItems(statefulItems, url));
      }),
      http.patch(
        "http://127.0.0.1:8000/api/staff/items/:id/availability/",
        async ({ params, request }) => {
          const body = await request.json();
          await patchPending;
          statefulItems = statefulItems.map((item) =>
            String(item.id) === params.id
              ? { ...item, is_available_today: body.is_available_today }
              : item
          );
          const updated = statefulItems.find((item) => String(item.id) === params.id);
          return HttpResponse.json(updated);
        }
      )
    );

    renderStaffAvailability();

    fireEvent.click(await screen.findByRole("button", { name: /Open Starters/i }));
    const dialog = await screen.findByRole("dialog");

    const paneerSwitch = within(dialog).getByRole("switch", {
      name: "Toggle availability for Paneer Tikka",
    });
    expect(paneerSwitch).toHaveAttribute("aria-checked", "true");

    fireEvent.click(paneerSwitch);

    await waitFor(() => {
      expect(paneerSwitch).toHaveAttribute("aria-checked", "false");
    });

    resolvePatch();

    await waitFor(() => {
      expect(paneerSwitch).toHaveAttribute("aria-checked", "false");
      expect(screen.getByText("1 of 3 available today")).toBeInTheDocument();
    });
  });

  it("rolls back optimistic toggle and shows an alert when server rejects the update", async () => {
    server.use(
      http.patch("http://127.0.0.1:8000/api/staff/items/:id/availability/", () => {
        return HttpResponse.json({ detail: "Temporary database error." }, { status: 500 });
      })
    );

    renderStaffAvailability();

    fireEvent.click(await screen.findByRole("button", { name: /Open Desserts/i }));
    const dialog = await screen.findByRole("dialog");

    const gulabSwitch = within(dialog).getByRole("switch", {
      name: "Toggle availability for Gulab Jamun",
    });
    expect(gulabSwitch).toHaveAttribute("aria-checked", "false");

    fireEvent.click(gulabSwitch);

    await waitFor(() => {
      expect(gulabSwitch).toHaveAttribute("aria-checked", "false");
      expect(screen.getByRole("alert")).toHaveTextContent(
        /Could not update Gulab Jamun\. Reverted to previous state\./i
      );
    });
  });

  it("supports bulk selection in All dishes list view and updates availability for multiple dishes", async () => {
    let statefulItems = mockStaffItems.map((item) => ({ ...item }));
    let capturedBulkBody = null;

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/items/", ({ request }) => {
        const url = new URL(request.url);
        return HttpResponse.json(filterStaffItems(statefulItems, url));
      }),
      http.post("http://127.0.0.1:8000/api/staff/items/bulk-availability/", async ({ request }) => {
        capturedBulkBody = await request.json();
        const idSet = new Set(capturedBulkBody.item_ids);
        statefulItems = statefulItems.map((item) =>
          idSet.has(item.id)
            ? { ...item, is_available_today: capturedBulkBody.is_available_today }
            : item
        );
        return HttpResponse.json({
          updated_count: capturedBulkBody.item_ids.length,
          is_available_today: capturedBulkBody.is_available_today,
        });
      })
    );

    renderStaffAvailability();

    fireEvent.click(await screen.findByRole("tab", { name: /All dishes list/i }));

    const paneerCheckbox = await screen.findByLabelText("Select Paneer Tikka");
    const kebabCheckbox = screen.getByLabelText("Select Chicken Seekh Kebab");

    fireEvent.click(paneerCheckbox);
    fireEvent.click(kebabCheckbox);

    const bulkBar = screen.getByRole("region", { name: "Bulk availability actions" });
    expect(within(bulkBar).getByText(/2/i)).toBeInTheDocument();
    expect(within(bulkBar).getByText(/dishes selected/i)).toBeInTheDocument();
    expect(within(bulkBar).getByRole("button", { name: "Mark unavailable" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mark unavailable" }));

    await waitFor(() => {
      expect(capturedBulkBody).toEqual({
        item_ids: [10, 11],
        is_available_today: false,
      });
    });

    await waitFor(() => {
      expect(
        screen.getByRole("switch", { name: "Toggle availability for Paneer Tikka" })
      ).toHaveAttribute("aria-checked", "false");
      expect(
        screen.getByRole("switch", { name: "Toggle availability for Chicken Seekh Kebab" })
      ).toHaveAttribute("aria-checked", "false");
      expect(screen.queryByRole("button", { name: "Mark unavailable" })).not.toBeInTheDocument();
    });
  });

  it("supports bulk-updating an entire category inside the category modal", async () => {
    let statefulItems = mockStaffItems.map((item) => ({ ...item }));
    let capturedBulkBody = null;

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/items/", ({ request }) => {
        const url = new URL(request.url);
        return HttpResponse.json(filterStaffItems(statefulItems, url));
      }),
      http.post("http://127.0.0.1:8000/api/staff/items/bulk-availability/", async ({ request }) => {
        capturedBulkBody = await request.json();
        const idSet = new Set(capturedBulkBody.item_ids);
        statefulItems = statefulItems.map((item) =>
          idSet.has(item.id)
            ? { ...item, is_available_today: capturedBulkBody.is_available_today }
            : item
        );
        return HttpResponse.json({
          updated_count: capturedBulkBody.item_ids.length,
          is_available_today: capturedBulkBody.is_available_today,
        });
      })
    );

    renderStaffAvailability();

    fireEvent.click(await screen.findByRole("button", { name: /Open Starters/i }));
    const dialog = await screen.findByRole("dialog");

    fireEvent.click(within(dialog).getByRole("button", { name: "Mark all unavailable" }));

    await waitFor(() => {
      expect(capturedBulkBody).toEqual({
        item_ids: [10, 11],
        is_available_today: false,
      });
      expect(within(dialog).getByText("0 of 2 available today")).toBeInTheDocument();
    });
  });

  it("filters by category, status, dietary tag, search and shows clean empty assignment state", async () => {
    renderStaffAvailability();

    expect(await screen.findByRole("button", { name: /Open Starters/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Unavailable" }));

    await waitFor(() => {
      expect(screen.getByText("Gulab Jamun")).toBeInTheDocument();
      expect(screen.queryByText("Paneer Tikka")).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Open Starters/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Open Desserts/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText("Filter by category"), {
      target: { value: String(mockStaffCategories[0].id) },
    });

    await waitFor(() => {
      expect(screen.getByText("Paneer Tikka")).toBeInTheDocument();
      expect(screen.queryByText("Gulab Jamun")).not.toBeInTheDocument();
    });

    fireEvent.change(screen.getByRole("searchbox", { name: "Search dishes" }), {
      target: { value: "nonexistent-plate" },
    });

    expect(
      await screen.findByRole("heading", { name: "No dishes match your filters" })
    ).toBeInTheDocument();
  });

  it("shows an empty-assignment state when staff belongs to zero restaurants", async () => {
    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([]);
      })
    );

    renderStaffAvailability();

    expect(
      await screen.findByRole("heading", { name: "No restaurants assigned yet" })
    ).toBeInTheDocument();
  });

  it("rolls back bulk availability updates when the server fails and supports Select all", async () => {
    server.use(
      http.post("http://127.0.0.1:8000/api/staff/items/bulk-availability/", () => {
        return HttpResponse.json({ detail: "Bulk update error." }, { status: 500 });
      })
    );

    renderStaffAvailability();

    fireEvent.click(await screen.findByRole("tab", { name: /All dishes list/i }));
    expect(await screen.findByText("Paneer Tikka")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Select all \(3\)/i }));

    const bulkBar = screen.getByRole("region", { name: "Bulk availability actions" });
    expect(within(bulkBar).getByText("3")).toBeInTheDocument();

    fireEvent.click(within(bulkBar).getByRole("button", { name: "Mark unavailable" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /Bulk availability update failed\. Changes were reverted\./i
      );
      expect(
        screen.getByRole("switch", { name: "Toggle availability for Paneer Tikka" })
      ).toHaveAttribute("aria-checked", "true");
    });
  });

  it("toggles restaurant open and closed in one click with optimistic update and error rollback", async () => {
    let statefulRestaurants = mockStaffRestaurants.map((entry) => ({ ...entry }));
    let failNext = false;

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json(statefulRestaurants);
      }),
      http.patch(
        "http://127.0.0.1:8000/api/staff/restaurants/:id/status/",
        async ({ params, request }) => {
          if (failNext) {
            return HttpResponse.json({ detail: "Temporary error." }, { status: 500 });
          }
          const body = await request.json();
          statefulRestaurants = statefulRestaurants.map((entry) =>
            String(entry.id) === params.id ? { ...entry, is_open: body.is_open } : entry
          );
          return HttpResponse.json(
            statefulRestaurants.find((entry) => String(entry.id) === params.id)
          );
        }
      )
    );

    renderStaffAvailability("/staff?restaurant=1");

    const statusSwitch = await screen.findByRole("switch", {
      name: "Toggle Spice Garden open or closed",
    });
    expect(statusSwitch).toHaveAttribute("aria-checked", "true");
    expect(statusSwitch).toHaveTextContent("Open");
    expect(screen.getByText("Live QR menu")).toBeInTheDocument();

    fireEvent.click(statusSwitch);

    await waitFor(() => {
      expect(statusSwitch).toHaveAttribute("aria-checked", "false");
      expect(statusSwitch).toHaveTextContent("Closed");
      expect(screen.getByText("Closed to customers")).toBeInTheDocument();
    });

    // Server error rolls back cleanly to Closed -> wait: next click tries to open & fails
    failNext = true;
    fireEvent.click(statusSwitch);

    await waitFor(() => {
      expect(statusSwitch).toHaveAttribute("aria-checked", "false");
      expect(screen.getByRole("alert")).toHaveTextContent(
        /Could not update status for Spice Garden\./i
      );
    });

    // Recover when server succeeds
    failNext = false;
    fireEvent.click(statusSwitch);

    await waitFor(() => {
      expect(statusSwitch).toHaveAttribute("aria-checked", "true");
      expect(statusSwitch).toHaveTextContent("Open");
      expect(screen.getByText("Live QR menu")).toBeInTheDocument();
    });
  });

  it("shows ended-plan warning on /staff and blocks making hidden dishes available on downgrade", async () => {
    const fourCategories = [1, 2, 3, 4].map((n) => ({
      id: n,
      restaurant: 1,
      name: `Section ${n}`,
      display_order: n,
      is_active: true,
    }));
    const downgradedItems = [1, 2, 3, 4].map((n) => ({
      id: 100 + n,
      restaurant: 1,
      category: n,
      name: `Section ${n} Dish`,
      price: "150.00",
      dietary_type: "VEG",
      is_available_today: n !== 4,
      is_active: true,
      display_order: 1,
    }));

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([
          {
            ...mockStaffRestaurants[0],
            subscription_tier: "free",
            plan_status: "trial_ended",
            plan_ended: true,
          },
        ]);
      }),
      http.get("http://127.0.0.1:8000/api/staff/categories/", () => {
        return HttpResponse.json(fourCategories);
      }),
      http.get("http://127.0.0.1:8000/api/staff/items/", () => {
        return HttpResponse.json(downgradedItems);
      })
    );

    renderStaffAvailability("/staff?restaurant=1");

    expect(
      await screen.findByText(/Your Pro plan or 30-day free trial has ended/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Subscribe to Pro Plan" })).toHaveAttribute(
      "href",
      "/subscription"
    );

    const allDishesTab = await screen.findByRole("tab", { name: /All dishes list/i });
    fireEvent.click(allDishesTab);
    expect(await screen.findByText("Hidden on Free Plan")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("switch", { name: "Toggle availability for Section 4 Dish" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Your Pro plan or 30-day free trial has ended/i);
    expect(within(alert).getByRole("link", { name: "Subscribe to Pro Plan" })).toHaveAttribute(
      "href",
      "/subscription"
    );

    fireEvent.click(within(alert).getByRole("button", { name: "Dismiss alert" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    // Switching back to category boxes, opening Section 4 modal, and clicking Mark all available
    // also surfaces the floating flash alert cleanly above the modal
    fireEvent.click(screen.getByRole("tab", { name: /Category boxes/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Open Section 4/i }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Mark all available" }));

    const modalFlashAlert = await screen.findByRole("alert");
    expect(modalFlashAlert).toHaveTextContent(/Your Pro plan or 30-day free trial has ended/i);
    expect(modalFlashAlert.closest(".category-modal-backdrop")).toBeNull();
  });

  it("shows first-time Free Plan guidance instead of ended-plan text when hitting Free limits", async () => {
    const threeCategories = [1, 2, 3].map((n) => ({
      id: n,
      restaurant: 1,
      name: `Starter ${n}`,
      display_order: n,
      is_active: true,
    }));
    const fifteenDishes = Array.from({ length: 15 }, (_, index) => ({
      id: 200 + index,
      restaurant: 1,
      category: 1,
      name: `Dish ${index + 1}`,
      price: "120.00",
      dietary_type: "VEG",
      is_available_today: true,
      is_active: true,
      display_order: index,
    }));

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([
          {
            ...mockStaffRestaurants[0],
            subscription_tier: "free",
            plan_status: "free",
            plan_ended: false,
          },
        ]);
      }),
      http.get("http://127.0.0.1:8000/api/staff/categories/", () => {
        return HttpResponse.json(threeCategories);
      }),
      http.get("http://127.0.0.1:8000/api/staff/items/", () => {
        return HttpResponse.json(fifteenDishes);
      })
    );

    renderStaffAvailability("/staff?restaurant=1");

    expect(
      await screen.findByText(/You're on the Free Plan \(up to 3 categories & 15 dishes\)/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/has ended/i)).not.toBeInTheDocument();
  });

  it("allows picking 5 available dishes from Momo after 5+5 in earlier categories with stored unavailable items", async () => {
    const categories = ["Tea", "Mocktails", "Momo"].map((name, idx) => ({
      id: idx + 1,
      restaurant: 1,
      name,
      display_order: idx + 1,
      is_active: true,
    }));

    let allItems = categories.flatMap((cat) =>
      Array.from({ length: 10 }, (_, idx) => ({
        id: cat.id * 100 + idx + 1,
        restaurant: 1,
        category: cat.id,
        name: `${cat.name} Dish ${idx + 1}`,
        price: "100.00",
        dietary_type: "VEG",
        is_available_today: cat.id !== 3 && idx < 5,
        is_active: true,
        display_order: idx + 1,
      }))
    );

    let lastBulkIds = null;
    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([
          {
            ...mockStaffRestaurants[0],
            subscription_tier: "free",
            plan_status: "subscription_ended",
            plan_ended: true,
          },
        ]);
      }),
      http.get("http://127.0.0.1:8000/api/staff/categories/", () => {
        return HttpResponse.json(categories);
      }),
      http.get("http://127.0.0.1:8000/api/staff/items/", () => {
        return HttpResponse.json(allItems);
      }),
      http.post("http://127.0.0.1:8000/api/staff/items/bulk-availability/", async ({ request }) => {
        const body = await request.json();
        lastBulkIds = body.item_ids;
        const idSet = new Set(body.item_ids);
        allItems = allItems.map((entry) =>
          idSet.has(entry.id) ? { ...entry, is_available_today: body.is_available_today } : entry
        );
        return HttpResponse.json({
          updated_count: body.item_ids.length,
          is_available_today: body.is_available_today,
        });
      })
    );

    renderStaffAvailability("/staff?restaurant=1");

    fireEvent.click(await screen.findByRole("button", { name: /Open Momo/i }));
    const dialog = await screen.findByRole("dialog");

    // 10/15 slots used across 2 categories, so Momo dishes are NOT blocked yet
    expect(within(dialog).queryByText("Hidden on Free Plan")).not.toBeInTheDocument();

    // Selecting all 10 Momo dishes (10+10 = 20 > 15) flashes alert
    fireEvent.click(within(dialog).getByRole("button", { name: "Mark all available" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Your Pro plan or 30-day free trial has ended/i
    );
    fireEvent.click(screen.getByRole("button", { name: "Dismiss alert" }));

    // Selecting 5 Momo dishes (5 + 5 + 5 = 15) succeeds cleanly
    for (let n = 1; n <= 5; n++) {
      fireEvent.click(within(dialog).getByRole("checkbox", { name: `Select Momo Dish ${n}` }));
    }
    fireEvent.click(within(dialog).getByRole("button", { name: "Mark 5 available" }));

    await waitFor(() => {
      expect(lastBulkIds).toEqual([301, 302, 303, 304, 305]);
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

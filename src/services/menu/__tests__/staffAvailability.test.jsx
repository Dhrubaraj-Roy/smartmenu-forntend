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
  it("auto-selects a single assigned restaurant without showing a switcher dropdown", async () => {
    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([mockStaffRestaurants[0]]);
      })
    );

    renderStaffAvailability();

    expect(
      await screen.findByRole("heading", { name: "Daily Availability Board" })
    ).toBeInTheDocument();
    expect(screen.getByText("Spice Garden")).toBeInTheDocument();
    expect(screen.queryByLabelText("Active restaurant")).not.toBeInTheDocument();

    expect(await screen.findByText("Paneer Tikka")).toBeInTheDocument();
    expect(screen.getByText("2 of 3 available today")).toBeInTheDocument();
  });

  it("switches between assigned restaurants and loads that restaurant's dishes", async () => {
    renderStaffAvailability();

    const select = await screen.findByLabelText("Active restaurant");
    expect(await screen.findByText("Paneer Tikka")).toBeInTheDocument();

    fireEvent.change(select, { target: { value: "2" } });

    expect(await screen.findByText("Cold Brew")).toBeInTheDocument();
    expect(screen.queryByText("Paneer Tikka")).not.toBeInTheDocument();
  });

  it("applies optimistic toggle immediately and persists when server succeeds", async () => {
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

    const paneerSwitch = await screen.findByRole("switch", {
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

    const gulabSwitch = await screen.findByRole("switch", {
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

  it("supports bulk selection and updates availability for multiple dishes at once", async () => {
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

  it("filters by category, status, dietary tag, search and shows clean empty assignment state", async () => {
    renderStaffAvailability();

    expect(await screen.findByText("Paneer Tikka")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Unavailable" }));

    await waitFor(() => {
      expect(screen.getByText("Gulab Jamun")).toBeInTheDocument();
      expect(screen.queryByText("Paneer Tikka")).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    await waitFor(() => {
      expect(screen.getByText("Paneer Tikka")).toBeInTheDocument();
      expect(screen.getByText("Chicken Seekh Kebab")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText("Filter by category"), {
      target: { value: String(mockStaffCategories[0].id) },
    });

    await waitFor(() => {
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
});

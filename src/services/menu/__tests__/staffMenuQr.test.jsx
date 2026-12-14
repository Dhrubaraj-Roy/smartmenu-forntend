import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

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

function renderStaffMenu(initialPath = "/staff/menu") {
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

describe("Staff Menu & QR Management (/staff/menu)", () => {
  it("supports creating, editing, and confirming deletion of a category", async () => {
    let statefulCategories = mockStaffCategories.map((cat) => ({ ...cat }));
    let nextCategoryId = 100;

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/categories/", ({ request }) => {
        const url = new URL(request.url);
        const restaurant = url.searchParams.get("restaurant");
        return HttpResponse.json(
          restaurant
            ? statefulCategories.filter((cat) => String(cat.restaurant) === restaurant)
            : statefulCategories
        );
      }),
      http.post("http://127.0.0.1:8000/api/staff/categories/", async ({ request }) => {
        const body = await request.json();
        const duplicate = statefulCategories.some(
          (cat) => cat.restaurant === body.restaurant && cat.name === body.name
        );
        if (duplicate) {
          return HttpResponse.json(
            { name: ["This restaurant already has a category with this name."] },
            { status: 400 }
          );
        }
        const created = {
          id: nextCategoryId++,
          restaurant: body.restaurant,
          name: body.name,
          display_order: body.display_order ?? 0,
          is_active: false,
        };
        statefulCategories = [...statefulCategories, created];
        return HttpResponse.json(created, { status: 201 });
      }),
      http.patch("http://127.0.0.1:8000/api/staff/categories/:id/", async ({ params, request }) => {
        const body = await request.json();
        statefulCategories = statefulCategories.map((cat) =>
          String(cat.id) === params.id ? { ...cat, ...body } : cat
        );
        return HttpResponse.json(statefulCategories.find((cat) => String(cat.id) === params.id));
      }),
      http.delete("http://127.0.0.1:8000/api/staff/categories/:id/", ({ params }) => {
        statefulCategories = statefulCategories.filter((cat) => String(cat.id) !== params.id);
        return new HttpResponse(null, { status: 204 });
      })
    );

    renderStaffMenu();

    expect(
      await screen.findByRole("heading", { name: "Categories, Dishes & Table QR" })
    ).toBeInTheDocument();

    const categoriesSection = screen.getByRole("region", { name: "Categories" });
    expect(await within(categoriesSection).findByText("Starters")).toBeInTheDocument();

    fireEvent.change(within(categoriesSection).getByLabelText("New category name"), {
      target: { value: "Starters" },
    });
    fireEvent.click(within(categoriesSection).getByRole("button", { name: /Add category/i }));

    expect(
      await within(categoriesSection).findByText(
        "This restaurant already has a category with this name."
      )
    ).toBeInTheDocument();

    fireEvent.change(within(categoriesSection).getByLabelText("New category name"), {
      target: { value: "Beverages" },
    });
    fireEvent.change(within(categoriesSection).getByLabelText("Display order"), {
      target: { value: "3" },
    });
    fireEvent.click(within(categoriesSection).getByRole("button", { name: /Add category/i }));

    expect(await within(categoriesSection).findByText("Beverages")).toBeInTheDocument();

    fireEvent.click(within(categoriesSection).getByRole("button", { name: "Edit Beverages" }));
    fireEvent.change(within(categoriesSection).getByLabelText("Category name"), {
      target: { value: "Cool Drinks" },
    });
    fireEvent.click(within(categoriesSection).getByRole("button", { name: "Save category" }));

    expect(await within(categoriesSection).findByText("Cool Drinks")).toBeInTheDocument();

    fireEvent.click(within(categoriesSection).getByRole("button", { name: "Delete Cool Drinks" }));
    fireEvent.click(within(categoriesSection).getByRole("button", { name: "Confirm delete" }));

    await waitFor(() => {
      expect(within(categoriesSection).queryByText("Cool Drinks")).not.toBeInTheDocument();
    });
  });

  it("supports creating, editing, and deleting a dish from category boxes modal and list view", async () => {
    let statefulItems = mockStaffItems.map((item) => ({ ...item }));
    let nextItemId = 500;

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/items/", ({ request }) => {
        const url = new URL(request.url);
        return HttpResponse.json(filterStaffItems(statefulItems, url));
      }),
      http.post("http://127.0.0.1:8000/api/staff/items/", async ({ request }) => {
        const body = await request.json();
        const created = {
          id: nextItemId++,
          ...body,
        };
        statefulItems = [...statefulItems, created];
        return HttpResponse.json(created, { status: 201 });
      }),
      http.patch("http://127.0.0.1:8000/api/staff/items/:id/", async ({ params, request }) => {
        const body = await request.json();
        statefulItems = statefulItems.map((item) =>
          String(item.id) === params.id ? { ...item, ...body } : item
        );
        return HttpResponse.json(statefulItems.find((item) => String(item.id) === params.id));
      }),
      http.delete("http://127.0.0.1:8000/api/staff/items/:id/", ({ params }) => {
        statefulItems = statefulItems.filter((item) => String(item.id) !== params.id);
        return new HttpResponse(null, { status: 204 });
      })
    );

    renderStaffMenu();

    const dishesSection = await screen.findByRole("region", { name: "Dishes" });
    const startersBox = await within(dishesSection).findByRole("button", {
      name: /Open Starters/i,
    });
    fireEvent.click(startersBox);

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Paneer Tikka")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: /Add dish here/i }));

    fireEvent.change(within(dialog).getByLabelText("Dish name"), {
      target: { value: "Masala Dosa" },
    });
    fireEvent.change(within(dialog).getByLabelText(/Price/i), {
      target: { value: "180" },
    });
    fireEvent.change(within(dialog).getByLabelText("Dietary type"), {
      target: { value: "VEGAN" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Create dish" }));

    expect(await within(dialog).findByText("Masala Dosa")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Edit Masala Dosa" }));
    fireEvent.change(within(dialog).getByLabelText("Dish name"), {
      target: { value: "Ghee Roast Dosa" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));

    expect(await within(dialog).findByText("Ghee Roast Dosa")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Delete Ghee Roast Dosa" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm delete" }));

    await waitFor(() => {
      expect(within(dialog).queryByText("Ghee Roast Dosa")).not.toBeInTheDocument();
    });

    fireEvent.click(within(dialog).getByRole("button", { name: "Close category menu" }));
    fireEvent.click(within(dishesSection).getByRole("tab", { name: /List/i }));
    expect(await within(dishesSection).findByText("Paneer Tikka")).toBeInTheDocument();
  });

  it("keeps category boxes view when toggling Add dish and portals category modal outside sm-card", async () => {
    const manyStartersItems = Array.from({ length: 7 }, (_, index) => ({
      id: 900 + index,
      restaurant: 1,
      category: mockStaffCategories[0].id,
      name: `Starter Dish ${index + 1}`,
      price: "120.00",
      dietary_type: "VEG",
      display_order: index,
      description: "",
      is_available_today: true,
      is_special: false,
      is_active: true,
    }));

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/items/", ({ request }) => {
        const url = new URL(request.url);
        return HttpResponse.json(filterStaffItems(manyStartersItems, url));
      })
    );

    renderStaffMenu();

    const dishesSection = await screen.findByRole("region", { name: "Dishes" });
    const startersBox = await within(dishesSection).findByRole("button", {
      name: /Open Starters/i,
    });
    expect(startersBox).toBeInTheDocument();

    // Clicking Add dish in Boxes view opens the form without expanding the flat dish list below
    fireEvent.click(within(dishesSection).getByRole("button", { name: /Add dish/i }));
    expect(within(dishesSection).getByRole("heading", { name: "New Dish" })).toBeInTheDocument();
    expect(
      within(dishesSection).getByRole("button", { name: /Open Starters/i })
    ).toBeInTheDocument();
    expect(within(dishesSection).queryByText("Starter Dish 1")).not.toBeInTheDocument();

    // Opening a category box closes the inline New Dish form and portals the dialog outside .sm-card
    fireEvent.click(within(dishesSection).getByRole("button", { name: /Open Starters/i }));
    expect(
      within(dishesSection).queryByRole("heading", { name: "New Dish" })
    ).not.toBeInTheDocument();

    const dialog = await screen.findByRole("dialog");
    expect(dishesSection.contains(dialog)).toBe(false);
    expect(dialog.closest(".sm-card")).toBeNull();
    expect(dialog.closest(".staff-shell")).not.toBeNull();

    // Filtering inside the modal keeps focus on the search input instead of jumping to close button
    const modalSearchInput = within(dialog).getByRole("searchbox", {
      name: /Filter dishes inside Starters/i,
    });
    modalSearchInput.focus();
    fireEvent.change(modalSearchInput, { target: { value: "Starter Dish 2" } });
    expect(document.activeElement).toBe(modalSearchInput);
    expect(within(dialog).getByText("Starter Dish 2")).toBeInTheDocument();
    expect(within(dialog).queryByText("Starter Dish 1")).not.toBeInTheDocument();
  });

  it("renders a printable QR card with live menu URL, optional table label, and print trigger", async () => {
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

    renderStaffMenu();

    const qrSection = await screen.findByRole("region", { name: "Printable Table QR Code" });
    // Default Table Ordering QR requires a table number before printing/downloading
    expect(within(qrSection).getByRole("button", { name: /Print QR Card/i })).toBeDisabled();
    fireEvent.click(within(qrSection).getByRole("tab", { name: /Read-Only Menu QR/i }));
    expect(within(qrSection).getByTitle("QR code for Spice Garden menu")).toBeInTheDocument();
    expect(within(qrSection).getByText(/\/menu\/spice-garden$/)).toBeInTheDocument();
    expect(qrSection.querySelector("svg")).toBeInTheDocument();
    expect(within(qrSection).getByText(/QR \+ NFC Combo · ₹50 \/ tag/i)).toBeInTheDocument();
    expect(
      within(qrSection).getByRole("link", { name: /Contact to Order NFC Tag/i })
    ).toHaveAttribute("href", expect.stringContaining("Spice%20Garden"));
    expect(within(qrSection).queryByText("NFC Tap Ready")).not.toBeInTheDocument();

    // Download QR Card exports the full branded QR card box (not just the raw QR square)
    const originalCreateObjectUrl = URL.createObjectURL;
    const originalRevokeObjectUrl = URL.revokeObjectURL;
    let capturedBlob = null;
    URL.createObjectURL = vi.fn((blob) => {
      capturedBlob = blob;
      return "blob:mock-qr-card";
    });
    URL.revokeObjectURL = vi.fn();

    try {
      fireEvent.click(within(qrSection).getByRole("button", { name: /Download QR Card/i }));
      expect(capturedBlob).not.toBeNull();
      const svgText = await capturedBlob.text();
      expect(svgText).toContain("OUR LIVE MENU");
      expect(svgText).toContain("Spice Garden");
      expect(svgText).toContain("Point your camera to view");
      expect(svgText).toContain("<path");
    } finally {
      URL.createObjectURL = originalCreateObjectUrl;
      URL.revokeObjectURL = originalRevokeObjectUrl;
    }

    fireEvent.change(within(qrSection).getByLabelText(/Poster \/ counter label/i), {
      target: { value: "Table 4" },
    });
    expect(within(qrSection).getByText("Table 4")).toBeInTheDocument();

    fireEvent.click(within(qrSection).getByRole("button", { name: /Print QR Card/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    fireEvent.click(within(qrSection).getByRole("button", { name: /Copy link/i }));
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(expect.stringMatching(/\/menu\/spice-garden$/));
      expect(within(qrSection).getByText("Copied!")).toBeInTheDocument();
    });

    printSpy.mockRestore();
  });

  it("enforces the 3-category and 15-dish limits on free restaurants and allows unlimited when paid", async () => {
    const threeCategories = [1, 2, 3].map((index) => ({
      id: index,
      restaurant: 1,
      name: `Category ${index}`,
      display_order: index - 1,
      is_active: true,
    }));
    const fifteenDishes = Array.from({ length: 15 }, (_, index) => ({
      id: 900 + index,
      restaurant: 1,
      category: 1,
      name: `Dish ${index + 1}`,
      price: "120.00",
      dietary_type: "VEG",
      display_order: index,
      description: "",
      is_available_today: true,
      is_special: false,
      is_active: true,
    }));

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([mockStaffRestaurants[0]]);
      }),
      http.get("http://127.0.0.1:8000/api/staff/categories/", () => {
        return HttpResponse.json(threeCategories);
      }),
      http.get("http://127.0.0.1:8000/api/staff/items/", () => {
        return HttpResponse.json(fifteenDishes);
      })
    );

    const { unmount } = renderStaffMenu();

    const categoriesSection = await screen.findByRole("region", { name: "Categories" });
    expect(await within(categoriesSection).findByText("3 / 3 used")).toBeInTheDocument();
    expect(
      within(categoriesSection).getByText(/Free plan limit reached \(3 of 3 categories\)\./i)
    ).toBeInTheDocument();
    expect(
      within(categoriesSection).getByRole("link", { name: /Subscribe to Pro Plan/i })
    ).toHaveAttribute("href", "/subscription");
    expect(within(categoriesSection).getByRole("button", { name: /Add category/i })).toBeDisabled();

    const dishesSection = screen.getByRole("region", { name: "Dishes" });
    expect(within(dishesSection).getByText("15 / 15 used")).toBeInTheDocument();
    expect(
      within(dishesSection).getByText(/Free plan limit reached \(15 of 15 dishes\)\./i)
    ).toBeInTheDocument();
    expect(
      within(dishesSection).getByRole("link", { name: /Subscribe to Pro Plan/i })
    ).toHaveAttribute("href", "/subscription");
    expect(within(dishesSection).getByRole("button", { name: /Add dish/i })).toBeDisabled();

    unmount();

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([{ ...mockStaffRestaurants[0], is_paid: true }]);
      }),
      http.get("http://127.0.0.1:8000/api/staff/categories/", () => {
        return HttpResponse.json(threeCategories);
      }),
      http.get("http://127.0.0.1:8000/api/staff/items/", () => {
        return HttpResponse.json(fifteenDishes);
      })
    );

    renderStaffMenu();

    const paidCategoriesSection = await screen.findByRole("region", { name: "Categories" });
    expect(await within(paidCategoriesSection).findByText("3 total")).toBeInTheDocument();
    expect(
      within(paidCategoriesSection).queryByText(/Free plan limit reached/i)
    ).not.toBeInTheDocument();
    expect(
      within(paidCategoriesSection).getByRole("button", { name: /Add category/i })
    ).toBeEnabled();

    const paidDishesSection = screen.getByRole("region", { name: "Dishes" });
    expect(within(paidDishesSection).getByText("15 total")).toBeInTheDocument();
    expect(
      within(paidDishesSection).queryByText(/Free plan limit reached/i)
    ).not.toBeInTheDocument();
    expect(within(paidDishesSection).getByRole("button", { name: /Add dish/i })).toBeEnabled();
  });

  it("badges extra categories as Hidden on Free Plan when downgraded below existing counts", async () => {
    const fourCategories = [1, 2, 3, 4].map((n) => ({
      id: n,
      restaurant: 1,
      name: `Section ${n}`,
      display_order: n,
      is_active: true,
    }));

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([{ ...mockStaffRestaurants[0], subscription_tier: "free" }]);
      }),
      http.get("http://127.0.0.1:8000/api/staff/categories/", () => {
        return HttpResponse.json(fourCategories);
      }),
      http.get("http://127.0.0.1:8000/api/staff/items/", () => {
        return HttpResponse.json([]);
      })
    );

    renderStaffMenu();

    const categoriesSection = await screen.findByRole("region", { name: "Categories" });
    expect(
      await within(categoriesSection).findByText(
        /Free plan shows only your first 3 categories on your live menu/i
      )
    ).toBeInTheDocument();
    expect(within(categoriesSection).getAllByText("Hidden on Free Plan")).toHaveLength(1);
  });
});

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";
import { mockStaffRestaurants, server } from "@/services/test/mswServer";

function renderRestaurantProfile(initialPath = "/staff/restaurant?restaurant=1") {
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

describe("Staff Restaurant Profile & Cloudinary Branding (/staff/restaurant)", () => {
  it("edits description, currency, and banner alt while keeping restaurant name read-only", async () => {
    let restaurants = mockStaffRestaurants.map((entry) => ({ ...entry }));
    let lastPatchBody = null;

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json(restaurants);
      }),
      http.patch(
        "http://127.0.0.1:8000/api/staff/restaurants/:id/",
        async ({ params, request }) => {
          const body = await request.json();
          lastPatchBody = body;
          restaurants = restaurants.map((entry) =>
            String(entry.id) === params.id
              ? {
                  ...entry,
                  description: body.description,
                  currency: body.currency,
                  banner_alt: body.banner_alt,
                }
              : entry
          );
          return HttpResponse.json(restaurants.find((entry) => String(entry.id) === params.id));
        }
      )
    );

    renderRestaurantProfile();

    expect(
      await screen.findByRole("heading", { name: "Branding & Storefront Details" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Restaurant" })).toHaveClass("staff-nav__link--active");
    expect(screen.queryByLabelText("Restaurant name")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Charcoal grills and handcrafted curries." },
    });
    fireEvent.change(screen.getByLabelText("Currency"), {
      target: { value: "USD" },
    });
    fireEvent.change(screen.getByLabelText("Banner alt text"), {
      target: { value: "Warm spice wall art" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save details" }));

    expect(await screen.findByText("Restaurant profile updated successfully.")).toBeInTheDocument();
    expect(lastPatchBody).toEqual({
      description: "Charcoal grills and handcrafted curries.",
      currency: "USD",
      banner_alt: "Warm spice wall art",
    });
    expect(lastPatchBody).not.toHaveProperty("name");

    await waitFor(() => {
      expect(
        screen.getByText("Charcoal grills and handcrafted curries.", {
          selector: ".menu-header__description",
        })
      ).toBeInTheDocument();
    });

    // Switching restaurant loads the second restaurant's details
    fireEvent.change(screen.getByLabelText("Active restaurant"), {
      target: { value: "2" },
    });
    expect(await screen.findByDisplayValue("Open evenings only.")).toBeInTheDocument();
  });

  it("validates image files locally and completes signed Cloudinary upload & removal", async () => {
    let restaurants = mockStaffRestaurants.map((entry) => ({ ...entry }));
    let signatureCallCount = 0;

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json(restaurants);
      }),
      http.post(
        "http://127.0.0.1:8000/api/staff/restaurants/:id/branding/upload-signature/",
        async ({ params, request }) => {
          signatureCallCount += 1;
          const body = await request.json();
          return HttpResponse.json({
            slot: body.slot,
            upload_url: "https://api.cloudinary.com/v1_1/demo-cloud/image/upload",
            cloud_name: "demo-cloud",
            api_key: "demo-key",
            timestamp: 1700000000,
            signature: "signed-hash",
            folder: `smart-menu/restaurants/${params.id}`,
            public_id: `${body.slot}_abc123`,
            allowed_formats: "jpg,jpeg,png,webp,avif",
            max_file_size: 5 * 1024 * 1024,
          });
        }
      ),
      http.options("https://api.cloudinary.com/v1_1/demo-cloud/image/upload", () => {
        return new HttpResponse(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
          },
        });
      }),
      http.post("https://api.cloudinary.com/v1_1/demo-cloud/image/upload", () => {
        return HttpResponse.json(
          {
            public_id: "smart-menu/restaurants/1/logo_abc123",
            version: 1700000001,
            secure_url:
              "https://res.cloudinary.com/demo-cloud/image/upload/v1700000001/smart-menu/restaurants/1/logo_abc123.png",
          },
          {
            headers: {
              "Access-Control-Allow-Origin": "*",
            },
          }
        );
      }),
      http.patch(
        "http://127.0.0.1:8000/api/staff/restaurants/:id/branding/",
        async ({ params, request }) => {
          const body = await request.json();
          const url = `https://res.cloudinary.com/demo-cloud/image/upload/v${body.version}/${body.public_id}`;
          restaurants = restaurants.map((entry) =>
            String(entry.id) === params.id ? { ...entry, [`${body.slot}_url`]: url } : entry
          );
          return HttpResponse.json(restaurants.find((entry) => String(entry.id) === params.id));
        }
      ),
      http.delete(
        "http://127.0.0.1:8000/api/staff/restaurants/:id/branding/:slot/",
        ({ params }) => {
          restaurants = restaurants.map((entry) =>
            String(entry.id) === params.id ? { ...entry, [`${params.slot}_url`]: "" } : entry
          );
          return HttpResponse.json(restaurants.find((entry) => String(entry.id) === params.id));
        }
      )
    );

    renderRestaurantProfile();

    const logoInput = await screen.findByLabelText("Upload Restaurant Logo");

    // 1. Reject unsupported file type without calling server
    const invalidTypeFile = new File(["pdf-data"], "menu.pdf", { type: "application/pdf" });
    fireEvent.change(logoInput, { target: { files: [invalidTypeFile] } });
    expect(
      await screen.findByText(
        "Unsupported file type. Please upload a JPG, PNG, WebP, or AVIF image."
      )
    ).toBeInTheDocument();
    expect(signatureCallCount).toBe(0);

    // 2. Reject oversized file (> 5 MB) without calling server
    const oversizedFile = new File(["x"], "huge.png", { type: "image/png" });
    Object.defineProperty(oversizedFile, "size", { value: 6 * 1024 * 1024 });
    fireEvent.change(logoInput, { target: { files: [oversizedFile] } });
    expect(
      await screen.findByText("Image exceeds the 5 MB upload limit. Please choose a smaller file.")
    ).toBeInTheDocument();
    expect(signatureCallCount).toBe(0);

    // 3. Valid upload flows through signed signature -> Cloudinary -> backend commit
    const validLogo = new File(["png-bytes"], "logo.png", { type: "image/png" });
    fireEvent.change(logoInput, { target: { files: [validLogo] } });

    expect(await screen.findByText("Restaurant Logo uploaded and published.")).toBeInTheDocument();
    expect(signatureCallCount).toBe(1);

    const removeLogoBtn = await screen.findByRole("button", { name: "Remove Restaurant Logo" });
    expect(removeLogoBtn).toBeInTheDocument();

    // 4. Remove uploaded logo
    fireEvent.click(removeLogoBtn);
    expect(await screen.findByText("Restaurant Logo removed.")).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: "Remove Restaurant Logo" })
      ).not.toBeInTheDocument();
    });
  });

  it("locks branding uploads with an upgrade notice when the restaurant is on the Free plan", async () => {
    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([
          { ...mockStaffRestaurants[0], subscription_tier: "free", can_customize_branding: false },
        ]);
      })
    );

    renderRestaurantProfile();

    expect(
      await screen.findByRole("link", { name: /Upgrade to upload branding/i })
    ).toHaveAttribute("href", "/subscription");
    expect(screen.getByLabelText("Upload Restaurant Logo")).toBeDisabled();
  });
});

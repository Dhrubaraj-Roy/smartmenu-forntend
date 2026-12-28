import { fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { resolveSubscriptionBackTarget } from "@/constants/subscriptionPlans";
import { shouldShowAttribution } from "@/helpers/restaurant";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";
import { mockPublicMenuCatalog, mockStaffRestaurants, server } from "@/services/test/mswServer";

function renderRoute(initialPath) {
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] });
  return render(
    <AppContainer>
      <RouterProvider router={router} />
    </AppContainer>
  );
}

describe("shouldShowAttribution & resolveSubscriptionBackTarget helpers", () => {
  it("defaults shouldShowAttribution to true for free restaurants and false for paid restaurants", () => {
    expect(shouldShowAttribution(null)).toBe(true);
    expect(shouldShowAttribution({})).toBe(true);
    expect(shouldShowAttribution({ subscription_tier: "free" })).toBe(true);

    expect(shouldShowAttribution({ is_paid: true })).toBe(false);
    expect(shouldShowAttribution({ has_active_subscription: true })).toBe(false);
    expect(shouldShowAttribution({ subscription_tier: "yearly" })).toBe(false);
    expect(shouldShowAttribution({ plan: "monthly" })).toBe(false);
    expect(shouldShowAttribution({ show_branding: false })).toBe(false);
    expect(shouldShowAttribution({ is_paid: true, show_branding: true })).toBe(true);
    expect(
      shouldShowAttribution({
        subscription_tier: "trial",
        is_paid: false,
        has_active_subscription: true,
        show_branding: true,
      })
    ).toBe(true);
    expect(
      shouldShowAttribution({
        subscription_tier: "trial",
        has_active_subscription: false,
      })
    ).toBe(true);
  });

  it("resolves back targets back to the menu, staff portal, or home", () => {
    expect(
      resolveSubscriptionBackTarget({
        locationState: { from: "/menu/spice-garden" },
        isAuthenticated: false,
      })
    ).toEqual({
      to: "/menu/spice-garden",
      label: "Back to Menu",
      isStaffFlow: false,
      isMenuFlow: true,
    });

    expect(
      resolveSubscriptionBackTarget({
        locationState: { from: "/staff/menu?restaurant=2" },
        isAuthenticated: true,
      })
    ).toEqual({
      to: "/staff/menu?restaurant=2",
      label: "Back to Staff Portal",
      isStaffFlow: true,
      isMenuFlow: false,
    });

    expect(
      resolveSubscriptionBackTarget({
        locationState: { from: "/staff/register" },
        isAuthenticated: true,
      })
    ).toEqual({
      to: "/staff",
      label: "Back to Staff Portal",
      isStaffFlow: true,
      isMenuFlow: false,
    });

    expect(
      resolveSubscriptionBackTarget({
        locationState: undefined,
        isAuthenticated: false,
      })
    ).toEqual({
      to: "/",
      label: "Back to Home",
      isStaffFlow: false,
      isMenuFlow: false,
    });
  });
});

describe("MadeByBadge attribution across routes", () => {
  it("does not appear on the homepage", () => {
    renderRoute("/");

    expect(
      screen.getByRole("heading", { name: "Menus that update as fast as your kitchen." })
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Made by Dhruba" })).not.toBeInTheDocument();
  });

  it("shows Made by Dhruba on the public QR menu, opens the subscription plans, and returns back to that menu", async () => {
    renderRoute("/menu/spice-garden");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();

    const badge = screen.getByRole("link", { name: "Made by Dhruba" });
    expect(badge).toHaveTextContent("Made by Dhruba");
    expect(badge).not.toHaveTextContent(/Remove it/i);
    expect(badge).toHaveAttribute("href", "/subscription");

    fireEvent.click(badge);

    expect(
      await screen.findByRole("heading", { name: "Simple Pricing for Your Restaurant" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Already registered\? Sign in/i })
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Back to Menu$/i })).toHaveAttribute(
      "href",
      "/menu/spice-garden"
    );
    expect(screen.getByRole("link", { name: /Choose Free Plan/i })).toHaveAttribute(
      "href",
      "/subscription/contact?plan=free"
    );

    fireEvent.click(screen.getByRole("link", { name: /Choose Yearly Pro Plan/i }));

    expect(
      await screen.findByRole("heading", { name: /Activate Your Smart Menu Account/i })
    ).toBeInTheDocument();
    const backFromContact = screen.getByRole("link", { name: /Back to Menu/i });
    expect(backFromContact).toHaveAttribute("href", "/menu/spice-garden");

    fireEvent.click(backFromContact);

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
  });

  it("hides Made by Dhruba on the public QR menu when the restaurant is paid", async () => {
    server.use(
      http.get("http://127.0.0.1:8000/api/menu/:slug/", () => {
        return HttpResponse.json({
          ...mockPublicMenuCatalog["spice-garden"],
          is_paid: true,
        });
      })
    );

    renderRoute("/menu/spice-garden");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Made by Dhruba" })).not.toBeInTheDocument();
  });

  it("redirects staff from Made by Dhruba to subscription and returns back to the exact staff route without losing session", async () => {
    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([mockStaffRestaurants[0]]);
      })
    );

    renderRoute("/staff/menu?restaurant=1");

    expect(
      await screen.findByRole("heading", { name: "Categories, Dishes & Table QR" })
    ).toBeInTheDocument();

    const badge = screen.getByRole("link", { name: "Made by Dhruba" });
    expect(badge).toHaveAttribute("href", "/subscription");
    expect(badge).not.toHaveTextContent(/Remove it/i);

    fireEvent.click(badge);

    expect(
      await screen.findByRole("heading", { name: "Simple Pricing for Your Restaurant" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Already registered\? Sign in/i })
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to Staff Portal/i })).toHaveAttribute(
      "href",
      "/staff/menu?restaurant=1"
    );

    fireEvent.click(screen.getByRole("link", { name: /Choose Yearly Pro Plan/i }));

    expect(
      await screen.findByRole("heading", { name: /Activate Your Smart Menu Account/i })
    ).toBeInTheDocument();
    const backFromContact = screen.getByRole("link", { name: /Back to Staff Portal/i });
    expect(backFromContact).toHaveAttribute("href", "/staff/menu?restaurant=1");

    fireEvent.click(backFromContact);

    expect(
      await screen.findByRole("heading", { name: "Categories, Dishes & Table QR" })
    ).toBeInTheDocument();
  });

  it("hides Made by Dhruba in the staff portal when the active restaurant is paid", async () => {
    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () => {
        return HttpResponse.json([{ ...mockStaffRestaurants[0], subscription_tier: "yearly" }]);
      })
    );

    renderRoute("/staff");

    expect(
      await screen.findByRole("heading", { name: "Daily Availability Board" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Made by Dhruba" })).not.toBeInTheDocument();
  });
});

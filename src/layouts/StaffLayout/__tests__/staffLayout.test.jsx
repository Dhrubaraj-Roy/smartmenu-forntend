import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";
import { server } from "@/services/test/mswServer";

function renderStaffRoute(initialPath = "/staff?restaurant=1") {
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

describe("StaffLayout workspace chrome", () => {
  it("renders the isolated staff shell, winter snowfall backdrop, and command topbar with a live menu shortcut", async () => {
    server.use(
      http.get("http://127.0.0.1:8000/api/site-config/", () =>
        HttpResponse.json({
          seasonal_theme: "winter",
          available_themes: ["none", "winter", "diwali"],
        })
      )
    );

    const { container } = renderStaffRoute("/staff?restaurant=1");

    expect(await screen.findByText("Staff Portal")).toBeInTheDocument();
    expect(screen.getByText(`v${__APP_VERSION__}`)).toBeInTheDocument();
    expect(container.querySelector(".staff-shell")).toBeInTheDocument();
    expect(container.querySelector(".staff-topbar")).toBeInTheDocument();

    await waitFor(() => {
      const snowfall = container.querySelector(".sm-snowfall--night");
      expect(snowfall).toBeInTheDocument();
      expect(snowfall).toHaveAttribute("aria-hidden", "true");
      expect(snowfall.querySelector(".sm-snowfall__bank")).toBeInTheDocument();
      expect(container.querySelectorAll(".sm-snowfall__flake").length).toBeGreaterThan(0);
      expect(snowfall.querySelector("canvas")).not.toBeInTheDocument();
    });

    const liveMenuLink = await screen.findByRole("link", { name: /Live Menu/i });
    expect(liveMenuLink).toHaveAttribute("href", "/menu/spice-garden");
    expect(liveMenuLink).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: "Availability" })).toHaveClass(
      "staff-nav__link--active"
    );
  });

  it("switches to the Diwali backdrop when backend site-config returns diwali", async () => {
    server.use(
      http.get("http://127.0.0.1:8000/api/site-config/", () =>
        HttpResponse.json({
          seasonal_theme: "diwali",
          available_themes: ["none", "winter", "diwali"],
        })
      )
    );

    const { container } = renderStaffRoute("/staff?restaurant=1");

    expect(await screen.findByText("Staff Portal")).toBeInTheDocument();
    await waitFor(() => {
      expect(document.documentElement.dataset.seasonalTheme).toBe("diwali");
      expect(container.querySelector(".sm-diwali--night")).toBeInTheDocument();
    });
    expect(container.querySelector(".sm-snowfall")).not.toBeInTheDocument();
    expect(container.querySelector(".sm-diwali__horizon")).toBeInTheDocument();
    expect(container.querySelectorAll(".sm-diwali__ember").length).toBeGreaterThan(0);
  });

  it("renders no seasonal backdrop when backend site-config defaults to none", async () => {
    const { container } = renderStaffRoute("/staff?restaurant=1");

    expect(await screen.findByText("Staff Portal")).toBeInTheDocument();
    await waitFor(() => {
      expect(document.documentElement.dataset.seasonalTheme).toBe("none");
    });
    expect(container.querySelector(".sm-snowfall")).not.toBeInTheDocument();
    expect(container.querySelector(".sm-diwali")).not.toBeInTheDocument();
  });
});

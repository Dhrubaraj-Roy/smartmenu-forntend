import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";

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
    const { container } = renderStaffRoute("/staff?restaurant=1");

    expect(await screen.findByText("Staff Portal")).toBeInTheDocument();
    expect(screen.getByText(`v${__APP_VERSION__}`)).toBeInTheDocument();
    expect(container.querySelector(".staff-shell")).toBeInTheDocument();
    expect(container.querySelector(".staff-topbar")).toBeInTheDocument();
    const snowfall = container.querySelector(".sm-snowfall--night");
    expect(snowfall).toBeInTheDocument();
    expect(snowfall).toHaveAttribute("aria-hidden", "true");
    expect(snowfall.querySelector(".sm-snowfall__canvas")).toBeInTheDocument();
    expect(snowfall.querySelector(".sm-snowfall__bank")).toBeInTheDocument();

    const liveMenuLink = await screen.findByRole("link", { name: /Live Menu/i });
    expect(liveMenuLink).toHaveAttribute("href", "/menu/spice-garden");
    expect(liveMenuLink).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: "Availability" })).toHaveClass(
      "staff-nav__link--active"
    );
  });

  it("renders ambient seasonal snowfall behind the customer public menu", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/menu/spice-garden"] });
    const { container } = render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
    const snowfall = container.querySelector(".sm-snowfall--adaptive");
    expect(snowfall).toBeInTheDocument();
    expect(snowfall).toHaveAttribute("aria-hidden", "true");
    expect(snowfall.querySelector(".sm-snowfall__canvas")).toBeInTheDocument();
    expect(snowfall.querySelector(".sm-snowfall__bank")).toBeInTheDocument();
    expect(container.querySelectorAll(".sm-snowfall__flake").length).toBeGreaterThan(0);
  });
});

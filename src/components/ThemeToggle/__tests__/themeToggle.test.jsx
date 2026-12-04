import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";

function renderAtRoute(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(
    <AppContainer>
      <RouterProvider router={router} />
    </AppContainer>
  );
}

describe("Theme toggle", () => {
  it("defaults to light mode on all views and persists when toggled to dark mode", async () => {
    renderAtRoute("/menu/spice-garden");

    const toggleButton = await screen.findByRole("button", { name: "Switch to dark mode" });
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(toggleButton).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(toggleButton);

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem("smartmenu_theme")).toBe("dark");
    expect(screen.getByRole("button", { name: "Switch to light mode" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem("smartmenu_theme")).toBe("light");
  });

  it("applies stored dark preference and light default across auth and staff layouts", async () => {
    renderAtRoute("/staff/login");

    expect(await screen.findByRole("button", { name: "Switch to dark mode" })).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe("light");

    window.localStorage.setItem("smartmenu_theme", "dark");
    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    renderAtRoute("/staff");

    expect(
      await screen.findByRole("heading", { name: "Daily Availability Board" })
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: "Switch to light mode" }).length
    ).toBeGreaterThanOrEqual(1);
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});

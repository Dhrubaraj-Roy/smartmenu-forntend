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

describe("Dark mode theme toggle", () => {
  it("toggles between light and dark mode on the customer QR menu and persists preference", async () => {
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

  it("applies stored dark preference on auth and staff layouts", async () => {
    window.localStorage.setItem("smartmenu_theme", "dark");
    renderAtRoute("/staff/login");

    expect(await screen.findByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe("dark");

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

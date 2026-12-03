import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import AppContainer from "@/AppContainer";
import ErrorBoundary from "@/components/ErrorBoundary";
import { routes } from "@/router/routes";

function Bomb() {
  throw new Error("Simulated render crash");
}

describe("App shell, fallback routes, and ErrorBoundary", () => {
  it("renders the Smart Menu home page with staff and public entry links", () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/"] });
    render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    expect(screen.getByRole("heading", { name: "Live Restaurant Daily Menu" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Staff Portal Sign In/i })).toHaveAttribute(
      "href",
      "/staff/login"
    );
  });

  it("renders 404 NotFoundPage for unknown routes with a Go home link", () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/non-existent-route"] });
    render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/");
  });

  it("catches unexpected render errors in ErrorBoundary and displays reload fallback", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    );

    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();

    errorSpy.mockRestore();
  });
});

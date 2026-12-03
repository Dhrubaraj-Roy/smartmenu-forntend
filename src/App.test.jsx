import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { routes } from "@/router/routes";

describe("App", () => {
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
});

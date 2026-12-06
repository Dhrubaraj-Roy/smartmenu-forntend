import { fireEvent, render, screen } from "@testing-library/react";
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

    expect(
      screen.getByRole("heading", { name: "Menus that update as fast as your kitchen." })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Staff Portal Sign In/i })).toHaveAttribute(
      "href",
      "/staff/login"
    );
    expect(screen.getByRole("link", { name: /Register Staff/i })).toHaveAttribute(
      "href",
      "/staff/register"
    );
  });

  it("navigates from HomePage Register Staff to subscription plans and redirects plan choice to the under-construction contact page", () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/"] });
    render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    fireEvent.click(screen.getByRole("link", { name: /Register Staff/i }));

    expect(
      screen.getByRole("heading", { name: "Simple Pricing for Your Restaurant" })
    ).toBeInTheDocument();
    expect(screen.getByText(/Save ₹989 \(16\.5% off\)/i)).toBeInTheDocument();
    expect(screen.getByText("₹0")).toBeInTheDocument();
    expect(screen.getByText("₹499")).toBeInTheDocument();
    expect(screen.getByText("₹4,999")).toBeInTheDocument();
    expect(screen.getByText("₹5,988")).toBeInTheDocument();
    expect(screen.getByText(/Up to 5 menu categories/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Unlimited menu categories & chef specials/i)).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Choose Free Plan/i })).toHaveAttribute(
      "href",
      "/staff/register/contact?plan=free"
    );
    expect(screen.getAllByText(/Upload custom restaurant & dish images/i)).toHaveLength(3);
    expect(screen.getAllByText(/Custom background images & restaurant logo/i)).toHaveLength(3);
    expect(screen.getAllByText(/Remove the "Made by Dhruba" branding tag/i)).toHaveLength(3);

    const monthlyLink = screen.getByRole("link", { name: /Choose Monthly Plan/i });
    const yearlyLink = screen.getByRole("link", { name: /Choose Yearly Plan/i });
    expect(monthlyLink).toHaveAttribute("href", "/staff/register/contact?plan=monthly");
    expect(yearlyLink).toHaveAttribute("href", "/staff/register/contact?plan=yearly");

    fireEvent.click(yearlyLink);

    expect(screen.getByRole("heading", { name: /This page is being built/i })).toBeInTheDocument();
    expect(screen.getByText(/Yearly Plan \(₹4,999\/year/i)).toBeInTheDocument();

    const emailLink = screen.getByRole("link", { name: /^Email Us$/i });
    expect(emailLink).toHaveAttribute(
      "href",
      expect.stringContaining("mailto:dhrubarajroy123@gmail.com")
    );
    expect(emailLink).toHaveAttribute("href", expect.stringContaining("Yearly%20Plan"));

    const whatsappLink = screen.getByRole("link", { name: /^WhatsApp$/i });
    expect(whatsappLink).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/917384862824")
    );

    const callLink = screen.getByRole("link", { name: /Call \+91 7384862824/i });
    expect(callLink).toHaveAttribute("href", "tel:+917384862824");
  });

  it("redirects Monthly plan selection to the contact page with Monthly plan selected", () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/subscription"] });
    render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    fireEvent.click(screen.getByRole("link", { name: /Choose Monthly Plan/i }));

    expect(screen.getByRole("heading", { name: /This page is being built/i })).toBeInTheDocument();
    expect(screen.getByText(/Monthly Plan \(₹499\/month\)/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Email Us$/i })).toHaveAttribute(
      "href",
      expect.stringContaining("Monthly%20Plan")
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

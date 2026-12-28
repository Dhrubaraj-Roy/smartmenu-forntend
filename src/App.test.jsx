import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
    expect(screen.getByRole("link", { name: /Try Table 1 Ordering/i })).toHaveAttribute(
      "href",
      "/menu/demo-restaurant/table/1"
    );
    expect(
      screen.getByRole("heading", { name: "Live Table QR Menus & Ordering" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Kitchen Alerts & Anti-Spam Queue" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Simple-Sum Per-Table Billing" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Kitchen & Bills/i }));
    expect(
      screen.getByRole("heading", { name: "Live Kitchen Queue & Table Bills" })
    ).toBeInTheDocument();
  });

  it("navigates from HomePage Register Staff to subscription plans and redirects plan choice to the onboarding contact page", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/"] });
    render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    fireEvent.click(screen.getByRole("link", { name: /Register Staff/i }));

    expect(
      await screen.findByRole("heading", { name: "Simple Pricing for Your Restaurant" })
    ).toBeInTheDocument();
    expect(screen.getByText(/Save ₹989 \(16\.5% off\)/i)).toBeInTheDocument();
    expect(screen.getByText("₹0")).toBeInTheDocument();
    expect(screen.getByText("₹499")).toBeInTheDocument();
    expect(screen.getByText("₹4,999")).toBeInTheDocument();
    expect(screen.getByText("₹5,988")).toBeInTheDocument();
    expect(screen.getByText(/Up to 3 categories & 15 dishes/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Unlimited menu categories, dishes & chef specials/i)).toHaveLength(
      2
    );
    expect(screen.getByRole("link", { name: /Choose Free Plan/i })).toHaveAttribute(
      "href",
      "/staff/register/contact?plan=free"
    );
    expect(screen.queryByText(/Upload custom restaurant & dish images/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/Custom background images & restaurant logo/i)).toHaveLength(3);
    expect(screen.getAllByText(/Remove the "Made by Dhruba" branding tag/i)).toHaveLength(3);

    const monthlyLink = screen.getByRole("link", { name: /Choose Monthly Pro Plan/i });
    const yearlyLink = screen.getByRole("link", { name: /Choose Yearly Pro Plan/i });
    expect(monthlyLink).toHaveAttribute("href", "/staff/register/contact?plan=monthly");
    expect(yearlyLink).toHaveAttribute("href", "/staff/register/contact?plan=yearly");

    fireEvent.click(yearlyLink);

    expect(
      await screen.findByRole("heading", { name: /Activate Your Smart Menu Account/i })
    ).toBeInTheDocument();
    expect(screen.queryByText(/Under Construction/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Yearly Pro Plan \(₹4,999\/year/i)).toBeInTheDocument();

    const emailLink = screen.getByRole("link", { name: /^Email Us$/i });
    expect(emailLink).toHaveAttribute(
      "href",
      expect.stringContaining("mailto:dhrubarajroy123@gmail.com")
    );
    expect(emailLink).toHaveAttribute("href", expect.stringContaining("Yearly%20Pro%20Plan"));

    const whatsappLink = screen.getByRole("link", { name: /^WhatsApp$/i });
    expect(whatsappLink).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/917384862824")
    );

    const callLink = screen.getByRole("link", { name: /Call \+91 7384862824/i });
    expect(callLink).toHaveAttribute("href", "tel:+917384862824");

    expect(screen.getByText("Business Address")).toBeInTheDocument();
    expect(
      screen.getByText("Gokulnagar, Siliguri, West Bengal, 735216, India")
    ).toBeInTheDocument();
    expect(screen.getByText("Operated by")).toBeInTheDocument();
    expect(screen.getByText("Dhrubaraj Roy (Smart Menu)")).toBeInTheDocument();

    const policyNav = screen.getByRole("navigation", { name: "Policies" });
    expect(within(policyNav).getByRole("link", { name: "About Us" })).toHaveAttribute(
      "href",
      "/about"
    );
    expect(within(policyNav).getByRole("link", { name: "Terms & Conditions" })).toHaveAttribute(
      "href",
      "/terms"
    );
    expect(within(policyNav).getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/privacy"
    );
    expect(within(policyNav).getByRole("link", { name: "Refund Policy" })).toHaveAttribute(
      "href",
      "/refund-policy"
    );
  });

  it("only marks a field as Copied when navigator.clipboard.writeText is available", async () => {
    const originalClipboard = navigator.clipboard;

    try {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: undefined,
      });

      const router = createMemoryRouter(routes, {
        initialEntries: ["/subscription/contact?plan=monthly"],
      });
      const { unmount } = render(
        <AppContainer>
          <RouterProvider router={router} />
        </AppContainer>
      );

      fireEvent.click(await screen.findByRole("button", { name: "Copy email address" }));
      expect(screen.queryByText("Copied")).not.toBeInTheDocument();
      unmount();

      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText },
      });

      const routerWithClipboard = createMemoryRouter(routes, {
        initialEntries: ["/subscription/contact?plan=monthly"],
      });
      render(
        <AppContainer>
          <RouterProvider router={routerWithClipboard} />
        </AppContainer>
      );

      fireEvent.click(await screen.findByRole("button", { name: "Copy email address" }));
      await waitFor(() => {
        expect(writeText).toHaveBeenCalledWith("dhrubarajroy123@gmail.com");
        expect(screen.getByText("Copied")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Email address copied" })).toBeInTheDocument();
        expect(screen.getByText("Email address copied to clipboard")).toBeInTheDocument();
      });
    } finally {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: originalClipboard,
      });
    }
  });

  it("redirects Monthly plan selection to the contact page with Monthly plan selected", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/subscription"] });
    render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    fireEvent.click(await screen.findByRole("link", { name: /Choose Monthly Pro Plan/i }));

    expect(
      await screen.findByRole("heading", { name: /Activate Your Smart Menu Account/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Monthly Pro Plan \(₹499\/month/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Email Us$/i })).toHaveAttribute(
      "href",
      expect.stringContaining("Monthly%20Pro%20Plan")
    );
  });

  it("renders About Us, Terms & Conditions, Privacy Policy, and Refund & Cancellation Policy pages", async () => {
    const originalScrollTo = window.scrollTo;
    const scrollSpy = vi.fn();
    window.scrollTo = scrollSpy;

    try {
      const cases = [
        {
          path: "/about",
          heading: "About Smart Menu",
          activeLabel: "About Us",
          text: /software service/i,
        },
        {
          path: "/terms",
          heading: "Terms & Conditions",
          activeLabel: "Terms & Conditions",
          text: /Acceptance of Terms/i,
        },
        {
          path: "/privacy",
          heading: "Privacy Policy",
          activeLabel: "Privacy Policy",
          text: /Payment Information Security/i,
        },
        {
          path: "/refund-policy",
          heading: "Refund & Cancellation Policy",
          activeLabel: "Refund & Cancellation Policy",
          text: /5–7 business days/i,
        },
      ];

      for (const { path, heading, activeLabel, text } of cases) {
        scrollSpy.mockClear();
        const router = createMemoryRouter(routes, { initialEntries: [path] });
        const { unmount } = render(
          <AppContainer>
            <RouterProvider router={router} />
          </AppContainer>
        );

        expect(await screen.findByRole("heading", { name: heading })).toBeInTheDocument();
        expect(document.title).toBe(`${heading} — Smart Menu`);
        expect(scrollSpy).toHaveBeenCalledWith(0, 0);
        expect(screen.getAllByText(text).length).toBeGreaterThan(0);

        const contactBox = screen.getByRole("complementary", {
          name: "Business and support details",
        });
        expect(within(contactBox).getByText("dhrubarajroy123@gmail.com")).toBeInTheDocument();
        expect(within(contactBox).getByText("+91 7384862824")).toBeInTheDocument();
        expect(within(contactBox).getByRole("link", { name: /WhatsApp Support/i })).toHaveAttribute(
          "href",
          expect.stringContaining("https://wa.me/917384862824")
        );
        expect(
          within(contactBox).getByText("Gokulnagar, Siliguri, West Bengal, 735216, India")
        ).toBeInTheDocument();

        const policyNav = screen.getByRole("navigation", { name: "Policy and company pages" });
        const activePill = within(policyNav).getByRole("link", { name: activeLabel });
        expect(activePill).toHaveAttribute("aria-current", "page");
        expect(activePill).toHaveClass("sm-pill--active");
        unmount();
      }
    } finally {
      window.scrollTo = originalScrollTo;
    }
  });

  it("renders 404 NotFoundPage for unknown routes with a Go home link", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/non-existent-route"] });
    render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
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

  it("renders branded route errorElement fallback when a route fails to load", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const faultyRoutes = [
      {
        ...routes[0],
        children: [
          {
            path: "/boom",
            element: <Bomb />,
          },
        ],
      },
    ];

    const router = createMemoryRouter(faultyRoutes, { initialEntries: ["/boom"] });
    render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();

    errorSpy.mockRestore();
  });

  it("sets document.title on SubscriptionPage and SubscriptionContactPage and skips scrollTo when URL has a hash", async () => {
    const originalScrollTo = window.scrollTo;
    const scrollSpy = vi.fn();
    window.scrollTo = scrollSpy;

    try {
      const hashRouter = createMemoryRouter(routes, { initialEntries: ["/#pricing"] });
      const { unmount: unmountHash } = render(
        <AppContainer>
          <RouterProvider router={hashRouter} />
        </AppContainer>
      );
      expect(scrollSpy).not.toHaveBeenCalled();
      unmountHash();

      const subRouter = createMemoryRouter(routes, { initialEntries: ["/subscription"] });
      const { unmount: unmountSub } = render(
        <AppContainer>
          <RouterProvider router={subRouter} />
        </AppContainer>
      );
      expect(
        await screen.findByRole("heading", { name: "Simple Pricing for Your Restaurant" })
      ).toBeInTheDocument();
      expect(document.title).toBe("Subscription Plans — Smart Menu");
      unmountSub();

      const contactRouter = createMemoryRouter(routes, {
        initialEntries: ["/subscription/contact?plan=yearly"],
      });
      render(
        <AppContainer>
          <RouterProvider router={contactRouter} />
        </AppContainer>
      );
      expect(
        await screen.findByRole("heading", { name: /Activate Your Smart Menu Account/i })
      ).toBeInTheDocument();
      expect(document.title).toBe("Activate Your Account — Smart Menu");
    } finally {
      window.scrollTo = originalScrollTo;
    }
  });
});

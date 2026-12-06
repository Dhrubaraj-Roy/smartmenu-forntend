import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import AppContainer from "@/AppContainer";
import { routes } from "@/router/routes";

function renderLandingPage() {
  const router = createMemoryRouter(routes, { initialEntries: ["/"] });
  return render(
    <AppContainer>
      <RouterProvider router={router} />
    </AppContainer>
  );
}

describe("HomePage Landing Experience", () => {
  it("supports interactive product preview tabs, dietary filtering, and live availability toggles", () => {
    renderLandingPage();

    expect(screen.getByText("3/4 live")).toBeInTheDocument();
    expect(screen.getByText("Charred Paneer Tikka")).toBeInTheDocument();
    expect(screen.getByText("Slow-Simmered Butter Chicken")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Veg" }));
    expect(screen.getByText("Charred Paneer Tikka")).toBeInTheDocument();
    expect(screen.queryByText("Slow-Simmered Butter Chicken")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Staff Live Board/i }));
    const garlicNaanSwitch = screen.getByRole("switch", {
      name: /Toggle Roasted Garlic Naan availability/i,
    });
    expect(garlicNaanSwitch).toHaveAttribute("aria-checked", "false");

    fireEvent.click(garlicNaanSwitch);
    expect(garlicNaanSwitch).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("4/4 live")).toBeInTheDocument();
  });

  it("renders all subscription plans and syncs plan selection with the contact inquiry builder", () => {
    renderLandingPage();

    const pricingSection = screen.getByRole("region", {
      name: /Simple plans built for real kitchens/i,
    });
    expect(within(pricingSection).getByText("Free Plan")).toBeInTheDocument();
    expect(within(pricingSection).getByText("Monthly Plan")).toBeInTheDocument();
    expect(within(pricingSection).getByText("Yearly Plan")).toBeInTheDocument();

    expect(
      within(pricingSection).getByRole("link", { name: /Choose Monthly Plan/i })
    ).toHaveAttribute("href", "/staff/register/contact?plan=monthly");

    const inquireButtons = within(pricingSection).getAllByRole("button", {
      name: /Inquire directly below/i,
    });
    fireEvent.click(inquireButtons[1]);

    const restaurantInput = screen.getByLabelText(/Restaurant name/i);
    fireEvent.change(restaurantInput, { target: { value: "Bistro Nine" } });

    const contactSection = screen.getByRole("region", {
      name: /Ready to put your menu on every table\?/i,
    });
    const whatsappLink = within(contactSection).getByRole("link", { name: /Chat on WhatsApp/i });
    expect(whatsappLink).toHaveAttribute("href", expect.stringContaining("Monthly%20Plan"));
    expect(whatsappLink).toHaveAttribute("href", expect.stringContaining("Bistro%20Nine"));

    const emailLink = within(contactSection).getByRole("link", { name: /Send Email/i });
    expect(emailLink).toHaveAttribute(
      "href",
      expect.stringContaining("mailto:dhrubarajroy123@gmail.com")
    );
    expect(emailLink).toHaveAttribute("href", expect.stringContaining("Monthly%20Plan"));
  });
});

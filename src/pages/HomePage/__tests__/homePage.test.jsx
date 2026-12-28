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
    expect(screen.getByText("Dishes Available Right Now")).toBeInTheDocument();
    expect(screen.getByText("dishes available right now")).toBeInTheDocument();
    const tapScanPreview = screen.getByLabelText("QR code and NFC tag preview");
    expect(within(tapScanPreview).getByLabelText("Tap-to-open NFC tag")).toBeInTheDocument();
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

    fireEvent.click(screen.getByRole("tab", { name: /Table QR Card/i }));
    expect(screen.getByText("OUR LIVE MENU")).toBeInTheDocument();
    expect(screen.getByText("Point your camera to view")).toBeInTheDocument();
    expect(screen.queryByText("NFC Tap Ready")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Table NFC Tag/i }));
    const nfcTabPanel = screen.getByRole("tabpanel", { name: /Table NFC tag preview/i });
    expect(
      within(nfcTabPanel).getByText("Hold phone near tag to view live dishes")
    ).toBeInTheDocument();
    expect(within(nfcTabPanel).getByText(/Stick pre-programmed ₹50 NFC disc/i)).toBeInTheDocument();
  });

  it("renders the dedicated NFC process section and syncs NFC order selection with contact", () => {
    renderLandingPage();

    const nfcSection = screen.getByRole("region", {
      name: /How Tap-to-Open NFC Menu Tags Work/i,
    });
    expect(within(nfcSection).getByText("Order pre-programmed NFC tags")).toBeInTheDocument();
    expect(within(nfcSection).getByText("Place on tables or tent cards")).toBeInTheDocument();
    expect(within(nfcSection).getByText("Diners tap their phone")).toBeInTheDocument();
    expect(within(nfcSection).getByText("Kitchen changes sync on every tap")).toBeInTheDocument();

    fireEvent.click(
      within(nfcSection).getByRole("button", { name: /Order NFC Tags \(₹50\/tag\)/i })
    );

    const contactSection = screen.getByRole("region", {
      name: /Ready to put your menu on every table\?/i,
    });
    const whatsappLink = within(contactSection).getByRole("link", { name: /Chat on WhatsApp/i });
    expect(whatsappLink).toHaveAttribute("href", expect.stringContaining("NFC"));
  });

  it("renders all subscription plans and syncs plan selection with the contact inquiry builder", () => {
    renderLandingPage();

    const pricingSection = screen.getByRole("region", {
      name: /Simple plans built for real kitchens/i,
    });
    expect(within(pricingSection).getByText("Free Plan")).toBeInTheDocument();
    expect(within(pricingSection).getByText("Monthly Pro Plan")).toBeInTheDocument();
    expect(within(pricingSection).getByText("Yearly Pro Plan")).toBeInTheDocument();
    expect(within(pricingSection).getByText(/Up to 3 categories & 15 dishes/i)).toBeInTheDocument();
    expect(within(pricingSection).getAllByText(/30-day free Pro Plan trial/i)).toHaveLength(3);

    expect(
      within(pricingSection).getByRole("link", { name: /Choose Monthly Pro Plan/i })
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
    expect(whatsappLink).toHaveAttribute("href", expect.stringContaining("Monthly%20Pro%20Plan"));
    expect(whatsappLink).toHaveAttribute("href", expect.stringContaining("Bistro%20Nine"));

    const emailLink = within(contactSection).getByRole("link", { name: /Send Email/i });
    expect(emailLink).toHaveAttribute(
      "href",
      expect.stringContaining("mailto:dhrubarajroy123@gmail.com")
    );
    expect(emailLink).toHaveAttribute("href", expect.stringContaining("Monthly%20Pro%20Plan"));

    // Selecting the ₹50 NFC tag combo adds it to the live WhatsApp & Email inquiry message
    fireEvent.click(within(pricingSection).getByRole("button", { name: /Add NFC Tag \(₹50\)/i }));
    expect(whatsappLink).toHaveAttribute("href", expect.stringContaining("NFC"));
    expect(emailLink).toHaveAttribute("href", expect.stringContaining("%E2%82%B950"));
    expect(screen.getByText(`v${__APP_VERSION__}`)).toBeInTheDocument();
  });

  it("renders the About Us section, physical address in Contact Us, and policy links in the footer", () => {
    renderLandingPage();

    const aboutSection = screen.getByRole("region", {
      name: /Digital restaurant menu & ordering software, kept simple/i,
    });
    expect(
      within(aboutSection).getByText(/software-as-a-service \(SaaS\) platform/i)
    ).toBeInTheDocument();
    expect(within(aboutSection).getByRole("link", { name: /Read full About Us/i })).toHaveAttribute(
      "href",
      "/about"
    );
    expect(
      within(aboutSection).getByRole("link", { name: /Refund & Cancellation Policy/i })
    ).toHaveAttribute("href", "/refund-policy");

    const contactSection = screen.getByRole("region", {
      name: /Ready to put your menu on every table\?/i,
    });
    expect(within(contactSection).getByText("Address")).toBeInTheDocument();
    expect(within(contactSection).getByText(/Dhrubaraj Roy \(Smart Menu\)/i)).toBeInTheDocument();

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: "About Us" })).toHaveAttribute(
      "href",
      "/about"
    );
    expect(within(footer).getByRole("link", { name: "Terms & Conditions" })).toHaveAttribute(
      "href",
      "/terms"
    );
    expect(within(footer).getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/privacy"
    );
    expect(within(footer).getByRole("link", { name: "Refund Policy" })).toHaveAttribute(
      "href",
      "/refund-policy"
    );
  });
});

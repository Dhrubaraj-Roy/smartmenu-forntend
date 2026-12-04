import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import RestaurantMonogram from "@/components/RestaurantMonogram";
import RestaurantSelector from "@/components/RestaurantSelector";
import ThemeProvider from "@/context/ThemeProvider";
import { getRestaurantBranding } from "@/helpers/restaurantBranding";
import MenuHeader from "@/pages/PublicMenuPage/components/MenuHeader";

describe("restaurantBranding helper & branded components", () => {
  it("resolves manual branding assets for Gupchup and prioritizes future API fields", () => {
    const manual = getRestaurantBranding({
      name: "Gupchup Cafe & Restaurant",
      slug: "gupchup-cafe-restaurant",
    });

    expect(manual).toEqual({
      logo: "/images/restaurants/gupchup/logo.jpg",
      bannerDesktop: "/images/restaurants/gupchup/banner-desktop.jpg",
      bannerMobile: "/images/restaurants/gupchup/banner-mobile.jpg",
      bannerAlt: "Gupchup Cafe & Restaurant painted wall mural",
    });

    const unbranded = getRestaurantBranding({
      name: "Spice Garden",
      slug: "spice-garden",
    });
    expect(unbranded.logo).toBeNull();
    expect(unbranded.bannerDesktop).toBeNull();
    expect(unbranded.bannerMobile).toBeNull();

    const apiOverride = getRestaurantBranding({
      name: "Gupchup Cafe & Restaurant",
      slug: "gupchup-cafe-restaurant",
      logo_url: "https://cdn.example.com/custom-logo.png",
      banner_desktop_url: "https://cdn.example.com/custom-desktop.jpg",
      banner_mobile_url: "https://cdn.example.com/custom-mobile.jpg",
    });
    expect(apiOverride.logo).toBe("https://cdn.example.com/custom-logo.png");
    expect(apiOverride.bannerDesktop).toBe("https://cdn.example.com/custom-desktop.jpg");
    expect(apiOverride.bannerMobile).toBe("https://cdn.example.com/custom-mobile.jpg");
  });

  it("renders responsive banner and Gupchup logo inside RestaurantSelector, keeping monogram fallback for others", () => {
    const gupchup = {
      id: 10,
      name: "Gupchup Cafe & Restaurant",
      slug: "gupchup-cafe-restaurant",
      is_active: true,
    };

    const { container, rerender } = render(
      <RestaurantSelector
        restaurants={[gupchup]}
        activeRestaurant={gupchup}
        onSelectRestaurant={() => {}}
      />
    );

    expect(container.querySelector(".restaurant-selector--branded")).toBeInTheDocument();

    const mobileSource = container.querySelector('picture source[media="(max-width: 640px)"]');
    expect(mobileSource).toHaveAttribute("srcset", "/images/restaurants/gupchup/banner-mobile.jpg");

    const desktopImg = container.querySelector(".restaurant-banner-backdrop__img");
    expect(desktopImg).toHaveAttribute("src", "/images/restaurants/gupchup/banner-desktop.jpg");

    const logoImg = container.querySelector(".restaurant-monogram--logo img");
    expect(logoImg).toHaveAttribute("src", "/images/restaurants/gupchup/logo.jpg");

    const spiceGarden = {
      id: 1,
      name: "Spice Garden",
      slug: "spice-garden",
      is_active: true,
    };

    rerender(
      <RestaurantSelector
        restaurants={[spiceGarden]}
        activeRestaurant={spiceGarden}
        onSelectRestaurant={() => {}}
      />
    );

    expect(container.querySelector(".restaurant-selector--branded")).not.toBeInTheDocument();
    expect(container.querySelector(".restaurant-banner-backdrop")).not.toBeInTheDocument();
    expect(screen.getByText("SG")).toBeInTheDocument();
  });

  it("renders responsive banner and logo in MenuHeader for Gupchup public menu", () => {
    const { container } = render(
      <ThemeProvider>
        <MenuHeader
          name="Gupchup Cafe & Restaurant"
          slug="gupchup-cafe-restaurant"
          description="Handcrafted momos, noodles & cafe plates."
          availableCount={7}
          totalCount={136}
          categoryCount={13}
        />
      </ThemeProvider>
    );

    expect(container.querySelector(".menu-header--branded")).toBeInTheDocument();
    expect(container.querySelector(".restaurant-banner-backdrop__img")).toHaveAttribute(
      "src",
      "/images/restaurants/gupchup/banner-desktop.jpg"
    );
    expect(container.querySelector(".restaurant-monogram--logo img")).toHaveAttribute(
      "src",
      "/images/restaurants/gupchup/logo.jpg"
    );
  });

  it("supports explicit logoSrc and slug resolution on RestaurantMonogram", () => {
    const { container } = render(
      <RestaurantMonogram name="Custom Cafe" slug="gupchup-cafe-restaurant" size="sm" />
    );

    expect(container.querySelector(".restaurant-monogram--logo img")).toHaveAttribute(
      "src",
      "/images/restaurants/gupchup/logo.jpg"
    );
  });
});

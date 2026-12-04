/**
 * Manual restaurant branding registry keyed by slug / name fallback.
 * Backend-provided URLs (logo_url, banner_desktop_url, banner_mobile_url, etc.)
 * always take precedence when present so future user-uploaded branding works seamlessly.
 */
const MANUAL_BRANDING_BY_SLUG = {
  "gupchup-cafe-restaurant": {
    logo: "/images/restaurants/gupchup/logo.jpg",
    bannerDesktop: "/images/restaurants/gupchup/banner-desktop.jpg",
    bannerMobile: "/images/restaurants/gupchup/banner-mobile.jpg",
    bannerAlt: "Gupchup Cafe & Restaurant painted wall mural",
  },
  "gupchup-cafe": {
    logo: "/images/restaurants/gupchup/logo.jpg",
    bannerDesktop: "/images/restaurants/gupchup/banner-desktop.jpg",
    bannerMobile: "/images/restaurants/gupchup/banner-mobile.jpg",
    bannerAlt: "Gupchup Cafe & Restaurant painted wall mural",
  },
};

function findManualBranding({ slug, name } = {}) {
  const normalizedSlug = String(slug || "")
    .trim()
    .toLowerCase();

  if (normalizedSlug && MANUAL_BRANDING_BY_SLUG[normalizedSlug]) {
    return MANUAL_BRANDING_BY_SLUG[normalizedSlug];
  }

  const normalizedName = String(name || "")
    .trim()
    .toLowerCase();

  if (normalizedName.includes("gupchup")) {
    return MANUAL_BRANDING_BY_SLUG["gupchup-cafe-restaurant"];
  }

  return null;
}

/**
 * Resolve restaurant logo and responsive desktop/mobile banner assets.
 * Supports future backend fields as well as manual per-restaurant overrides.
 *
 * @param {object | null | undefined} restaurantOrInfo
 * @returns {{
 *   logo: string | null,
 *   bannerDesktop: string | null,
 *   bannerMobile: string | null,
 *   bannerAlt: string,
 * }}
 */
export function getRestaurantBranding(restaurantOrInfo) {
  if (!restaurantOrInfo) {
    return {
      logo: null,
      bannerDesktop: null,
      bannerMobile: null,
      bannerAlt: "",
    };
  }

  const manual = findManualBranding(restaurantOrInfo);

  const logo = restaurantOrInfo.logo_url || restaurantOrInfo.logo || manual?.logo || null;

  const explicitBannerDesktop =
    restaurantOrInfo.banner_desktop_url ||
    restaurantOrInfo.banner_url ||
    restaurantOrInfo.background_image_url ||
    restaurantOrInfo.background_image ||
    null;

  const bannerDesktop = explicitBannerDesktop || manual?.bannerDesktop || null;

  const bannerMobile =
    restaurantOrInfo.banner_mobile_url ||
    (explicitBannerDesktop ? explicitBannerDesktop : manual?.bannerMobile || bannerDesktop) ||
    null;

  return {
    logo,
    bannerDesktop,
    bannerMobile,
    bannerAlt:
      restaurantOrInfo.banner_alt ||
      manual?.bannerAlt ||
      `${restaurantOrInfo.name || "Restaurant"} banner`,
  };
}

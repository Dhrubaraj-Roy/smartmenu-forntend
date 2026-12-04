export const FREE_CATEGORY_LIMIT = 5;

/**
 * Derives a compact 1–2 character monogram from a restaurant name.
 *
 * @param {string} name
 * @returns {string}
 */
export function getRestaurantMonogram(name = "") {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return "SM";
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

/**
 * Returns whether a restaurant is on a paid subscription tier.
 * Defaults to `false` until the backend provides paid-plan metadata.
 *
 * @param {object | null | undefined} restaurant
 * @returns {boolean}
 */
export function isPaidRestaurant(restaurant) {
  if (!restaurant) {
    return false;
  }

  if (restaurant.is_paid === true || restaurant.has_active_subscription === true) {
    return true;
  }

  const tier = String(restaurant.subscription_tier || restaurant.plan || "")
    .trim()
    .toLowerCase();

  return Boolean(tier && tier !== "free");
}

/**
 * Determines whether the free-tier "Made by Dhruba" attribution badge should be shown
 * for a restaurant. Defaults to `true` until the backend provides paid-plan metadata.
 *
 * @param {object | null | undefined} restaurant
 * @returns {boolean}
 */
export function shouldShowAttribution(restaurant) {
  if (!restaurant) {
    return true;
  }

  if (typeof restaurant.show_branding === "boolean") {
    return restaurant.show_branding;
  }

  return !isPaidRestaurant(restaurant);
}

/**
 * Returns the maximum number of categories allowed for a restaurant,
 * or `null` when unlimited (paid tiers or explicit backend override).
 *
 * @param {object | null | undefined} restaurant
 * @returns {number | null}
 */
export function getCategoryLimit(restaurant) {
  if (restaurant && Object.prototype.hasOwnProperty.call(restaurant, "max_categories")) {
    if (restaurant.max_categories === null) {
      return null;
    }
    if (typeof restaurant.max_categories === "number" && restaurant.max_categories > 0) {
      return restaurant.max_categories;
    }
  }

  return isPaidRestaurant(restaurant) ? null : FREE_CATEGORY_LIMIT;
}

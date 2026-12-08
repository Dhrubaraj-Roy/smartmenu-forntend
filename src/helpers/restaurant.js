export const FREE_CATEGORY_LIMIT = 3;
export const FREE_DISH_LIMIT = 15;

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

  if (restaurant.has_active_subscription === false) {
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

function getTierLimit(restaurant, overrideKey, freeLimit) {
  if (restaurant && Object.prototype.hasOwnProperty.call(restaurant, overrideKey)) {
    const override = restaurant[overrideKey];
    if (override === null) {
      return null;
    }
    if (typeof override === "number" && override > 0) {
      return override;
    }
  }

  return isPaidRestaurant(restaurant) ? null : freeLimit;
}

/**
 * Returns the maximum number of categories allowed for a restaurant,
 * or `null` when unlimited (paid tiers or explicit backend override).
 *
 * @param {object | null | undefined} restaurant
 * @returns {number | null}
 */
export function getCategoryLimit(restaurant) {
  return getTierLimit(restaurant, "max_categories", FREE_CATEGORY_LIMIT);
}

/**
 * Returns the maximum number of dishes allowed for a restaurant,
 * or `null` when unlimited (paid tiers or explicit backend override).
 *
 * @param {object | null | undefined} restaurant
 * @returns {number | null}
 */
export function getDishLimit(restaurant) {
  return getTierLimit(restaurant, "max_dishes", FREE_DISH_LIMIT);
}

/**
 * Returns true when a restaurant previously had a 30-day Pro trial or paid plan
 * that expired or was downgraded back to Free (including having items above Free caps).
 * Returns false for brand-new / first-time Free Plan users within Free limits.
 */
export function hasPlanEnded(restaurant, { categoryCount = 0, dishCount = 0, isEnded } = {}) {
  if (!restaurant || isPaidRestaurant(restaurant)) {
    return false;
  }

  if (typeof isEnded === "boolean") {
    return isEnded;
  }

  if (
    restaurant.plan_ended === true ||
    restaurant.plan_status === "trial_ended" ||
    restaurant.plan_status === "subscription_ended"
  ) {
    return true;
  }

  const categoryLimit = getCategoryLimit(restaurant);
  const dishLimit = getDishLimit(restaurant);
  return Boolean(
    (categoryLimit !== null && categoryCount > categoryLimit) ||
    (dishLimit !== null && dishCount > dishLimit)
  );
}

/**
 * Returns meaningful staff-facing plan notice copy distinguishing ended trials/plans
 * from first-time Free Plan users.
 */
export function getPlanLimitNotice(
  restaurant,
  { categoryCount = 0, dishCount = 0, context = "dishes", isEnded: isEndedOverride } = {}
) {
  if (!restaurant || isPaidRestaurant(restaurant)) {
    return null;
  }

  const categoryLimit = getCategoryLimit(restaurant);
  const dishLimit = getDishLimit(restaurant);
  const isEnded = hasPlanEnded(restaurant, {
    categoryCount,
    dishCount,
    isEnded: isEndedOverride,
  });

  if (isEnded) {
    if (context === "categories" && categoryLimit !== null && categoryCount > categoryLimit) {
      return {
        isEnded: true,
        ctaLabel: "Subscribe to Pro Plan",
        message: `Your Pro plan or 30-day free trial has ended. Free plan shows only your first ${categoryLimit} categories on your live menu (${categoryCount} total — extra categories are hidden). Subscribe to restore full access.`,
      };
    }
    if (context === "dishes" && dishLimit !== null && dishCount > dishLimit) {
      return {
        isEnded: true,
        ctaLabel: "Subscribe to Pro Plan",
        message: `Your Pro plan or 30-day free trial has ended. Free plan shows up to ${dishLimit} active dishes from your first 3 categories on your live menu (${dishCount} total — extra dishes are hidden). Subscribe to add more available dishes.`,
      };
    }
    if (context === "branding") {
      return {
        isEnded: true,
        ctaLabel: "Subscribe to Pro Plan",
        message:
          "Your Pro plan or 30-day free trial has ended. Subscribe to a Pro Plan to upload or keep custom logos and banners.",
      };
    }
    return {
      isEnded: true,
      ctaLabel: "Subscribe to Pro Plan",
      message: `Your Pro plan or 30-day free trial has ended. Free plan shows up to ${categoryLimit ?? FREE_CATEGORY_LIMIT} categories and ${dishLimit ?? FREE_DISH_LIMIT} dishes — subscribe to a Pro Plan to make more dishes available.`,
    };
  }

  if (context === "categories" && categoryLimit !== null && categoryCount >= categoryLimit) {
    return {
      isEnded: false,
      ctaLabel: "Subscribe to Pro Plan",
      message: `Free plan limit reached (${categoryCount} of ${categoryLimit} categories). Subscribe to a Pro Plan to add more categories.`,
    };
  }
  if (context === "dishes" && dishLimit !== null && dishCount >= dishLimit) {
    return {
      isEnded: false,
      ctaLabel: "Subscribe to Pro Plan",
      message: `Free plan limit reached (${dishCount} of ${dishLimit} dishes). Subscribe to a Pro Plan to add more available dishes.`,
    };
  }
  if (context === "branding") {
    return {
      isEnded: false,
      ctaLabel: "Subscribe to Pro Plan",
      message:
        "You're on the Free Plan. Subscribe to a Pro Plan (or try 30 days free) to upload custom logos and banners.",
    };
  }
  if (
    context === "availability" &&
    ((categoryLimit !== null && categoryCount >= categoryLimit) ||
      (dishLimit !== null && dishCount >= dishLimit))
  ) {
    return {
      isEnded: false,
      ctaLabel: "Subscribe to Pro Plan",
      message: `You're on the Free Plan (up to ${categoryLimit ?? FREE_CATEGORY_LIMIT} categories & ${dishLimit ?? FREE_DISH_LIMIT} dishes). Subscribe to a Pro Plan to add more available dishes.`,
    };
  }

  return null;
}

function sortByDisplayOrder(list) {
  return [...list].sort((a, b) => {
    if ((a.display_order ?? 0) !== (b.display_order ?? 0)) {
      return (a.display_order ?? 0) - (b.display_order ?? 0);
    }
    return String(a.name || "").localeCompare(String(b.name || ""));
  });
}

function selectFreePlanVisibleGroups(items = [], categories = [], restaurant) {
  if (!restaurant || isPaidRestaurant(restaurant)) {
    return null;
  }

  const categoryLimit = getCategoryLimit(restaurant);
  const dishLimit = getDishLimit(restaurant);
  if (categoryLimit === null && dishLimit === null) {
    return null;
  }

  const sortedCategories = sortByDisplayOrder(categories);
  const activeItemsByCat = new Map();
  for (const item of items) {
    if (item.is_active === false) {
      continue;
    }
    if (!activeItemsByCat.has(item.category)) {
      activeItemsByCat.set(item.category, []);
    }
    activeItemsByCat.get(item.category).push(item);
  }

  const nonEmpty = sortedCategories
    .map((cat) => [cat, sortByDisplayOrder(activeItemsByCat.get(cat.id) || [])])
    .filter(([, catItems]) => catItems.length > 0);

  let chosen = nonEmpty;
  if (categoryLimit !== null) {
    const orderIndex = new Map(nonEmpty.map(([cat], idx) => [cat.id, idx]));
    const withAvail = nonEmpty.filter(([, catItems]) =>
      catItems.some((item) => item.is_available_today)
    );
    const onlyUnavail = nonEmpty.filter(
      ([, catItems]) => !catItems.some((item) => item.is_available_today)
    );
    chosen = [...withAvail, ...onlyUnavail]
      .slice(0, categoryLimit)
      .sort((a, b) => orderIndex.get(a[0].id) - orderIndex.get(b[0].id));
  }

  if (dishLimit === null) {
    return chosen;
  }

  let remaining = dishLimit;
  const pickedIdsByCat = new Map(chosen.map(([cat]) => [cat.id, new Set()]));

  for (const availFlag of [true, false]) {
    if (remaining <= 0) {
      break;
    }
    for (const [cat, catItems] of chosen) {
      if (remaining <= 0) {
        break;
      }
      for (const item of catItems) {
        if (Boolean(item.is_available_today) !== availFlag) {
          continue;
        }
        if (remaining <= 0) {
          break;
        }
        pickedIdsByCat.get(cat.id).add(item.id);
        remaining -= 1;
      }
    }
  }

  return chosen
    .map(([cat, catItems]) => [
      cat,
      catItems.filter((item) => pickedIdsByCat.get(cat.id).has(item.id)),
    ])
    .filter(([, catItems]) => catItems.length > 0);
}

/**
 * Computes active item IDs visible on the public menu under Free Plan caps (3 categories, 15 dishes),
 * prioritizing available dishes first, or returns null when unlimited.
 */
export function getVisibleItemIdsOnFreePlan(items = [], categories = [], restaurant) {
  const groups = selectFreePlanVisibleGroups(items, categories, restaurant);
  if (!groups) {
    return null;
  }
  return new Set(groups.flatMap(([, catItems]) => catItems.map((item) => item.id)));
}

/**
 * Computes visible category IDs under Free Plan caps, or returns null when unlimited.
 */
export function getVisibleCategoryIdsOnFreePlan(items = [], categories = [], restaurant) {
  const groups = selectFreePlanVisibleGroups(items, categories, restaurant);
  if (!groups) {
    return null;
  }
  return new Set(groups.map(([cat]) => cat.id));
}

/**
 * Returns true if marking `targetItemIds` available would exceed Free Plan 3-category or 15-dish caps.
 */
export function wouldExceedFreeAvailabilityCaps(targetItemIds = [], items = [], restaurant) {
  if (!restaurant || isPaidRestaurant(restaurant)) {
    return false;
  }

  const categoryLimit = getCategoryLimit(restaurant);
  const dishLimit = getDishLimit(restaurant);
  if (categoryLimit === null && dishLimit === null) {
    return false;
  }

  const targetSet = new Set(targetItemIds);
  const resultingAvailable = items.filter(
    (item) => item.is_active !== false && (item.is_available_today || targetSet.has(item.id))
  );

  if (dishLimit !== null && resultingAvailable.length > dishLimit) {
    return true;
  }

  if (categoryLimit !== null) {
    const distinctCategoryIds = new Set(resultingAvailable.map((item) => item.category));
    if (distinctCategoryIds.size > categoryLimit) {
      return true;
    }
  }

  return false;
}

/**
 * Returns the set of item IDs that are currently hidden or cannot be made available on Free Plan.
 */
export function getBlockedItemIdsOnFreePlan(items = [], categories = [], restaurant) {
  const visibleIds = getVisibleItemIdsOnFreePlan(items, categories, restaurant);
  if (visibleIds === null) {
    return new Set();
  }

  const blockedIds = new Set();
  for (const item of items) {
    if (item.is_available_today) {
      if (!visibleIds.has(item.id)) {
        blockedIds.add(item.id);
      }
    } else if (wouldExceedFreeAvailabilityCaps([item.id], items, restaurant)) {
      blockedIds.add(item.id);
    }
  }
  return blockedIds;
}

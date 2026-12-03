import { publicRequest, staffRequest } from "@/services/client";

export const menuQueryKeys = {
  publicMenu: (slug, filters) => ["public-menu", slug, filters],
  staffRestaurants: () => ["staff", "restaurants"],
  staffCategories: (restaurantId) => ["staff", "categories", restaurantId ?? "all"],
  staffItemsRoot: (restaurantId) => ["staff", "items", restaurantId ?? "all"],
  staffItems: (restaurantId, filters) => ["staff", "items", restaurantId ?? "all", filters],
};

export function fetchPublicMenu(slug, filters = {}, { signal } = {}) {
  const params = {};

  if (filters.dietary_type) {
    params.dietary_type = filters.dietary_type;
  }
  if (filters.is_special === true) {
    params.is_special = true;
  }
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }

  return publicRequest(`/api/menu/${encodeURIComponent(slug)}/`, {
    params,
    signal,
  });
}

export function fetchStaffRestaurants({ signal } = {}) {
  return staffRequest("/api/staff/restaurants/", { signal });
}

export function fetchStaffCategories(restaurantId, { signal } = {}) {
  const params = {};
  if (restaurantId !== undefined && restaurantId !== null && restaurantId !== "") {
    params.restaurant = restaurantId;
  }

  return staffRequest("/api/staff/categories/", { params, signal });
}

export function createStaffCategory(payload) {
  return staffRequest("/api/staff/categories/", {
    method: "POST",
    body: payload,
  });
}

export function updateStaffCategory(categoryId, payload) {
  return staffRequest(`/api/staff/categories/${categoryId}/`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteStaffCategory(categoryId) {
  return staffRequest(`/api/staff/categories/${categoryId}/`, {
    method: "DELETE",
  });
}

export function fetchStaffItems(filters = {}, { signal } = {}) {
  const params = {};

  if (
    filters.restaurant !== undefined &&
    filters.restaurant !== null &&
    filters.restaurant !== ""
  ) {
    params.restaurant = filters.restaurant;
  }
  if (filters.category !== undefined && filters.category !== null && filters.category !== "") {
    params.category = filters.category;
  }
  if (filters.dietary_type) {
    params.dietary_type = filters.dietary_type;
  }
  if (typeof filters.is_available_today === "boolean") {
    params.is_available_today = filters.is_available_today;
  }
  if (typeof filters.is_active === "boolean") {
    params.is_active = filters.is_active;
  }
  if (typeof filters.is_special === "boolean") {
    params.is_special = filters.is_special;
  }
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }

  return staffRequest("/api/staff/items/", { params, signal });
}

export function createStaffItem(payload) {
  return staffRequest("/api/staff/items/", {
    method: "POST",
    body: payload,
  });
}

export function updateStaffItem(itemId, payload) {
  return staffRequest(`/api/staff/items/${itemId}/`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteStaffItem(itemId) {
  return staffRequest(`/api/staff/items/${itemId}/`, {
    method: "DELETE",
  });
}

export function toggleItemAvailability(itemId, isAvailableToday) {
  return staffRequest(`/api/staff/items/${itemId}/availability/`, {
    method: "PATCH",
    body: { is_available_today: isAvailableToday },
  });
}

export function bulkUpdateAvailability({ itemIds, isAvailableToday }) {
  return staffRequest("/api/staff/items/bulk-availability/", {
    method: "POST",
    body: {
      item_ids: itemIds,
      is_available_today: isAvailableToday,
    },
  });
}

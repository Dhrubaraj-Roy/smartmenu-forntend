import { useQueryClient } from "@tanstack/react-query";
import { createContext, createElement, useCallback, useContext, useMemo } from "react";

import { publicRequest, staffRequest } from "@/services/client";
import { useLiveEventStream } from "@/services/realtime";

export const PUBLIC_MENU_POLL_INTERVAL_MS = 10 * 1000;
export const STAFF_MENU_POLL_INTERVAL_MS = 15 * 1000;
export const KITCHEN_ORDERS_POLL_INTERVAL_MS = 5 * 1000;
export const CUSTOMER_ORDER_POLL_INTERVAL_MS = 8 * 1000;

export function buildLiveSyncQueryOptions(
  pollIntervalMs,
  { paused = false, background = false, streamConnected = false } = {}
) {
  return {
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchInterval: paused || streamConnected ? false : pollIntervalMs,
    refetchIntervalInBackground: background,
  };
}

export const menuQueryKeys = {
  publicMenu: (slug, filters) => ["public-menu", slug, filters],
  publicTableOrders: (slug, tableNumber) => ["public-table-orders", slug, tableNumber],
  staffRestaurants: () => ["staff", "restaurants"],
  staffCategories: (restaurantId) => ["staff", "categories", restaurantId ?? "all"],
  staffItemsRoot: (restaurantId) => ["staff", "items", restaurantId ?? "all"],
  staffItems: (restaurantId, filters) => ["staff", "items", restaurantId ?? "all", filters],
  staffOrdersRoot: (restaurantId) => ["staff", "orders", restaurantId ?? "all"],
  staffOrders: (restaurantId, status, page = 1) => [
    "staff",
    "orders",
    restaurantId ?? "all",
    status ?? "all",
    page,
  ],
  staffOrderSummary: (restaurantId) => ["staff", "orders-summary", restaurantId ?? "all"],
  staffBillsRoot: (restaurantId) => ["staff", "bills", restaurantId ?? "all"],
  staffBills: (restaurantId, status, page = 1) => [
    "staff",
    "bills",
    restaurantId ?? "all",
    status ?? "all",
    page,
  ],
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

export function recordPublicMenuVisit(slug, { source = "direct", clientToken = "" } = {}) {
  return publicRequest(`/api/menu/${encodeURIComponent(slug)}/visit/`, {
    method: "POST",
    trackWakeup: false,
    body: {
      source,
      client_token: clientToken,
    },
  });
}

export function fetchStaffRestaurants({ signal } = {}) {
  return staffRequest("/api/staff/restaurants/", { signal });
}

export function updateStaffRestaurant(restaurantId, payload) {
  return staffRequest(`/api/staff/restaurants/${restaurantId}/`, {
    method: "PATCH",
    body: payload,
  });
}

export function toggleRestaurantStatus(restaurantId, isOpen) {
  const body = typeof isOpen === "boolean" ? { is_open: isOpen } : {};
  return staffRequest(`/api/staff/restaurants/${restaurantId}/status/`, {
    method: "PATCH",
    body,
  });
}

export function requestBrandingUploadSignature(restaurantId, slot) {
  return staffRequest(`/api/staff/restaurants/${restaurantId}/branding/upload-signature/`, {
    method: "POST",
    body: { slot },
  });
}

export function uploadFileToCloudinary(signaturePayload, file, { onProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", signaturePayload.api_key);
    formData.append("timestamp", String(signaturePayload.timestamp));
    formData.append("signature", signaturePayload.signature);
    formData.append("folder", signaturePayload.folder);
    formData.append("public_id", signaturePayload.public_id);
    if (signaturePayload.allowed_formats) {
      formData.append("allowed_formats", signaturePayload.allowed_formats);
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", signaturePayload.upload_url);

    const handleAbort = () => {
      xhr.abort();
      reject(new DOMException("Upload aborted", "AbortError"));
    };

    if (signal) {
      if (signal.aborted) {
        reject(new DOMException("Upload aborted", "AbortError"));
        return;
      }
      signal.addEventListener("abort", handleAbort, { once: true });
    }

    const cleanup = () => {
      if (signal) {
        signal.removeEventListener("abort", handleAbort);
      }
    };

    if (xhr.upload && typeof onProgress === "function") {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
    }

    xhr.onload = () => {
      cleanup();
      let parsed;
      try {
        parsed = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        parsed = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && parsed?.public_id) {
        resolve(parsed);
        return;
      }

      const message =
        parsed?.error?.message ||
        parsed?.detail ||
        `Cloudinary upload failed (HTTP ${xhr.status || 0}).`;
      reject(new Error(message));
    };

    xhr.onerror = () => {
      cleanup();
      reject(new Error("Network error while uploading image to Cloudinary."));
    };

    xhr.send(formData);
  });
}

export function commitRestaurantBranding(restaurantId, payload) {
  return staffRequest(`/api/staff/restaurants/${restaurantId}/branding/`, {
    method: "PATCH",
    body: payload,
  });
}

export function removeRestaurantBranding(restaurantId, slot) {
  return staffRequest(
    `/api/staff/restaurants/${restaurantId}/branding/${encodeURIComponent(slot)}/`,
    {
      method: "DELETE",
    }
  );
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

export function fetchPublicTableOrders(slug, tableNumber, clientToken, { signal } = {}) {
  const params = {};
  if (clientToken) {
    params.client_token = clientToken;
  }
  return publicRequest(
    `/api/menu/${encodeURIComponent(slug)}/table/${encodeURIComponent(tableNumber)}/orders/`,
    { params, signal }
  );
}

export function submitPublicTableOrder(slug, tableNumber, payload) {
  return publicRequest(
    `/api/menu/${encodeURIComponent(slug)}/table/${encodeURIComponent(tableNumber)}/orders/`,
    {
      method: "POST",
      body: payload,
    }
  );
}

function buildStaffQueryParams(filters = {}, keys = []) {
  const params = {};
  for (const key of keys) {
    const value = filters[key];
    if (value !== undefined && value !== null && value !== "") {
      params[key] = value;
    }
  }
  return params;
}

export function fetchStaffOrders(filters = {}, { signal } = {}) {
  const params = buildStaffQueryParams(filters, [
    "restaurant",
    "status",
    "table_number",
    "page",
    "page_size",
  ]);
  return staffRequest("/api/staff/orders/", { params, signal });
}

export function fetchStaffOrderSummary(restaurantId, { signal } = {}) {
  const params = buildStaffQueryParams({ restaurant: restaurantId }, ["restaurant"]);
  return staffRequest("/api/staff/orders/summary/", { params, signal });
}

export function updateStaffOrderStatus(orderId, status) {
  return staffRequest(`/api/staff/orders/${orderId}/status/`, {
    method: "PATCH",
    body: { status },
  });
}

export function fetchStaffBills(filters = {}, { signal } = {}) {
  const params = buildStaffQueryParams(filters, ["restaurant", "status", "page", "page_size"]);
  return staffRequest("/api/staff/bills/", { params, signal });
}

export function markStaffBillPaid(billId) {
  return staffRequest(`/api/staff/bills/${billId}/mark-paid/`, {
    method: "POST",
  });
}

const StaffRealtimeContext = createContext(null);

export function StaffRealtimeProvider({ restaurantId, status, isConnected, children }) {
  const value = useMemo(
    () => ({ restaurantId, status, isConnected }),
    [restaurantId, status, isConnected]
  );
  return createElement(StaffRealtimeContext.Provider, { value }, children);
}

export function useStaffRealtimeSync({ restaurantId, enabled = true } = {}) {
  const queryClient = useQueryClient();
  const parentRealtime = useContext(StaffRealtimeContext);
  const useParentRealtime =
    Boolean(enabled) && parentRealtime !== null && parentRealtime.restaurantId === restaurantId;

  const handleEvent = useCallback(
    (event) => {
      if (restaurantId === null || restaurantId === undefined) {
        return;
      }
      const eventType = event?.type;
      if (
        eventType === "order_created" ||
        eventType === "order_updated" ||
        eventType === "bill_paid"
      ) {
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffOrderSummary(restaurantId),
        });
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffOrdersRoot(restaurantId),
        });
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffBillsRoot(restaurantId),
        });
        return;
      }

      if (eventType === "menu_updated") {
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffCategories(restaurantId),
        });
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffItemsRoot(restaurantId),
        });
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffRestaurants(),
        });
        return;
      }

      if (eventType === "reconnected") {
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffOrderSummary(restaurantId),
        });
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffOrdersRoot(restaurantId),
        });
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffBillsRoot(restaurantId),
        });
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffCategories(restaurantId),
        });
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffItemsRoot(restaurantId),
        });
      }
    },
    [queryClient, restaurantId]
  );

  const localStream = useLiveEventStream({
    path: "/api/staff/events/",
    params:
      restaurantId !== null && restaurantId !== undefined
        ? { restaurant: restaurantId }
        : undefined,
    enabled: Boolean(
      enabled && !useParentRealtime && restaurantId !== null && restaurantId !== undefined
    ),
    authenticated: true,
    pauseWhenHidden: false,
    onEvent: handleEvent,
  });

  if (useParentRealtime) {
    return {
      status: parentRealtime.status,
      isConnected: parentRealtime.isConnected,
    };
  }

  return localStream;
}

export function usePublicMenuRealtimeSync({ slug, tableNumber = "", enabled = true } = {}) {
  const queryClient = useQueryClient();

  const streamPath = slug
    ? tableNumber
      ? `/api/menu/${encodeURIComponent(slug)}/table/${encodeURIComponent(tableNumber)}/events/`
      : `/api/menu/${encodeURIComponent(slug)}/events/`
    : "";

  const handleEvent = useCallback(
    (event) => {
      if (!slug) {
        return;
      }
      const eventType = event?.type;
      if (eventType === "menu_updated") {
        queryClient.invalidateQueries({ queryKey: ["public-menu", slug] });
        return;
      }
      if (
        tableNumber &&
        (eventType === "order_created" ||
          eventType === "order_updated" ||
          eventType === "bill_paid")
      ) {
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.publicTableOrders(slug, tableNumber),
        });
        return;
      }
      if (eventType === "reconnected") {
        queryClient.invalidateQueries({ queryKey: ["public-menu", slug] });
        if (tableNumber) {
          queryClient.invalidateQueries({
            queryKey: menuQueryKeys.publicTableOrders(slug, tableNumber),
          });
        }
      }
    },
    [queryClient, slug, tableNumber]
  );

  return useLiveEventStream({
    path: streamPath,
    enabled: Boolean(enabled && streamPath),
    authenticated: false,
    pauseWhenHidden: true,
    onEvent: handleEvent,
  });
}

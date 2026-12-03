import { publicRequest } from "@/services/client";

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

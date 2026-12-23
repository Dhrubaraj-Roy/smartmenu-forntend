import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

export const mockStaffUser = {
  id: 1,
  username: "priya",
  email: "priya@spicegarden.com",
  first_name: "Priya",
  last_name: "Sen",
  phone_number: "+919876543210",
  date_joined: "2026-12-01T10:00:00Z",
};

export const mockStaffRestaurants = [
  {
    id: 1,
    name: "Spice Garden",
    slug: "spice-garden",
    description: "Seasonal Indian plates cooked fresh daily.",
    currency: "INR",
    is_active: true,
    is_open: true,
    table_ordering_enabled: true,
    logo_url: "",
    banner_desktop_url: "",
    banner_mobile_url: "",
    banner_alt: "",
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
  {
    id: 2,
    name: "Closed Cafe",
    slug: "closed-cafe",
    description: "Open evenings only.",
    currency: "USD",
    is_active: true,
    is_open: true,
    table_ordering_enabled: true,
    logo_url: "",
    banner_desktop_url: "",
    banner_mobile_url: "",
    banner_alt: "",
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
];

export const mockStaffCategories = [
  {
    id: 1,
    restaurant: 1,
    name: "Starters",
    display_order: 0,
    is_active: true,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
  {
    id: 2,
    restaurant: 1,
    name: "Desserts",
    display_order: 1,
    is_active: true,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
  {
    id: 3,
    restaurant: 2,
    name: "Drinks",
    display_order: 0,
    is_active: true,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
];

export const mockStaffItems = [
  {
    id: 10,
    restaurant: 1,
    category: 1,
    name: "Paneer Tikka",
    description: "Chargrilled cottage cheese with mint chutney.",
    price: "240.00",
    dietary_type: "VEG",
    is_available_today: true,
    is_special: true,
    is_active: true,
    display_order: 0,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
  {
    id: 11,
    restaurant: 1,
    category: 1,
    name: "Chicken Seekh Kebab",
    description: "Spiced minced chicken skewers.",
    price: "320.00",
    dietary_type: "NON_VEG",
    is_available_today: true,
    is_special: false,
    is_active: true,
    display_order: 1,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
  {
    id: 20,
    restaurant: 1,
    category: 2,
    name: "Gulab Jamun",
    description: "Warm milk dumplings in saffron syrup.",
    price: "140.00",
    dietary_type: "VEG",
    is_available_today: false,
    is_special: false,
    is_active: true,
    display_order: 0,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
  {
    id: 30,
    restaurant: 2,
    category: 3,
    name: "Cold Brew",
    description: "18-hour slow steeped coffee.",
    price: "4.50",
    dietary_type: "VEGAN",
    is_available_today: false,
    is_special: false,
    is_active: true,
    display_order: 0,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
];

export const mockPublicMenuCatalog = {
  "spice-garden": {
    name: "Spice Garden",
    slug: "spice-garden",
    description: "Seasonal Indian plates cooked fresh daily.",
    currency: "INR",
    is_open: true,
    updated_at: "2026-12-01T10:00:00Z",
    categories: [
      {
        id: 1,
        name: "Starters",
        display_order: 0,
        items: [
          {
            id: 10,
            name: "Paneer Tikka",
            description: "Chargrilled cottage cheese with mint chutney.",
            price: "240.00",
            dietary_type: "VEG",
            is_available_today: true,
            is_special: true,
            display_order: 0,
          },
          {
            id: 11,
            name: "Chicken Seekh Kebab",
            description: "Spiced minced chicken skewers.",
            price: "320.00",
            dietary_type: "NON_VEG",
            is_available_today: true,
            is_special: false,
            display_order: 1,
          },
        ],
      },
      {
        id: 2,
        name: "Desserts",
        display_order: 1,
        items: [
          {
            id: 20,
            name: "Gulab Jamun",
            description: "Warm milk dumplings in saffron syrup.",
            price: "140.00",
            dietary_type: "VEG",
            is_available_today: false,
            is_special: false,
            display_order: 0,
          },
        ],
      },
    ],
  },
  "closed-cafe": {
    name: "Closed Cafe",
    slug: "closed-cafe",
    description: "Open evenings only.",
    currency: "USD",
    is_open: true,
    updated_at: "2026-12-01T10:00:00Z",
    categories: [
      {
        id: 3,
        name: "Drinks",
        display_order: 0,
        items: [
          {
            id: 30,
            name: "Cold Brew",
            description: "18-hour slow steeped coffee.",
            price: "4.50",
            dietary_type: "VEGAN",
            is_available_today: false,
            is_special: false,
            display_order: 0,
          },
        ],
      },
    ],
  },
};

function isValidStaffAuth(request) {
  const authHeader = request.headers.get("authorization");
  return (
    authHeader === "Bearer access-token-initial" || authHeader === "Bearer access-token-refreshed"
  );
}

export function filterStaffItems(items, url) {
  const restaurant = url.searchParams.get("restaurant");
  const category = url.searchParams.get("category");
  const dietaryType = url.searchParams.get("dietary_type");
  const isAvailable = url.searchParams.get("is_available_today");
  const search = url.searchParams.get("search")?.trim().toLowerCase();

  return items.filter((item) => {
    if (restaurant && String(item.restaurant) !== restaurant) {
      return false;
    }
    if (category && String(item.category) !== category) {
      return false;
    }
    if (dietaryType && item.dietary_type !== dietaryType) {
      return false;
    }
    if (isAvailable === "true" && !item.is_available_today) {
      return false;
    }
    if (isAvailable === "false" && item.is_available_today) {
      return false;
    }
    if (
      search &&
      !item.name.toLowerCase().includes(search) &&
      !item.description.toLowerCase().includes(search)
    ) {
      return false;
    }
    return true;
  });
}

function filterMenuPayload(source, url) {
  const dietaryType = url.searchParams.get("dietary_type");
  const isSpecial = url.searchParams.get("is_special");
  const search = url.searchParams.get("search")?.trim().toLowerCase();

  const allDishes = [];
  const availableToday = [];

  for (const category of source.categories) {
    const matched = category.items.filter((item) => {
      if (dietaryType && item.dietary_type !== dietaryType) {
        return false;
      }
      if (isSpecial === "true" && !item.is_special) {
        return false;
      }
      if (
        search &&
        !item.name.toLowerCase().includes(search) &&
        !item.description.toLowerCase().includes(search)
      ) {
        return false;
      }
      return true;
    });

    if (matched.length > 0) {
      allDishes.push({
        id: category.id,
        name: category.name,
        display_order: category.display_order,
        items: matched,
      });

      const todayMatched = matched.filter((item) => item.is_available_today);
      if (todayMatched.length > 0) {
        availableToday.push({
          id: category.id,
          name: category.name,
          display_order: category.display_order,
          items: todayMatched,
        });
      }
    }
  }

  return {
    name: source.name,
    slug: source.slug,
    description: source.description,
    currency: source.currency,
    is_open: source.is_open ?? true,
    updated_at: source.updated_at ?? "2026-12-01T10:00:00Z",
    available_today: availableToday,
    all_dishes: allDishes,
  };
}

export const defaultHandlers = [
  http.post("http://127.0.0.1:8000/api/auth/login/", async ({ request }) => {
    const body = await request.json();
    if (body?.username === "priya" && body?.password === "StrongPass123!") {
      return HttpResponse.json({
        user: mockStaffUser,
        access: "access-token-initial",
        refresh: "refresh-token-initial",
      });
    }
    return HttpResponse.json({ detail: "Invalid username/email or password." }, { status: 401 });
  }),

  http.post("http://127.0.0.1:8000/api/auth/refresh/", async ({ request }) => {
    const body = await request.json();
    if (body?.refresh === "refresh-token-initial") {
      return HttpResponse.json({
        access: "access-token-refreshed",
        refresh: "refresh-token-rotated",
      });
    }
    return HttpResponse.json({ detail: "Token is invalid or expired." }, { status: 401 });
  }),

  http.get("http://127.0.0.1:8000/api/auth/me/", ({ request }) => {
    if (isValidStaffAuth(request)) {
      return HttpResponse.json(mockStaffUser);
    }
    return HttpResponse.json(
      { detail: "Authentication credentials were not provided." },
      { status: 401 }
    );
  }),

  http.patch("http://127.0.0.1:8000/api/auth/me/", async ({ request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    const body = await request.json();
    return HttpResponse.json({ ...mockStaffUser, ...body });
  }),

  http.post("http://127.0.0.1:8000/api/auth/change-password/", async ({ request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    const body = await request.json();
    if (body?.old_password !== "StrongPass123!") {
      return HttpResponse.json(
        { old_password: ["Current password is incorrect."] },
        { status: 400 }
      );
    }
    return HttpResponse.json({ detail: "Password updated successfully." });
  }),

  http.get("http://127.0.0.1:8000/api/staff/restaurants/", ({ request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    return HttpResponse.json(mockStaffRestaurants);
  }),

  http.patch("http://127.0.0.1:8000/api/staff/restaurants/:id/", async ({ params, request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    const restaurant = mockStaffRestaurants.find((entry) => String(entry.id) === params.id);
    if (!restaurant) {
      return HttpResponse.json({ detail: "Not found." }, { status: 404 });
    }
    const body = await request.json();
    return HttpResponse.json({
      ...restaurant,
      description: body?.description ?? restaurant.description,
      currency: body?.currency ? String(body.currency).toUpperCase() : restaurant.currency,
      banner_alt: body?.banner_alt ?? restaurant.banner_alt,
      is_open: typeof body?.is_open === "boolean" ? body.is_open : restaurant.is_open,
      table_ordering_enabled:
        typeof body?.table_ordering_enabled === "boolean"
          ? body.table_ordering_enabled
          : (restaurant.table_ordering_enabled ?? true),
    });
  }),

  http.patch(
    "http://127.0.0.1:8000/api/staff/restaurants/:id/status/",
    async ({ params, request }) => {
      if (!isValidStaffAuth(request)) {
        return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
      }
      const restaurant = mockStaffRestaurants.find((entry) => String(entry.id) === params.id);
      if (!restaurant) {
        return HttpResponse.json({ detail: "Not found." }, { status: 404 });
      }
      const body = await request.json().catch(() => ({}));
      const nextIsOpen =
        typeof body?.is_open === "boolean" ? body.is_open : !(restaurant.is_open ?? true);
      return HttpResponse.json({
        ...restaurant,
        is_open: nextIsOpen,
        updated_at: new Date().toISOString(),
      });
    }
  ),

  http.post(
    "http://127.0.0.1:8000/api/staff/restaurants/:id/branding/upload-signature/",
    async ({ params, request }) => {
      if (!isValidStaffAuth(request)) {
        return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
      }
      const body = await request.json();
      const slot = body?.slot || "logo";
      return HttpResponse.json({
        slot,
        upload_url: "https://api.cloudinary.com/v1_1/demo-cloud/image/upload",
        cloud_name: "demo-cloud",
        api_key: "demo-key",
        timestamp: 1700000000,
        signature: "mock-signature",
        folder: `smart-menu/restaurants/${params.id}`,
        public_id: `${slot}_mock123`,
        allowed_formats: "jpg,jpeg,png,webp,avif",
        max_file_size: 5 * 1024 * 1024,
      });
    }
  ),

  http.options("https://api.cloudinary.com/v1_1/demo-cloud/image/upload", () => {
    return new HttpResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    });
  }),

  http.post("https://api.cloudinary.com/v1_1/demo-cloud/image/upload", async () => {
    return HttpResponse.json(
      {
        public_id: "smart-menu/restaurants/1/logo_mock123",
        version: 1700000000,
        secure_url:
          "https://res.cloudinary.com/demo-cloud/image/upload/v1700000000/smart-menu/restaurants/1/logo_mock123.png",
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }),

  http.patch(
    "http://127.0.0.1:8000/api/staff/restaurants/:id/branding/",
    async ({ params, request }) => {
      if (!isValidStaffAuth(request)) {
        return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
      }
      const restaurant = mockStaffRestaurants.find((entry) => String(entry.id) === params.id);
      if (!restaurant) {
        return HttpResponse.json({ detail: "Not found." }, { status: 404 });
      }
      const body = await request.json();
      const urlField = `${body.slot}_url`;
      return HttpResponse.json({
        ...restaurant,
        [urlField]: `https://res.cloudinary.com/demo-cloud/image/upload/v${body.version || 1}/${body.public_id}`,
      });
    }
  ),

  http.delete(
    "http://127.0.0.1:8000/api/staff/restaurants/:id/branding/:slot/",
    ({ params, request }) => {
      if (!isValidStaffAuth(request)) {
        return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
      }
      const restaurant = mockStaffRestaurants.find((entry) => String(entry.id) === params.id);
      if (!restaurant) {
        return HttpResponse.json({ detail: "Not found." }, { status: 404 });
      }
      return HttpResponse.json({
        ...restaurant,
        [`${params.slot}_url`]: "",
      });
    }
  ),

  http.get("http://127.0.0.1:8000/api/staff/categories/", ({ request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    const url = new URL(request.url);
    const restaurant = url.searchParams.get("restaurant");
    const result = restaurant
      ? mockStaffCategories.filter((cat) => String(cat.restaurant) === restaurant)
      : mockStaffCategories;
    return HttpResponse.json(result);
  }),

  http.get("http://127.0.0.1:8000/api/staff/items/", ({ request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    const url = new URL(request.url);
    return HttpResponse.json(filterStaffItems(mockStaffItems, url));
  }),

  http.patch(
    "http://127.0.0.1:8000/api/staff/items/:id/availability/",
    async ({ params, request }) => {
      if (!isValidStaffAuth(request)) {
        return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
      }
      const body = await request.json();
      const item = mockStaffItems.find((entry) => String(entry.id) === params.id);
      if (!item) {
        return HttpResponse.json({ detail: "Not found." }, { status: 404 });
      }
      const nextValue =
        typeof body?.is_available_today === "boolean"
          ? body.is_available_today
          : !item.is_available_today;
      return HttpResponse.json({ ...item, is_available_today: nextValue });
    }
  ),

  http.post("http://127.0.0.1:8000/api/staff/items/bulk-availability/", async ({ request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    const body = await request.json();
    const itemIds = Array.isArray(body?.item_ids) ? body.item_ids : [];
    return HttpResponse.json({
      updated_count: itemIds.length,
      is_available_today: Boolean(body?.is_available_today),
    });
  }),

  http.get("http://127.0.0.1:8000/api/menu/:slug/", ({ params, request }) => {
    const source = mockPublicMenuCatalog[params.slug];
    if (!source) {
      return HttpResponse.json(
        { detail: "No Restaurant matches the given query." },
        { status: 404 }
      );
    }
    const url = new URL(request.url);
    return HttpResponse.json(filterMenuPayload(source, url));
  }),

  http.post("http://127.0.0.1:8000/api/menu/:slug/visit/", ({ params }) => {
    if (!mockPublicMenuCatalog[params.slug]) {
      return HttpResponse.json(
        { detail: "No Restaurant matches the given query." },
        { status: 404 }
      );
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.get("http://127.0.0.1:8000/api/menu/:slug/table/:tableNumber/orders/", ({ params }) => {
    if (!mockPublicMenuCatalog[params.slug]) {
      return HttpResponse.json(
        { detail: "No Restaurant matches the given query." },
        { status: 404 }
      );
    }
    return HttpResponse.json({
      table_number: String(params.tableNumber).toUpperCase(),
      active_bill: null,
      last_paid_bill: null,
      orders: [],
    });
  }),

  http.get("http://127.0.0.1:8000/api/staff/orders/summary/", ({ request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    return HttpResponse.json({
      pending_count: 0,
      preparing_count: 0,
      ready_count: 0,
      active_count: 0,
      open_bills_count: 0,
      latest_pending_orders: [],
    });
  }),

  http.get("http://127.0.0.1:8000/api/staff/orders/", ({ request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    return HttpResponse.json([]);
  }),

  http.get("http://127.0.0.1:8000/api/staff/bills/", ({ request }) => {
    if (!isValidStaffAuth(request)) {
      return HttpResponse.json({ detail: "Unauthorized." }, { status: 401 });
    }
    return HttpResponse.json([]);
  }),

  http.get("http://127.0.0.1:8000/api/menu/:slug/events/", () =>
    HttpResponse.json({ detail: "SSE stream mocked offline by default." }, { status: 404 })
  ),

  http.get("http://127.0.0.1:8000/api/menu/:slug/table/:tableNumber/events/", () =>
    HttpResponse.json({ detail: "SSE stream mocked offline by default." }, { status: 404 })
  ),

  http.get("http://127.0.0.1:8000/api/site-config/", () =>
    HttpResponse.json({
      seasonal_theme: "none",
      available_themes: ["none", "winter", "diwali"],
    })
  ),

  http.get("http://127.0.0.1:8000/api/staff/events/", () =>
    HttpResponse.json({ detail: "SSE stream mocked offline by default." }, { status: 404 })
  ),
];

export const server = setupServer(...defaultHandlers);

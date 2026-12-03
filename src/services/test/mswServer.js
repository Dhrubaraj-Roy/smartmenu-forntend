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

export const mockPublicMenuCatalog = {
  "spice-garden": {
    name: "Spice Garden",
    slug: "spice-garden",
    description: "Seasonal Indian plates cooked fresh daily.",
    currency: "INR",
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
    const authHeader = request.headers.get("authorization");
    if (
      authHeader === "Bearer access-token-initial" ||
      authHeader === "Bearer access-token-refreshed"
    ) {
      return HttpResponse.json(mockStaffUser);
    }
    return HttpResponse.json(
      { detail: "Authentication credentials were not provided." },
      { status: 401 }
    );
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
];

export const server = setupServer(...defaultHandlers);

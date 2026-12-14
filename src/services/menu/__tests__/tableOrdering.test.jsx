import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AppContainer from "@/AppContainer";
import { _resetKitchenAudioForTests, hasCustomKitchenSoundFile } from "@/helpers/kitchenSound";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";
import { resetRealtimeStreams } from "@/services/realtime";
import { server } from "@/services/test/mswServer";

function renderAppRoute(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(
    <AppContainer>
      <RouterProvider router={router} />
    </AppContainer>
  );
}

describe("Table QR Ordering, Kitchen Notifications & Table Billing", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    _resetKitchenAudioForTests();
    resetRealtimeStreams();
  });

  afterEach(() => {
    resetRealtimeStreams();
  });
  it("keeps general /menu/:slug view-only without Add buttons", async () => {
    renderAppRoute("/menu/spice-garden");

    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
    expect(screen.queryByText(/Ordering for Table/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open Starters/i }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Paneer Tikka")).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: /Add Paneer Tikka/i })
    ).not.toBeInTheDocument();
  });

  it("lets customers on /menu/:slug/table/:tableNumber add available dishes and send an order to the kitchen", async () => {
    let submittedPayload = null;
    let storedOrders = [];

    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/table/5/orders/", () =>
        HttpResponse.json({
          table_number: "5",
          active_bill: null,
          last_paid_bill: null,
          orders: storedOrders,
        })
      ),
      http.post(
        "http://127.0.0.1:8000/api/menu/spice-garden/table/5/orders/",
        async ({ request }) => {
          submittedPayload = await request.json();
          const created = {
            id: 101,
            restaurant: 1,
            bill: null,
            order_number: 1,
            table_number: "5",
            status: "pending",
            customer_note: submittedPayload.customer_note || "",
            currency: "INR",
            total_amount: "560.00",
            items: [
              {
                id: 1,
                menu_item: 10,
                item_name: "Paneer Tikka",
                dietary_type: "VEG",
                unit_price: "280.00",
                quantity: 2,
                line_total: "560.00",
              },
            ],
            created_at: "2026-12-13T11:30:00Z",
            updated_at: "2026-12-13T11:30:00Z",
          };
          storedOrders = [created];
          return HttpResponse.json(created, { status: 201 });
        }
      )
    );

    renderAppRoute("/menu/spice-garden/table/5?src=qr");

    expect(await screen.findByText("Ordering for Table 5")).toBeInTheDocument();
    expect(screen.getByText("Ordering · Table 5")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open Starters/i }));
    const categoryDialog = await screen.findByRole("dialog");

    fireEvent.click(
      within(categoryDialog).getByRole("button", { name: "Add Paneer Tikka to table order" })
    );
    fireEvent.click(
      within(categoryDialog).getByRole("button", { name: "Add one more Paneer Tikka" })
    );
    fireEvent.click(within(categoryDialog).getByRole("button", { name: "Close category menu" }));

    expect(screen.getByText(/Table 5 · 2 dishes in cart/i)).toBeInTheDocument();
    expect(screen.queryByText(/₹560\.00/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Review Order/i }));

    const orderDrawer = await screen.findByRole("dialog", { name: /Table Orders/i });
    fireEvent.change(within(orderDrawer).getByPlaceholderText(/Less spicy/i), {
      target: { value: "Extra mint chutney" },
    });
    fireEvent.click(within(orderDrawer).getByRole("button", { name: /Send Order to Kitchen/i }));

    await waitFor(() => {
      expect(submittedPayload).toMatchObject({
        items: [{ menu_item_id: 10, quantity: 2 }],
        customer_note: "Extra mint chutney",
      });
    });

    expect(
      await within(orderDrawer).findByText(/Order #1 sent to the kitchen for Table 5!/i)
    ).toBeInTheDocument();
    expect(within(orderDrawer).getByText("Waiting for Kitchen")).toBeInTheDocument();
    expect(screen.queryByText(/Running Bill|Table Bill|Order total/i)).not.toBeInTheDocument();

    // Close drawer and verify live order status shows directly on the main menu banner with a single Track Orders bar button
    fireEvent.click(within(orderDrawer).getByRole("button", { name: "Close table order drawer" }));
    const statusStrip = await screen.findByRole("status", { name: /Live table order status/i });
    expect(within(statusStrip).getByText(/Order #1 · Waiting for Kitchen/i)).toBeInTheDocument();
    expect(within(statusStrip).getByText(/2× Paneer Tikka/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Track Orders \(1\)/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /View Bill/i })).not.toBeInTheDocument();
  });

  it("blocks adding unavailable dishes when browsing All Dishes on a table route", async () => {
    renderAppRoute("/menu/spice-garden/table/5");

    expect(await screen.findByText("Ordering for Table 5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /All Dishes/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Open Desserts/i }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Gulab Jamun")).toBeInTheDocument();
    expect(within(dialog).getByText("Unavailable today")).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: /Add Gulab Jamun/i })
    ).not.toBeInTheDocument();
  });

  it("lets staff generate a table-specific QR link in TableQrCard and requires a table number in Table Ordering mode", async () => {
    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    renderAppRoute("/staff/menu?restaurant=1");

    const tableInput = await screen.findByLabelText(/Table number \(required for ordering\)/i);
    expect(screen.getByRole("button", { name: /Download QR Card/i })).toBeDisabled();
    expect(
      screen.getByText(/Without a table number, guests can only view the menu/i)
    ).toBeInTheDocument();

    fireEvent.change(tableInput, { target: { value: "5" } });

    expect(screen.getByText(/\/menu\/spice-garden\/table\/5$/)).toBeInTheDocument();
    expect(screen.getByText("Table 5")).toBeInTheDocument();
    expect(screen.getByText(/Table 5 Ordering QR ready/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Download QR Card/i })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: /Next: Table 6/i }));
    expect(screen.getByText(/\/menu\/spice-garden\/table\/6$/)).toBeInTheDocument();
  });

  it("shows live kitchen notifications, accepts orders into Table Bills, and marks bills paid", async () => {
    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    let currentOrders = [
      {
        id: 201,
        restaurant: 1,
        bill: null,
        order_number: 4,
        table_number: "5",
        status: "pending",
        customer_note: "No onion",
        currency: "INR",
        total_amount: "320.00",
        items: [
          {
            id: 11,
            menu_item: 10,
            item_name: "Veg Chow Mein",
            dietary_type: "VEG",
            unit_price: "160.00",
            quantity: 2,
            line_total: "320.00",
          },
        ],
        created_at: "2026-12-13T11:25:00Z",
        updated_at: "2026-12-13T11:25:00Z",
      },
    ];
    let currentBills = [];

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/orders/summary/", () => {
        const pending = currentOrders.filter((o) => o.status === "pending");
        return HttpResponse.json({
          pending_count: pending.length,
          preparing_count: currentOrders.filter((o) => o.status === "preparing").length,
          ready_count: 0,
          active_count: currentOrders.filter(
            (o) => o.status !== "served" && o.status !== "rejected"
          ).length,
          open_bills_count: currentBills.filter((b) => b.status === "open").length,
          latest_pending_orders: pending,
        });
      }),
      http.get("http://127.0.0.1:8000/api/staff/orders/", () => HttpResponse.json(currentOrders)),
      http.patch("http://127.0.0.1:8000/api/staff/orders/201/status/", async ({ request }) => {
        const body = await request.json();
        currentOrders = currentOrders.map((o) =>
          o.id === 201 ? { ...o, status: body.status, bill: 301 } : o
        );
        if (body.status === "preparing") {
          currentBills = [
            {
              id: 301,
              restaurant: 1,
              table_number: "5",
              status: "open",
              currency: "INR",
              total_amount: "320.00",
              paid_at: null,
              orders: currentOrders,
            },
          ];
        }
        return HttpResponse.json(currentOrders[0]);
      }),
      http.get("http://127.0.0.1:8000/api/staff/bills/", () => HttpResponse.json(currentBills)),
      http.post("http://127.0.0.1:8000/api/staff/bills/301/mark-paid/", () => {
        currentBills = currentBills.map((b) =>
          b.id === 301 ? { ...b, status: "paid", paid_at: "2026-12-13T11:40:00Z" } : b
        );
        return HttpResponse.json(currentBills[0]);
      })
    );

    renderAppRoute("/staff?restaurant=1");

    expect(await screen.findByText(/Table 5 ordered: 2× Veg Chow Mein/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: "Open Kitchen" }));

    expect(
      await screen.findByRole("heading", { name: /Kitchen Orders & Table Bills/i })
    ).toBeInTheDocument();
    expect(await screen.findByText("Veg Chow Mein")).toBeInTheDocument();
    expect(screen.getByText(/No onion/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Accept" }));

    await waitFor(() => {
      expect(screen.getByText("Preparing")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("tab", { name: /Table Bills/i }));

    expect(await screen.findByText("Table 5")).toBeInTheDocument();
    expect(screen.getByText("Unpaid")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mark as Paid" }));

    await waitFor(() => {
      expect(screen.getByText("Paid")).toBeInTheDocument();
    });
  });

  it("unlocks audio and plays the notification chime when toggling sound back on", async () => {
    const oscillatorStart = vi.fn();
    const oscillatorStop = vi.fn();
    const resumeMock = vi.fn().mockResolvedValue(undefined);
    const audioPlayMock = vi.fn().mockResolvedValue(undefined);
    const audioPauseMock = vi.fn();

    class FakeAudio {
      constructor(src) {
        this.src = src;
        this.muted = false;
        this.currentTime = 0;
        this.preload = "auto";
      }
      play() {
        return audioPlayMock();
      }
      pause() {
        return audioPauseMock();
      }
    }

    class FakeAudioContext {
      constructor() {
        this.state = "suspended";
        this.currentTime = 0;
        this.destination = {};
      }
      async resume() {
        this.state = "running";
        await resumeMock();
      }
      createBuffer() {
        return {};
      }
      createBufferSource() {
        return { buffer: null, connect: vi.fn(), start: vi.fn() };
      }
      createOscillator() {
        return {
          type: "sine",
          frequency: { setValueAtTime: vi.fn() },
          connect: vi.fn(),
          start: oscillatorStart,
          stop: oscillatorStop,
        };
      }
      createGain() {
        return {
          gain: {
            setValueAtTime: vi.fn(),
            linearRampToValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect: vi.fn(),
        };
      }
    }

    const previousAudioContext = window.AudioContext;
    const previousAudio = window.Audio;
    window.AudioContext = FakeAudioContext;
    window.Audio = FakeAudio;
    try {
      tokenStorage.setTokens({
        access: "access-token-initial",
        refresh: "refresh-token-initial",
      });

      renderAppRoute("/staff/kitchen?restaurant=1");

      const soundToggle = await screen.findByRole("button", { name: /Sound On/i });
      // Mute, then unmute to verify audio unlock + chime playback
      fireEvent.click(soundToggle);
      expect(screen.getByRole("button", { name: /Muted/i })).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Muted/i }));

      await waitFor(() => {
        if (hasCustomKitchenSoundFile()) {
          expect(audioPlayMock).toHaveBeenCalled();
        } else {
          expect(resumeMock).toHaveBeenCalled();
          expect(oscillatorStart).toHaveBeenCalledTimes(3);
        }
      });
    } finally {
      window.AudioContext = previousAudioContext;
      window.Audio = previousAudio;
    }
  });

  it("renders TableOrderingToggle on Kitchen & Bills and Restaurant settings and updates table_ordering_enabled", async () => {
    let lastPatchedBody = null;
    let restaurantState = {
      id: 1,
      name: "Spice Garden",
      slug: "spice-garden",
      description: "Seasonal Indian plates cooked fresh daily.",
      currency: "INR",
      is_active: true,
      is_open: true,
      table_ordering_enabled: true,
    };

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () =>
        HttpResponse.json([restaurantState])
      ),
      http.patch("http://127.0.0.1:8000/api/staff/restaurants/1/", async ({ request }) => {
        lastPatchedBody = await request.json();
        restaurantState = {
          ...restaurantState,
          table_ordering_enabled: lastPatchedBody.table_ordering_enabled,
        };
        return HttpResponse.json(restaurantState);
      })
    );

    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    renderAppRoute("/staff/kitchen?restaurant=1");

    const kitchenSwitch = await screen.findByRole("switch", {
      name: /Toggle table ordering for Spice Garden/i,
    });
    expect(kitchenSwitch).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("Table Orders: On")).toBeInTheDocument();

    fireEvent.click(kitchenSwitch);

    await waitFor(() => {
      expect(lastPatchedBody).toEqual({ table_ordering_enabled: false });
      expect(kitchenSwitch).toHaveAttribute("aria-checked", "false");
      expect(screen.getByText("Table Orders: Off")).toBeInTheDocument();
    });

    // Also verify the switch appears in Restaurant Settings (/staff/restaurant)
    fireEvent.click(screen.getByRole("link", { name: "Restaurant" }));
    expect(await screen.findByRole("heading", { name: "Table QR Ordering" })).toBeInTheDocument();
    const settingsSwitch = screen.getByRole("switch", {
      name: /Toggle table ordering for Spice Garden/i,
    });
    expect(settingsSwitch).toHaveAttribute("aria-checked", "false");
  });

  it("persists guest token in localStorage across QR rescans and lets guests view a settled past bill", async () => {
    const firstRender = renderAppRoute("/menu/spice-garden/table/9");
    expect(await screen.findByText("Ordering for Table 9")).toBeInTheDocument();

    const storedRaw = window.localStorage.getItem("sm_table_order_token:spice-garden:9");
    expect(storedRaw).toBeTruthy();
    const firstToken = JSON.parse(storedRaw).token;
    firstRender.unmount();

    const seenTokens = [];
    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/table/9/orders/", ({ request }) => {
        const url = new URL(request.url);
        seenTokens.push(url.searchParams.get("client_token"));
        return HttpResponse.json({
          table_number: "9",
          active_bill: null,
          last_paid_bill: {
            id: 404,
            table_number: "9",
            status: "paid",
            currency: "INR",
            total_amount: "280.00",
            paid_at: "2026-12-13T12:00:00Z",
          },
          orders: [],
        });
      })
    );

    renderAppRoute("/menu/spice-garden/table/9");
    await waitFor(() => {
      expect(seenTokens).toContain(firstToken);
    });

    const pastOrderBtn = await screen.findByRole("button", { name: /Past Order/i });
    fireEvent.click(pastOrderBtn);

    const dialog = await screen.findByRole("dialog", { name: /Table Orders/i });
    expect(within(dialog).getByText("Previous Visit Settled")).toBeInTheDocument();
  });

  it("keeps summary pending badge visible across kitchen filters and supports paginated order history", async () => {
    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/orders/summary/", () =>
        HttpResponse.json({
          pending_count: 3,
          preparing_count: 1,
          ready_count: 0,
          active_count: 4,
          open_bills_count: 2,
          latest_pending_orders: [],
        })
      ),
      http.get("http://127.0.0.1:8000/api/staff/orders/", ({ request }) => {
        const url = new URL(request.url);
        const statusParam = url.searchParams.get("status");
        if (statusParam === "served") {
          const page = url.searchParams.get("page") || "1";
          return HttpResponse.json({
            count: 25,
            next: page === "1" ? "?status=served&page=2" : null,
            previous: page === "2" ? "?status=served&page=1" : null,
            results: [
              {
                id: page === "1" ? 501 : 502,
                restaurant: 1,
                bill: 400,
                order_number: page === "1" ? 10 : 11,
                table_number: page === "1" ? "3" : "4",
                status: "served",
                customer_note: "",
                currency: "INR",
                total_amount: "160.00",
                items: [],
                created_at: "2026-12-13T11:00:00Z",
                updated_at: "2026-12-13T11:20:00Z",
              },
            ],
          });
        }
        return HttpResponse.json([]);
      })
    );

    renderAppRoute("/staff/kitchen?restaurant=1");

    expect(await screen.findByText("3 new")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Preparing" }));
    expect(screen.getByText("3 new")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Served" }));
    expect(await screen.findByText("Table 3")).toBeInTheDocument();
    expect(screen.getByText(/Page 1 · 25 total/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("Table 4")).toBeInTheDocument();
  });

  it("shows the Tap to Enable Sound warning banner until unlocked when opened cold with sound enabled", async () => {
    const audioPlayMock = vi.fn().mockResolvedValue(undefined);
    const audioPauseMock = vi.fn();

    class FakeAudio {
      constructor(src) {
        this.src = src;
        this.muted = false;
        this.currentTime = 0;
        this.preload = "auto";
      }
      play() {
        return audioPlayMock();
      }
      pause() {
        return audioPauseMock();
      }
    }

    const previousAudio = window.Audio;
    window.Audio = FakeAudio;
    try {
      tokenStorage.setTokens({
        access: "access-token-initial",
        refresh: "refresh-token-initial",
      });

      renderAppRoute("/staff/kitchen?restaurant=1");

      expect(await screen.findByText("Tap to Enable Sound")).toBeInTheDocument();
      const enableButton = screen.getByRole("button", { name: "Enable Sound" });
      fireEvent.click(enableButton);

      await waitFor(() => {
        expect(screen.queryByText("Tap to Enable Sound")).not.toBeInTheDocument();
      });
      expect(audioPlayMock).toHaveBeenCalled();
    } finally {
      window.Audio = previousAudio;
    }
  });

  it("pushes live incoming orders over SSE to kitchen without polling", async () => {
    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    const encoder = new TextEncoder();
    let streamController = null;
    let currentOrders = [];

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/events/", () => {
        const stream = new ReadableStream({
          start(controller) {
            streamController = controller;
            controller.enqueue(
              encoder.encode('event: connected\ndata: {"channels":["menu:staff:1"]}\n\n')
            );
          },
        });
        return new HttpResponse(stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        });
      }),
      http.get("http://127.0.0.1:8000/api/staff/orders/summary/", () =>
        HttpResponse.json({
          pending_count: currentOrders.length,
          preparing_count: 0,
          ready_count: 0,
          active_count: currentOrders.length,
          open_bills_count: 0,
          latest_pending_orders: currentOrders,
        })
      ),
      http.get("http://127.0.0.1:8000/api/staff/orders/", () => HttpResponse.json(currentOrders))
    );

    renderAppRoute("/staff/kitchen?restaurant=1");
    expect(await screen.findByText("No orders in this view")).toBeInTheDocument();

    currentOrders = [
      {
        id: 77,
        restaurant: 1,
        bill: null,
        order_number: 77,
        table_number: "6",
        status: "pending",
        customer_note: "",
        currency: "INR",
        total_amount: "220.00",
        items: [
          {
            id: 1,
            menu_item: 101,
            item_name: "Paneer Tikka",
            dietary_type: "veg",
            unit_price: "220.00",
            quantity: 1,
          },
        ],
        created_at: "2026-12-14T09:00:00Z",
        updated_at: "2026-12-14T09:00:00Z",
      },
    ];

    streamController.enqueue(
      encoder.encode(
        'event: order_created\ndata: {"order_id":77,"table_number":"6","status":"pending"}\n\n'
      )
    );

    expect(await screen.findByText("Table 6")).toBeInTheDocument();
    expect(screen.getByText(/Paneer Tikka/)).toBeInTheDocument();
    streamController.close();
  });

  it("pushes order status changes over SSE to the guest table tracker", async () => {
    const encoder = new TextEncoder();
    let streamController = null;
    let currentStatus = "pending";

    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/table/5/events/", () => {
        const stream = new ReadableStream({
          start(controller) {
            streamController = controller;
            controller.enqueue(
              encoder.encode(
                'event: connected\ndata: {"channels":["menu:table:spice-garden:5"]}\n\n'
              )
            );
          },
        });
        return new HttpResponse(stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        });
      }),
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/table/5/orders/", () =>
        HttpResponse.json({
          table_number: "5",
          active_bill: null,
          last_paid_bill: null,
          orders: [
            {
              id: 12,
              restaurant: 1,
              bill: null,
              order_number: 12,
              table_number: "5",
              status: currentStatus,
              customer_note: "",
              currency: "INR",
              total_amount: "220.00",
              items: [
                {
                  id: 1,
                  menu_item: 101,
                  item_name: "Paneer Tikka",
                  dietary_type: "veg",
                  unit_price: "220.00",
                  quantity: 1,
                },
              ],
              created_at: "2026-12-14T09:00:00Z",
              updated_at: "2026-12-14T09:00:00Z",
            },
          ],
        })
      )
    );

    renderAppRoute("/menu/spice-garden/table/5");
    expect(await screen.findByText(/Order #12 · Waiting for Kitchen/i)).toBeInTheDocument();

    currentStatus = "ready";
    streamController.enqueue(
      encoder.encode(
        'event: order_updated\ndata: {"order_id":12,"table_number":"5","status":"ready"}\n\n'
      )
    );

    expect(await screen.findByText(/Order #12 · Ready to Serve/i)).toBeInTheDocument();
    streamController.close();
  });
});

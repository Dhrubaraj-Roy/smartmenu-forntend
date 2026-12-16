import { act, fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import AppContainer from "@/AppContainer";
import BackendWakeupLoader from "@/components/BackendWakeupLoader";
import { tokenStorage } from "@/helpers/tokenStorage";
import { routes } from "@/router/routes";
import {
  BACKEND_SLEEP_THRESHOLD_MS,
  beginBackendRequest,
  calculateLoadingProgress,
  COMPLETION_HOLD_MS,
  resetBackendWakeupState,
  SLOW_REQUEST_THRESHOLD_MS,
} from "@/services/backendWakeup";
import { openEventStreamResponse } from "@/services/client";
import { recordPublicMenuVisit } from "@/services/menu";
import { mockPublicMenuCatalog, mockStaffUser, server } from "@/services/test/mswServer";

function renderAtRoute(initialEntries) {
  const router = createMemoryRouter(routes, { initialEntries });
  return render(
    <AppContainer>
      <RouterProvider router={router} />
    </AppContainer>
  );
}

describe("Global BackendWakeupLoader", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("computes a monotonic 0–98% progress curve and 100% upon completion", () => {
    expect(calculateLoadingProgress(0)).toBe(0);
    expect(calculateLoadingProgress(-100)).toBe(0);
    expect(calculateLoadingProgress(15_000)).toBe(45);
    expect(calculateLoadingProgress(35_000)).toBe(78);
    expect(calculateLoadingProgress(55_000)).toBe(93);
    expect(calculateLoadingProgress(60_000)).toBeGreaterThan(93);
    expect(calculateLoadingProgress(300_000)).toBeLessThanOrEqual(98);
    expect(calculateLoadingProgress(5_000, true)).toBe(100);
  });

  it("cancels threshold when any parallel request responds and stays off for mid-session slow requests", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_700_000_000_000);
    resetBackendWakeupState();
    render(<BackendWakeupLoader />);

    let finishA;
    let finishB;
    act(() => {
      finishA = beginBackendRequest();
      finishB = beginBackendRequest();
    });

    act(() => {
      vi.advanceTimersByTime(100);
      finishA({ responded: true });
    });

    // Even if Request B takes > 1.2s on slow 3G/4G, Request A proved the server is awake.
    act(() => {
      vi.advanceTimersByTime(2_000);
      finishB({ responded: true });
    });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    // Subsequent slow mid-session requests (< 15 min idle) must not block the UI.
    let finishMidSession;
    act(() => {
      finishMidSession = beginBackendRequest();
      vi.advanceTimersByTime(5_000);
      finishMidSession({ responded: true });
    });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    // After 15+ minutes idle, a stalled request triggers the wake-up loader again.
    act(() => {
      vi.advanceTimersByTime(BACKEND_SLEEP_THRESHOLD_MS);
    });
    let finishAfterIdle;
    act(() => {
      finishAfterIdle = beginBackendRequest();
      vi.advanceTimersByTime(SLOW_REQUEST_THRESHOLD_MS + 10);
    });
    expect(screen.getByRole("progressbar")).toBeInTheDocument();

    act(() => {
      finishAfterIdle({ responded: false });
    });
  });

  it("never triggers from SSE streams or fire-and-forget visit analytics", async () => {
    vi.useFakeTimers();
    let resolveVisit;
    const visitPending = new Promise((resolve) => {
      resolveVisit = resolve;
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/events/", () => {
        return new HttpResponse("event: ping\ndata: {}\n\n", {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        });
      }),
      http.post("http://127.0.0.1:8000/api/menu/spice-garden/visit/", async () => {
        await visitPending;
        return new HttpResponse(null, { status: 204 });
      })
    );

    render(<BackendWakeupLoader />);

    const visitPromise = recordPublicMenuVisit("spice-garden");
    act(() => {
      vi.advanceTimersByTime(SLOW_REQUEST_THRESHOLD_MS + 200);
    });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    resolveVisit();
    await visitPromise;

    const sseRes = await openEventStreamResponse("/api/menu/spice-garden/events/");
    expect(sseRes.ok).toBe(true);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("shows centered progress bar, avoids screen-reader percentage ticks, and stays at 100% if a request starts during completion", () => {
    vi.useFakeTimers();
    render(<BackendWakeupLoader />);

    let finish;
    act(() => {
      finish = beginBackendRequest();
    });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(SLOW_REQUEST_THRESHOLD_MS + 10);
    });

    const statusNode = screen.getByRole("status");
    expect(statusNode).toHaveTextContent("Getting things ready — this may take a moment…");
    expect(statusNode).not.toHaveTextContent("%");

    const progressBar = screen.getByRole("progressbar");
    expect(progressBar).toHaveAttribute("aria-valuenow", "0");

    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(screen.getByTestId("wakeup-progress-percent")).toHaveTextContent("15%");

    act(() => {
      finish({ responded: true });
    });

    expect(progressBar).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByTestId("wakeup-progress-percent")).toHaveTextContent("100%");

    // Starting a new request during the 280ms 100% hold must not jump backward.
    let finishFollowup;
    act(() => {
      finishFollowup = beginBackendRequest();
    });
    expect(screen.getByTestId("wakeup-progress-percent")).toHaveTextContent("100%");

    act(() => {
      vi.advanceTimersByTime(COMPLETION_HOLD_MS + 10);
      finishFollowup({ responded: true });
    });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("hides immediately without showing 100% when all stalled requests fail", () => {
    vi.useFakeTimers();
    render(<BackendWakeupLoader />);

    let finish;
    act(() => {
      finish = beginBackendRequest();
      vi.advanceTimersByTime(SLOW_REQUEST_THRESHOLD_MS + 10);
    });
    expect(screen.getByRole("progressbar")).toBeInTheDocument();

    act(() => {
      finish({ responded: false });
    });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("shows MenuSkeleton first on /menu/:slug and reveals global progress bar if backend stalls", async () => {
    let resolveMenu;
    const menuPending = new Promise((resolve) => {
      resolveMenu = resolve;
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/", async () => {
        await menuPending;
        return HttpResponse.json(mockPublicMenuCatalog["spice-garden"]);
      })
    );

    const { container } = renderAtRoute(["/menu/spice-garden"]);

    expect(container.querySelector(".menu-skeleton")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    expect(await screen.findByRole("progressbar", {}, { timeout: 2500 })).toBeInTheDocument();
    expect(screen.getByText("Getting things ready — this may take a moment…")).toBeInTheDocument();

    await act(async () => {
      resolveMenu();
    });

    expect(await screen.findByText("100%")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
  });

  it("shows global progress bar when /staff/login stalls against a sleeping backend", async () => {
    let resolveLogin;
    const loginPending = new Promise((resolve) => {
      resolveLogin = resolve;
    });

    server.use(
      http.post("http://127.0.0.1:8000/api/auth/login/", async () => {
        await loginPending;
        return HttpResponse.json({
          user: mockStaffUser,
          access: "access-token-initial",
          refresh: "refresh-token-initial",
        });
      })
    );

    renderAtRoute(["/staff/login"]);

    fireEvent.change(screen.getByLabelText("Username or email"), {
      target: { value: "priya" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "StrongPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("progressbar", {}, { timeout: 2500 })).toBeInTheDocument();

    await act(async () => {
      resolveLogin();
    });

    expect(await screen.findByText("100%")).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Daily Availability Board" })
    ).toBeInTheDocument();
  });

  it("shows global progress bar when already-logged-in staff open /staff while backend stalls", async () => {
    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    let resolveMe;
    const mePending = new Promise((resolve) => {
      resolveMe = resolve;
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/auth/me/", async () => {
        await mePending;
        return HttpResponse.json(mockStaffUser);
      })
    );

    renderAtRoute(["/staff"]);

    expect(screen.getByRole("heading", { name: "Checking session" })).toBeInTheDocument();
    expect(await screen.findByRole("progressbar", {}, { timeout: 2500 })).toBeInTheDocument();

    await act(async () => {
      resolveMe();
    });

    expect(await screen.findByText("100%")).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Daily Availability Board" })
    ).toBeInTheDocument();
  });

  it("keeps the landing page free even with saved tokens and shows loader after clicking preview", async () => {
    tokenStorage.setTokens({
      access: "access-token-initial",
      refresh: "refresh-token-initial",
    });

    let resolveMe;
    const mePending = new Promise((resolve) => {
      resolveMe = resolve;
    });
    let resolveDemoMenu;
    const demoMenuPending = new Promise((resolve) => {
      resolveDemoMenu = resolve;
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/auth/me/", async () => {
        await mePending;
        return HttpResponse.json(mockStaffUser);
      }),
      http.get("http://127.0.0.1:8000/api/menu/demo-restaurant/", async () => {
        await demoMenuPending;
        return HttpResponse.json({
          ...mockPublicMenuCatalog["spice-garden"],
          name: "Demo Restaurant",
          slug: "demo-restaurant",
        });
      })
    );

    renderAtRoute(["/"]);

    expect(
      screen.getByRole("heading", { name: "Menus that update as fast as your kitchen." })
    ).toBeInTheDocument();

    // Wait past the 1.2s threshold while still on "/" — landing page must remain unblocked.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, SLOW_REQUEST_THRESHOLD_MS + 150));
    });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Menus that update as fast as your kitchen." })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: /Preview Demo Live Menu/i }));

    expect(await screen.findByRole("progressbar", {}, { timeout: 2500 })).toBeInTheDocument();

    await act(async () => {
      resolveMe();
      resolveDemoMenu();
    });

    expect(await screen.findByText("100%")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Demo Restaurant" })).toBeInTheDocument();
  });
});

import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import AppContainer from "@/AppContainer";
import DiwaliBackdrop from "@/components/DiwaliBackdrop";
import { createDiwaliScene } from "@/components/DiwaliBackdrop/scene";
import SeasonalBackdrop from "@/components/SeasonalBackdrop";
import { rebalanceParticles, wrapHorizontal } from "@/components/SeasonalBackdrop/canvasUtils";
import { createAppQueryClient } from "@/helpers/queryClient";
import { routes } from "@/router/routes";
import { server } from "@/services/test/mswServer";
import { SEASONAL_BACKDROPS } from "@/themes/seasonalRegistry";

function createMock2dContext() {
  const gradientMock = { addColorStop: vi.fn() };
  return {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    createLinearGradient: vi.fn(() => gradientMock),
    createRadialGradient: vi.fn(() => gradientMock),
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    globalAlpha: 1,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
  };
}

describe("SeasonalBackdrop scoping, resilience, and canvas behavior", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("does not request /api/site-config/ on static routes like HomePage", () => {
    let configCalls = 0;
    server.use(
      http.get("http://127.0.0.1:8000/api/site-config/", () => {
        configCalls += 1;
        return HttpResponse.json({
          seasonal_theme: "diwali",
          available_themes: ["none", "winter", "diwali"],
        });
      })
    );

    const router = createMemoryRouter(routes, { initialEntries: ["/"] });
    render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    expect(
      screen.getByRole("heading", { name: "Menus that update as fast as your kitchen." })
    ).toBeInTheDocument();
    expect(configCalls).toBe(0);
    expect(document.documentElement.dataset.seasonalTheme).toBeUndefined();
  });

  it("falls back cleanly to VITE_SEASONAL_THEME when /api/site-config/ errors", async () => {
    vi.stubEnv("VITE_SEASONAL_THEME", "winter");
    server.use(
      http.get("http://127.0.0.1:8000/api/site-config/", () =>
        HttpResponse.json({ detail: "Temporary outage" }, { status: 500 })
      )
    );

    const queryClient = createAppQueryClient();
    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <SeasonalBackdrop variant="adaptive" />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(document.documentElement.dataset.seasonalTheme).toBe("winter");
      expect(container.querySelector(".sm-snowfall--adaptive")).toBeInTheDocument();
    });
  });

  it("contains decorative backdrop render errors inside BackdropErrorBoundary without crashing the page", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const originalWinter = SEASONAL_BACKDROPS.winter;

    SEASONAL_BACKDROPS.winter = () => {
      throw new Error("Simulated lazy chunk failure");
    };

    server.use(
      http.get("http://127.0.0.1:8000/api/site-config/", () =>
        HttpResponse.json({
          seasonal_theme: "winter",
          available_themes: ["none", "winter", "diwali"],
        })
      )
    );

    try {
      const router = createMemoryRouter(routes, { initialEntries: ["/menu/spice-garden"] });
      render(
        <AppContainer>
          <RouterProvider router={router} />
        </AppContainer>
      );

      expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
      await waitFor(() => {
        expect(warnSpy).toHaveBeenCalled();
      });
      expect(screen.queryByText("Something went wrong")).not.toBeInTheDocument();
    } finally {
      SEASONAL_BACKDROPS.winter = originalWinter;
      warnSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it("renders Diwali canvas animation cleanly using cached glow sprites and removes canvas when reduced-motion turns on", async () => {
    let reducedMotionMatches = false;
    const changeListeners = new Set();
    const originalMatchMedia = window.matchMedia;

    vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 Chrome/131.0");
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn((query) => ({
        matches: query.includes("prefers-reduced-motion") ? reducedMotionMatches : false,
        media: query,
        addEventListener: (_event, cb) => changeListeners.add(cb),
        removeEventListener: (_event, cb) => changeListeners.delete(cb),
      })),
    });

    const mainCtx = createMock2dContext();
    const spriteCtx = createMock2dContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function () {
      return this.classList?.contains("sm-seasonal-backdrop__canvas") ? mainCtx : spriteCtx;
    });

    let rafCallback = null;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallback = cb;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    try {
      const { container } = render(<DiwaliBackdrop variant="adaptive" />);

      const canvas = container.querySelector("canvas.sm-seasonal-backdrop__canvas");
      expect(canvas).toBeInTheDocument();

      act(() => {
        rafCallback?.(performance.now() + 16);
      });

      // Sprites built once offscreen; live frame draws sprites without shadowBlur or per-frame save/restore
      expect(mainCtx.clearRect).toHaveBeenCalled();
      expect(mainCtx.drawImage).toHaveBeenCalled();
      expect(mainCtx.save).not.toHaveBeenCalled();
      expect(mainCtx.restore).not.toHaveBeenCalled();

      // Dynamic prefers-reduced-motion change removes the canvas from DOM and activates static fallback
      act(() => {
        reducedMotionMatches = true;
        changeListeners.forEach((cb) => cb({ matches: true }));
      });

      expect(container.querySelector("canvas")).not.toBeInTheDocument();
      expect(container.querySelector(".sm-diwali__horizon")).toBeInTheDocument();
    } finally {
      Object.defineProperty(window, "matchMedia", {
        configurable: true,
        writable: true,
        value: originalMatchMedia,
      });
    }
  });

  it("applies cached Diwali theme during PublicMenuPage skeleton loading and cleans up only when the last consumer unmounts", async () => {
    window.sessionStorage.setItem("smartmenu_seasonal_theme", "diwali");
    let releaseMenu;
    const menuGate = new Promise((resolve) => {
      releaseMenu = resolve;
    });

    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/", async () => {
        await menuGate;
        return HttpResponse.json({
          name: "Spice Garden",
          slug: "spice-garden",
          description: "Seasonal plates.",
          currency: "INR",
          is_open: true,
          available_today: [],
          all_dishes: [],
        });
      }),
      http.get("http://127.0.0.1:8000/api/site-config/", () =>
        HttpResponse.json({
          seasonal_theme: "diwali",
          available_themes: ["none", "winter", "diwali"],
        })
      )
    );

    const router = createMemoryRouter(routes, { initialEntries: ["/menu/spice-garden"] });
    const { container, unmount } = render(
      <AppContainer>
        <RouterProvider router={router} />
      </AppContainer>
    );

    // Theme attribute and backdrop are already active while skeleton is visible
    expect(document.documentElement.dataset.seasonalTheme).toBe("diwali");
    await waitFor(() => {
      expect(container.querySelector(".sm-diwali--adaptive")).toBeInTheDocument();
    });

    releaseMenu();
    expect(await screen.findByRole("heading", { name: "Spice Garden" })).toBeInTheDocument();
    unmount();

    const queryClient = createAppQueryClient();
    const first = render(
      <QueryClientProvider client={queryClient}>
        <SeasonalBackdrop variant="adaptive" />
      </QueryClientProvider>
    );
    const second = render(
      <QueryClientProvider client={queryClient}>
        <SeasonalBackdrop variant="night" />
      </QueryClientProvider>
    );

    expect(document.documentElement.dataset.seasonalTheme).toBe("diwali");
    first.unmount();
    expect(document.documentElement.dataset.seasonalTheme).toBe("diwali");
    second.unmount();
    expect(document.documentElement.dataset.seasonalTheme).toBeUndefined();
  });

  it("guards horizontal wrapping, rebalances particles on resize, and handles zero viewport dimensions", () => {
    expect(wrapHorizontal(120, 0)).toBe(0);
    expect(wrapHorizontal(-10, 100)).toBe(90);

    const items = [{ id: 1 }, { id: 2 }];
    rebalanceParticles(items, 5, () => ({ id: items.length + 1 }));
    expect(items).toHaveLength(5);
    rebalanceParticles(items, 2, () => ({ id: 0 }));
    expect(items).toHaveLength(2);

    const ctx = createMock2dContext();
    const scene = createDiwaliScene({ width: 0, height: 0 });
    expect(() => {
      scene.onResize({ width: 1280, height: 800 });
      scene.renderFrame({ ctx, width: 1280, height: 800, dt: 0.016, seconds: 1, isDark: true });
    }).not.toThrow();
  });
});

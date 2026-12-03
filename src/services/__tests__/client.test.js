import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { tokenStorage } from "@/helpers/tokenStorage";
import {
  buildApiUrl,
  publicRequest,
  setUnauthorizedHandler,
  staffRequest,
} from "@/services/client";
import { server } from "@/services/test/mswServer";

describe("services/client", () => {
  it("builds URLs omitting empty query params", () => {
    const url = buildApiUrl("/api/menu/spice-garden/", {
      dietary_type: "VEG",
      is_special: false,
      search: "",
      ignored: undefined,
    });

    expect(url).toBe(
      "http://127.0.0.1:8000/api/menu/spice-garden/?dietary_type=VEG&is_special=false"
    );
  });

  it("does not send an Authorization header on public requests", async () => {
    tokenStorage.setTokens({ access: "should-not-be-sent", refresh: "r1" });

    let capturedAuthHeader = null;
    server.use(
      http.get("http://127.0.0.1:8000/api/menu/spice-garden/", ({ request }) => {
        capturedAuthHeader = request.headers.get("authorization");
        return HttpResponse.json({ name: "Spice Garden" });
      })
    );

    const payload = await publicRequest("/api/menu/spice-garden/");
    expect(payload).toEqual({ name: "Spice Garden" });
    expect(capturedAuthHeader).toBeNull();
  });

  it("uses a single refresh call when concurrent staff requests hit 401", async () => {
    tokenStorage.setTokens({
      access: "expired-access",
      refresh: "refresh-token-initial",
    });

    let refreshCount = 0;
    server.use(
      http.post("http://127.0.0.1:8000/api/auth/refresh/", async () => {
        refreshCount += 1;
        return HttpResponse.json({
          access: "fresh-access",
          refresh: "rotated-refresh",
        });
      }),
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", ({ request }) => {
        if (request.headers.get("authorization") !== "Bearer fresh-access") {
          return HttpResponse.json({ detail: "Token expired." }, { status: 401 });
        }
        return HttpResponse.json([{ id: 1, name: "Spice Garden" }]);
      }),
      http.get("http://127.0.0.1:8000/api/staff/categories/", ({ request }) => {
        if (request.headers.get("authorization") !== "Bearer fresh-access") {
          return HttpResponse.json({ detail: "Token expired." }, { status: 401 });
        }
        return HttpResponse.json([{ id: 10, name: "Starters" }]);
      })
    );

    const [restaurants, categories] = await Promise.all([
      staffRequest("/api/staff/restaurants/"),
      staffRequest("/api/staff/categories/"),
    ]);

    expect(refreshCount).toBe(1);
    expect(restaurants).toEqual([{ id: 1, name: "Spice Garden" }]);
    expect(categories).toEqual([{ id: 10, name: "Starters" }]);
    expect(tokenStorage.getAccessToken()).toBe("fresh-access");
    expect(tokenStorage.getRefreshToken()).toBe("rotated-refresh");
  });

  it("clears tokens and triggers unauthorized handler when refresh fails", async () => {
    tokenStorage.setTokens({
      access: "expired-access",
      refresh: "bad-refresh",
    });

    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    server.use(
      http.get("http://127.0.0.1:8000/api/staff/restaurants/", () =>
        HttpResponse.json({ detail: "Token expired." }, { status: 401 })
      )
    );

    await expect(staffRequest("/api/staff/restaurants/")).rejects.toThrow();

    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
    setUnauthorizedHandler(null);
  });
});

import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";

import { tokenStorage } from "@/helpers/tokenStorage";
import { resetBackendWakeupState } from "@/services/backendWakeup";
import { server } from "@/services/test/mswServer";

configure({ asyncUtilTimeout: 3000 });

beforeAll(() => {
  if (typeof window !== "undefined") {
    window.scrollTo = () => {};
  }
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  tokenStorage.clearTokens();
  resetBackendWakeupState();
  window.sessionStorage.clear();
  window.localStorage.removeItem("smartmenu_theme");
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.seasonalTheme;
});

afterAll(() => {
  server.close();
});

import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";

import { tokenStorage } from "@/helpers/tokenStorage";
import { server } from "@/services/test/mswServer";

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  tokenStorage.clearTokens();
  window.localStorage.removeItem("smartmenu_theme");
  delete document.documentElement.dataset.theme;
});

afterAll(() => {
  server.close();
});

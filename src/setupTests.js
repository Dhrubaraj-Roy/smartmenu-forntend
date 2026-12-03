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
});

afterAll(() => {
  server.close();
});

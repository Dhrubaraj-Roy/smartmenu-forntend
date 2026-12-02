import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { App } from "@/app/App";

describe("App", () => {
  it("renders the Smart Menu foundation shell", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "Smart Menu" })).toBeInTheDocument();
    expect(screen.getByText(/API Base URL:/i)).toBeInTheDocument();
  });
});

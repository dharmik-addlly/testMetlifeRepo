import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { App } from "./App";

vi.mock("./api", () => ({
  fetchLeads: vi.fn().mockResolvedValue([]),
}));

describe("Mini Lead Register App", () => {
  test("renders Lead List view empty state when database has no leads", async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId("empty-state")).toBeDefined();
    });
    expect(screen.getByTestId("add-lead-button")).toBeDefined();
  });
});

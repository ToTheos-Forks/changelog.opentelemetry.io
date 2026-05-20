/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TestControls } from "./test-controls";

describe("TestControls", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the component", () => {
    render(<TestControls />);
    expect(screen.getByRole("button", { name: /add test entry/i })).toBeInTheDocument();
  });

  it("renders the state select dropdown", () => {
    render(<TestControls />);
    const select = screen.getByRole("combobox");
    expect(select).toBeInTheDocument();
  });

  it("renders all state options in the select", () => {
    render(<TestControls />);
    const select = screen.getByRole("combobox");
    expect(select).toHaveValue("opened");
    expect(screen.getByRole("option", { name: /opened/i })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /closed/i })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /merged/i })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /released/i })).toBeInTheDocument();
  });

  it("allows changing the state selection", () => {
    render(<TestControls />);
    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "merged" } });
    expect(select).toHaveValue("merged");
  });

  it("calls fetch with correct URL when Add Test Entry button is clicked", async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
    });
    global.fetch = mockFetch;

    render(<TestControls />);
    const button = screen.getByRole("button", { name: /add test entry/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith("/api/test?state=opened", {
        method: "POST",
      });
    });
  });

  it("calls fetch with selected state when Add Test Entry button is clicked", async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
    });
    global.fetch = mockFetch;

    render(<TestControls />);
    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "closed" } });
    const button = screen.getByRole("button", { name: /add test entry/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith("/api/test?state=closed", {
        method: "POST",
      });
    });
  });

  it("displays status message while adding test entry", async () => {
    let resolveFetch: ((value: Response) => void) | undefined;
    const fetchPromise = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });
    const mockFetch = jest.fn().mockReturnValue(fetchPromise);
    global.fetch = mockFetch;

    render(<TestControls />);
    const button = screen.getByRole("button", { name: /add test entry/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/adding test entry with state: opened/i)).toBeInTheDocument();
    });

    if (resolveFetch) {
      resolveFetch({ ok: true } as Response);
    }
  });

  it("displays success message after adding test entry", async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
    });
    global.fetch = mockFetch;

    render(<TestControls />);
    const button = screen.getByRole("button", { name: /add test entry/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/test entry \(opened\) added/i)).toBeInTheDocument();
    });
  });

  it("displays error message when fetch fails", async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });
    global.fetch = mockFetch;

    render(<TestControls />);
    const button = screen.getByRole("button", { name: /add test entry/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/error: http error! status: 500/i)).toBeInTheDocument();
    });
  });

  it("displays error message when fetch throws an error", async () => {
    const mockFetch = jest.fn().mockRejectedValue(new Error("Network error"));
    global.fetch = mockFetch;

    render(<TestControls />);
    const button = screen.getByRole("button", { name: /add test entry/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/error: network error/i)).toBeInTheDocument();
    });
  });

  it("clears status message after 3 seconds on success", async () => {
    jest.useFakeTimers();
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
    });
    global.fetch = mockFetch;

    render(<TestControls />);
    const button = screen.getByRole("button", { name: /add test entry/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/test entry \(opened\) added/i)).toBeInTheDocument();
    });

    jest.advanceTimersByTime(3000);

    await waitFor(() => {
      expect(screen.queryByText(/test entry \(opened\) added/i)).not.toBeInTheDocument();
    });

    jest.useRealTimers();
  });

  it("has correct styling classes", () => {
    render(<TestControls />);
    const container = screen.getByRole("button", { name: /add test entry/i }).closest(".fixed");
    expect(container).toBeInTheDocument();
  });

  it("select has correct default value", () => {
    render(<TestControls />);
    const select = screen.getByRole("combobox");
    expect(select).toHaveValue("opened");
  });

  it("button has correct styling classes", () => {
    render(<TestControls />);
    const button = screen.getByRole("button", { name: /add test entry/i });
    expect(button).toHaveClass("bg-blue-500");
    expect(button).toHaveClass("text-white");
    expect(button).toHaveClass("rounded");
  });

  it("select has correct styling classes", () => {
    render(<TestControls />);
    const select = screen.getByRole("combobox");
    expect(select).toHaveClass("border");
    expect(select).toHaveClass("border-gray-300");
  });
});

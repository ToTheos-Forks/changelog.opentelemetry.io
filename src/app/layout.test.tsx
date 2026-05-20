/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { render } from "@testing-library/react";

// Mock CSS imports
jest.mock("./globals.css", () => ({}));

// Mock next/font/local
jest.mock("next/font/local", () => {
  return function localFont(options: { variable?: string }) {
    return {
      variable: options?.variable || "--font-geist-sans",
      className: "mock-font-class",
    };
  };
});

import RootLayout from "./layout";

describe("RootLayout", () => {
  it("renders children correctly", () => {
    const { container } = render(
      <RootLayout>
        <div data-testid="child">Test Content</div>
      </RootLayout>
    );

    expect(container.querySelector("[data-testid='child']")).toBeInTheDocument();
  });

  it("renders with correct html structure and lang attribute", () => {
    const { container } = render(
      <RootLayout>
        <div>Content</div>
      </RootLayout>
    );

    const html = container.querySelector("html");
    expect(html).toHaveAttribute("lang", "en");
    expect(html).toHaveClass("h-full");
  });

  it("includes viewport meta tag", () => {
    const { container } = render(
      <RootLayout>
        <div>Content</div>
      </RootLayout>
    );

    const viewport = container.querySelector('meta[name="viewport"]');
    expect(viewport).toHaveAttribute("content", "width=device-width, initial-scale=1");
  });

  it("includes description meta tag", () => {
    const { container } = render(
      <RootLayout>
        <div>Content</div>
      </RootLayout>
    );

    const description = container.querySelector('meta[name="description"]');
    expect(description).toHaveAttribute("content", "Latest changes across OpenTelemetry repositories");
  });

  it("includes skip to main content link", () => {
    const { container } = render(
      <RootLayout>
        <div>Content</div>
      </RootLayout>
    );

    const skipLink = container.querySelector("a[href='#main-content']");
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveTextContent("Skip to main content");
  });

  it("applies font variables to body className", () => {
    const { container } = render(
      <RootLayout>
        <div>Content</div>
      </RootLayout>
    );

    const body = container.querySelector("body");
    expect(body).toHaveClass("antialiased");
    expect(body).toHaveClass("h-full");
    expect(body?.className).toContain("--font-geist-sans");
    expect(body?.className).toContain("--font-geist-mono");
  });
});

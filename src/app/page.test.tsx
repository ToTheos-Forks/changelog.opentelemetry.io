/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Page from "./page";
import { getAllEntries } from "@/lib/store";

jest.mock("@/lib/store", () => ({
  getAllEntries: jest.fn(),
}));

jest.mock("@/components/list", () => ({
  ChangelogList: ({ entries }: { entries: unknown[] }) => (
    <div data-testid="changelog-list">
      {entries.length} entries
    </div>
  ),
}));

jest.mock("@/components/test-controls", () => ({
  TestControls: () => <div data-testid="test-controls">Test Controls</div>,
}));

jest.mock("react-icons/ri", () => ({
  RiRssFill: (props: any) => <svg data-testid="rss-icon" aria-hidden={props["aria-hidden"]} />,
  RiGithubFill: (props: any) => <svg data-testid="github-icon" aria-hidden={props["aria-hidden"]} />,
  RiExternalLinkLine: (props: any) => (
    <svg data-testid="external-link-icon" aria-hidden={props["aria-hidden"]} />
  ),
}));

const setNodeEnv = (env: string) => {
  Object.defineProperty(process.env, "NODE_ENV", {
    value: env,
    writable: true,
    configurable: true,
  });
};

describe("Home Page", () => {
  const mockEntries = [
    {
      id: 1,
      title: "Test Entry",
      description: "Test Description",
      date: "2024-01-15T10:00:00Z",
      metadata: {
        sourceRepo: "open-telemetry/test",
        state: "merged" as const,
        url: "https://github.com/test",
        author: "test-author",
      },
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (getAllEntries as jest.Mock).mockResolvedValue(mockEntries);
  });

  it("should render the page with header", async () => {
    const Component = await Page();
    render(Component);

    expect(
      screen.getByRole("heading", {
        name: /OpenTelemetry Changelog/i,
      }),
    ).toBeInTheDocument();
  });

  it("should render the description text", async () => {
    const Component = await Page();
    render(Component);

    expect(
      screen.getByText(
        /This site tracks pull requests to the OpenTelemetry Specification/i,
      ),
    ).toBeInTheDocument();
  });

  it("should render the list of tracked items", async () => {
    const Component = await Page();
    render(Component);

    expect(screen.getByText(/Non-trivial specification changes/i)).toBeInTheDocument();
    expect(
      screen.getByText(/New semantic convention areas or stability changes/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Updates and releases of the protos/i)).toBeInTheDocument();
  });

  it("should render the changelog list with entries", async () => {
    const Component = await Page();
    render(Component);

    expect(screen.getByTestId("changelog-list")).toBeInTheDocument();
    expect(screen.getByText("1 entries")).toBeInTheDocument();
  });

  it("should render the footer with RSS Feed link", async () => {
    const Component = await Page();
    render(Component);

    const rssLink = screen.getByRole("link", { name: /RSS Feed/i });
    expect(rssLink).toBeInTheDocument();
    expect(rssLink).toHaveAttribute("href", "/feed/");
  });

  it("should render the footer with GitHub link", async () => {
    const Component = await Page();
    render(Component);

    const githubLink = screen.getByRole("link", { name: /OpenTelemetry on GitHub/i });
    expect(githubLink).toBeInTheDocument();
    expect(githubLink).toHaveAttribute(
      "href",
      "https://github.com/open-telemetry",
    );
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("should render the footer text", async () => {
    const Component = await Page();
    render(Component);

    expect(
      screen.getByText(/Built with Next.js and Tailwind CSS/i),
    ).toBeInTheDocument();
  });

  it("should have proper semantic HTML structure", async () => {
    const Component = await Page();
    render(Component);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("should have main content with proper accessibility attributes", async () => {
    const Component = await Page();
    render(Component);

    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main-content");
    expect(main).toHaveAttribute("tabIndex", "-1");
  });

  it("should render the label code element with proper aria-label", async () => {
    const Component = await Page();
    render(Component);

    const codeElement = screen.getByLabelText("Label name: changelog.opentelemetry.io");
    expect(codeElement).toBeInTheDocument();
    expect(codeElement).toHaveTextContent("changelog.opentelemetry.io");
  });

  it("should render icons with aria-hidden", async () => {
    const Component = await Page();
    render(Component);

    expect(screen.getByTestId("rss-icon")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByTestId("github-icon")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByTestId("external-link-icon")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  describe("TestControls component", () => {
    const originalNodeEnv = process.env.NODE_ENV;

    afterEach(() => {
      setNodeEnv(originalNodeEnv);
    });

    it("should render TestControls in development mode", async () => {
      setNodeEnv("development");

      const { default: DevPage } = await import("./page");
      const Component = await DevPage();
      render(Component);

      expect(screen.getByTestId("test-controls")).toBeInTheDocument();
    });

    it("should not render TestControls in production mode", async () => {
      setNodeEnv("production");

      const { default: ProdPage } = await import("./page");
      const Component = await ProdPage();
      render(Component);

      expect(screen.queryByTestId("test-controls")).not.toBeInTheDocument();
    });
  });

  describe("getAllEntries", () => {
    it("should call getAllEntries to fetch entries", async () => {
      const { default: LocalPage } = await import("./page");
      await LocalPage();

      expect(getAllEntries).toHaveBeenCalledTimes(1);
    });

    it("should handle empty entries list", async () => {
      (getAllEntries as jest.Mock).mockResolvedValue([]);

      const { default: LocalPage } = await import("./page");
      const Component = await LocalPage();
      render(Component);

      expect(screen.getByTestId("changelog-list")).toBeInTheDocument();
      expect(screen.getByText("0 entries")).toBeInTheDocument();
    });
  });
});

/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { render, screen, fireEvent } from "@testing-library/react";
import { FilteredList } from "./filtered-list";
import { ChangelogEntry } from "@/types/entry";

// Mock react-markdown
jest.mock("react-markdown", () => {
  return function MockMarkdown({ children }: { children: string }) {
    return <div data-testid="markdown">{children}</div>;
  };
});

// Mock remark-gfm (ESM module)
jest.mock("remark-gfm", () => ({}));

// Mock the child components
jest.mock("./changelog-description", () => ({
  ChangelogDescription: ({
    description,
    repoFullName,
  }: {
    description: string;
    repoFullName: string;
  }) => (
    <div data-testid="changelog-description" data-repo={repoFullName}>
      {description}
    </div>
  ),
}));

jest.mock("./github-username", () => ({
  GitHubUsername: ({ username }: { username: string }) => (
    <span data-testid="github-username" data-username={username}>
      @{username}
    </span>
  ),
}));

const mockEntries: ChangelogEntry[] = [
  {
    id: 1,
    title: "Test Entry 1",
    description: "Description 1",
    date: "2024-01-01",
    metadata: {
      sourceRepo: "owner/repo1",
      state: "merged",
      url: "https://github.com/owner/repo1/pull/1",
      author: "user1",
    },
  },
  {
    id: 2,
    title: "Test Entry 2",
    description: "Description 2",
    date: "2024-01-02",
    metadata: {
      sourceRepo: "owner/repo2",
      state: "opened",
      url: "https://github.com/owner/repo2/pull/2",
      author: "user2",
    },
  },
  {
    id: 3,
    title: "Test Entry 3",
    description: "Description 3",
    date: "2024-01-03",
    metadata: {
      sourceRepo: "owner/repo1",
      state: "released",
      url: "https://github.com/owner/repo1/pull/3",
      author: "user3",
    },
  },
  {
    id: 4,
    title: "Test Entry 4",
    description: "Description 4",
    date: "2024-01-04",
    metadata: {
      sourceRepo: "owner/repo3",
      state: "closed",
      url: "https://github.com/owner/repo3/pull/4",
      author: "user4",
    },
  },
];

describe("FilteredList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders all entries when no filters are applied", () => {
    render(<FilteredList entries={mockEntries} />);
    const articles = screen.getAllByTestId("changelog-entry");
    expect(articles).toHaveLength(4);
  });

  it("renders with an empty entries array", () => {
    render(<FilteredList entries={[]} />);
    expect(screen.queryByTestId("changelog-entry")).not.toBeInTheDocument();
  });

  it("renders filter dropdowns", () => {
    render(<FilteredList entries={mockEntries} />);
    const stateSelect = screen.getByLabelText("Filter by state");
    const repoSelect = screen.getByLabelText("Filter by repository");
    expect(stateSelect).toBeInTheDocument();
    expect(repoSelect).toBeInTheDocument();
  });

  it("filters entries by state - merged", () => {
    render(<FilteredList entries={mockEntries} />);
    const stateSelect = screen.getByLabelText("Filter by state");
    fireEvent.change(stateSelect, { target: { value: "merged" } });
    const articles = screen.getAllByTestId("changelog-entry");
    expect(articles).toHaveLength(1);
    expect(articles[0]).toHaveTextContent("Test Entry 1");
  });

  it("filters entries by state - opened", () => {
    render(<FilteredList entries={mockEntries} />);
    const stateSelect = screen.getByLabelText("Filter by state");
    fireEvent.change(stateSelect, { target: { value: "opened" } });
    const articles = screen.getAllByTestId("changelog-entry");
    expect(articles).toHaveLength(1);
    expect(articles[0]).toHaveTextContent("Test Entry 2");
  });

  it("filters entries by state - released", () => {
    render(<FilteredList entries={mockEntries} />);
    const stateSelect = screen.getByLabelText("Filter by state");
    fireEvent.change(stateSelect, { target: { value: "released" } });
    const articles = screen.getAllByTestId("changelog-entry");
    expect(articles).toHaveLength(1);
    expect(articles[0]).toHaveTextContent("Test Entry 3");
  });

  it("filters entries by state - closed", () => {
    render(<FilteredList entries={mockEntries} />);
    const stateSelect = screen.getByLabelText("Filter by state");
    fireEvent.change(stateSelect, { target: { value: "closed" } });
    const articles = screen.getAllByTestId("changelog-entry");
    expect(articles).toHaveLength(1);
    expect(articles[0]).toHaveTextContent("Test Entry 4");
  });

  it("filters entries by repository", () => {
    render(<FilteredList entries={mockEntries} />);
    const repoSelect = screen.getByLabelText("Filter by repository");
    fireEvent.change(repoSelect, { target: { value: "owner/repo1" } });
    const articles = screen.getAllByTestId("changelog-entry");
    expect(articles).toHaveLength(2);
  });

  it("combines state and repository filters", () => {
    render(<FilteredList entries={mockEntries} />);
    const stateSelect = screen.getByLabelText("Filter by state");
    const repoSelect = screen.getByLabelText("Filter by repository");
    fireEvent.change(stateSelect, { target: { value: "merged" } });
    fireEvent.change(repoSelect, { target: { value: "owner/repo1" } });
    const articles = screen.getAllByTestId("changelog-entry");
    expect(articles).toHaveLength(1);
    expect(articles[0]).toHaveTextContent("Test Entry 1");
  });

  it("displays pagination when there are more than 10 entries", () => {
    const manyEntries: ChangelogEntry[] = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      title: `Entry ${i + 1}`,
      description: `Description ${i + 1}`,
      date: `2024-01-${String(i + 1).padStart(2, "0")}`,
      metadata: {
        sourceRepo: "owner/repo1",
        state: "merged",
        url: `https://github.com/owner/repo1/pull/${i + 1}`,
        author: `user${i + 1}`,
      },
    }));
    render(<FilteredList entries={manyEntries} />);
    expect(screen.getByLabelText("Pagination")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  it("does not display pagination when there are 10 or fewer entries", () => {
    render(<FilteredList entries={mockEntries} />);
    expect(screen.queryByLabelText("Pagination")).not.toBeInTheDocument();
  });

  it("navigates to the next page", () => {
    const manyEntries: ChangelogEntry[] = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      title: `Entry ${i + 1}`,
      description: `Description ${i + 1}`,
      date: `2024-01-${String(i + 1).padStart(2, "0")}`,
      metadata: {
        sourceRepo: "owner/repo1",
        state: "merged",
        url: `https://github.com/owner/repo1/pull/${i + 1}`,
        author: `user${i + 1}`,
      },
    }));
    render(<FilteredList entries={manyEntries} />);
    const nextButton = screen.getByRole("button", { name: "Next page" });
    fireEvent.click(nextButton);
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  });

  it("navigates to the previous page", () => {
    const manyEntries: ChangelogEntry[] = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      title: `Entry ${i + 1}`,
      description: `Description ${i + 1}`,
      date: `2024-01-${String(i + 1).padStart(2, "0")}`,
      metadata: {
        sourceRepo: "owner/repo1",
        state: "merged",
        url: `https://github.com/owner/repo1/pull/${i + 1}`,
        author: `user${i + 1}`,
      },
    }));
    render(<FilteredList entries={manyEntries} />);
    const nextButton = screen.getByRole("button", { name: "Next page" });
    fireEvent.click(nextButton);
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
    const prevButton = screen.getByRole("button", { name: "Previous page" });
    fireEvent.click(prevButton);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  it("disables the previous button on the first page", () => {
    const manyEntries: ChangelogEntry[] = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      title: `Entry ${i + 1}`,
      description: `Description ${i + 1}`,
      date: `2024-01-${String(i + 1).padStart(2, "0")}`,
      metadata: {
        sourceRepo: "owner/repo1",
        state: "merged",
        url: `https://github.com/owner/repo1/pull/${i + 1}`,
        author: `user${i + 1}`,
      },
    }));
    render(<FilteredList entries={manyEntries} />);
    const prevButton = screen.getByRole("button", { name: "Previous page" });
    expect(prevButton).toBeDisabled();
  });

  it("disables the next button on the last page", () => {
    const manyEntries: ChangelogEntry[] = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      title: `Entry ${i + 1}`,
      description: `Description ${i + 1}`,
      date: `2024-01-${String(i + 1).padStart(2, "0")}`,
      metadata: {
        sourceRepo: "owner/repo1",
        state: "merged",
        url: `https://github.com/owner/repo1/pull/${i + 1}`,
        author: `user${i + 1}`,
      },
    }));
    render(<FilteredList entries={manyEntries} />);
    const nextButton = screen.getByRole("button", { name: "Next page" });
    fireEvent.click(nextButton);
    const nextButtonAfterClick = screen.getByRole("button", { name: "Next page" });
    expect(nextButtonAfterClick).toBeDisabled();
  });

  it("renders entry titles as links to the source URL", () => {
    render(<FilteredList entries={mockEntries} />);
    const link = screen.getByRole("link", { name: /Test Entry 1/ });
    expect(link).toHaveAttribute(
      "href",
      "https://github.com/owner/repo1/pull/1",
    );
  });

  it("opens entry links in a new tab", () => {
    render(<FilteredList entries={mockEntries} />);
    const link = screen.getByRole("link", { name: /Test Entry 1/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders the ChangelogDescription component", () => {
    render(<FilteredList entries={mockEntries} />);
    expect(screen.getByText("Description 1")).toBeInTheDocument();
  });

  it("renders the GitHubUsername component", () => {
    render(<FilteredList entries={mockEntries} />);
    expect(screen.getByText("@user1")).toBeInTheDocument();
  });

  it("renders status icons for each entry", () => {
    render(<FilteredList entries={mockEntries} />);
    const statusTexts = screen.getAllByText(/merged|opened|released|closed/i);
    expect(statusTexts.length).toBeGreaterThan(0);
  });

  it("renders repository links", () => {
    render(<FilteredList entries={mockEntries} />);
    const repoLinks = screen.getAllByRole("link", {
      name: /owner\/repo1.*on GitHub.*opens in new tab/i,
    });
    expect(repoLinks.length).toBeGreaterThan(0);
    expect(repoLinks[0]).toHaveAttribute(
      "href",
      "https://github.com/owner/repo1",
    );
  });

  it("renders dates in locale format", () => {
    render(<FilteredList entries={mockEntries} />);
    expect(screen.getByText("1/1/2024")).toBeInTheDocument();
  });

  it("has correct accessibility attributes on filter selects", () => {
    render(<FilteredList entries={mockEntries} />);
    const stateSelect = screen.getByLabelText("Filter by state");
    expect(stateSelect).toBeInTheDocument();
  });

  it("has correct accessibility attributes on pagination", () => {
    const manyEntries: ChangelogEntry[] = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      title: `Entry ${i + 1}`,
      description: `Description ${i + 1}`,
      date: `2024-01-${String(i + 1).padStart(2, "0")}`,
      metadata: {
        sourceRepo: "owner/repo1",
        state: "merged",
        url: `https://github.com/owner/repo1/pull/${i + 1}`,
        author: `user${i + 1}`,
      },
    }));
    render(<FilteredList entries={manyEntries} />);
    expect(screen.getByLabelText("Pagination")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  it("maintains current page when filter changes", () => {
    const manyEntries: ChangelogEntry[] = Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      title: `Entry ${i + 1}`,
      description: `Description ${i + 1}`,
      date: `2024-01-${String(i + 1).padStart(2, "0")}`,
      metadata: {
        sourceRepo: "owner/repo1",
        state: i % 2 === 0 ? "merged" : "opened",
        url: `https://github.com/owner/repo1/pull/${i + 1}`,
        author: `user${i + 1}`,
      },
    }));
    render(<FilteredList entries={manyEntries} />);
    const nextButton = screen.getByRole("button", { name: "Next page" });
    fireEvent.click(nextButton);
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    const stateSelect = screen.getByLabelText("Filter by state");
    fireEvent.change(stateSelect, { target: { value: "merged" } });
    // Note: The component does not reset page when filters change
    // After filtering to 13 merged entries, page 2 would show entries 11-13
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  });
});

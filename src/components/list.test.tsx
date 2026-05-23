/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { render, screen } from "@testing-library/react";
import { ChangelogList } from "./list";
import { ChangelogEntry } from "@/types/entry";

// Mock the FilteredList component
jest.mock("./filtered-list", () => ({
  FilteredList: ({ entries }: { entries: ChangelogEntry[] }) => (
    <div data-testid="filtered-list" data-entry-count={entries.length}>
      FilteredList with {entries.length} entries
    </div>
  ),
}));

describe("ChangelogList", () => {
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
  ];

  it("renders a container div with the correct CSS classes", () => {
    render(<ChangelogList entries={mockEntries} />);
    const container = screen.getByTestId("filtered-list").parentElement;
    expect(container).toHaveClass("space-y-8");
  });

  it("renders the FilteredList component", () => {
    render(<ChangelogList entries={mockEntries} />);
    expect(screen.getByTestId("filtered-list")).toBeInTheDocument();
  });

  it("passes all entries to FilteredList", () => {
    render(<ChangelogList entries={mockEntries} />);
    const filteredList = screen.getByTestId("filtered-list");
    expect(filteredList).toHaveAttribute("data-entry-count", "2");
  });

  it("renders with an empty entries array", () => {
    render(<ChangelogList entries={[]} />);
    expect(screen.getByTestId("filtered-list")).toBeInTheDocument();
    const filteredList = screen.getByTestId("filtered-list");
    expect(filteredList).toHaveAttribute("data-entry-count", "0");
  });

  it("renders with a single entry", () => {
    render(<ChangelogList entries={[mockEntries[0]]} />);
    const filteredList = screen.getByTestId("filtered-list");
    expect(filteredList).toHaveAttribute("data-entry-count", "1");
  });

  it("renders with multiple entries of different states", () => {
    const entriesWithDifferentStates: ChangelogEntry[] = [
      ...mockEntries,
      {
        id: 3,
        title: "Test Entry 3",
        description: "Description 3",
        date: "2024-01-03",
        metadata: {
          sourceRepo: "owner/repo3",
          state: "released",
          url: "https://github.com/owner/repo3/pull/3",
          author: "user3",
        },
      },
      {
        id: 4,
        title: "Test Entry 4",
        description: "Description 4",
        date: "2024-01-04",
        metadata: {
          sourceRepo: "owner/repo4",
          state: "closed",
          url: "https://github.com/owner/repo4/pull/4",
          author: "user4",
        },
      },
    ];
    render(<ChangelogList entries={entriesWithDifferentStates} />);
    const filteredList = screen.getByTestId("filtered-list");
    expect(filteredList).toHaveAttribute("data-entry-count", "4");
  });
});

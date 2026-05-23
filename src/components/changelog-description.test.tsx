/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { render, screen, fireEvent } from "@testing-library/react";
import { ChangelogDescription } from "./changelog-description";

// Mock the child components
jest.mock("./commit-sha", () => ({
  CommitSha: ({ sha, repoFullName }: { sha: string; repoFullName: string }) => (
    <span data-testid="commit-sha" data-sha={sha} data-repo={repoFullName}>
      {sha.slice(0, 7)}
    </span>
  ),
}));

jest.mock("./github-username", () => ({
  GitHubUsername: ({ username }: { username: string }) => (
    <span data-testid="github-username" data-username={username}>
      @{username}
    </span>
  ),
}));

// Mock react-markdown
jest.mock("react-markdown", () => {
  return function MockMarkdown({ children }: { children: string }) {
    return <div data-testid="markdown">{children}</div>;
  };
});

// Mock remark-gfm (ESM module)
jest.mock("remark-gfm", () => ({}));

describe("ChangelogDescription", () => {
  const defaultProps = {
    description: "This is a test description",
    repoFullName: "owner/repo",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("basic rendering", () => {
    it("renders the description", () => {
      render(<ChangelogDescription {...defaultProps} />);
      expect(screen.getByTestId("markdown")).toBeInTheDocument();
    });

    it("renders with short description without show more button", () => {
      render(
        <ChangelogDescription
          description="Short description"
          repoFullName="owner/repo"
        />
      );
      expect(screen.queryByText("Show more...")).not.toBeInTheDocument();
    });

    it("renders with long description with show more button", () => {
      const longDescription = "Line 1\nLine 2\nLine 3\nLine 4";
      render(
        <ChangelogDescription
          description={longDescription}
          repoFullName="owner/repo"
        />
      );
      expect(screen.getByText("Show more...")).toBeInTheDocument();
    });
  });

  describe("expand/collapse functionality", () => {
    it("toggles between expanded and collapsed state", () => {
      const longDescription = "Line 1\nLine 2\nLine 3\nLine 4";
      render(
        <ChangelogDescription
          description={longDescription}
          repoFullName="owner/repo"
        />
      );

      // Initially collapsed
      expect(screen.getByText("Show more...")).toBeInTheDocument();

      // Click to expand
      fireEvent.click(screen.getByText("Show more..."));
      expect(screen.getByText("Show less")).toBeInTheDocument();

      // Click to collapse
      fireEvent.click(screen.getByText("Show less"));
      expect(screen.getByText("Show more...")).toBeInTheDocument();
    });
  });

  describe("truncateMarkdown", () => {
    it("truncates markdown to 3 lines when collapsed", () => {
      const longDescription = "Line 1\nLine 2\nLine 3\nLine 4\nLine 5";
      render(
        <ChangelogDescription
          description={longDescription}
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain("Line 1");
      expect(markdown.textContent).toContain("Line 2");
      expect(markdown.textContent).toContain("Line 3");
      expect(markdown.textContent).not.toContain("Line 4");
      expect(markdown.textContent).not.toContain("Line 5");
    });

    it("shows all lines when expanded", () => {
      const longDescription = "Line 1\nLine 2\nLine 3\nLine 4\nLine 5";
      render(
        <ChangelogDescription
          description={longDescription}
          repoFullName="owner/repo"
        />
      );

      fireEvent.click(screen.getByText("Show more..."));

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain("Line 1");
      expect(markdown.textContent).toContain("Line 2");
      expect(markdown.textContent).toContain("Line 3");
      expect(markdown.textContent).toContain("Line 4");
      expect(markdown.textContent).toContain("Line 5");
    });

    it("does not truncate short descriptions", () => {
      const shortDescription = "Line 1\nLine 2";
      render(
        <ChangelogDescription
          description={shortDescription}
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toBe("Line 1\nLine 2");
    });
  });

  describe("processGitHubLinks - PR references", () => {
    it("converts PR references to links", () => {
      render(
        <ChangelogDescription
          description="Fixed in #123"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[#123](https://github.com/owner/repo/issues/123)"
      );
    });

    it("converts PR references in parentheses", () => {
      render(
        <ChangelogDescription
          description="Fixed in (#123)"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[#123](https://github.com/owner/repo/issues/123)"
      );
    });

    it("converts PR references in brackets", () => {
      render(
        <ChangelogDescription
          description="Fixed in [#123]"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[#123](https://github.com/owner/repo/issues/123)"
      );
    });

    it("converts multiple PR references", () => {
      render(
        <ChangelogDescription
          description="Fixed #123 and #456"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[#123](https://github.com/owner/repo/issues/123)"
      );
      expect(markdown.textContent).toContain(
        "[#456](https://github.com/owner/repo/issues/456)"
      );
    });
  });

  describe("processGitHubLinks - commit SHAs", () => {
    it("converts 40-character commit SHAs to links", () => {
      const sha = "a".repeat(40);
      render(
        <ChangelogDescription
          description={`Commit ${sha} fixed the issue`}
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        `[${sha}](https://github.com/owner/repo/commit/${sha})`
      );
    });

    it("does not convert short SHAs", () => {
      render(
        <ChangelogDescription
          description="Commit abc123 fixed the issue"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toBe("Commit abc123 fixed the issue");
    });

    it("converts multiple commit SHAs", () => {
      const sha1 = "a".repeat(40);
      const sha2 = "b".repeat(40);
      render(
        <ChangelogDescription
          description={`Commits ${sha1} and ${sha2} fixed the issue`}
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(sha1);
      expect(markdown.textContent).toContain(sha2);
    });
  });

  describe("processGitHubLinks - user mentions", () => {
    it("converts user mentions to links", () => {
      render(
        <ChangelogDescription
          description="Thanks @username for the contribution"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[@username](https://github.com/username)"
      );
    });

    it("converts multiple user mentions", () => {
      render(
        <ChangelogDescription
          description="Thanks @user1 and @user2"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[@user1](https://github.com/user1)"
      );
      expect(markdown.textContent).toContain(
        "[@user2](https://github.com/user2)"
      );
    });

    it("converts user mentions with hyphens", () => {
      render(
        <ChangelogDescription
          description="Thanks @user-name for the contribution"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[@user-name](https://github.com/user-name)"
      );
    });
  });

  describe("processGitHubLinks - cross-repo references", () => {
    it("converts cross-repo issue references", () => {
      render(
        <ChangelogDescription
          description="Related to other/repo#123"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[other/repo#123](https://github.com/other/repo/issues/123)"
      );
    });

    it("converts cross-repo references with underscores", () => {
      render(
        <ChangelogDescription
          description="Related to other_org/repo_name#123"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[org/repo_name#123](https://github.com/org/repo_name/issues/123)"
      );
    });
  });

  describe("link rendering with custom components", () => {
    it("preserves 40-character SHA links in markdown output", () => {
      const sha = "a".repeat(40);
      const description = `[${sha}](https://github.com/owner/repo/commit/${sha})`;
      render(
        <ChangelogDescription
          description={description}
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(sha);
      expect(markdown.textContent).toContain(
        `https://github.com/owner/repo/commit/${sha}`
      );
    });

    it("preserves username links in markdown output", () => {
      const description = "[@username](https://github.com/username)";
      render(
        <ChangelogDescription
          description={description}
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain("@username");
      expect(markdown.textContent).toContain("https://github.com/username");
    });

    it("preserves regular links in markdown output", () => {
      const description = "[link text](https://example.com)";
      render(
        <ChangelogDescription
          description={description}
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain("link text");
      expect(markdown.textContent).toContain("https://example.com");
    });
  });

  describe("edge cases", () => {
    it("handles empty description", () => {
      render(
        <ChangelogDescription description="" repoFullName="owner/repo" />
      );
      expect(screen.getByTestId("markdown")).toBeInTheDocument();
    });

    it("handles description with only whitespace", () => {
      render(
        <ChangelogDescription description="   " repoFullName="owner/repo" />
      );
      expect(screen.getByTestId("markdown")).toBeInTheDocument();
    });

    it("handles description without any GitHub-specific content", () => {
      render(
        <ChangelogDescription
          description="This is a plain description without any special content"
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toBe(
        "This is a plain description without any special content"
      );
    });

    it("handles exactly 3 lines (boundary case)", () => {
      const threeLines = "Line 1\nLine 2\nLine 3";
      render(
        <ChangelogDescription
          description={threeLines}
          repoFullName="owner/repo"
        />
      );

      expect(screen.queryByText("Show more...")).not.toBeInTheDocument();
      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toBe(threeLines);
    });

    it("handles exactly 4 lines (boundary case)", () => {
      const fourLines = "Line 1\nLine 2\nLine 3\nLine 4";
      render(
        <ChangelogDescription
          description={fourLines}
          repoFullName="owner/repo"
        />
      );

      expect(screen.getByText("Show more...")).toBeInTheDocument();
    });
  });

  describe("repoFullName usage", () => {
    it("uses repoFullName in PR links", () => {
      render(
        <ChangelogDescription
          description="Fixed #123"
          repoFullName="org/repository"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        "[#123](https://github.com/org/repository/issues/123)"
      );
    });

    it("uses repoFullName in commit links", () => {
      const sha = "a".repeat(40);
      render(
        <ChangelogDescription
          description={`Commit ${sha}`}
          repoFullName="org/repository"
        />
      );

      const markdown = screen.getByTestId("markdown");
      expect(markdown.textContent).toContain(
        `[${sha}](https://github.com/org/repository/commit/${sha})`
      );
    });
  });

  describe("mixed content", () => {
    it("handles mixed PR references, SHAs, and user mentions", () => {
      const sha = "a".repeat(40);
      const description = `@user fixed #123 in ${sha}. See also other/repo#456`;
      render(
        <ChangelogDescription
          description={description}
          repoFullName="owner/repo"
        />
      );

      const markdown = screen.getByTestId("markdown");
      const text = markdown.textContent;
      expect(text).toContain("[@user](https://github.com/user)");
      expect(text).toContain(
        "[#123](https://github.com/owner/repo/issues/123)"
      );
      expect(text).toContain(sha);
      expect(text).toContain(
        "[other/repo#456](https://github.com/other/repo/issues/456)"
      );
    });
  });
});

/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { POST } from "./route";
import { saveEntry } from "@/lib/store";
import { NextRequest } from "next/server";
import {
  PullRequestEvent,
  ReleaseEvent,
} from "@octokit/webhooks-types";

jest.mock("@/lib/store", () => ({
  saveEntry: jest.fn(),
}));

const mockedSaveEntry = jest.mocked(saveEntry);

function createMockRequest(body: object): NextRequest {
  return {
    json: async () => body,
  } as unknown as NextRequest;
}

describe("POST /api/webhook", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Pull Request Events", () => {
    const basePullRequestEvent: PullRequestEvent = {
      action: "labeled",
      repository: {
        full_name: "open-telemetry/opentelemetry-specification",
      } as PullRequestEvent["repository"],
      pull_request: {
        id: 123,
        title: "Add new feature",
        body: "This PR adds a new feature",
        updated_at: "2024-01-15T10:00:00Z",
        merged_at: null,
        merged: false,
        html_url: "https://github.com/open-telemetry/opentelemetry-specification/pull/123",
        user: {
          login: "test-user",
        },
        labels: [
          {
            name: "changelog.opentelemetry.io",
          },
        ],
      } as PullRequestEvent["pull_request"],
    } as PullRequestEvent;

    describe("Repository allowlist", () => {
      it("should allow requests from allowed repositories", async () => {
        const allowedRepos = [
          "open-telemetry/opentelemetry-specification",
          "open-telemetry/semantic-conventions",
          "open-telemetry/opentelemetry-proto",
          "open-telemetry/community",
          "open-telemetry/opentelemetry.io",
        ];

        for (const repo of allowedRepos) {
          const event = {
            ...basePullRequestEvent,
            repository: { full_name: repo },
          } as unknown as PullRequestEvent;

          const request = createMockRequest(event);
          const response = await POST(request);

          expect(response.status).toBe(200);
        }
      });

      it("should reject requests from non-allowed repositories", async () => {
        const event = {
          ...basePullRequestEvent,
          repository: {
            full_name: "some-other/repo",
          },
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        const response = await POST(request);

        expect(response.status).toBe(200);
        const text = await response.text();
        expect(text).toBe("Repository not in allowlist");
        expect(mockedSaveEntry).not.toHaveBeenCalled();
      });
    });

    describe("labeled action", () => {
      it("should save entry when changelog label is added and PR is not merged", async () => {
        const event = {
          ...basePullRequestEvent,
          action: "labeled",
          label: { name: "changelog.opentelemetry.io" },
          pull_request: {
            ...basePullRequestEvent.pull_request,
            merged: false,
          },
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).toHaveBeenCalledWith({
          id: 123,
          title: "Add new feature",
          description: "This PR adds a new feature",
          date: "2024-01-15T10:00:00Z",
          metadata: {
            sourceRepo: "open-telemetry/opentelemetry-specification",
            state: "opened",
            url: "https://github.com/open-telemetry/opentelemetry-specification/pull/123",
            author: "test-user",
          },
        });
      });

      it("should not save entry when changelog label is added but PR is merged", async () => {
        const event = {
          ...basePullRequestEvent,
          action: "labeled",
          label: { name: "changelog.opentelemetry.io" },
          pull_request: {
            ...basePullRequestEvent.pull_request,
            merged: true,
          },
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).not.toHaveBeenCalled();
      });

      it("should not save entry when a different label is added", async () => {
        const event = {
          ...basePullRequestEvent,
          action: "labeled",
          label: { name: "some-other-label" },
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).not.toHaveBeenCalled();
      });

      it("should use 'No description provided' when body is null or undefined", async () => {
        const event = {
          ...basePullRequestEvent,
          action: "labeled",
          label: { name: "changelog.opentelemetry.io" },
          pull_request: {
            ...basePullRequestEvent.pull_request,
            body: null,
            merged: false,
          },
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).toHaveBeenCalledWith(
          expect.objectContaining({
            description: "No description provided",
          }),
        );
      });
    });

    describe("closed action", () => {
      it("should save entry with merged state when PR is merged", async () => {
        const event = {
          action: "closed",
          repository: {
            full_name: "open-telemetry/opentelemetry-specification",
          } as PullRequestEvent["repository"],
          pull_request: {
            id: 456,
            title: "Merged PR",
            body: "This PR was merged",
            updated_at: "2024-01-15T10:00:00Z",
            merged_at: "2024-01-15T11:00:00Z",
            merged: true,
            html_url: "https://github.com/open-telemetry/opentelemetry-specification/pull/456",
            user: {
              login: "merge-user",
            },
            labels: [
              {
                name: "changelog.opentelemetry.io",
              },
            ],
          } as PullRequestEvent["pull_request"],
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).toHaveBeenCalledWith({
          id: 456,
          title: "Merged PR",
          description: "This PR was merged",
          date: "2024-01-15T11:00:00Z",
          metadata: {
            sourceRepo: "open-telemetry/opentelemetry-specification",
            state: "merged",
            url: "https://github.com/open-telemetry/opentelemetry-specification/pull/456",
            author: "merge-user",
          },
        });
      });

      it("should save entry with closed state when PR is not merged", async () => {
        const event = {
          action: "closed",
          repository: {
            full_name: "open-telemetry/opentelemetry-specification",
          } as PullRequestEvent["repository"],
          pull_request: {
            id: 789,
            title: "Closed PR",
            body: "This PR was closed",
            updated_at: "2024-01-15T10:00:00Z",
            merged_at: null,
            merged: false,
            html_url: "https://github.com/open-telemetry/opentelemetry-specification/pull/789",
            user: {
              login: "close-user",
            },
            labels: [
              {
                name: "changelog.opentelemetry.io",
              },
            ],
          } as PullRequestEvent["pull_request"],
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).toHaveBeenCalledWith({
          id: 789,
          title: "Closed PR",
          description: "This PR was closed",
          date: "2024-01-15T10:00:00Z",
          metadata: {
            sourceRepo: "open-telemetry/opentelemetry-specification",
            state: "closed",
            url: "https://github.com/open-telemetry/opentelemetry-specification/pull/789",
            author: "close-user",
          },
        });
      });

      it("should not save entry when PR is closed without changelog label", async () => {
        const event = {
          action: "closed",
          repository: {
            full_name: "open-telemetry/opentelemetry-specification",
          } as PullRequestEvent["repository"],
          pull_request: {
            id: 999,
            title: "PR without label",
            body: "No changelog label",
            updated_at: "2024-01-15T10:00:00Z",
            merged_at: null,
            merged: false,
            html_url: "https://github.com/open-telemetry/opentelemetry-specification/pull/999",
            user: {
              login: "no-label-user",
            },
            labels: [
              {
                name: "some-other-label",
              },
            ],
          } as PullRequestEvent["pull_request"],
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).not.toHaveBeenCalled();
      });

      it("should use updated_at when merged_at is null for merged PR", async () => {
        const event = {
          action: "closed",
          repository: {
            full_name: "open-telemetry/opentelemetry-specification",
          } as PullRequestEvent["repository"],
          pull_request: {
            id: 111,
            title: "Merged without merged_at",
            body: "Edge case",
            updated_at: "2024-01-15T10:00:00Z",
            merged_at: null,
            merged: true,
            html_url: "https://github.com/open-telemetry/opentelemetry-specification/pull/111",
            user: {
              login: "edge-user",
            },
            labels: [
              {
                name: "changelog.opentelemetry.io",
              },
            ],
          } as PullRequestEvent["pull_request"],
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).toHaveBeenCalledWith(
          expect.objectContaining({
            date: "2024-01-15T10:00:00Z",
            metadata: expect.objectContaining({
              state: "merged",
            }),
          }),
        );
      });
    });

    describe("other actions", () => {
      it("should not save entry for opened action", async () => {
        const event = {
          ...basePullRequestEvent,
          action: "opened",
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).not.toHaveBeenCalled();
      });

      it("should not save entry for synchronize action", async () => {
        const event = {
          ...basePullRequestEvent,
          action: "synchronize",
        } as unknown as PullRequestEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).not.toHaveBeenCalled();
      });
    });
  });

  describe("Release Events", () => {
    const baseReleaseEvent: ReleaseEvent = {
      action: "published",
      repository: {
        full_name: "open-telemetry/opentelemetry-specification",
      } as ReleaseEvent["repository"],
      release: {
        id: 100,
        name: "v1.0.0",
        body: "Release notes for v1.0.0",
        created_at: "2024-01-15T10:00:00Z",
        html_url: "https://github.com/open-telemetry/opentelemetry-specification/releases/tag/v1.0.0",
        author: {
          login: "release-manager",
        },
      } as ReleaseEvent["release"],
    } as ReleaseEvent;

    describe("Repository allowlist", () => {
      it("should allow requests from allowed repositories", async () => {
        const allowedRepos = [
          "open-telemetry/opentelemetry-specification",
          "open-telemetry/semantic-conventions",
          "open-telemetry/opentelemetry-proto",
          "open-telemetry/community",
          "open-telemetry/opentelemetry.io",
        ];

        for (const repo of allowedRepos) {
          const event = {
            ...baseReleaseEvent,
            repository: { full_name: repo },
          } as unknown as ReleaseEvent;

          const request = createMockRequest(event);
          const response = await POST(request);

          expect(response.status).toBe(200);
        }
      });

      it("should reject requests from non-allowed repositories", async () => {
        const event = {
          ...baseReleaseEvent,
          repository: {
            full_name: "some-other/repo",
          },
        } as unknown as ReleaseEvent;

        const request = createMockRequest(event);
        const response = await POST(request);

        expect(response.status).toBe(200);
        const text = await response.text();
        expect(text).toBe("Repository not in allowlist");
        expect(mockedSaveEntry).not.toHaveBeenCalled();
      });
    });

    describe("published action", () => {
      it("should save entry when release is published", async () => {
        const event = {
          ...baseReleaseEvent,
          action: "published",
        } as unknown as ReleaseEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).toHaveBeenCalledWith({
          id: 100,
          title: "v1.0.0",
          description: "Release notes for v1.0.0",
          date: "2024-01-15T10:00:00Z",
          metadata: {
            sourceRepo: "open-telemetry/opentelemetry-specification",
            state: "released",
            url: "https://github.com/open-telemetry/opentelemetry-specification/releases/tag/v1.0.0",
            author: "release-manager",
          },
        });
      });

      it("should use current date when created_at is not provided", async () => {
        const mockDate = new Date("2024-06-01T00:00:00Z");
        jest.useFakeTimers();
        jest.setSystemTime(mockDate);

        const event = {
          ...baseReleaseEvent,
          release: {
            ...baseReleaseEvent.release,
            created_at: undefined,
          },
        } as unknown as ReleaseEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).toHaveBeenCalledWith(
          expect.objectContaining({
            date: "2024-06-01T00:00:00.000Z",
          }),
        );

        jest.useRealTimers();
      });

      it("should use 'No description provided' when body is null", async () => {
        const event = {
          ...baseReleaseEvent,
          release: {
            ...baseReleaseEvent.release,
            body: null,
          },
        } as unknown as ReleaseEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).toHaveBeenCalledWith(
          expect.objectContaining({
            description: "No description provided",
          }),
        );
      });
    });

    describe("other actions", () => {
      it("should not save entry for unpublished action", async () => {
        const event = {
          ...baseReleaseEvent,
          action: "unpublished",
        } as unknown as ReleaseEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).not.toHaveBeenCalled();
      });

      it("should not save entry for deleted action", async () => {
        const event = {
          ...baseReleaseEvent,
          action: "deleted",
        } as unknown as ReleaseEvent;

        const request = createMockRequest(event);
        await POST(request);

        expect(mockedSaveEntry).not.toHaveBeenCalled();
      });
    });
  });

  describe("Unknown event types", () => {
    it("should return OK for unknown event types", async () => {
      const event = {
        action: "something",
        repository: {
          full_name: "open-telemetry/opentelemetry-specification",
        },
      };

      const request = createMockRequest(event);
      const response = await POST(request);

      expect(response.status).toBe(200);
      const text = await response.text();
      expect(text).toBe("OK");
    });
  });
});

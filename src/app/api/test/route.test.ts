/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { POST } from "./route";
import { saveEntry } from "../../../lib/store";

jest.mock("../../../lib/store", () => ({
  saveEntry: jest.fn(),
}));

const mockSaveEntry = saveEntry as jest.MockedFunction<typeof saveEntry>;

describe("POST /api/test", () => {
  const originalNodeEnv = process.env.NODE_ENV;

  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(process.env, "NODE_ENV", {
      value: originalNodeEnv,
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(process.env, "NODE_ENV", {
      value: originalNodeEnv,
      writable: true,
    });
  });

  describe("when NODE_ENV is not development", () => {
    it("should return 403 status", async () => {
      Object.defineProperty(process.env, "NODE_ENV", {
        value: "production",
        writable: true,
      });

      const request = new Request("http://localhost:3000/api/test", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(403);
      await expect(response.text()).resolves.toBe("Test endpoint only available in development");
    });

    it("should return 403 status in test environment", async () => {
      Object.defineProperty(process.env, "NODE_ENV", {
        value: "test",
        writable: true,
      });

      const request = new Request("http://localhost:3000/api/test", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(403);
    });
  });

  describe("when NODE_ENV is development", () => {
    beforeEach(() => {
      Object.defineProperty(process.env, "NODE_ENV", {
        value: "development",
        writable: true,
      });
    });

    it("should create a test entry with default state (opened)", async () => {
      mockSaveEntry.mockResolvedValue();

      const request = new Request("http://localhost:3000/api/test", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      await expect(response.text()).resolves.toBe("Test entry added");

      expect(mockSaveEntry).toHaveBeenCalledTimes(1);
      const savedEntry = mockSaveEntry.mock.calls[0][0];
      expect(savedEntry.title).toContain("(opened)");
      expect(savedEntry.metadata.state).toBe("opened");
    });

    it("should create a test entry with state=closed", async () => {
      mockSaveEntry.mockResolvedValue();

      const request = new Request("http://localhost:3000/api/test?state=closed", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockSaveEntry).toHaveBeenCalledTimes(1);
      const savedEntry = mockSaveEntry.mock.calls[0][0];
      expect(savedEntry.title).toContain("(closed)");
      expect(savedEntry.metadata.state).toBe("closed");
    });

    it("should create a test entry with state=merged", async () => {
      mockSaveEntry.mockResolvedValue();

      const request = new Request("http://localhost:3000/api/test?state=merged", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockSaveEntry).toHaveBeenCalledTimes(1);
      const savedEntry = mockSaveEntry.mock.calls[0][0];
      expect(savedEntry.title).toContain("(merged)");
      expect(savedEntry.metadata.state).toBe("merged");
    });

    it("should create a test entry with state=released", async () => {
      mockSaveEntry.mockResolvedValue();

      const request = new Request("http://localhost:3000/api/test?state=released", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockSaveEntry).toHaveBeenCalledTimes(1);
      const savedEntry = mockSaveEntry.mock.calls[0][0];
      expect(savedEntry.title).toContain("(released)");
      expect(savedEntry.metadata.state).toBe("released");
    });

    it("should default to opened state for invalid state parameter", async () => {
      mockSaveEntry.mockResolvedValue();

      const request = new Request("http://localhost:3000/api/test?state=invalid", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockSaveEntry).toHaveBeenCalledTimes(1);
      const savedEntry = mockSaveEntry.mock.calls[0][0];
      expect(savedEntry.metadata.state).toBe("opened");
    });

    it("should create entry with markdown description", async () => {
      mockSaveEntry.mockResolvedValue();

      const request = new Request("http://localhost:3000/api/test", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockSaveEntry).toHaveBeenCalledTimes(1);
      const savedEntry = mockSaveEntry.mock.calls[0][0];
      expect(savedEntry.description).toContain("**bold text**");
      expect(savedEntry.description).toContain("*italic*");
      expect(savedEntry.description).toContain("[link text](http://example.com)");
    });

    it("should create entry with test repo metadata", async () => {
      mockSaveEntry.mockResolvedValue();

      const request = new Request("http://localhost:3000/api/test", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockSaveEntry).toHaveBeenCalledTimes(1);
      const savedEntry = mockSaveEntry.mock.calls[0][0];
      expect(savedEntry.metadata.sourceRepo).toBe("open-telemetry/test-repo");
      expect(savedEntry.metadata.url).toBe("https://github.com/open-telemetry/test-repo/pull/123");
      expect(savedEntry.metadata.author).toBe("test-user");
    });

    it("should use timestamp as entry id", async () => {
      mockSaveEntry.mockResolvedValue();
      const beforeTimestamp = Date.now();

      const request = new Request("http://localhost:3000/api/test", {
        method: "POST",
      });

      await POST(request);

      const savedEntry = mockSaveEntry.mock.calls[0][0];
      expect(savedEntry.id).toBeGreaterThanOrEqual(beforeTimestamp);
    });

    it("should return 500 when saveEntry throws an error", async () => {
      mockSaveEntry.mockRejectedValue(new Error("Store error"));

      const request = new Request("http://localhost:3000/api/test", {
        method: "POST",
      });

      const response = await POST(request);

      expect(response.status).toBe(500);
      await expect(response.text()).resolves.toBe("Error adding test entry");
    });
  });
});

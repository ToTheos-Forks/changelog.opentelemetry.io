/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChangelogEntry } from "@/types/entry";

// Mock @netlify/blobs
jest.mock("@netlify/blobs", () => ({
  getStore: jest.fn(),
}));

// Mock global fetch
global.fetch = jest.fn();

// Helper to set NODE_ENV
function setNodeEnv(env: "development" | "production") {
  Object.defineProperty(process.env, "NODE_ENV", {
    value: env,
    writable: true,
    configurable: true,
  });
}

describe("store", () => {
  const mockEntry: ChangelogEntry = {
    id: 100,
    title: "Test Entry",
    description: "Test Description",
    date: "2024-01-20T10:00:00Z",
    metadata: {
      sourceRepo: "open-telemetry/test",
      state: "merged",
      url: "https://github.com/open-telemetry/test/pull/100",
      author: "test-author",
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    setNodeEnv("development");
  });

  describe("saveEntry", () => {
    describe("development mode", () => {
      it("should save entry to in-memory store", async () => {
        jest.resetModules();
        const { saveEntry, getAllEntries } = require("./store");

        await saveEntry(mockEntry);

        const entries = await getAllEntries();
        expect(entries).toContainEqual(mockEntry);
      });

      it("should add entry to start of array", async () => {
        jest.resetModules();
        const { saveEntry, getAllEntries } = require("./store");

        const firstEntry: ChangelogEntry = {
          ...mockEntry,
          id: 101,
          title: "First Entry",
        };
        const secondEntry: ChangelogEntry = {
          ...mockEntry,
          id: 102,
          title: "Second Entry",
        };

        await saveEntry(firstEntry);
        await saveEntry(secondEntry);

        const entries = await getAllEntries();
        expect(entries[0]).toEqual(secondEntry);
        expect(entries[1]).toEqual(firstEntry);
      });

      it("should log message in development mode", async () => {
        jest.resetModules();
        const { saveEntry } = require("./store");
        const consoleSpy = jest.spyOn(console, "log").mockImplementation();

        await saveEntry(mockEntry);

        expect(consoleSpy).toHaveBeenCalledWith(
          "Development mode: saving to in-memory store",
        );
        consoleSpy.mockRestore();
      });
    });

    describe("production mode", () => {
      let mockStore: {
        setJSON: jest.Mock;
        get: jest.Mock;
        list: jest.Mock;
      };
      let saveEntry: typeof import("./store").saveEntry;

      beforeEach(() => {
        jest.resetModules();
        setNodeEnv("production");
        mockStore = {
          setJSON: jest.fn(),
          get: jest.fn(),
          list: jest.fn(),
        };
        const { getStore } = require("@netlify/blobs");
        (getStore as jest.Mock).mockReturnValue(mockStore);
        const storeModule = require("./store");
        saveEntry = storeModule.saveEntry;
      });

      it("should save entry to blob store", async () => {
        await saveEntry(mockEntry);

        expect(mockStore.setJSON).toHaveBeenCalledWith(
          mockEntry.id.toString(),
          mockEntry,
        );
      });

      it("should trigger revalidation after saving", async () => {
        process.env.NEXT_PUBLIC_BASE_URL = "http://localhost:3000";
        process.env.REVALIDATION_TOKEN = "test-token";

        await saveEntry(mockEntry);

        expect(fetch).toHaveBeenCalledWith(
          "http://localhost:3000/api/revalidate",
          {
            method: "POST",
            headers: {
              Authorization: "Bearer test-token",
            },
          },
        );
      });

      it("should use default base URL if not set", async () => {
        delete process.env.NEXT_PUBLIC_BASE_URL;
        process.env.REVALIDATION_TOKEN = "test-token";

        await saveEntry(mockEntry);

        expect(fetch).toHaveBeenCalledWith(
          "http://localhost:3000/api/revalidate",
          {
            method: "POST",
            headers: {
              Authorization: "Bearer test-token",
            },
          },
        );
      });

      it("should log warning and entry if save fails", async () => {
        const consoleWarnSpy = jest
          .spyOn(console, "warn")
          .mockImplementation(() => {});
        const consoleLogSpy = jest
          .spyOn(console, "log")
          .mockImplementation();
        mockStore.setJSON.mockRejectedValue(new Error("Store error"));

        await saveEntry(mockEntry);

        expect(consoleWarnSpy).toHaveBeenCalledWith(
          "Failed to save entry:",
          expect.any(Error),
        );
        expect(consoleLogSpy).toHaveBeenCalledWith("Would have saved:", mockEntry);

        consoleWarnSpy.mockRestore();
        consoleLogSpy.mockRestore();
      });
    });
  });

  describe("getAllEntries", () => {
    describe("development mode", () => {
      it("should return mock entries when dev store is empty", async () => {
        jest.resetModules();
        const { getAllEntries } = require("./store");

        const entries = await getAllEntries();

        expect(entries).toHaveLength(10);
        expect(entries[0].id).toBe(1);
      });

      it("should return dev store entries when not empty", async () => {
        jest.resetModules();
        const { saveEntry, getAllEntries } = require("./store");

        await saveEntry(mockEntry);
        const entries = await getAllEntries();

        expect(entries).toContainEqual(mockEntry);
      });

      it("should log message in development mode", async () => {
        jest.resetModules();
        const { getAllEntries } = require("./store");
        const consoleSpy = jest.spyOn(console, "log").mockImplementation();

        await getAllEntries();

        expect(consoleSpy).toHaveBeenCalledWith(
          "Development mode: reading from in-memory store",
        );
        consoleSpy.mockRestore();
      });
    });

    describe("production mode", () => {
      let mockStore: {
        setJSON: jest.Mock;
        get: jest.Mock;
        list: jest.Mock;
      };
      let getAllEntries: typeof import("./store").getAllEntries;

      beforeEach(() => {
        jest.resetModules();
        setNodeEnv("production");
        mockStore = {
          setJSON: jest.fn(),
          get: jest.fn(),
          list: jest.fn(),
        };
        const { getStore } = require("@netlify/blobs");
        (getStore as jest.Mock).mockReturnValue(mockStore);
        const storeModule = require("./store");
        getAllEntries = storeModule.getAllEntries;
      });

      it("should fetch entries from blob store", async () => {
        const blobEntry: ChangelogEntry = {
          ...mockEntry,
          id: 200,
        };
        mockStore.list.mockResolvedValue({
          blobs: [{ key: "200" }],
        });
        mockStore.get.mockResolvedValue(blobEntry);

        const entries = await getAllEntries();

        expect(mockStore.list).toHaveBeenCalled();
        expect(mockStore.get).toHaveBeenCalledWith("200", { type: "json" });
        expect(entries).toContainEqual(blobEntry);
      });

      it("should sort entries by date descending", async () => {
        const olderEntry: ChangelogEntry = {
          ...mockEntry,
          id: 200,
          date: "2024-01-01T10:00:00Z",
        };
        const newerEntry: ChangelogEntry = {
          ...mockEntry,
          id: 201,
          date: "2024-01-15T10:00:00Z",
        };

        mockStore.list.mockResolvedValue({
          blobs: [{ key: "200" }, { key: "201" }],
        });
        mockStore.get
          .mockResolvedValueOnce(olderEntry)
          .mockResolvedValueOnce(newerEntry);

        const entries = await getAllEntries();

        expect(entries[0].date).toBe("2024-01-15T10:00:00Z");
        expect(entries[1].date).toBe("2024-01-01T10:00:00Z");
      });

      it("should return mock entries if fetch fails", async () => {
        mockStore.list.mockRejectedValue(new Error("Fetch error"));
        const consoleSpy = jest
          .spyOn(console, "warn")
          .mockImplementation(() => {});

        const entries = await getAllEntries();

        expect(consoleSpy).toHaveBeenCalledWith(
          "Failed to get entries:",
          expect.any(Error),
        );
        expect(entries).toHaveLength(10);

        consoleSpy.mockRestore();
      });
    });
  });
});

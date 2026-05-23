/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { NextRequest } from "next/server";
import { POST } from "./route";

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
}));

describe("POST /api/revalidate", () => {
  const mockRevalidatePath = require("next/cache").revalidatePath as jest.MockedFunction<
    typeof import("next/cache").revalidatePath
  >;
  const originalConsoleError = console.error;
  const originalRevalidationToken = process.env.REVALIDATION_TOKEN;

  beforeEach(() => {
    jest.clearAllMocks();
    console.error = jest.fn();
    process.env.REVALIDATION_TOKEN = "test-token";
  });

  afterEach(() => {
    console.error = originalConsoleError;
    process.env.REVALIDATION_TOKEN = originalRevalidationToken;
  });

  it("should return 401 when authorization header is missing", async () => {
    const mockRequest = {
      headers: {
        get: jest.fn().mockReturnValue(null),
      },
    } as unknown as NextRequest;

    const response = await POST(mockRequest);

    expect(response.status).toBe(401);
    await expect(response.text()).resolves.toBe("Unauthorized");
  });

  it("should return 401 when authorization header does not match expected token", async () => {
    const mockRequest = {
      headers: {
        get: jest.fn().mockReturnValue("Bearer wrong-token"),
      },
    } as unknown as NextRequest;

    const response = await POST(mockRequest);

    expect(response.status).toBe(401);
    await expect(response.text()).resolves.toBe("Unauthorized");
  });

  it("should return 200 when authorization is valid and revalidation succeeds", async () => {
    const mockRequest = {
      headers: {
        get: jest.fn().mockReturnValue("Bearer test-token"),
      },
    } as unknown as NextRequest;

    const response = await POST(mockRequest);

    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "page");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/feed", "page");
    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toBe("Revalidated");
  });

  it("should return 500 when revalidation throws an error", async () => {
    mockRevalidatePath.mockImplementation(() => {
      throw new Error("Revalidation failed");
    });

    const mockRequest = {
      headers: {
        get: jest.fn().mockReturnValue("Bearer test-token"),
      },
    } as unknown as NextRequest;

    const response = await POST(mockRequest);

    expect(response.status).toBe(500);
    await expect(response.text()).resolves.toBe("Error revalidating: Revalidation failed");
    expect(console.error).toHaveBeenCalledWith("Revalidation error:", expect.any(Error));
  });

  it("should handle non-Error exceptions during revalidation", async () => {
    mockRevalidatePath.mockImplementation(() => {
      throw "Unknown error";
    });

    const mockRequest = {
      headers: {
        get: jest.fn().mockReturnValue("Bearer test-token"),
      },
    } as unknown as NextRequest;

    const response = await POST(mockRequest);

    expect(response.status).toBe(500);
    await expect(response.text()).resolves.toBe("Error revalidating: Unknown error");
  });
});

/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { cn } from "./utils";

describe("cn", () => {
  it("should return empty string for no arguments", () => {
    expect(cn()).toBe("");
  });

  it("should return empty string for falsy values", () => {
    expect(cn(null, undefined, false)).toBe("");
  });

  it("should merge a single class", () => {
    expect(cn("foo")).toBe("foo");
  });

  it("should merge multiple classes", () => {
    expect(cn("foo", "bar", "baz")).toBe("foo bar baz");
  });

  it("should handle arrays of classes", () => {
    expect(cn(["foo", "bar"])).toBe("foo bar");
  });

  it("should handle nested arrays of classes", () => {
    expect(cn(["foo", ["bar", "baz"]])).toBe("foo bar baz");
  });

  it("should handle objects with boolean values", () => {
    expect(cn({ foo: true, bar: false, baz: true })).toBe("foo baz");
  });

  it("should merge tailwind classes properly", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("should handle mixed input types", () => {
    expect(cn("foo", { bar: true, baz: false }, ["qux", "quux"])).toBe("foo bar qux quux");
  });

  it("should handle empty strings and falsy values mixed with classes", () => {
    expect(cn("foo", "", null, undefined, false, "bar")).toBe("foo bar");
  });
});

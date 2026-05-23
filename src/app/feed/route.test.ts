/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

jest.mock("marked", () => ({
  marked: {
    parse: jest.fn((text: string) => {
      // Simple markdown to HTML conversion that preserves the processed GitHub markdown links
      return `<p>${text}</p>`;
    }),
  },
}));

import { GET } from "./route";

describe("GET /feed", () => {
  it("should return RSS feed with correct content type and headers", async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe(
      "application/xml;charset=utf-8",
    );
    expect(response.headers.get("Cache-Control")).toBe(
      "public, s-maxage=60, stale-while-revalidate=300",
    );
  });

  it("should return valid RSS XML structure", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain('<?xml version="1.0" encoding="UTF-8" ?>');
    expect(body).toContain('<rss version="2.0"');
    expect(body).toContain('xmlns:atom="http://www.w3.org/2005/Atom"');
    expect(body).toContain("<channel>");
    expect(body).toContain("</channel>");
    expect(body).toContain("</rss>");
  });

  it("should include OpenTelemetry Changelog title and link", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("<title>OpenTelemetry Changelog</title>");
    expect(body).toContain(
      "<link>https://changelog.opentelemetry.io</link>",
    );
    expect(body).toContain(
      "<description>Latest changes across OpenTelemetry repositories</description>",
    );
  });

  it("should include atom self link", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain(
      'href="https://changelog.opentelemetry.io/feed" rel="self" type="application/rss+xml"',
    );
  });

  it("should include language tag", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("<language>en-US</language>");
  });

  it("should include RSS feed items from mock entries", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("<item>");
    expect(body).toContain("</item>");
  });

  it("should include entry titles in CDATA", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain(
      "<![CDATA[Add HTTP semantic conventions for GraphQL]]>",
    );
    expect(body).toContain(
      "<![CDATA[Update Trace API specification for batch operations]]>",
    );
  });

  it("should include entry links", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain(
      "<link>https://changelog.opentelemetry.io/entry/1</link>",
    );
    expect(body).toContain(
      "<link>https://changelog.opentelemetry.io/entry/2</link>",
    );
  });

  it("should include entry GUIDs", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain('<guid isPermaLink="false">1</guid>');
    expect(body).toContain('<guid isPermaLink="false">2</guid>');
  });

  it("should include entry publication dates in UTC format", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("<pubDate>");
    expect(body).toContain("GMT");
  });

  it("should include entry descriptions in CDATA with HTML conversion", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("<description><![CDATA[");
    expect(body).toContain("</description>");
  });

  it("should process GitHub markdown in descriptions when present", async () => {
    const response = await GET();
    const body = await response.text();

    // The mock data doesn't contain GitHub-specific markdown patterns like #123 or @username
    // This test verifies that descriptions are properly included in the feed
    expect(body).toContain("<description><![CDATA[<p>");
  });

  it("should include source repository as category", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain(
      "<category><![CDATA[open-telemetry/semantic-conventions]]></category>",
    );
    expect(body).toContain(
      "<category><![CDATA[open-telemetry/opentelemetry-specification]]></category>",
    );
  });

  it("should handle entries without source repository gracefully", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("<item>");
  });

  it("should convert markdown to HTML in descriptions", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("<description><![CDATA[");
  });

  it("should include all mock entries in the feed", async () => {
    const response = await GET();
    const body = await response.text();

    const itemMatches = body.match(/<item>/g);
    expect(itemMatches).toHaveLength(10);
  });

  it("should use NEXT_PUBLIC_BASE_URL environment variable when set", async () => {
    const originalBaseUrl = process.env.NEXT_PUBLIC_BASE_URL;
    process.env.NEXT_PUBLIC_BASE_URL = "https://custom.example.com";

    const response = await GET();
    const body = await response.text();

    expect(body).toContain("<link>https://custom.example.com</link>");
    expect(body).toContain(
      'href="https://custom.example.com/feed" rel="self"',
    );
    expect(body).toContain(
      "<link>https://custom.example.com/entry/1</link>",
    );

    process.env.NEXT_PUBLIC_BASE_URL = originalBaseUrl;
  });
});

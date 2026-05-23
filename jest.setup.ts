/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

// Polyfill scrollIntoView for Jest/jsdom environment
if (typeof Element !== "undefined" && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function () {
    // No-op for testing
  }
}

// Polyfill Request for Jest environment
if (typeof global.Request === "undefined") {
  global.Request = class Request {
    url: string;
    method: string;
    headers: Headers;

    constructor(input: string | URL, init?: RequestInit) {
      this.url = input.toString();
      this.method = init?.method ?? "GET";
      this.headers = new Headers(init?.headers);
    }
  } as typeof Request;
}

// Polyfill Response for Jest environment
if (typeof global.Response === "undefined") {
  global.Response = class Response {
    body: ReadableStream<Uint8Array> | null = null;
    headers: Headers;
    status: number;
    statusText: string;
    ok: boolean;

    constructor(
      body?: BodyInit | null,
      init?: ResponseInit,
    ) {
      this.body = body as ReadableStream<Uint8Array> | null;
      this.headers = new Headers(init?.headers);
      this.status = init?.status ?? 200;
      this.statusText = init?.statusText ?? "OK";
      this.ok = this.status >= 200 && this.status < 300;
    }

    async text(): Promise<string> {
      if (typeof this.body === "string") {
        return this.body;
      }
      if (this.body === null || this.body === undefined) {
        return "";
      }
      return String(this.body);
    }

    async json(): Promise<unknown> {
      const text = await this.text();
      return JSON.parse(text);
    }
  } as typeof Response;
}

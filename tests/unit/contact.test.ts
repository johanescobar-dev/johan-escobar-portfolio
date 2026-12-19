import { test, expect } from "vitest";
import { onRequestPost } from "../../functions/api/contact";
test("contact rejects foreign origins, invalid input and missing settings", async () => {
  const url = "https://example.org";
  async function submit(origin: string, data: object) {
    const body = JSON.stringify(data);
    return (
      await onRequestPost({
        request: new Request(url, {
          method: "POST",
          headers: {
            origin,
            "content-type": "application/json",
            "content-length": String(body.length),
          },
          body,
        }),
        env: {
          TURNSTILE_SECRET: "",
          FORMSPREE_FORM_ID: "",
        },
      })
    ).status;
  }
  expect(await submit("https://other.example", {})).toBe(403);
  expect(await submit(url, {})).toBe(400);
  expect(
    await submit(url, {
      name: "Test",
      email: "test@example.org",
      message: "Test message",
      token: "test",
    }),
  ).toBe(503);
});
import { vi, afterEach } from "vitest";
import worker from "../../functions/worker";

const origin = "https://example.org";
const settings = {
  CONTACT_LIMIT: { limit: async () => ({ success: true }) },
  TURNSTILE_SITE_KEY: "public",
  TURNSTILE_SECRET: "private",

  FORMSPREE_FORM_ID: "private",
  ASSETS: { fetch: async () => new Response() },
};
const tokenResult = {
  success: true,
  hostname: "example.org",
  action: "contact",
};
afterEach(() => vi.unstubAllGlobals());
test.each([" private\n", " https://formspree.io/f/private/ "])(
  "accept a copied form ID or endpoint and normalize the destination",
  async (value) => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(tokenResult))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetch);
    const response = await post({ ...settings, FORMSPREE_FORM_ID: value });
    expect(response.status).toBe(200);
    expect(fetch.mock.calls[1][0]).toBe("https://formspree.io/f/private");
  },
);
test.each([
  "https://example.org/f/private",
  "private?other",
  "https://formspree.io/f/../private",
])("reject unexpected destinations", async (value) => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect((await post({ ...settings, FORMSPREE_FORM_ID: value })).status).toBe(
    503,
  );
  expect(fetch).not.toHaveBeenCalled();
});
function post(env = settings, includeLength = true) {
  const body = JSON.stringify({
    name: "Test",
    email: "test@example.org",
    message: "Test message",
    token: "test",
    to: "another@example.org",
  });
  return worker.fetch(
    new Request(origin + "/api/contact", {
      method: "POST",
      body,
      headers: {
        origin,
        "content-type": "application/json",
        ...(includeLength ? { "content-length": String(body.length) } : {}),
      },
    }),
    env,
  );
}
test("only public key is visible and only when configured", async () => {
  for (const FORMSPREE_FORM_ID of ["", "private"]) {
    const response = await worker.fetch(new Request(origin + "/api/contact"), {
      ...settings,
      FORMSPREE_FORM_ID,
    });
    expect(await response.json()).toEqual({
      siteKey: FORMSPREE_FORM_ID ? "public" : null,
    });
    expect(response.headers.get("cache-control")).toBe("no-store");
  }
});
test("limits requests before external calls", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect(
    (
      await post({
        ...settings,
        CONTACT_LIMIT: { limit: async () => ({ success: false }) },
      })
    ).status,
  ).toBe(429);
  expect(fetch).not.toHaveBeenCalled();
});
test.each([
  { success: false },
  { ...tokenResult, hostname: "other.example" },
  { ...tokenResult, action: "other" },
])("reject invalid Turnstile response %o", async (data) => {
  const fetch = vi.fn().mockResolvedValue(Response.json(data));
  vi.stubGlobal("fetch", fetch);
  expect((await post()).status).toBe(403);
  expect(fetch).toHaveBeenCalledTimes(1);
});
test.each([
  [200, { ok: true }, 200],
  [200, { next: "/thanks" }, 200],
  [200, { next: "/thanks", error: "invalid" }, 502],
  [200, { next: "/thanks", errors: [{ message: "blocked" }] }, 502],
  [200, { next: "/thanks", ok: false }, 502],
  [200, {}, 502],
  [200, { ok: false }, 502],
  [429, {}, 429],
  [500, { ok: true }, 502],
] as const)(
  "confirm only an accepted delivery %o %o",
  async (code, data, expected) => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(tokenResult))
      .mockResolvedValueOnce(Response.json(data, { status: code }));
    vi.stubGlobal("fetch", fetch);
    const response = await post();
    expect(response.status).toBe(expected);
    expect(await response.json()).toMatchObject({ accepted: expected === 200 });
    expect(fetch.mock.calls[1][0]).toBe("https://formspree.io/f/private");
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      name: "Test",
      email: "test@example.org",
      message: "Test message",
      subject: "Contacto · Johan Escobar",
    });
  },
);
test("accept requests without content-length and distinguish provider errors", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json(tokenResult))
    .mockResolvedValueOnce(
      Response.json({ error: "private" }, { status: 422 }),
    );
  vi.stubGlobal("fetch", fetch);
  const response = await post(settings, false);
  expect(await response.json()).toEqual({
    accepted: false,
    code: "provider_422",
  });
  expect(fetch.mock.calls[1][1].headers.Origin).toBe(origin);
});
test("reject oversized streamed requests before verification", async () => {
  const request = new Request(origin + "/api/contact", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: "x".repeat(20001),
  });
  expect((await onRequestPost({ request, env: settings })).status).toBe(413);
});

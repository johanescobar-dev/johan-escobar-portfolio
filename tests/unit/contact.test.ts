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
          RESEND_KEY: "",
          MAIL_FROM: "",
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
import { email } from "../../src/content/site";
const origin = "https://example.org";
const settings = {
  CONTACT_LIMIT: { limit: async () => ({ success: true }) },
  TURNSTILE_SITE_KEY: "public",
  TURNSTILE_SECRET: "private",
  MAIL_FROM: "mail@example.org",
  RESEND_KEY: "private",
  ASSETS: { fetch: async () => new Response() },
};
const tokenResult = {
  success: true,
  hostname: "example.org",
  action: "contact",
};
afterEach(() => vi.unstubAllGlobals());
function post(env = settings) {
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
        "content-length": String(body.length),
      },
    }),
    env,
  );
}
test("only public key is visible and only when configured", async () => {
  for (const RESEND_KEY of ["", "private"]) {
    const response = await worker.fetch(new Request(origin + "/api/contact"), {
      ...settings,
      RESEND_KEY,
    });
    expect(await response.json()).toEqual({
      siteKey: RESEND_KEY ? "public" : null,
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
  [200, { id: "test" }, 200],
  [200, {}, 502],
  [500, { id: "test" }, 502],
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
    expect(await response.json()).toEqual({ accepted: expected === 200 });
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toMatchObject({
      to: [email],
      reply_to: "test@example.org",
      from: settings.MAIL_FROM,
    });
  },
);

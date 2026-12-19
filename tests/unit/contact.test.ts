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
          MAIL_TO: "",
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

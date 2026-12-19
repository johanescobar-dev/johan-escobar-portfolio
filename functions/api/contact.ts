import { z } from "zod";

type Env = {
  TURNSTILE_SITE_KEY?: string;
  CONTACT_LIMIT?: {
    limit: (input: { key: string }) => Promise<{ success: boolean }>;
  };
  TURNSTILE_SECRET: string;
  FORMSPREE_FORM_ID?: string;
};
export function contactConfig(env: Env) {
  const siteKey = env.TURNSTILE_SITE_KEY?.trim();
  const secret = env.TURNSTILE_SECRET?.trim();
  const formId = env.FORMSPREE_FORM_ID?.trim().match(
    /^(?:https:\/\/formspree\.io\/f\/)?([a-zA-Z0-9]{6,32})\/?$/,
  )?.[1];
  if (!env.CONTACT_LIMIT || !siteKey || !secret || !formId) return null;
  return { siteKey, secret, formId, limiter: env.CONTACT_LIMIT };
}
const schema = z.object({
  name: z.string().trim().min(2).max(90),
  email: z.email().max(254),
  message: z.string().trim().min(10).max(3000),
  token: z.string().min(1).max(2048),
});
export async function onRequestPost({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) {
  const url = new URL(request.url);
  const reply = (status: number) =>
    Response.json(
      { accepted: status === 200 },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  if (request.headers.get("origin") !== url.origin) return reply(403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reply(415);
  if (Number(request.headers.get("content-length") ?? Infinity) > 20000)
    return reply(413);
  const result = schema.safeParse(await request.json().catch(() => null));
  if (!result.success) return reply(400);
  const config = contactConfig(env);
  if (!config) return reply(503);
  const { name, email, message, token } = result.data;
  try {
    const { success } = await config.limiter.limit({
      key: request.headers.get("CF-Connecting-IP") || "unknown",
    });
    if (!success) return reply(429);
    const verification = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: config.secret,
          response: token,
        }),
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!verification.ok) return reply(502);
    const check = (await verification.json()) as {
      success: boolean;
      hostname: string;
      action: string;
    };
    if (
      !check.success ||
      check.action !== "contact" ||
      check.hostname !== url.hostname
    )
      return reply(403);
    const sent = await fetch("https://formspree.io/f/" + config.formId, {
      method: "POST",
      redirect: "error",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        message,
        subject: "Contacto · Johan Escobar",
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (sent.status === 429) return reply(429);
    if (!sent.ok) return reply(502);
    const data = (await sent.json()) as { ok?: boolean; errors?: unknown[] };
    return reply(data.ok === true && !data.errors?.length ? 200 : 502);
  } catch {
    return reply(502);
  }
}

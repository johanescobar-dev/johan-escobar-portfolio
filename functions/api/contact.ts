import { z } from "zod";
type Env = {
  TURNSTILE_SECRET: string;
  RESEND_KEY: string;
  MAIL_FROM: string;
  MAIL_TO: string;
};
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
  if (
    !env.TURNSTILE_SECRET ||
    !env.RESEND_KEY ||
    !env.MAIL_FROM ||
    !env.MAIL_TO
  )
    return reply(503);
  const { name, email, message, token } = result.data;
  try {
    const verification = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET,
          response: token,
        }),
        signal: AbortSignal.timeout(8000),
      },
    );
    const check = (await verification.json()) as {
      success: boolean;
      hostname: string;
    };
    if (!check.success || check.hostname !== url.hostname) return reply(403);
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.RESEND_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [env.MAIL_TO],
        subject: "Contacto · Johan Escobar",
        reply_to: email,
        text: [name, email, message].join("\n\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    return reply(
      sent.ok && ((await sent.json()) as { id?: string }).id ? 200 : 502,
    );
  } catch {
    return reply(502);
  }
}

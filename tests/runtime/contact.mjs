import { Miniflare, Response, convertV4MiniflareOptions } from "miniflare";
import { build } from "esbuild";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

test("the Worker reaches Formspree after verification and never forwards messages to redirects", async () => {
  const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
  const bundle = await build({
    entryPoints: [config.main],
    format: "esm",
    bundle: true,
    write: false,
  });
  const calls = [];
  let redirect = false;
  const mf = new Miniflare(
    convertV4MiniflareOptions({
      workers: [
        {
          name: "portfolio",
          modules: true,
          script: bundle.outputFiles[0].text,
          compatibilityDate: config.compatibility_date,
          ratelimits: { CONTACT_LIMIT: config.ratelimits[0] },
          bindings: {
            TURNSTILE_SITE_KEY: "test",
            TURNSTILE_SECRET: "local",
            FORMSPREE_FORM_ID: "localtest",
          },
          outboundService: async (req) => {
            calls.push(req.url);
            if (
              req.url ===
              "https://challenges.cloudflare.com/turnstile/v0/siteverify"
            )
              return Response.json({
                success: true,
                action: "contact",
                hostname: "portfolio.example",
              });
            if (req.url === "https://formspree.io/f/localtest")
              return redirect
                ? Response.redirect("https://another.example/", 307)
                : Response.json({ next: "/thanks" });
            return new Response(null, { status: 404 });
          },
        },
      ],
    }),
  );
  const submit = () =>
    mf.dispatchFetch("https://portfolio.example/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://portfolio.example",
      },
      body: JSON.stringify({
        name: "Test",
        email: "test@example.org",
        message: "Local integration test",
        token: "test",
      }),
    });
  try {
    const result = await submit();
    assert.deepEqual(calls, [
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      "https://formspree.io/f/localtest",
    ]);
    assert.equal(result.status, 200);
    assert.equal((await result.json()).accepted, true);
    redirect = true;
    const rejected = await submit();
    assert.equal(rejected.status, 502);
    assert.equal((await rejected.json()).accepted, false);
    assert.equal(calls.length, 4);
  } finally {
    await mf.dispose();
  }
});

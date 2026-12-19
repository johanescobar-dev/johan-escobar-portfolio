import { onRequestPost, contactConfig } from "./api/contact";
type Env = Parameters<typeof onRequestPost>[0]["env"] & {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
};
const worker = {
  fetch(request: Request, env: Env) {
    if (new URL(request.url).pathname !== "/api/contact")
      return env.ASSETS.fetch(request);
    if (request.method === "GET")
      return Response.json(
        { siteKey: contactConfig(env)?.siteKey ?? null },
        { headers: { "Cache-Control": "no-store" } },
      );
    if (request.method !== "POST") return new Response(null, { status: 405 });
    return onRequestPost({ request, env });
  },
};

export default worker;

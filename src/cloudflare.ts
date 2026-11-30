import worker from "./worker";
import { groupPage } from "./grupo";

// The Sites identity header is not a trusted identity on a public Worker.
export default {
  async fetch(request: Request, env: any) {
    const path = new URL(request.url).pathname;
    if ((path === "/grupo" || path === "/grupo/") && ["GET", "HEAD"].includes(request.method)) {
      return groupPage(request);
    }
    const supabase = !!(env.SUPABASE_URL && env.SUPABASE_PUBLISHABLE_KEY);
    if (!supabase && path === "/api/auth") {
      return Response.json({ admin: false, provider: "cloudflare", signed: false }, {
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (path === "/api/activate" || (!supabase && path.startsWith("/api/studio"))) {
      return Response.json({ error: "Acesso administrativo ainda não configurado." }, { status: 403 });
    }
    if (!supabase && path.startsWith("/uploads/") && !env.BUCKET) {
      return new Response("Arquivo não encontrado", { status: 404 });
    }
    const headers = new Headers(request.headers);
    headers.delete("oai-authenticated-user-id");
    return worker.fetch(new Request(request, { headers }), env);
  },
};

import { content, ensure, isSB, sb, admin, tokenOf, tables } from "./store";
import { safeURL, slugOK } from "./data";
import assets from "../.generated/assets.json";
const json = (v: any, s = 200) =>
  Response.json(v, { status: s, headers: { "Cache-Control": "no-store" } });
const esc = (s: any) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const events = [
  "page_view",
  "view_collection",
  "click_shopee_collection",
  "view_home_club",
  "click_whatsapp",
  "popup_view",
  "popup_close",
  "popup_whatsapp_click",
];
async function handle(r: Request, e: any) {
  const u = new URL(r.url),
    p = u.pathname,
    token = tokenOf(r);
  if (assets[p]) {
    const a = assets[p];
    return new Response(
      Uint8Array.from(atob(a.data), (c) => c.charCodeAt(0)),
      {
        headers: {
          "Content-Type": a.type,
          "Cache-Control": "public, max-age=3600",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  }
  if (r.method !== "GET" && r.headers.get("Origin") !== u.origin)
    return json({ error: "Origem inválida." }, 403);
  if (p === "/api/login" && r.method === "POST" && isSB(e)) {
    try {
      let { email, password } = await r.json();
      const x = await (
        await sb(e, "/auth/v1/token?grant_type=password", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        })
      ).json();
      return new Response("{}", {
        headers: {
          "Set-Cookie":
            "soul_access=" +
            x.access_token +
            "; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=" +
            x.expires_in,
        },
      });
    } catch {
      return json({ error: "Não foi possível autenticar." }, 401);
    }
  }
  if (p === "/api/logout")
    return new Response("{}", {
      headers: {
        "Set-Cookie":
          "soul_access=; Max-Age=0; HttpOnly; Secure; SameSite=Strict; Path=/",
      },
    });
  if (p === "/api/activate" && r.method === "POST" && !isSB(e)) {
    const id = r.headers.get("oai-authenticated-user-id"),
      b = await r.json();
    if (!id || !e.STUDIO_ACTIVATION || b.code !== e.STUDIO_ACTIVATION)
      return json({ error: "Convite inválido." }, 403);
    await e.DB.prepare(
      "INSERT OR IGNORE INTO admin_users (id) SELECT ? WHERE NOT EXISTS(SELECT 1 FROM admin_users)",
    )
      .bind(id)
      .run();
    return json({ ok: await admin(r, e) });
  }
  if (p === "/api/auth")
    return json({
      admin: await admin(r, e),
      provider: isSB(e) ? "supabase" : "sites",
      signed: !!r.headers.get("oai-authenticated-user-id"),
    });
  if (p.startsWith("/api/studio")) {
    if (!(await admin(r, e))) return json({ error: "Acesso restrito." }, 403);
    if (p === "/api/studio/content") return json(await content(e, true, token));
    if (p === "/api/studio/upload" && r.method === "POST") {
      const type = (r.headers.get("Content-Type") || "").split(";")[0],
        ext = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
          "image/gif": "gif",
          "video/mp4": "mp4",
          "video/webm": "webm",
        }[type];
      if (!ext || Number(r.headers.get("Content-Length")) > 20971520)
        return json(
          { error: "Use uma imagem, GIF ou vídeo de até 20 MB." },
          400,
        );
      const data = await r.arrayBuffer();
      if (data.byteLength > 20971520)
        return json({ error: "Arquivo muito grande." }, 400);
      const key = crypto.randomUUID() + "." + ext;
      if (isSB(e))
        await sb(
          e,
          "/storage/v1/object/soul-media/" + key,
          { method: "POST", headers: { "Content-Type": type }, body: data },
          token,
        );
      else
        await e.BUCKET.put(key, data, { httpMetadata: { contentType: type } });
      return json({ url: "/uploads/" + key });
    }
    if (p === "/api/studio/stats") {
      let period = Math.min(
          365,
          Math.max(1, Number(u.searchParams.get("days")) || 30),
        ),
        start = new Date(Date.now() - period * 86400000).toISOString(),
        col = u.searchParams.get("collection") || "";
      let rows: any[] = [];
      if (isSB(e)) {
        for (let offset = 0; ; offset += 1000) {
          let chunk = await (
            await sb(
              e,
              "/rest/v1/analytics_events?select=*&created=gte." +
                encodeURIComponent(start) +
                (col ? "&collection=eq." + encodeURIComponent(col) : "") +
                "&order=created,id&limit=1000&offset=" +
                offset,
              {},
              token,
            )
          ).json();
          rows.push(...chunk);
          if (chunk.length < 1000) break;
        }
      } else
        rows = (
          await e.DB.prepare(
            "SELECT * FROM analytics_events WHERE created>=? AND (?='' OR collection=?) ORDER BY created",
          )
            .bind(start, col, col)
            .all()
        ).results;
      let by = (k: string) =>
        Object.fromEntries(
          [...new Set(rows.map((x) => x[k]))]
            .filter(Boolean)
            .map((v) => [v, rows.filter((x) => x[k] === v).length]),
        );
      const counts = by("event"),
        pages = rows.filter((x) => x.event === "page_view");
      const visits = (k: string) =>
        Object.fromEntries(
          [...new Set(pages.map((x) => x[k]))]
            .filter(Boolean)
            .map((v) => [
              v,
              new Set(pages.filter((x) => x[k] === v).map((x) => x.visitor))
                .size,
            ]),
        );
      return json({
        visitors: new Set(rows.map((x) => x.visitor)).size,
        counts,
        sources: visits("source"),
        devices: visits("device"),
        campaigns: visits("campaign"),
        campaignClicks: Object.fromEntries([...new Set(rows.map(x=>x.campaign).filter(Boolean))].map(k=>[k,{shop:rows.filter(x=>x.campaign===k&&x.event==="click_shopee_collection").length,whatsapp:rows.filter(x=>x.campaign===k&&x.event==="click_whatsapp").length}])) ,
        daily: Object.fromEntries(
          [...new Set(rows.map((x) => x.created.slice(0, 10)))].map((d) => [
            d,
            new Set(
              rows.filter((x) => x.created.startsWith(d)).map((x) => x.visitor),
            ).size,
          ]),
        ),
        collections: [
          ...new Set(rows.map((x) => x.collection).filter(Boolean)),
        ].map((id) => ({
          id,
          views: rows.filter(
            (x) => x.collection === id && x.event === "view_collection",
          ).length,
          clicks: rows.filter(
            (x) => x.collection === id && x.event === "click_shopee_collection",
          ).length,
        })),
      });
    }
    const t = p.split("/").pop()!;
    if (!tables.includes(t) || !["POST", "DELETE"].includes(r.method))
      return json({}, 404);
    const v: any = await r.json();
    if (
      !/^[a-zA-Z0-9_-]{1,100}$/.test(v.id) ||
      JSON.stringify(v).length > 90000
    )
      return json({ error: "Registro inválido." }, 400);
    if (
      r.method === "DELETE" &&
      ["site_settings", "popup_settings"].includes(t)
    )
      return json({}, 400);
    if (r.method === "POST") {
      if (
        t === "collections" &&
        (!v.name?.trim() || !slugOK(v.slug) || !safeURL(v.url, "shop"))
      )
        return json(
          { error: "Confira o nome, o slug e a URL da Shopee." },
          400,
        );
      for (const k of [
        "image",
        "mobile",
        "link",
        "whatsapp",
        "instagram",
        "logo",
        "video",
        "shareImage",
        "clubImage",
        "url",
      ])
        if (v[k] && !safeURL(v[k]))
          return json({ error: "Endereço inválido em " + k }, 400);
      if (v.photos && v.photos.split("\n").some((x) => !safeURL(x.trim())))
        return json({ error: "Foto inválida." }, 400);
      if (["collection_products", "collection_media"].includes(t) && !v.parent)
        return json({ error: "Selecione a coleção." }, 400);
    }
    if (isSB(e)) {
      if (r.method === "DELETE")
        await sb(
          e,
          "/rest/v1/" + t + "?id=eq." + v.id,
          { method: "DELETE" },
          token,
        );
      else
        await sb(
          e,
          "/rest/v1/" + t,
          {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates" },
            body: JSON.stringify({ id: v.id, data: v }),
          },
          token,
        );
    } else if (r.method === "DELETE") {
      const q = [e.DB.prepare("DELETE FROM " + t + " WHERE id=?").bind(v.id)];
      if (t === "collections")
        for (const ct of ["collection_products", "collection_media"])
          q.push(
            e.DB.prepare(
              "DELETE FROM " + ct + " WHERE json_extract(data,'$.parent')=?",
            ).bind(v.id),
          );
      await e.DB.batch(q);
    } else
      await e.DB.prepare(
        "INSERT INTO " +
          t +
          " (id,data) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",
      )
        .bind(v.id, JSON.stringify(v))
        .run();
    return json({ ok: true });
  }
  if (p === "/api/event" && r.method === "POST") {
    const b = await r.json();
    if (
      b.consent !== true ||
      !events.includes(b.event) ||
      !/^[\da-f-]{36}$/.test(b.visitor)
    )
      return json({}, 400);
    const fields = [
        "id",
        "created",
        "event",
        "visitor",
        "collection",
        "source",
        "campaign",
        "device",
      ],
      vals = [
        crypto.randomUUID(),
        new Date().toISOString(),
        b.event,
        b.visitor,
        ...["collection", "source", "campaign", "device"].map((k) =>
          String(b[k] || "").slice(0, 160),
        ),
      ];
    if (isSB(e))
      await sb(e, "/rest/v1/analytics_events", {
        method: "POST",
        body: JSON.stringify(
          Object.fromEntries(fields.map((k, i) => [k, vals[i]])),
        ),
      });
    else
      await e.DB.prepare(
        "INSERT INTO analytics_events (" +
          fields.join(",") +
          ") VALUES (?,?,?,?,?,?,?,?)",
      )
        .bind(...vals)
        .run();
    return json({ ok: true });
  }
  if (p.startsWith("/uploads/")) {
    const key = p.slice(9);
    if (!/^[\w-]+\.(png|webp|gif|jpg|mp4|webm)$/.test(key))
      return new Response(null, { status: 404 });
    const privateRead = await admin(r, e);
    if (!privateRead && !JSON.stringify(await content(e)).includes(p))
      return new Response(null, { status: 404 });
    if (isSB(e)) {
      const res = await sb(
        e,
        "/storage/v1/object/authenticated/soul-media/" + key,
        {},
        privateRead ? token : "",
      );
      return new Response(res.body, {
        headers: {
          "Content-Type":
            res.headers.get("content-type") || "application/octet-stream",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    const f = await e.BUCKET.get(key);
    return f
      ? new Response(f.body, {
          headers: {
            "Content-Type": f.httpMetadata.contentType,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, no-cache",
          },
        })
      : new Response(null, { status: 404 });
  }
  if (p === "/robots.txt")
    return new Response(
      "User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: " +
        u.origin +
        "/sitemap.xml",
    );
  const c = await content(e),
    s = c.site_settings[0],
    col = c.collections.find((x) => p === "/colecoes/" + x.slug),
    paths = [
      "/",
      "/home-club",
      "/inspiracoes",
      "/nossa-essencia",
      "/privacidade",
      "/termos",
      "/afiliados",
      ...c.collections.map((x) => "/colecoes/" + x.slug),
    ];
  if (p === "/sitemap.xml")
    return new Response(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        paths
          .map((x) => "<url><loc>" + esc(u.origin + x) + "</loc></url>")
          .join("") +
        "</urlset>",
      { headers: { "Content-Type": "application/xml" } },
    );
  const status = paths.includes(p) || p === "/admin" ? 200 : 404;
  const label = {
    "/home-club": "Home Club",
    "/inspiracoes": "Inspirações",
    "/nossa-essencia": "Nossa essência",
    "/admin": "Soul Studio",
    "/privacidade": "Política de privacidade",
    "/termos": "Termos de uso",
    "/afiliados": "Links de afiliados",
  }[p];
  const title =
      col?.seoTitle ||
      (col?.name || label
        ? (col?.name || label) + " | Soul & Co."
        : s.seoTitle),
    desc =
      col?.seoDescription ||
      col?.description ||
      (p === "/home-club" ? s.clubText : s.seoDescription),
    img = new URL(
      col?.shareImage || col?.image || s.shareImage || "/images/woven.webp",
      u.origin,
    ).href;
  return new Response(
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      esc(title) +
      '</title><meta name="description" content="' +
      esc(desc) +
      '"><meta property="og:title" content="' +
      esc(title) +
      '"><meta property="og:description" content="' +
      esc(desc) +
      '"><meta property="og:type" content="website"><meta property="og:image" content="' +
      esc(img) +
      '"><meta property="og:url" content="' +
      esc(u.origin + p) +
      '"><link rel="canonical" href="' +
      esc(u.origin + p) +
      '"><meta name="google-site-verification" content="' +
      esc(s.searchConsole) +
      '"><link rel="stylesheet" href="/style.css"></head><body><div id="root"></div><script id="initial" type="application/json">' +
      JSON.stringify(c).replace(/</g, "\\u003c") +
      '</script><script src="/app.js" defer></script></body></html>',
    {
      status,
      headers: {
        "Content-Type": "text/html;charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
export default {
  async fetch(r, e) {
    try {
      return await handle(r, e);
    } catch (error) {
      console.error("Soul Studio", String(error));
      return json(
        {
          error:
            "Não foi possível concluir. Verifique a conexão e os dados informados.",
        },
        500,
      );
    }
  },
};

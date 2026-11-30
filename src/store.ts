import { seed } from "./data";
export const tables = Object.keys(seed);
export const isSB = (e: any) =>
  !!(e.SUPABASE_URL && e.SUPABASE_PUBLISHABLE_KEY);
export async function sb(e: any, path: string, init: any = {}, token = "") {
  const r = await fetch(e.SUPABASE_URL.replace(/\/$/, "") + path, {
    ...init,
    headers: {
      apikey: e.SUPABASE_PUBLISHABLE_KEY,
      ...(token ? { Authorization: "Bearer " + token } : {}),
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  if (!r.ok) throw new Error("Supabase " + r.status);
  return r;
}
export const tokenOf = (r: Request) =>
  r.headers.get("cookie")?.match(/(?:^|; )soul_access=([^;]+)/)?.[1] || "";
export async function admin(r: Request, e: any) {
  if (isSB(e)) {
    const token = tokenOf(r);
    if (!token) return false;
    try {
      return (
        (await (
          await sb(
            e,
            "/rest/v1/rpc/is_soul_admin",
            { method: "POST", body: "{}" },
            token,
          )
        ).json()) === true
      );
    } catch {
      return false;
    }
  }
  const id = r.headers.get("oai-authenticated-user-id");
  return !!(
    id &&
    (await e.DB.prepare("SELECT id FROM admin_users WHERE id=?")
      .bind(id)
      .first())
  );
}
export async function ensure(e: any) {
  if (isSB(e)) return;
  if (await e.DB.prepare("SELECT id FROM initialization WHERE id='catalog-20261129'").first())
    return;
  const stmts = [];
  for (const [t, rows] of Object.entries(seed))
    for (const row of rows)
      stmts.push(
        e.DB.prepare(
          "INSERT OR IGNORE INTO " +
            t +
            " (id,data) SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM initialization)",
        ).bind(row.id, JSON.stringify(row)),
      );
  stmts.push(
    e.DB.prepare("INSERT OR IGNORE INTO initialization VALUES ('v1')"),
  );
  for (const collection of seed.collections) {
    stmts.push(e.DB.prepare(
      "UPDATE collections SET data=json_set(data, '$.url', ?) WHERE id=? AND NOT EXISTS(SELECT 1 FROM initialization WHERE id='storefront-links-v1')"
    ).bind(collection.url, collection.id));
  }
  stmts.push(e.DB.prepare("INSERT OR IGNORE INTO initialization VALUES ('storefront-links-v1')"));
  stmts.push(
    e.DB.prepare("UPDATE collections SET data=json_set(data, '$.image', ?) WHERE id='luz' AND NOT EXISTS(SELECT 1 FROM initialization WHERE id='pendentes-cover-v1')")
      .bind("/images/pendentes-luz-e-alma.webp"),
    e.DB.prepare("INSERT OR IGNORE INTO initialization VALUES ('pendentes-cover-v1')")
  );
  stmts.push(
    e.DB.prepare("UPDATE banners SET data=json_set(data, '$.image', ?, '$.mobile', ?) WHERE id='coastal' AND NOT EXISTS(SELECT 1 FROM initialization WHERE id='triptico-banner-v1')")
      .bind("/images/triptico-kombi.webp", "/images/triptico-kombi.webp"),
    e.DB.prepare("INSERT OR IGNORE INTO initialization VALUES ('triptico-banner-v1')")
  );
  for (const [table, rows] of [["collections", seed.collections.slice(3)], ["collection_products", seed.collection_products.filter(p => "url" in p)]] as const) {
    for (const row of rows) stmts.push(e.DB.prepare("INSERT OR IGNORE INTO " + table + " (id,data) VALUES (?,?)").bind(row.id, JSON.stringify(row)));
  }
  stmts.push(e.DB.prepare("INSERT OR IGNORE INTO initialization VALUES ('catalog-20261129')"));
  await e.DB.batch(stmts);
}
export async function content(e: any, all = false, token = "") {
  await ensure(e);
  const arrays = isSB(e)
    ? await Promise.all(
        tables.map(async (t) =>
          (
            await (
              await sb(e, "/rest/v1/" + t + "?select=data", {}, token)
            ).json()
          ).map((x) => x.data),
        ),
      )
    : (
        await e.DB.batch(
          tables.map((t) => e.DB.prepare("SELECT data FROM " + t)),
        )
      ).map((x) => x.results.map((y) => JSON.parse(y.data)));
  const obj: any = {};
  tables.forEach(
    (t, i) =>
      (obj[t] = arrays[i]
        .filter((x) => all || x.published !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0))),
  );
  if (!all) {
    const ids = new Set(obj.collections.map((x) => x.id));
    for (const t of ["collection_media", "collection_products"])
      obj[t] = obj[t].filter((x) => ids.has(x.parent));
  }
  return obj;
}

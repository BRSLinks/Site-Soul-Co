import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import { pathToFileURL } from "node:url";
fs.mkdirSync(".generated", { recursive: true });
fs.mkdirSync("dist/server", { recursive: true });
fs.mkdirSync("dist/.openai", { recursive: true });
await build({
  entryPoints: ["src/app.tsx"],
  bundle: true,
  minify: true,
  outfile: ".generated/app.js",
  define: { "process.env.NODE_ENV": '"production"' },
});
execFileSync(
  process.execPath,
  [
    "node_modules/tailwindcss/lib/cli.js",
    "-i",
    "src/style.css",
    "-o",
    ".generated/style.css",
    "--content",
    "src/*.tsx",
    "--minify",
  ],
  { stdio: "inherit" },
);
const assets = {};
function add(key, file, type) {
  assets[key] = { type, data: fs.readFileSync(file).toString("base64") };
}
add("/app.js", ".generated/app.js", "text/javascript;charset=utf-8");
add("/style.css", ".generated/style.css", "text/css;charset=utf-8");
for (const [name, font, it] of [
  ["serif", "cormorant-garamond", "normal"],
  ["italic", "cormorant-garamond", "italic"],
  ["sans", "inter", "normal"],
])
  add(
    "/fonts/" + name + ".woff2",
    "node_modules/@fontsource/" +
      font +
      "/files/" +
      font +
      "-latin-400-" +
      it +
      ".woff2",
    "font/woff2",
  );
for (const f of fs.readdirSync("public/images"))
  add("/images/" + f, "public/images/" + f, "image/webp");
fs.writeFileSync(".generated/assets.json", JSON.stringify(assets));
await build({
  entryPoints: ["src/worker.ts"],
  outfile: "dist/server/index.js",
  platform: "browser",
  format: "esm",
  bundle: true,
  minify: true,
});
fs.copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
await build({
  entryPoints: ["src/data.ts"],
  outfile: ".generated/data.mjs",
  format: "esm",
  bundle: true,
});
const { seed } = await import(
  pathToFileURL(process.cwd() + "/.generated/data.mjs")
);
const tables = Object.keys(seed);
const d1 = [
  ...tables.map(
    (t) =>
      "CREATE TABLE " +
      t +
      " (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);",
  ),
  "CREATE UNIQUE INDEX collection_slug ON collections(json_extract(data,'$.slug'));",
  "CREATE TABLE initialization (id TEXT PRIMARY KEY);",
  "CREATE TABLE admin_users (id TEXT PRIMARY KEY NOT NULL);",
  "CREATE TABLE analytics_events (id TEXT PRIMARY KEY, created TEXT NOT NULL, event TEXT NOT NULL, visitor TEXT NOT NULL, collection TEXT, source TEXT, campaign TEXT, device TEXT);",
  "CREATE INDEX event_time ON analytics_events(created);",
];
fs.writeFileSync(
  "drizzle/0000_soul.sql",
  d1.join("\n--> statement-breakpoint\n") + "\n",
);
fs.writeFileSync(
  "drizzle/meta/_journal.json",
  JSON.stringify(
    {
      version: "7",
      dialect: "sqlite",
      entries: [
        {
          idx: 0,
          version: "6",
          when: 1795800000000,
          tag: "0000_soul",
          breakpoints: true,
        },
      ],
    },
    null,
    2,
  ),
);
const quote = (x) => "'" + String(x).replaceAll("'", "''") + "'";
const sql = [
  "BEGIN;",
  "CREATE TABLE public.admin_users (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE);",
  "ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;",
  "CREATE FUNCTION public.is_soul_admin() RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.admin_users WHERE id=auth.uid()) $$;",
  "REVOKE ALL ON public.admin_users FROM anon,authenticated;",
];
for (const t of tables) {
  sql.push(
    "CREATE TABLE public." +
      t +
      " (id text PRIMARY KEY,data jsonb NOT NULL CHECK (data->>'id'=id));",
    "ALTER TABLE public." + t + " ENABLE ROW LEVEL SECURITY;",
    "GRANT SELECT ON public." + t + " TO anon,authenticated;",
    "GRANT INSERT, UPDATE, DELETE ON public." + t + " TO authenticated;",
  );
  const rule = ["site_settings", "popup_settings"].includes(t)
    ? "true"
    : "coalesce((data->>'published')::boolean,false)" +
      (t.startsWith("collection_")
        ? " AND EXISTS(SELECT 1 FROM public.collections c WHERE c.id=" +
          t +
          ".data->>'parent' AND (c.data->>'published')::boolean)"
        : "");
  sql.push(
    "CREATE POLICY published_read ON public." +
      t +
      " FOR SELECT USING (" +
      rule +
      " OR public.is_soul_admin());",
    "CREATE POLICY admin_write ON public." +
      t +
      " FOR ALL TO authenticated USING (public.is_soul_admin()) WITH CHECK(public.is_soul_admin());",
  );
  for (const row of seed[t])
    sql.push(
      "INSERT INTO public." +
        t +
        " VALUES (" +
        quote(row.id) +
        "," +
        quote(JSON.stringify(row)) +
        "::jsonb);",
    );
}
sql.push(
  "CREATE UNIQUE INDEX collection_slug ON public.collections ((data->>'slug'));",
  "CREATE FUNCTION public.soul_delete_children() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN DELETE FROM collection_products WHERE data->>'parent'=OLD.id; DELETE FROM collection_media WHERE data->>'parent'=OLD.id; RETURN OLD; END $$;",
  "CREATE TRIGGER remove_children AFTER DELETE ON public.collections FOR EACH ROW EXECUTE FUNCTION public.soul_delete_children();",
  "CREATE TABLE public.analytics_events(id uuid PRIMARY KEY, created timestamptz NOT NULL, event text NOT NULL,visitor uuid NOT NULL,collection text,source text,campaign text,device text);",
  "CREATE INDEX event_time ON public.analytics_events(created);",
  "ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;",
  "GRANT INSERT ON public.analytics_events TO anon,authenticated;",
  "GRANT SELECT ON public.analytics_events TO authenticated;",
  "CREATE POLICY event_write ON public.analytics_events FOR INSERT WITH CHECK (event IN ('page_view','view_collection','view_home_club','click_whatsapp','click_shopee_collection','popup_view','popup_close','popup_whatsapp_click') AND created BETWEEN now()-interval '5 minutes' AND now()+interval '5 minutes');",
  "CREATE POLICY admin_read ON public.analytics_events FOR SELECT TO authenticated USING(public.is_soul_admin());",
  "INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types) VALUES('soul-media','soul-media',false,20971520,ARRAY['image/webp','image/jpeg','image/png','image/gif','video/mp4','video/webm']);",
  "CREATE POLICY soul_upload ON storage.objects FOR INSERT TO authenticated WITH CHECK(bucket_id='soul-media' AND public.is_soul_admin());",
  "CREATE POLICY soul_read ON storage.objects FOR SELECT USING(bucket_id='soul-media' AND (public.is_soul_admin() OR " +
    tables
      .map(
        (t) =>
          "EXISTS(SELECT 1 FROM public." +
          t +
          " a WHERE strpos(a.data::text,'/uploads/'||storage.objects.name)>0)",
      )
      .join(" OR ") +
    "));",
  "COMMIT;",
);
fs.writeFileSync("supabase/001_soul.sql", sql.join("\n"));

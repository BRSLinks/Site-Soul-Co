import React, { useState, useEffect } from "react";
import { Detail, Icon } from "./app";
import { seed } from "./data";
const lists = {
  collections: "Coleções",
  collection_products: "Produtos",
  collection_media: "Galerias",
  banners: "Banners",
  site_settings: "Marca e site",
  popup_settings: "Boas-vindas",
};
const labels = {
  layout: "Composição da galeria",
  name: "Nome",
  slug: "Slug",
  description: "Descrição",
  style: "Estilos de decoração",
  image: "Fotografia principal",
  mobile: "Imagem para celular",
  alt: "Texto alternativo",
  photos: "Fotografias adicionais",
  video: "Vídeo",
  color: "Cor da coleção",
  featured: "Destacar na página inicial",
  published: "Publicado",
  url: "URL da vitrine na Shopee",
  button: "Texto do botão",
  order: "Ordem de exibição",
  seoTitle: "Título SEO",
  seoDescription: "Descrição SEO",
  shareImage: "Imagem de compartilhamento",
  parent: "Coleção",
  title: "Título",
  subtitle: "Subtítulo",
  caption: "Legenda",
  subcaption: "Categoria da legenda",
  overlay: "Exibir texto sobreposto na foto",
  link: "Destino do botão",
  logo: "Logotipo",
  slogan: "Slogan",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  ivory: "Marfim",
  sand: "Areia",
  blue: "Azul",
  olive: "Oliva",
  ink: "Marrom",
  white: "Branco",
  auto: "Carrossel automático",
  ga: "ID do Google Analytics 4",
  pixel: "ID do Meta Pixel",
  searchConsole: "Verificação do Search Console",
  essence: "Nossa essência",
  footer: "Texto de rodapé",
  clubTitle: "Título do Home Club",
  clubText: "Descrição do Home Club",
  clubImage: "Foto do Home Club",
  enabled: "Ativar convite",
  delay: "Aguardar antes de exibir (segundos)",
  frequency: "Frequência",
};
const mediaFields = [
  "image",
  "logo",
  "clubImage",
  "shareImage",
  "mobile",
  "photos",
  "video",
];
const mediaBlank = {
  id: "",
  parent: "",
  name: "",
  description: "",
  image: "",
  photos: "",
  video: "",
  alt: "",
  order: 1,
  published: true,
};
async function call(path: string, method = "GET", body?: any) {
  const r = await fetch("/api/" + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const v = await r.json();
  if (!r.ok) throw Error(v.error || "Não foi possível concluir a operação.");
  return v;
}
async function sendFile(f: File) {
  if (f.size > 20 * 1024 * 1024)
    throw Error("O limite por arquivo é de 20 MB.");
  let file: Blob = f;
  if (
    ["image/jpeg", "image/png", "image/webp"].includes(f.type) &&
    f.size > 400000
  ) {
    const bmp = await createImageBitmap(f),
      scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)),
      can = document.createElement("canvas");
    can.width = bmp.width * scale;
    can.height = bmp.height * scale;
    can.getContext("2d")!.drawImage(bmp, 0, 0, can.width, can.height);
    file = await new Promise((done) =>
      can.toBlob((b) => done(b || f), "image/webp", 0.86),
    );
    bmp.close();
  }
  const r = await fetch("/api/studio/upload", {
    method: "POST",
    body: file,
    headers: { "Content-Type": file.type },
  });
  const v = await r.json();
  if (!r.ok) throw Error(v.error);
  return v.url;
}
function Metrics({ data }: any) {
  const [days, setDays] = useState("30"),
    [col, setCol] = useState(""),
    [stats, setStats] = useState<any>(),
    [err, setErr] = useState("");
  useEffect(() => {
    let alive = true;
    setStats(undefined);
    setErr("");
    call("studio/stats?days=" + days + "&collection=" + col)
      .then((x) => alive && setStats(x))
      .catch((e) => alive && setErr(e.message));
    return () => {
      alive = false;
    };
  }, [days, col]);
  const pct = (n, d) =>
    d
      ? new Intl.NumberFormat("pt-BR", {
          style: "percent",
          maximumFractionDigits: 1,
        }).format(n / d)
      : "—";
  return (
    <>
      <h1>Desempenho</h1>
      <p>Métricas de navegação dos visitantes que autorizaram a medição.</p>
      <div className="filters">
        <label>
          Período
          <select value={days} onChange={(e) => setDays(e.target.value)}>
            {[7, 30, 90, 365].map((x) => (
              <option key={x} value={x}>
                {x} dias
              </option>
            ))}
          </select>
        </label>
        <label>
          Coleção
          <select value={col} onChange={(e) => setCol(e.target.value)}>
            <option value="">Todas as coleções</option>
            {data.collections.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {err ||
        (!stats ? (
          "Carregando…"
        ) : (
          <>
            <div className="metrics">
              {Object.entries({
                "Visitantes únicos": stats.visitors,
                "Cliques na Shopee": stats.counts.click_shopee_collection || 0,
                "Cliques no convite do WhatsApp":
                  stats.counts.click_whatsapp || 0,
                "Taxa de cliques no pop-up": pct(
                  stats.counts.popup_whatsapp_click || 0,
                  stats.counts.popup_view || 0,
                ),
              }).map(([k, v]) => (
                <div key={k}>
                  <small>{k}</small>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
            <h3>Desempenho por coleção</h3>
            <table>
              <thead>
                <tr>
                  {["Coleção", "Visualizações", "Cliques", "CTR"].map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.collections
                  .filter((c) => !col || col === c.id)
                  .map((c) => {
                    const v = stats.collections.find((x) => x.id === c.id) || {
                      views: 0,
                      clicks: 0,
                    };
                    return (
                      <tr key={c.id}>
                        <td>{c.name}</td>
                        <td>{v.views}</td>
                        <td>{v.clicks}</td>
                        <td>{pct(v.clicks, v.views)}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
            {[
              ["daily", "Visitantes por dia"],
              ["sources", "Origem dos visitantes"],
              ["campaigns", "Campanhas UTM"],
              ["devices", "Dispositivos"],
            ].map(([key, name]) => (
              <div key={key}>
                <h3>{name}</h3>
                {Object.entries(stats[key]).length ? (
                  Object.entries(stats[key]).map(([n, v]) => (
                    <p key={n}>
                      {n} · {String(v)} visitante(s){key==="campaigns" && " · "+(stats.campaignClicks[n]?.shop||0)+" cliques na Shopee · "+(stats.campaignClicks[n]?.whatsapp||0)+" no WhatsApp"}
                    </p>
                  ))
                ) : (
                  <p>Sem visitas registradas no período.</p>
                )}
              </div>
            ))}
          </>
        ))}
    </>
  );
}
function Editor({ table, row, data, save, remove }: any) {
  const [v, set] = useState({ ...row }),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState(""),
    [preview, show] = useState(false),
    [confirm, ask] = useState(false);
  const upd = (k, x) => set((old) => ({ ...old, [k]: x }));
  async function action(fn) {
    setBusy(true);
    setMsg("");
    try {
      await fn();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }
  const fields = Object.keys(v).filter((k) => k !== "id");
  return (
    <form
      className="editor"
      onSubmit={(e) => {
        e.preventDefault();
        action(() => save(v));
      }}
    >
      <div className="fields">
        {fields.map((k) => (
          <label
            key={k}
            className={typeof v[k] === "boolean" ? "checkbox" : ""}
          >
            {labels[k] || k}
            {typeof v[k] === "boolean" ? (
              <input
                type="checkbox"
                checked={v[k]}
                onChange={(e) => upd(k, e.target.checked)}
              />
            ) : k === "layout" ? (
              <select value={v[k]} onChange={(e) => upd(k, e.target.value)}>
                {Object.entries({
                  grid: "Três fotografias por linha",
                  duo: "Duas fotografias por linha",
                  single: "Fotografia ampla",
                  slider: "Carrossel horizontal",
                }).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            ) : k === "parent" ? (
              <select
                required
                value={v[k]}
                onChange={(e) => upd(k, e.target.value)}
              >
                <option value="">Selecione</option>
                {data.collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : k === "frequency" ? (
              <select value={v[k]} onChange={(e) => upd(k, e.target.value)}>
                <option value="session">Uma vez por sessão</option>
                <option value="once">Uma vez por navegador</option>
              </select>
            ) : [
                "description",
                "essence",
                "footer",
                "clubText",
                "photos",
                "seoDescription",
              ].includes(k) ? (
              <textarea
                rows={k === "essence" ? 7 : 3}
                value={v[k]}
                onChange={(e) => upd(k, e.target.value)}
              />
            ) : (
              <input
                type={
                  typeof v[k] === "number"
                    ? "number"
                    : [
                          "ivory",
                          "sand",
                          "blue",
                          "olive",
                          "ink",
                          "white",
                          "color",
                        ].includes(k)
                      ? "color"
                      : "text"
                }
                value={v[k]}
                required={["slug", "name"].includes(k)}
                onChange={(e) =>
                  upd(
                    k,
                    typeof v[k] === "number"
                      ? Number(e.target.value)
                      : e.target.value,
                  )
                }
              />
            )}
            {mediaFields.includes(k) && (
              <input
                aria-label={"Enviar " + labels[k]}
                type="file"
                accept={
                  k === "video"
                    ? "video/mp4,video/webm"
                    : "image/png,image/webp,image/gif,image/jpeg"
                }
                multiple={k === "photos"}
                disabled={busy}
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  if (files.length)
                    action(async () => {
                      const paths = [];
                      for (const f of files) paths.push(await sendFile(f));
                      upd(
                        k,
                        k === "photos"
                          ? [v[k], ...paths].filter(Boolean).join("\n")
                          : paths[0],
                      );
                    });
                }}
              />
            )}
          </label>
        ))}
      </div>
      <div className="formactions">
        <button disabled={busy} className="btn">
          {busy ? "Aguarde…" : "Salvar alterações"}
        </button>
        {table === "collections" && (
          <button
            className="under"
            type="button"
            onClick={() => show(!preview)}
          >
            Prévia da coleção
          </button>
        )}
        {!["site_settings", "popup_settings"].includes(table) &&
          data[table].some((x) => x.id === row.id) && (
            <button className="under" type="button" onClick={() => ask(true)}>
              Excluir
            </button>
          )}
      </div>
      {confirm && (
        <p>
          Excluir este registro{table === "collections" ? " e sua galeria" : ""}
          ?{" "}
          <button type="button" onClick={() => action(() => remove(v))}>
            Confirmar exclusão
          </button>{" "}
          <button type="button" onClick={() => ask(false)}>
            Cancelar
          </button>
        </p>
      )}
      {msg && <p role="alert">{msg}</p>}
      {preview && <Detail c={v} data={data} />}
    </form>
  );
}
export function Studio() {
  const [auth, setAuth] = useState<any>(),
    [data, setData] = useState<any>(),
    [table, tab] = useState("metrics"),
    [row, select] = useState<any>(),
    [msg, setMsg] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [code, setCode] = useState(location.hash.slice(1));
  async function init() {
    try {
      const a = await call("auth");
      setAuth(a);
      if (a.admin) setData(await call("studio/content"));
    } catch (e) {
      setMsg(e.message);
    }
  }
  useEffect(() => {
    if (location.hash) history.replaceState({}, "", "/admin");
    init();
  }, []);
  async function login(e) {
    e.preventDefault();
    try {
      setMsg("");
      if (auth.provider === "supabase")
        await call("login", "POST", { email, password });
      else await call("activate", "POST", { code });
      const a = await call("auth");
      if (!a.admin) throw Error("Esta conta não tem acesso administrativo.");
      await init();
    } catch (e) {
      setMsg(e.message);
    }
  }
  function change(t) {
    tab(t);
    setMsg("");
    select(
      lists[t] && ["site_settings", "popup_settings"].includes(t)
        ? data[t][0]
        : null,
    );
  }
  const fresh = () => {
    const x = {
      ...(seed[table]?.[0] || mediaBlank),
      id: crypto.randomUUID(),
      order: (data[table]?.length || 0) + 1,
      published: false,
    };
    for (const k of Object.keys(x))
      if (typeof x[k] === "string" && !["id", "color"].includes(k)) x[k] = "";
    if (table === "collections") {
      x.button = "EXPLORE A COLEÇÃO";
      x.layout = "grid";
    }
    if (table === "banners") x.overlay = true;
    if ("parent" in x) x.parent = data.collections[0]?.id || "";
    select(x);
    setMsg("");
  };
  return (
    <main className="studio">
      <div className="studiobar">
        <a className="brand" href="/">
          Soul & Co.<small>HOME &amp; LIVING</small>
        </a>
        <span>Soul Studio</span>
        <a href="/">Ver site</a>
      </div>
      {!auth || !auth.admin || !data ? (
        <div className="login">
          <div className="kicker line">ADMINISTRAÇÃO</div>
          <h1>Soul Studio</h1>
          {!auth ? (
            "Carregando…"
          ) : auth.admin ? (
            "Carregando conteúdo…"
          ) : auth.provider === "cloudflare" ? (
            <p>O acesso administrativo ainda não foi configurado. Entre em contato com o responsável pelo site.</p>
          ) : (
            <form onSubmit={login}>
              {auth.provider === "supabase" ? (
                <>
                  <label>
                    E-mail
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </label>
                  <label>
                    Senha
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </label>
                </>
              ) : !auth.signed ? (
                <a
                  href={
                    "/signin-with-chatgpt?return_to=" +
                    encodeURIComponent("/admin" + (code ? "#" + code : ""))
                  }
                  target="_top"
                >
                  Entrar com o ChatGPT
                </a>
              ) : (
                <label>
                  Código de ativação do administrador
                  <input
                    required
                    type="password"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </label>
              )}
              {(auth.signed || auth.provider === "supabase") && (
                <button className="btn">Acessar o Studio</button>
              )}
            </form>
          )}
          <p role="status">{msg}</p>
        </div>
      ) : (
        <div className="studioGrid">
          <aside>
            {Object.entries({ metrics: "Desempenho", ...lists }).map(
              ([k, v]) => (
                <button
                  key={k}
                  className={table === k ? "chosen" : ""}
                  onClick={() => change(k)}
                >
                  {v}
                </button>
              ),
            )}
            {auth.provider === "supabase" && (
              <button
                onClick={() =>
                  call("logout", "POST").then(() => location.reload())
                }
              >
                Sair
              </button>
            )}
          </aside>
          <section>
            {table === "metrics" ? (
              <Metrics data={data} />
            ) : (
              <>
                <div className="studiotitle">
                  <h1>{lists[table]}</h1>
                  {!["site_settings", "popup_settings"].includes(table) && (
                    <button className="btn" onClick={fresh}>
                      Adicionar
                    </button>
                  )}
                </div>
                {msg && <p role="status">{msg}</p>}
                {!["site_settings", "popup_settings"].includes(table) && (
                  <div className="rowlist">
                    {data[table].map((x) => (
                      <button
                        key={x.id}
                        className={row?.id === x.id ? "chosen" : ""}
                        onClick={() => {
                          select(x);
                          setMsg("");
                        }}
                      >
                        {x.image && <img src={x.image} alt="" />}
                        <span>{x.name || x.title || x.caption}</span>
                        <small>{x.published ? "Publicado" : "Rascunho"}</small>
                      </button>
                    ))}
                  </div>
                )}
                {row && (
                  <Editor
                    key={table + row.id}
                    table={table}
                    row={row}
                    data={data}
                    save={async (v) => {
                      await call("studio/" + table, "POST", v);
                      setData(await call("studio/content"));
                      select(v);
                      setMsg("Alterações salvas.");
                    }}
                    remove={async (v) => {
                      await call("studio/" + table, "DELETE", { id: v.id });
                      setData(await call("studio/content"));
                      select(null);
                      setMsg("Registro excluído.");
                    }}
                  />
                )}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

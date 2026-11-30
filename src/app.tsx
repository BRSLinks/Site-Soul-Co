import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Studio } from "./studio";
const initial = JSON.parse(document.getElementById("initial")!.textContent!),
  path = location.pathname;
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: any = {
    leaf: (
      <>
        <path d="M20 3C11 3 3 7 5 15c5 6 13 1 15-12Z" />
        <path d="M3 21 15 9" />
      </>
    ),
    club: (
      <>
        <path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20.5l1.3-4.6a8.5 8.5 0 1 1 16.2-4.4Z" />
        <path d="M8.5 7.7c-.7 2.3 3.7 7.3 6.4 6.6l.6-1.5-2-.9-.9.8c-1.2-.6-2.5-1.8-3-3l.7-.8-.9-1.8Z" />
      </>
    ),
    menu: (
      <>
        <path d="M3 7h18M3 12h14M3 17h18" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    prev: <path d="m14.5 5-7 7 7 7" />,
    next: <path d="m9.5 5 7 7-7 7" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M20 4l-3 3M7 17l-3 3" />
      </>
    ),
    check: <path d="m5 12 4 4 10-10" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
const optKey = "soul-consent";
function remember() {
  if (!localStorage.soulVisitor) localStorage.soulVisitor = crypto.randomUUID();
  if (!sessionStorage.soulOrigin) {
    const q = new URLSearchParams(location.search);
    sessionStorage.soulOrigin = JSON.stringify({
      source:
        q.get("utm_source") ||
        (document.referrer ? new URL(document.referrer).hostname : "Direto"),
      campaign: q.get("utm_campaign") || "",
      medium: q.get("utm_medium") || "",
      content: q.get("utm_content") || "",
      term: q.get("utm_term") || "",
    });
  }
  return JSON.parse(sessionStorage.soulOrigin);
}
export function track(event: string, collection = "") {
  if (localStorage.getItem(optKey) !== "yes" || path === "/admin") return;
  const data = {
    ...remember(),
    event,
    visitor: localStorage.soulVisitor,
    collection,
    device: matchMedia("(max-width: 760px)").matches
      ? "Celular"
      : matchMedia("(max-width: 1100px)").matches
        ? "Tablet"
        : "Computador",
    consent: true,
  };
  fetch("/api/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    keepalive: true,
  }).catch(() => {});
  window.gtag?.("event", event, { collection, ...remember() });
  window.fbq?.("trackCustom", event, { collection, ...remember() });
}
function startMetrics(s: any) {
  if (localStorage.getItem(optKey) !== "yes" || path === "/admin") return;
  if (/^G-[A-Z0-9]+$/.test(s.ga) && !window.gtag) {
    window.dataLayer = [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", s.ga);
    const a = document.createElement("script");
    a.async = true;
    a.src = "https://www.googletagmanager.com/gtag/js?id=" + s.ga;
    document.head.append(a);
  }
  if (/^\d+$/.test(s.pixel) && !window.fbq) {
    const f: any = function () {
      f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments);
    };
    f.queue = [];
    f.loaded = true;
    f.version = "2.0";
    f.push = f;
    window.fbq = f;
    f("init", s.pixel);
    f("track", "PageView");
    const a = document.createElement("script");
    a.async = true;
    a.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.append(a);
  }
  track(
    "page_view",
    initial.collections.find((c) => path === "/colecoes/" + c.slug)?.id || "",
  );
  if (path === "/home-club") track("view_home_club");
}
function Brand({ s }: { s: any }) {
  return (
    <span className="brand">
      {s.logo ? (
        <img src={s.logo} alt={s.name} />
      ) : (
        <>
          {s.name}
          <small>HOME &amp; LIVING</small>
        </>
      )}
    </span>
  );
}
function Header({ s }: any) {
  const [open, set] = useState(false);
  const nav = [
    ["Início", "/"],
    ["Coleções", "/#colecoes"],
    ["Inspirações", "/inspiracoes"],
    ["Nossa essência", "/nossa-essencia"],
    ["Home Club", "/home-club"],
  ];
  return (
    <>
      <a className="announcement" href="/home-club">
        <Icon name="sun" size={14} /> Novas descobertas para o seu lar <i />{" "}
        Conheça o Home Club
      </a>
      <header>
        <button
          className="hamb"
          aria-label="Abrir menu"
          onClick={() => set(true)}
        >
          <Icon name="menu" />
        </button>
        <nav>
          {nav.slice(0, 3).map(([n, l]) => (
            <a key={l} className={path === l ? "active" : ""} href={l}>
              {n}
            </a>
          ))}
        </nav>
        <a className="brandlink" href="/" aria-label="Soul & Co. início">
          <Brand s={s} />
        </a>
        <div className="navright">
          <a href="/nossa-essencia">Nossa essência</a>
          <a className="clubnav" href="/home-club">
            <Icon name="leaf" size={16} /> Home Club
          </a>
        </div>
        {open && (
          <Dialog close={() => set(false)} side>
            <Brand s={s} />
            <div className="mobilelinks">
              {nav.map(([n, l]) => (
                <a key={l} href={l} onClick={() => set(false)}>
                  {n}
                </a>
              ))}
            </div>
          </Dialog>
        )}
      </header>
    </>
  );
}
function Dialog({ close, children, side = false }: any) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      aria-label={side ? "Menu de navegação" : "Soul & Co."}
      className={side ? "side" : "modal"}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dlgbody">
        <button className="dismiss" aria-label="Fechar" onClick={close}>
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Hero({ banners, auto }: any) {
  const [idx, set] = useState(0),
    [paused, pause] = useState(false),
    b = banners[idx % banners.length];
  useEffect(() => {
    if (
      !auto ||
      paused ||
      banners.length < 2 ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      return;
    const t = setInterval(() => set((i) => (i + 1) % banners.length), 8000);
    return () => clearInterval(t);
  }, [auto, paused, banners.length]);
  if (!b) return null;
  const controls = (
    <div className="pager">
      <button
        aria-label="Banner anterior"
        onClick={() => {
          pause(true);
          set((idx + banners.length - 1) % banners.length);
        }}
      >
        <Icon name="prev" size={15} />
      </button>
      <span>
        {String(idx + 1).padStart(2, "0")} <i />{" "}
        {String(banners.length).padStart(2, "0")}
      </span>
      <button
        aria-label="Próximo banner"
        onClick={() => {
          pause(true);
          set((idx + 1) % banners.length);
        }}
      >
        <Icon name="next" size={15} />
      </button>
    </div>
  );
  return (
    <section className={"hero " + (!b.overlay ? "posterhero" : "")}>
      <div className="heroCopy">
        <div className="kicker line">CURADORIA DE DECORAÇÃO</div>
        <h1>
          {b.title === "Uma casa com alma." ? (
            <>
              Uma casa
              <br />
              <em>com alma.</em>
            </>
          ) : (
            b.title
          )}
        </h1>
        <div className="herosub">{b.subtitle}</div>
        <p>{b.description}</p>
        {b.link && (
          <a
            className="btn"
            href={b.link}
            {...(b.link.startsWith("https:")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {b.button}
          </a>
        )}
        {controls}
      </div>
      <a
        className="heroImg"
        href={b.link || "/#colecoes"}
        aria-label={b.caption || b.title}
      >
        <picture key={b.id}>
          <source media="(max-width:700px)" srcSet={b.mobile || b.image} />
          <img src={b.image} alt={b.caption || b.title} fetchPriority="high" />
        </picture>
        {b.overlay && (
          <span className="caption">
            <span className="captionrule" />
            <span>
              <small>{b.subcaption}</small>
              <em>{b.caption}</em>
            </span>
          </span>
        )}
      </a>
    </section>
  );
}
function Destination({ c, detail = false }: any) {
  return c.url ? (
    <a
      className="under"
      target="_blank"
      rel="sponsored noopener noreferrer"
      href={c.url}
      onClick={() => track("click_shopee_collection", c.id)}
    >
      {c.button}
    </a>
  ) : detail ? null : (
    <a className="under" href={"/colecoes/" + c.slug}>
      CONHEÇA A COLEÇÃO
    </a>
  );
}
function measure(id: string) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    let done = false;
    function hit() {
      if (!done && localStorage.getItem(optKey) === "yes") {
        done = true;
        track("view_collection", id);
      }
    }
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((x) => {
          if (x.isIntersecting) hit();
        }),
      { threshold: 0.22 },
    );
    obs.observe(ref.current);
    const check = () => {
      const rect = ref.current!.getBoundingClientRect();
      if (rect.top < innerHeight && rect.bottom > 0) hit();
    };
    window.addEventListener("soul-consent", check);
    return () => {
      obs.disconnect();
      window.removeEventListener("soul-consent", check);
    };
  }, [id]);
  return ref;
}
function Feature({ c, i }: any) {
  const ref = measure(c.id);
  return (
    <article
      ref={ref}
      className={"feature f" + (i % 2)}
      style={{ "--accent": c.color } as any}
    >
      <a className="featurepic" href={"/colecoes/" + c.slug}>
        <img loading="lazy" src={c.image} alt={c.name} />
      </a>
      <div className="featurecopy">
        <div className="kicker">
          <span className="dot" /> {c.style}
        </div>
        <h3>
          <a href={"/colecoes/" + c.slug}>{c.name}</a>
        </h3>
        <p>{c.description}</p>
        <Destination c={c} />
      </div>
    </article>
  );
}
function Collections({ data }: any) {
  const [all, set] = useState(false);
  const cols = data.collections.filter((c) => all || c.featured);
  return (
    <section id="colecoes" className="section">
      <div className="sectionheading">
        <div>
          <div className="kicker line">CURADORIA SOUL &amp; CO.</div>
          <h2>
            Nossas <em>coleções</em>
          </h2>
        </div>
        <button
          onClick={() => {
            set(true);
            document.getElementById("indice")?.showModal();
          }}
          className="indexlink"
        >
          Ver todas as coleções <span className="gridicon">⊞</span>
        </button>
      </div>
      <dialog id="indice" className="indexdialog">
        <button
          className="dismiss"
          onClick={() => document.getElementById("indice").close()}
          aria-label="Fechar"
        >
          <Icon name="close" />
        </button>
        <div className="kicker">SOUL &amp; CO.</div>
        <h2>Coleções</h2>
        {data.collections.map((c) => (
          <a key={c.id} href={"/colecoes/" + c.slug}>
            {c.name}
          </a>
        ))}
      </dialog>
      {cols.map((c, i) => (
        <Feature key={c.id} c={c} i={i} />
      ))}
    </section>
  );
}
function Gallery({ items, data, layout = "grid" }: any) {
  const [item, set] = useState<any>(null);
  return (
    <>
      <div className={"gallery layout-" + layout}>
        {items.map((g) => (
          <button key={g.id} onClick={() => set(g)}>
            {g.image ? (
              <img loading="lazy" src={g.image} alt={g.alt || g.name} />
            ) : (
              <video src={g.video} muted />
            )}
            <span>{g.name}</span>
          </button>
        ))}
      </div>
      {item && (
        <Dialog close={() => set(null)}>
          <div className="lightbox">
            {[item.image, ...(item.photos || "").split("\n")]
              .filter(Boolean)
              .map((p, i) => (
                <img key={i} src={p} alt={item.alt || item.name} />
              ))}
            {item.video && <video controls src={item.video} />}
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            {item.sku && <p>Código Shopee · {item.sku}</p>}
            <Destination
              c={item.url ? {...item, button:"CONHEÇA A PEÇA"} : data.collections.find((c) => c.id === item.parent)}
              detail
            />
          </div>
        </Dialog>
      )}
    </>
  );
}
export function Detail({ c, data }: any) {
  const ref = measure(c.id),
    items = [...data.collection_products, ...data.collection_media]
      .filter((x) => x.parent === c.id && x.published !== false)
      .sort((a, b) => a.order - b.order);
  return (
    <main ref={ref} className="section detail">
      <a href="/#colecoes" className="back">
        Coleções / {c.name}
      </a>
      <div className="detailintro">
        <div>
          <div className="kicker line">{c.style}</div>
          <h1>{c.name}</h1>
          <p>{c.description}</p>
          <Destination c={c} detail />
        </div>
        <img src={c.image} alt={c.name} />
      </div>
      {items.length > 0 && (
        <>
          <h2>
            Peças da <em>curadoria</em>
          </h2>
          <Gallery items={items} data={data} layout={c.layout} />
        </>
      )}
    </main>
  );
}
function Club({ s, full = false }: any) {
  return (
    <section className={"clubsection " + (full ? "clubfull" : "")}>
      <img src={s.clubImage} alt="Composição de cerâmica, madeira e linho" />
      <div>
        <div className="kicker line">SOUL &amp; CO. HOME CLUB</div>
        <h2>{s.clubTitle}</h2>
        <p>{s.clubText}</p>
        {full && (
          <ul>
            {[
              "Curadoria especial de decoração",
              "Novas coleções e descobertas",
              "Ofertas selecionadas",
              "Inspirações para diferentes ambientes",
              "Acesso gratuito",
            ].map((x) => (
              <li key={x}>
                <Icon name="check" size={16} />
                {x}
              </li>
            ))}
          </ul>
        )}
        <a
          className="btn"
          href={full ? s.whatsapp : "/home-club"}
          target={full ? "_blank" : undefined}
          rel="noopener noreferrer"
          onClick={() => full && track("click_whatsapp")}
        >
          {full ? "ENTRAR NO HOME CLUB" : "CONHEÇA O HOME CLUB"}
        </a>
      </div>
    </section>
  );
}
function Essence({ s }: any) {
  return (
    <section className="essence section" id="essencia">
      <div className="kicker line">SOUL &amp; CO.</div>
      <h2>
        Nossa <em>essência</em>
      </h2>
      <p>{s.essence}</p>
      <em>
        {s.name} — {s.slogan}
      </em>
    </section>
  );
}
function Foot({ s, consent }: any) {
  return (
    <footer>
      <div className="footgrid">
        <div>
          <Brand s={s} />
          <p>{s.slogan}</p>
        </div>
        <div>
          <a href="/#colecoes">Nossas coleções</a>
          <a href="/nossa-essencia">Nossa essência</a>
          <a href="/home-club">Home Club</a>
        </div>
        <div>
          {s.instagram && (
            <a href={s.instagram} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          )}
          <a
            href={s.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              track(
                "click_whatsapp",
                initial.collections.find((x) => path === "/colecoes/" + x.slug)
                  ?.id,
              )
            }
          >
            WhatsApp
          </a>
          <a href="/privacidade">Política de privacidade</a>
          <a href="/termos">Termos de uso</a>
        </div>
      </div>
      <div className="fine">
        <p>{s.footer}</p>
        <a href="/afiliados">Links de afiliados</a> ·{" "}
        <button onClick={consent}>Preferências de privacidade</button>
      </div>
    </footer>
  );
}
function Site() {
  const data = initial,
    s = data.site_settings[0],
    pop = data.popup_settings[0],
    c = data.collections.find((x) => path === "/colecoes/" + x.slug),
    [modal, setModal] = useState(""),
    [pref, setPref] = useState(localStorage.getItem(optKey) || "");
  useEffect(() => {
    for (const k of ["ivory", "ink", "sand", "blue", "olive", "white"])
      if (/^#[a-f0-9]{6}$/i.test(s[k]))
        document.documentElement.style.setProperty("--" + k, s[k]);
    startMetrics(s);
  }, []);
  useEffect(() => {
    if (
      path === "/admin" ||
      path === "/home-club" ||
      !pop.enabled ||
      modal ||
      (!pref && path === "/privacidade")
    )
      return;
    const storage = pop.frequency === "once" ? localStorage : sessionStorage;
    if (storage.soulWelcome) return;
    const t = setTimeout(
      () => {
        if (document.querySelector("dialog[open]")) return;
        storage.soulWelcome = "1";
        setModal("club");
        track("popup_view", c?.id);
      },
      Math.max(0, Math.max(1, Number(pop.delay) || 30) * 1000 - performance.now()),
    );
    return () => clearTimeout(t);
  }, [modal, pref]);
  function close() {
    if (modal === "club") track("popup_close", c?.id);
    setModal("");
  }
  function choose(v: string) {
    localStorage.setItem(optKey, v);
    setPref(v);
    setModal("");
    if (v === "yes" && pref !== "yes") {
      startMetrics(s);
      window.dispatchEvent(new Event("soul-consent"));
    }
    if (v === "no" && pref === "yes") {
      delete localStorage.soulVisitor;
      delete sessionStorage.soulOrigin;
      location.reload();
    }
  }
  if (path === "/admin") return <Studio />;
  const policy = {
    "/termos": [
      "Termos de uso",
      "A Soul & Co. apresenta referências de decoração. Preços, disponibilidade, entrega, pagamento e devolução são informados pelo vendedor na Shopee. Confira as condições na vitrine antes de comprar.",
    ],
    "/privacidade": [
      "Política de privacidade",
      "Com sua autorização, registramos visitas, origem das campanhas, tipo de dispositivo e cliques para entender o uso do site. Um identificador aleatório permite contar navegadores distintos. Você pode alterar sua escolha nas preferências de privacidade. Ao abrir a Shopee, o Instagram ou o WhatsApp, passam a valer as políticas desses serviços.",
    ],
    "/afiliados": ["Transparência sobre links de afiliados", s.footer],
  }[path];
  return (
    <>
      <Header s={s} />
      {path === "/" ? (
        <main>
          <Hero banners={data.banners} auto={s.auto} />
          <Collections data={data} />
          <Club s={s} />
          <Essence s={s} />
        </main>
      ) : c ? (
        <Detail c={c} data={data} />
      ) : path === "/home-club" ? (
        <Club s={s} full />
      ) : path === "/nossa-essencia" ? (
        <Essence s={s} />
      ) : path === "/inspiracoes" ? (
        <main className="section">
          <div className="kicker line">CADERNO DE DECORAÇÃO</div>
          <h1>Inspirações</h1>
          <Gallery items={data.collection_products} data={data} />
        </main>
      ) : (
        <main className="section legal">
          <h1>{policy?.[0] || "Página não encontrada"}</h1>
          <p>{policy?.[1]}</p>
          {path === "/privacidade" ? (
            <button className="under" onClick={() => setModal("consent")}>
              Preferências de privacidade
            </button>
          ) : (
            <a className="under" href="/">
              VOLTAR AO INÍCIO
            </a>
          )}
        </main>
      )}
      {!pref && (
        <div className="privacyline">
          <span>Permitir a medição de visitas e cliques?</span>
          <button onClick={() => choose("yes")}>Permitir</button>
          <button onClick={() => choose("no")}>Somente essenciais</button>
        </div>
      )}
      <Foot s={s} consent={() => setModal("consent")} />
      {path !== "/home-club" && (
        <a
          className="floating"
          href={s.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Home Club no WhatsApp"
          onClick={() => track("click_whatsapp", c?.id)}
        >
          <Icon name="club" size={25} />
          <span>Home Club</span>
        </a>
      )}
      {modal === "club" && (
        <Dialog close={close}>
          <div className="welcome">
            <img src={pop.image} alt="Curadoria Soul & Co." />
            <div>
              <Brand s={s} />
              <h2>{pop.title}</h2>
              <p>{pop.description}</p>
              <a
                className="btn"
                href={pop.link || s.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  track("popup_whatsapp_click", c?.id);
                  track("click_whatsapp", c?.id);
                  setModal("");
                }}
              >
                {pop.button}
              </a>
              <small>Acesso gratuito.</small>
              <button className="under" onClick={close}>
                Continuar explorando o site
              </button>
            </div>
          </div>
        </Dialog>
      )}
      {modal === "consent" && (
        <Dialog close={close}>
          <div className="consent">
            <h2>Preferências de privacidade</h2>
            <p>
              Podemos medir visitas e cliques para entender quais coleções
              despertam mais interesse?
            </p>
            <button className="btn" onClick={() => choose("yes")}>
              Permitir métricas
            </button>{" "}
            <button className="under" onClick={() => choose("no")}>
              Somente essenciais
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Site />);

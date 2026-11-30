const invite = "https://chat.whatsapp.com/DAM4cB8bhlqF3pcNU7YLRl?s=cl&p=i&iam=2";

export function groupPage(request: Request) {
  const href = invite.replaceAll("&", "&amp;");
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f4ed">
  <meta name="description" content="Tenha acesso a todo o catálogo Soul & Co. pelo WhatsApp.">
  <meta property="og:title" content="Soul & Co. | Tenha acesso a todo o catálogo">
  <meta property="og:description" content="Tenha acesso a todo o catálogo pelo WhatsApp.">
  <meta property="og:type" content="website">
  <title>Tenha acesso a todo o catálogo | Soul & Co.</title>
  <style>
    @font-face{font-family:SoulSerif;src:url('/fonts/serif.woff2') format('woff2');font-display:swap}
    @font-face{font-family:SoulSans;src:url('/fonts/sans.woff2') format('woff2');font-display:swap}
    *{box-sizing:border-box}body{margin:0;background:#f7f4ed;color:#514c43;font-family:SoulSans,Arial,sans-serif}
    .page{min-height:100vh;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:32px 24px;text-decoration:none;color:inherit;text-align:center;background:radial-gradient(ellipse at top,#e6e8dd 0,transparent 65%)}
    .page:focus-visible{outline:4px solid #14774c;outline-offset:-8px}
    main{width:100%;max-width:520px}.brand{font-family:SoulSerif,Georgia,serif;font-size:42px;line-height:1.1}.brand small{display:block;margin-top:12px;font-family:SoulSans,Arial,sans-serif;font-size:10px;letter-spacing:4px}
    .icon{display:grid;place-items:center;width:72px;height:72px;margin:52px auto 24px;background:#e0ecdf;border-radius:50%;color:#176d47}
    h1{font-family:SoulSerif,Georgia,serif;font-weight:400;font-size:clamp(34px,7vw,46px);line-height:1.12;margin:0 0 18px}p{font-size:14px;line-height:1.7;margin:0 auto 30px;max-width:340px}
    .button{display:flex;align-items:center;justify-content:center;gap:12px;padding:20px 22px;border-radius:8px;background:#176d47;color:white;font-size:15px;font-weight:600;box-shadow:0 8px 22px #176d4720}
    .page:hover .button{background:#125737}.hint{display:block;margin-top:22px;font-size:12px;color:#736d61;line-height:1.7}
    @media(prefers-reduced-motion:no-preference){.button{transition:background .2s}}
  </style>
</head>
<body>
  <a class="page" href="${href}" aria-label="Tenha acesso a todo o catálogo pelo WhatsApp" rel="noreferrer">
    <main>
      <div class="brand">Soul &amp; Co.<small>HOME &amp; LIVING</small></div>
      <div class="icon" aria-hidden="true"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l1.9-5.4A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 7c0 5 4 9 9 9l1-3-3-1-1 1c-2-1-3-2-4-4l1-1-1-2Z"/></svg></div>
      <h1>Tenha acesso a<br>todo o catálogo.</h1>
      <p id="status">Abrindo o WhatsApp…</p>
      <span class="button">Tenha acesso a todo o catálogo <span aria-hidden="true">↗</span></span>
      <span class="hint">Se não abrir automaticamente,<br>toque no botão ou em qualquer parte da tela.</span>
    </main>
  </a>
  <script>
    const target = ${JSON.stringify(invite)};
    const timer = setTimeout(() => {
      document.getElementById('status').textContent = 'Acesse pelo WhatsApp.';
      window.location.replace(target);
    }, 800);
    window.addEventListener('pagehide', () => clearTimeout(timer), { once: true });
    document.querySelector('.page').addEventListener('click', () => clearTimeout(timer));
  </script>
</body>
</html>`;
  return new Response(request.method === "HEAD" ? null : html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

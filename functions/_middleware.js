/**
 * Cloudflare Pages middleware — MAINTENANCE MODE.
 *
 * While MAINTENANCE is true, EVERY request, on every host (production and
 * *.pages.dev previews), gets a 503. Pages get the maintenance page; /api/*
 * gets a JSON 503. The only files still served are the three the maintenance
 * page itself uses: the logo, the favicon and the fonts.
 *
 * 503 + Retry-After tells search engines the outage is temporary.
 *
 * TO TURN IT OFF: set MAINTENANCE to false (or delete this file) and restore
 * `public/_routes.json` to include only "/api/*".
 */

const MAINTENANCE = true;

const MAINTENANCE_PAGE_FILES = [/^\/fonts\//, /^\/logo-header\.png$/, /^\/favicon\.ico$/];

const PAGE = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex" />
<title>Em manutenção | HeloraDev</title>
<link rel="icon" type="image/x-icon" href="/favicon.ico" sizes="any" />
<style>
  @font-face { font-family: 'IBM Plex Sans'; font-weight: 400; font-display: swap; src: url('/fonts/ibm-plex-sans-latin-400.woff2') format('woff2'); }
  @font-face { font-family: 'IBM Plex Sans'; font-weight: 600; font-display: swap; src: url('/fonts/ibm-plex-sans-latin-600.woff2') format('woff2'); }
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; }
  body {
    background: #0B1F33; color: #C7D6E6;
    font-family: 'IBM Plex Sans', system-ui, sans-serif; line-height: 1.6;
    display: flex; align-items: center; justify-content: center; padding: 24px 16px;
  }
  main { max-width: 560px; width: 100%; }
  img { height: 36px; width: auto; margin-bottom: 40px; }
  h1 { color: #FFFFFF; font-weight: 600; font-size: 1.75rem; line-height: 1.25; margin: 0 0 12px; }
  p { margin: 0 0 12px; }
  hr { border: 0; border-top: 1px solid #163B5C; margin: 32px 0; }
  a { color: #F4B400; }
  .muted { color: #9FB4C9; font-size: .95rem; }
</style>
</head>
<body>
<main>
  <img src="/logo-header.png" alt="HeloraDev" />
  <h1>Site em manutenção</h1>
  <p>Estamos atualizando o site e voltamos em breve.</p>
  <p class="muted">Para falar com a gente: <a href="mailto:dev4me@helora.dev">dev4me@helora.dev</a></p>
  <hr />
  <section lang="en-GB">
    <h1>Under maintenance</h1>
    <p>We are updating the site and will be back shortly.</p>
    <p class="muted">To get in touch: <a href="mailto:dev4me@helora.dev">dev4me@helora.dev</a></p>
  </section>
</main>
</body>
</html>`;

export async function onRequest(context) {
  if (!MAINTENANCE) return context.next();

  const url = new URL(context.request.url);

  if (MAINTENANCE_PAGE_FILES.some((rule) => rule.test(url.pathname))) return context.next();

  const isHead = context.request.method === 'HEAD';
  const headers = { 'Retry-After': '86400', 'Cache-Control': 'no-store' };

  if (url.pathname.startsWith('/api/')) {
    return new Response(isHead ? null : JSON.stringify({ ok: false, error: 'maintenance' }), {
      status: 503,
      headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  return new Response(isHead ? null : PAGE, {
    status: 503,
    headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' },
  });
}

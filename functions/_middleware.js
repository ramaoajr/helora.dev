/**
 * Cloudflare Pages middleware — MAINTENANCE MODE.
 *
 * While MAINTENANCE is true, every page request on the production hosts gets
 * a 503 maintenance page. 503 + Retry-After tells search engines the outage is
 * temporary, so the indexed pages are kept.
 *
 * Still served normally:
 *  - preview deployments (*.pages.dev), so the real site can be checked there;
 *  - /api/* (the opt-out endpoint must keep working);
 *  - the privacy pages, which hold the unsubscribe form;
 *  - static assets (JS/CSS bundles, fonts, images, robots, sitemap).
 *
 * TO TURN IT OFF: set MAINTENANCE to false (or delete this file) and restore
 * `public/_routes.json` to include only "/api/*".
 */

const MAINTENANCE = true;

const PRODUCTION_HOSTS = new Set(['helora.dev', 'www.helora.dev']);

const ALWAYS_ALLOWED = [
  /^\/api\//,
  /^\/assets\//,
  /^\/fonts\//,
  /^\/(privacidade|privacy)(\.html)?\/?$/,
  /\.(js|css|png|jpg|jpeg|svg|ico|webp|woff2?|txt|xml|json|map)$/i,
];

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

  if (!PRODUCTION_HOSTS.has(url.hostname)) return context.next();
  if (ALWAYS_ALLOWED.some((rule) => rule.test(url.pathname))) return context.next();

  return new Response(context.request.method === 'HEAD' ? null : PAGE, {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Retry-After': '86400',
      'Cache-Control': 'no-store',
    },
  });
}

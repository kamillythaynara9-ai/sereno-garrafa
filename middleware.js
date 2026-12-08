// DERS · Proteção do link do cliente (01/12, pedido da Thaynara; revisto 08/12)
//   Link normal da Vercel: abre para todos, limpo (sem senha, sem marca d'água, sem tempo).
//   Link do cliente (?acesso=CODIGO, gerado na ficha do cliente no sistema DERS): abre com o
//   nome dele em marca d'água e o tempo correndo; quando o tempo acaba, o link expira e o
//   navegador daquele cliente passa a ver "Esta prévia expirou". Para todo o resto, o link
//   normal continua aberto como sempre.
// O relógio começa na primeira abertura; quem confere é o Supabase (abrir_link_previa).
// Não precisa de nenhuma variável na Vercel: o código do link fica num cookie e o Supabase
// confere de novo a cada página aberta por aquele navegador.

const SUPABASE_URL = 'https://shgvmnslmnekmgozfjtc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_LH0JvrC3pToxvJ-wnpLm4Q_Bvu4FDVK'; // chave pública
const TITULO = 'Prévia do site · Sereno'; // aparece na prévia do link no WhatsApp
const IMAGEM = 'og.jpg'; // imagem da prévia no WhatsApp (arquivo do site)
const DESCRICAO = 'Prévia exclusiva preparada pela DERS. Toque para abrir.';
const ROBOS = /whatsapp|facebookexternalhit|facebot|telegrambot|twitterbot|slackbot|discordbot|linkedinbot|skypeuripreview|pinterest|redditbot|applebot|googlebot|bingbot|embedly|vkshare/i;
const COOKIE = 'ders_cliente';

export const config = { matcher: '/:path*' };

function seguir() { return new Response(null, { headers: { 'x-middleware-next': '1' } }); }
// access-control-allow-origin: o sistema DERS confere, ao gerar o link, se este site tem a proteção
// (sem cookies de outro site, a resposta para ele é sempre 'livre').
function json(d) { return new Response(JSON.stringify(Object.assign({ ders: 1 }, d)), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*' } }); }
function lerCookie(req, nome) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + nome + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

async function conferir(codigo, host) {
  const resp = await fetch(SUPABASE_URL + '/rest/v1/rpc/abrir_link_previa', {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ p_codigo: codigo, p_site: host })
  });
  if (!resp.ok) throw new Error('supabase ' + resp.status);
  return resp.json();
}

function pagina(status, titulo, texto, cookies) {
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(titulo)}</title>
<style>:root{--f:#f6f4fb;--c:#fff;--t:#1d1830;--s:#6b6580;--a:#6d3fd1;--b:#e6e1f2}
@media (prefers-color-scheme:dark){:root{--f:#120f1c;--c:#1c1729;--t:#f1edfb;--s:#a9a2bd;--a:#a98bff;--b:#2c2540}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 16px;background:var(--f);color:var(--t);font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.c{max-width:420px;width:100%;background:var(--c);border:1px solid var(--b);border-radius:20px;padding:36px 28px;text-align:center}
.i{width:56px;height:56px;border-radius:50%;margin:0 auto 18px;display:grid;place-items:center;background:color-mix(in srgb,var(--a) 14%,transparent);color:var(--a)}
h1{font-size:1.35rem;margin:0 0 10px}p{margin:0;color:var(--s)}small{display:block;margin-top:26px;color:var(--s);font-size:.78rem;letter-spacing:.04em}</style></head>
<body><main class="c"><div class="i"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>
<h1>${esc(titulo)}</h1><p>${esc(texto)}</p><small>Prévia · DERS</small></main></body></html>`;
  const h = new Headers({ 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' });
  (cookies || []).forEach(c => h.append('set-cookie', c));
  return new Response(html, { status, headers: h });
}
const LIMPA = [`ders_vis=; Path=/; Max-Age=0; Secure; SameSite=Lax`];
const EXPIROU = () => pagina(410, 'Esta prévia expirou', 'O link de prévia vale só por alguns minutos. Para ver de novo, peça um novo link a quem te enviou.', LIMPA);
const INVALIDO = () => pagina(404, 'Link não encontrado', 'Confira se o link está completo ou peça um novo a quem te enviou.');
const FORA = () => pagina(503, 'Não deu para abrir agora', 'Confira a internet e tente abrir o link de novo em instantes.');

function previaRobo(url) {
  const img = url.origin + '/' + IMAGEM.replace(/^\//, '');
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>${esc(TITULO)}</title>
<meta property="og:type" content="website"><meta property="og:title" content="${esc(TITULO)}"><meta property="og:description" content="${esc(DESCRICAO)}"><meta property="og:image" content="${esc(img)}"><meta name="twitter:card" content="summary_large_image"></head><body></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' } });
}

export default async function middleware(req) {
  const url = new URL(req.url), host = url.host.toLowerCase();
  const codigo = url.searchParams.get('acesso');

  // O botão "Abrir o site" do sistema DERS ainda aponta para cá: agora é só abrir o site.
  if (url.pathname === '/__ders/entrar') return new Response(null, { status: 303, headers: { location: '/', 'cache-control': 'no-store' } });

  // protecao.js pergunta como mostrar a página: só o cliente com link vê nome e tempo.
  if (url.pathname === '/__ders/modo') {
    const c = lerCookie(req, COOKIE);
    if (!c) return json({ modo: 'livre' });
    try {
      const r = await conferir(c, host);
      if (r && r.ok) return json({ modo: 'prototipo', n: r.pessoa || '', e: Date.parse(r.expira) });
    } catch (e) { return json({ modo: 'prototipo' }); }
    return json({ modo: 'livre' });
  }

  // Link do cliente.
  if (codigo) {
    // Robôs de prévia (WhatsApp...): só título e imagem, sem gastar o tempo do cliente.
    if (ROBOS.test(req.headers.get('user-agent') || '')) return previaRobo(url);
    let r;
    try { r = await conferir(codigo, host); } catch (e) { return FORA(); }
    if (!r || !r.ok) return r && r.motivo === 'expirado' ? EXPIROU() : INVALIDO();
    const exp = Date.parse(r.expira), seg = Math.max(1, Math.floor((exp - Date.now()) / 1000));
    url.searchParams.delete('acesso');
    const h = new Headers({ location: url.pathname + url.search + url.hash, 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' });
    // O cookie dura 30 dias para o navegador do cliente lembrar do link: quando o tempo acaba,
    // recarregar a página mostra "expirou" em vez de abrir o site de novo (só nesse navegador).
    h.append('set-cookie', `${COOKIE}=${encodeURIComponent(codigo)}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`);
    h.append('set-cookie', `ders_vis=${encodeURIComponent(JSON.stringify({ n: r.pessoa || '', e: exp }))}; Path=/; Max-Age=${seg}; Secure; SameSite=Lax`);
    return new Response(null, { status: 303, headers: h });
  }

  // Navegador do cliente: quando o tempo dele acaba, as páginas mostram "expirou" (fotos e arquivos seguem normais).
  const c = lerCookie(req, COOKIE);
  if (c && ((req.headers.get('sec-fetch-dest') || '') === 'document' || /text\/html/.test(req.headers.get('accept') || ''))) {
    let r;
    try { r = await conferir(c, host); } catch (e) { return seguir(); }
    if (r && !r.ok && r.motivo === 'expirado') return EXPIROU();
  }
  return seguir();
}

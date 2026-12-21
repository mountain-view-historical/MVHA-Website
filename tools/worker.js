/* ==========================================================================
   The website's one small piece of server code.

   Everything else on the site is plain files. This handles only three
   kinds of address, and passes every other request straight through to the
   files:

     /api/search-log   The site's search boxes send the words someone
                       searched for here, with how many results they got.
                       We keep a running count per word, per month. Nothing
                       about who searched is sent or stored.

     /assets/newsletters/*.pdf
                       Each newsletter issue is handed over exactly as
                       before, and we add one to a count for that issue
                       that month. Nothing about who opened it is stored.

     /search-report    A page showing those counts, for the board and
                       volunteers. It asks for a password, which is kept in
                       the Cloudflare dashboard (Worker → Settings →
                       Variables and Secrets → SEARCH_REPORT_PASSWORD).

   All the counts live in a small Cloudflare D1 database called
   mvha-search-log. See ANALYTICS.md for the plain-English version.
   ========================================================================== */

/* The search boxes allowed to report. Anything else is ignored. */
const PLACES = {
  site: 'Site search',
  photos: 'Photos',
  newsletters: 'Newsletters',
  'history-notes': 'History notes',
  'oral-histories': 'Oral histories',
  'finding-aids': 'Collection finding aids'
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/search-log') return logSearch(request, env);
    if (url.pathname === '/search-report') return report(request, env, url);
    const response = await env.ASSETS.fetch(request);
    if (isNewsletterPdf(url.pathname) && shouldCountOpening(request, response)) {
      // Counted after the file is on its way, so the visitor never waits.
      ctx.waitUntil(countOpening(env, decodeURIComponent(url.pathname)));
    }
    return response;
  }
};

/* ---- The table, made the first time it is needed ---- */

let tableReady = false;
async function ensureTable(db) {
  if (tableReady) return;
  await db.prepare(
    'CREATE TABLE IF NOT EXISTS searches (' +
    ' month TEXT NOT NULL,' +          // e.g. 2026-12
    ' place TEXT NOT NULL,' +          // which search box
    ' term TEXT NOT NULL,' +           // what was typed, lower case
    ' searches INTEGER NOT NULL,' +    // how many times
    ' no_results INTEGER NOT NULL,' +  // how many of those found nothing
    ' PRIMARY KEY (month, place, term))'
  ).run();
  tableReady = true;
}

let openingsTableReady = false;
async function ensureOpeningsTable(db) {
  if (openingsTableReady) return;
  await db.prepare(
    'CREATE TABLE IF NOT EXISTS newsletter_opens (' +
    ' month TEXT NOT NULL,' +          // e.g. 2026-12
    ' file TEXT NOT NULL,' +           // e.g. /assets/newsletters/MVHA-Newsletter-1984-08.pdf
    ' opens INTEGER NOT NULL,' +       // how many times it was opened
    ' PRIMARY KEY (month, file))'
  ).run();
  openingsTableReady = true;
}

/* ---- Counting newsletter issues opened ---- */

function isNewsletterPdf(path) {
  return /^\/assets\/newsletters\/[^/]+\.pdf$/i.test(path);
}

/* Search engines and link previews fetch PDFs too. Their names usually say
   so; anything that does not identify itself as a browser is left out. */
const NOT_A_PERSON = /bot|crawl|spider|slurp|archiver|preview|facebookexternalhit|curl|wget|python|java\/|httpclient|okhttp|go-http|headless|lighthouse/i;

function shouldCountOpening(request, response) {
  if (request.method !== 'GET') return false;
  if (response.status >= 400) return false;
  const agent = request.headers.get('User-Agent') || '';
  if (!/mozilla/i.test(agent) || NOT_A_PERSON.test(agent)) return false;
  // PDF viewers often fetch a file in several pieces. Only the first piece
  // (or a request for the whole file) counts as one opening.
  const range = request.headers.get('Range');
  if (range && !/^bytes=0-/i.test(range.trim())) return false;
  return true;
}

async function countOpening(env, file) {
  if (!env.SEARCH_LOG) return;
  const month = new Date().toISOString().slice(0, 7);
  try {
    await ensureOpeningsTable(env.SEARCH_LOG);
    await env.SEARCH_LOG.prepare(
      'INSERT INTO newsletter_opens (month, file, opens) VALUES (?, ?, 1) ' +
      'ON CONFLICT (month, file) DO UPDATE SET opens = opens + 1'
    ).bind(month, file).run();
  } catch (e) {
    // A failed count must never break anything for the visitor.
  }
}

/* The issue's name as the Newsletters page shows it, e.g. "Fall 2026". */
async function newsletterTitles(env, requestUrl) {
  const titles = {};
  try {
    const res = await env.ASSETS.fetch(new Request(new URL('/data/newsletters.json', requestUrl)));
    const data = await res.json();
    (data.issues || []).forEach(function (issue) {
      if (issue.url) titles[issue.url] = issue.title || issue.url;
    });
  } catch (e) {
    // Without the list, the report simply shows file names.
  }
  return titles;
}

/* ---- Recording a search ---- */

async function logSearch(request, env) {
  const ok = new Response(null, { status: 204 });
  if (request.method !== 'POST' || !env.SEARCH_LOG) return ok;

  // Only our own pages may report.
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return ok;

  let data;
  try { data = await request.json(); } catch (e) { return ok; }

  const place = String(data.where || '');
  const term = String(data.q || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const results = Number(data.results);
  if (!PLACES[place] || term.length < 2 || term.length > 80 || !Number.isFinite(results)) return ok;

  const month = new Date().toISOString().slice(0, 7);
  try {
    await ensureTable(env.SEARCH_LOG);
    await env.SEARCH_LOG.prepare(
      'INSERT INTO searches (month, place, term, searches, no_results) VALUES (?, ?, ?, 1, ?) ' +
      'ON CONFLICT (month, place, term) DO UPDATE SET ' +
      'searches = searches + 1, no_results = no_results + excluded.no_results'
    ).bind(month, place, term, results > 0 ? 0 : 1).run();
  } catch (e) {
    // A failed count must never break anything for the visitor.
  }
  return ok;
}

/* ---- The report page ---- */

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function askForPassword() {
  return new Response('Please sign in to see the search report.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="MVHA search report", charset="UTF-8"' }
  });
}

function passwordMatches(request, password) {
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ')) return false;
  let given = '';
  try { given = atob(header.slice(6)); } catch (e) { return false; }
  // Any user name is accepted; only the password matters.
  const typed = given.slice(given.indexOf(':') + 1);
  if (typed.length !== password.length) return false;
  let diff = 0;
  for (let i = 0; i < typed.length; i++) diff |= typed.charCodeAt(i) ^ password.charCodeAt(i);
  return diff === 0;
}

function page(title, body) {
  return new Response('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="robots" content="noindex, nofollow">' +
    '<title>' + esc(title) + '</title>' +
    '<link rel="stylesheet" href="/assets/css/site.css">' +
    '<style>main{max-width:60rem;margin:2rem auto;padding:0 1rem}' +
    'table{border-collapse:collapse;width:100%;margin:1rem 0 2rem}' +
    'th,td{text-align:left;padding:.35rem .6rem;border-bottom:1px solid #ddd}' +
    'td.n{text-align:right;font-variant-numeric:tabular-nums}' +
    'form{margin:1rem 0}</style></head><body><main>' + body + '</main></body></html>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

async function report(request, env, url) {
  const password = env.SEARCH_REPORT_PASSWORD;
  if (!password) {
    return page('Search report', '<h1>Search report</h1><p>The report has no password yet, ' +
      'so it is switched off. Set SEARCH_REPORT_PASSWORD in the Cloudflare dashboard ' +
      '(see ANALYTICS.md).</p>');
  }
  if (!passwordMatches(request, password)) return askForPassword();
  if (!env.SEARCH_LOG) return page('Search report', '<h1>Search report</h1><p>The database is not connected.</p>');

  await ensureTable(env.SEARCH_LOG);
  await ensureOpeningsTable(env.SEARCH_LOG);
  const months = (await env.SEARCH_LOG.prepare(
    'SELECT month FROM searches UNION SELECT month FROM newsletter_opens ORDER BY month DESC'
  ).all()).results.map(function (r) { return r.month; });

  if (!months.length) {
    return page('Search report', '<h1>Search report</h1><p>Nothing has been counted yet.</p>');
  }

  const month = months.indexOf(url.searchParams.get('month')) > -1 ? url.searchParams.get('month') : months[0];
  const rows = (await env.SEARCH_LOG.prepare(
    'SELECT place, term, searches, no_results FROM searches WHERE month = ? ORDER BY searches DESC, term'
  ).bind(month).all()).results;

  const opened = (await env.SEARCH_LOG.prepare(
    'SELECT file, opens FROM newsletter_opens WHERE month = ? ORDER BY opens DESC, file'
  ).bind(month).all()).results;
  const titles = opened.length ? await newsletterTitles(env, request.url) : {};
  const totalOpened = opened.reduce(function (n, r) { return n + r.opens; }, 0);
  const openedTable = !opened.length ? '<p>None.</p>' :
    '<table><thead><tr><th>Issue</th><th class="n">Times opened</th></tr></thead><tbody>' +
    opened.map(function (r) {
      const name = titles[r.file] || r.file.split('/').pop();
      return '<tr><td><a href="' + esc(r.file) + '">' + esc(name) + '</a></td><td class="n">' +
        r.opens.toLocaleString('en-US') + '</td></tr>';
    }).join('') + '</tbody></table>';

  const label = function (m) {
    const d = new Date(m + '-01T12:00:00Z');
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  };
  const total = rows.reduce(function (n, r) { return n + r.searches; }, 0);
  const nothing = rows.filter(function (r) { return r.no_results > 0; })
    .sort(function (a, b) { return b.no_results - a.no_results || a.term.localeCompare(b.term); });

  const table = function (list, countOf, heading) {
    if (!list.length) return '<p>None.</p>';
    return '<table><thead><tr><th>Searched for</th><th>Where</th><th class="n">' + heading +
      '</th></tr></thead><tbody>' + list.slice(0, 200).map(function (r) {
        return '<tr><td>' + esc(r.term) + '</td><td>' + esc(PLACES[r.place] || r.place) +
          '</td><td class="n">' + countOf(r) + '</td></tr>';
      }).join('') + '</tbody></table>';
  };

  const picker = '<form method="get"><label>Month: <select name="month" onchange="this.form.submit()">' +
    months.map(function (m) {
      return '<option value="' + esc(m) + '"' + (m === month ? ' selected' : '') + '>' + esc(label(m)) + '</option>';
    }).join('') + '</select></label> <noscript><button>Show</button></noscript></form>';

  return page('Search report — ' + label(month),
    '<h1>What people searched for</h1>' + picker +
    '<p>' + total.toLocaleString('en-US') + ' searches in ' + esc(label(month)) + '.</p>' +
    '<h2>Searches that found nothing</h2>' +
    '<p>The clearest list of what visitors want and cannot find.</p>' +
    table(nothing, function (r) { return r.no_results; }, 'Times') +
    '<h2>All searches</h2>' +
    table(rows, function (r) { return r.searches; }, 'Times') +
    '<h2>Newsletter issues opened</h2>' +
    '<p>' + totalOpened.toLocaleString('en-US') + ' times in ' + esc(label(month)) +
    '. Search engines and other automatic visitors are left out, so this is close to the number of times a person opened an issue.</p>' +
    openedTable);
}

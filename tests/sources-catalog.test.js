/* The Register's Sources section: a catalog, twenty works to a page, searchable, with a second way in by
 * faculty task.
 *
 *   - a row shows a work's title, author, year and a link to the work; opening it shows the full citation,
 *     the license, and the use-case ideas that cite it
 *   - Browse by faculty task: each starting point (src/js/register-source-tasks.js) lists exactly the works
 *     cited by the use-case ideas its Register filters return, and links to that same filtered list
 *   - searching, sorting and turning pages; every view has an address that restores it
 *   - #src=<id> turns to the work's page, opens it and marks it
 *   - the catalog does not print the size of the collection
 *
 * Run after `python3 tools/build.py`:  node tests/sources-catalog.test.js [site-dir] */
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { createContext } = require('./browser');
const { start } = require('./serve');

const SITE_DIR = path.resolve(process.argv[2] || path.join(__dirname, '..', '_site'));
const manifest = JSON.parse(fs.readFileSync(path.join(SITE_DIR, 'register.html'), 'utf8').match(/<script id="site-manifest" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const load = key => JSON.parse(fs.readFileSync(path.join(SITE_DIR, manifest.data[key]), 'utf8'));
const ACTS = load('acts'), REG = load('register'), LINKS = load('source-links');
const A = ACTS.acts, W = REG.works, WORK = Object.fromEntries(W.map(w => [w.id, w]));
const pass = message => console.log('PASS  ' + message);
const num = n => n.toLocaleString('en-US');

/* the task list is a script that sets one global; read it the way the page does */
const TASKS = (() => { const window = {}; eval(fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'register-source-tasks.js'), 'utf8')); return window.REGISTER_SOURCE_TASKS; })();
/* the Register's own filter tests for the keys a task may use (src/js/register.js matchesWith) */
const FILTER = {
  focus: (a, v) => a.focus === v, task: (a, v) => a.task.includes(v), theme: (a, v) => a.f === v,
  move: (a, v) => a.hm === v, role: (a, v) => a.ar === v, cap: (a, v) => a.cap.includes(v), op: (a, v) => a.op === v,
};
const taskActs = t => A.filter(a => Object.entries(t.match).every(([k, v]) => FILTER[k](a, v)));
const taskWorks = t => { const ids = new Set(taskActs(t).map(a => a.id)); return W.filter(w => w.acts.some(id => ids.has(id))); };
/* the catalog's search and its three orders, restated from the data */
const fold = s => String(s || '').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
const matchesQuery = (w, q) => fold(q).split(/\s+/).filter(Boolean).every(x => fold(w.cit + ' ' + w.t + ' ' + w.a + ' ' + w.y + ' ' + w.id).includes(x));
const byCitation = (x, y) => (x.sk < y.sk ? -1 : x.sk > y.sk ? 1 : 0) || String(x.y).localeCompare(String(y.y));
const yearOf = w => { const y = String(w.y || '').trim(); const m = /^(\d{4})/.exec(y) || (!y && /\((\d{4})/.exec(w.cit)); return m ? m[1] : 'n.d.'; };

(async () => {
  // ── the task list, against the published collection ──
  assert.ok(TASKS.length >= 3 && TASKS.length <= 10, 'a few starting points, not a second set of filters');
  assert.equal(new Set(TASKS.map(t => t.key)).size, TASKS.length, 'task keys are unique');
  for (const label of ['Giving feedback on writing', 'Verifying AI output', 'Designing a research protocol'])
    assert.ok(TASKS.some(t => t.label === label), 'starting point: ' + label);
  const KNOWN = {
    focus: new Set(A.map(a => a.focus)), task: new Set(A.flatMap(a => a.task)), theme: new Set(ACTS.families.map(f => f[0])),
    move: new Set(A.map(a => a.hm)), role: new Set(A.map(a => a.ar)), cap: new Set(A.flatMap(a => a.cap)), op: new Set(A.map(a => a.op)),
  };
  for (const t of TASKS) {
    assert.match(t.key, /^[a-z][a-z0-9-]*$/, t.key + ': a key that reads in an address');
    assert.ok(t.label && t.label === t.label.trim() && !/[.:]$/.test(t.label), t.key + ': a plain label');
    assert.ok(Object.keys(t.match).length, t.key + ': at least one filter');
    for (const [k, v] of Object.entries(t.match)) assert.ok(KNOWN[k] && KNOWN[k].has(v), `${t.key}: ${k}=${v} is a value the collection has`);
    assert.ok(taskActs(t).length > 0 && taskWorks(t).length > 0, t.key + ': returns use-case ideas and works');
  }
  pass(`${TASKS.length} faculty tasks, each defined by Register filters the published collection has, each with ideas and works`);

  const server = await start({ dir: SITE_DIR });
  const browser = await chromium.launch();
  try {
    const context = await createContext(browser, { viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    const open = async hash => { await page.goto('about:blank'); await page.goto(server.url('register.html' + hash)); await page.waitForSelector('html[data-ready]'); await page.waitForSelector('#srcCount', { state: 'attached' }); };
    const ids = () => page.$$eval('#sources .srclist > li', ls => ls.map(l => l.id.slice(4)));
    const status = async () => (await page.locator('#srcCount').evaluate(e => { const c = e.cloneNode(true); c.querySelectorAll('button').forEach(b => b.remove()); return c.textContent; })).replace(/\s+/g, ' ').trim();
    const hash = () => page.evaluate(() => location.hash);
    /* every page of the list now shown, in order */
    const everyPage = async () => {
      const all = [];
      for (let turn = 0; turn < 200; turn++) {
        all.push(...await ids());
        if (await page.locator('#srcNext').count() === 0 || (await page.getAttribute('#srcNext', 'aria-disabled')) === 'true') break;
        await page.click('#srcNext');
      }
      return all;
    };
    const sorted = W.slice().sort(byCitation), pages = Math.ceil(W.length / 20);

    // ── the catalog at rest ──
    await open('#sources');
    assert.deepEqual(await ids(), sorted.slice(0, 20).map(w => w.id), 'twenty works, in citation order');
    assert.equal(await status(), `Showing sources 1–20, page 1 of ${pages}.`);
    assert.equal(await page.textContent('#h-catalog'), 'All sources');
    assert.equal(await page.locator('#srcPage option').count(), pages);
    assert.equal(await page.inputValue('#srcSort'), 'cite');
    assert.equal(await page.getAttribute('#srcPrev', 'aria-disabled'), 'true');
    const shownText = (await page.textContent('#sources .sec-head')) + (await page.textContent('#srcCount')) + (await page.textContent('#secnav'));
    for (const total of [num(W.length), num(A.length)]) assert.ok(!new RegExp('(^|[^\\d,])' + total + '(?![\\d,])').test(shownText), 'the size of the collection (' + total + ') is not on show');
    assert.equal(await page.locator('#secnav .n, [data-count]').count(), 0, 'section tabs carry no counts');
    assert.equal(await page.locator('#sources .letters, #sources .letterhead').count(), 0, 'the letter list is gone');
    const first = sorted[0];
    const row = page.locator('#src-' + first.id);
    assert.equal((await row.locator('.src__t').textContent()).trim(), first.t);
    assert.equal(await row.locator('.src__toggle').getAttribute('aria-expanded'), 'false');
    assert.equal(await row.locator('.src__panel').isVisible(), false);
    assert.match(await row.locator('.src__author').textContent(), /^Author: \S/);
    assert.match(await row.locator('.src__year').textContent(), /^Year: (\d{4}|n\.d\.)$/);
    const link = row.locator('.src__open a').first();
    assert.equal(await link.getAttribute('target'), '_blank'); assert.match(await link.getAttribute('rel'), /noopener/);
    assert.match(await link.textContent(), /^(Open work|Read file notice)/);
    assert.ok((await page.textContent('#sources')).includes(LINKS.notice), 'the notice about links and downloads stays above the catalog');
    pass('the catalog shows twenty works in citation order, each with title, author, year and a link, and no collection totals');

    // ── rows: author and year come from the record, with the citation as the fallback ──
    const shownFor = async w => { await open('#src=' + encodeURIComponent(w.id)); const r = page.locator('#src-' + w.id);
      return { author: (await r.locator('.src__author').textContent()).replace(/^Author: /, ''), year: (await r.locator('.src__year').textContent()).replace(/^Year: /, '') }; };
    const unnamed = W.find(w => /^not stated$/i.test(w.a)), undated = W.find(w => !w.y && /\(n\.d\.\)/.test(w.cit)), noted = W.find(w => /^\d{4}\s*\(/.test(w.y));
    assert.ok(unnamed && undated, 'the collection has records without an author and without a year');
    const u = await shownFor(unnamed);
    assert.ok(!/not stated/i.test(u.author) && unnamed.cit.startsWith(u.author), `${unnamed.id}: an unnamed record shows the name its citation is filed under (${u.author})`);
    assert.equal((await shownFor(undated)).year, 'n.d.');
    for (const w of W.filter(w => /^\d{4}$/.test(w.y)).slice(0, 3)) assert.equal((await shownFor(w)).year, w.y);
    if (noted) {
      assert.equal((await shownFor(noted)).year, noted.y.slice(0, 4));
      assert.ok((await page.locator('#src-' + noted.id + ' .src__date').textContent()).includes(noted.y), 'a date recorded with a note keeps the note with the citation');
    }
    pass('rows show the record\'s author and year, falling back to the citation when the record names neither');

    // ── opening a row ──
    await open('#sources');
    const many = sorted.slice(0, 20).find(w => w.acts.length > 10), toggle = page.locator('#src-' + many.id + ' .src__toggle');
    await toggle.focus(); await page.keyboard.press('Enter');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    const panel = page.locator('#' + await toggle.getAttribute('aria-controls'));
    assert.ok(await panel.isVisible());
    assert.equal((await panel.locator('.src__cit').textContent()).replace(/\s+/g, ' ').trim(), ('Citation: ' + many.cit).replace(/\s+/g, ' ').trim());
    assert.ok((await panel.locator('.src__lic').textContent()).includes('License: ' + many.lic));
    assert.equal(await panel.locator('.src__acts li:not([hidden]) [data-open]').count(), 8, 'a long list of related ideas starts with eight');
    await panel.locator('[data-src-more]').click();
    assert.deepEqual(await panel.locator('.src__acts [data-open]').evaluateAll(bs => bs.filter(b => !b.closest('[hidden]')).map(b => b.getAttribute('data-open'))), many.acts);
    assert.equal(await panel.locator('[data-src-more]').count(), 0);
    assert.ok(await page.evaluate(() => document.activeElement.matches('.src__acts [data-open]')), 'focus moves to the first idea just revealed');
    // a related idea opens over the catalog; closing it returns to the same row, still open
    const before = await hash();
    await panel.locator('.src__acts [data-open]').first().click();
    await page.waitForSelector('#actDialog[open]');
    assert.equal(await page.textContent('#actDialogTitle'), A.find(a => a.id === many.acts[0]).t);
    await page.keyboard.press('Escape'); await page.waitForFunction(h => location.hash === h, before);
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.ok(await page.evaluate(() => document.activeElement.matches('.src__acts [data-open]')), 'focus returns to the idea that was opened');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false'); assert.equal(await panel.isVisible(), false);
    // a row whose original is a file: the row links to the verified webpage, the file stays behind its notice
    const filed = W.find(w => { const e = LINKS.entries.find(e => e.urls.includes(w.link.split('#')[0])); return e && e.page && e.kind !== 'page'; });
    await open('#src=' + encodeURIComponent(filed.id));
    assert.equal(await page.locator('#src-' + filed.id + ' .src__open a').count(), 1);
    assert.match(await page.locator('#src-' + filed.id + ' .src__open a').textContent(), /^Open work: /);
    assert.equal(await page.locator('#src-' + filed.id + ' .src__open a').getAttribute('href'), LINKS.entries.find(e => e.urls.includes(filed.link.split('#')[0])).page);
    assert.ok((await page.locator('#src-' + filed.id + ' .src__panel [data-source-file]').getAttribute('href')).startsWith('source-file.html#'));
    pass('a row opens to its full citation, license and related use-case ideas; an idea opens over the catalog and closes back to it');

    // ── turning pages ──
    await open('#sources');
    await page.click('#srcNext');
    assert.deepEqual(await ids(), sorted.slice(20, 40).map(w => w.id));
    assert.equal(await status(), `Showing sources 21–40, page 2 of ${pages}.`);
    assert.equal(await hash(), '#sources?page=2');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'h-catalog', 'turning a page from the foot of the list moves to its start');
    assert.equal(await page.inputValue('#srcPage'), '2');
    await page.focus('#srcPage'); await page.selectOption('#srcPage', String(pages));
    assert.deepEqual(await ids(), sorted.slice((pages - 1) * 20).map(w => w.id));
    assert.equal(await page.getAttribute('#srcNext', 'aria-disabled'), 'true');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'srcPage', 'the page menu keeps the focus');
    await page.click('#srcNext', { force: true });
    assert.equal(await hash(), '#sources?page=' + pages, 'Next does nothing on the last page');
    await page.click('#srcPrev');
    assert.equal(await hash(), '#sources?page=' + (pages - 1));
    await open('#sources?page=4');
    assert.deepEqual(await ids(), sorted.slice(60, 80).map(w => w.id), 'a page address restores the page');
    await open('#sources?page=999');
    assert.equal(await hash(), '#sources?page=' + pages, 'a page past the end lands on the last page');
    await open('#sources');
    assert.deepEqual(await everyPage(), sorted.map(w => w.id), 'every work appears once across the pages');
    const letters = await page.$$eval('#srcPage option', os => os.map(o => o.textContent));
    assert.equal(letters[0], `1 of ${pages} · ${sorted[0].lt}` + (sorted[19].lt === sorted[0].lt ? '' : '–' + sorted[19].lt));
    pass(`${pages} pages of twenty: Next, Previous, the page menu and page addresses agree, and every work is listed once`);

    // ── sorting ──
    await open('#sources');
    await page.selectOption('#srcSort', 'year');
    assert.equal(await hash(), '#sources?sort=year');
    const years = (await ids()).map(id => parseInt(yearOf(WORK[id]), 10) || 0);
    assert.ok(years.every((y, i) => i === 0 || years[i - 1] >= y) && years[0] === Math.max(...W.map(w => parseInt(yearOf(w), 10) || 0)), 'newest first');
    await page.selectOption('#srcSort', 'title');
    const titles = await page.$$eval('#sources .src__t', ts => ts.map(t => t.textContent));
    const key = t => t.toLowerCase().replace(/^[^\p{L}\p{N}]+/u, '').replace(/^(a|an|the)\s+/, '');
    assert.ok(titles.every((t, i) => i === 0 || key(titles[i - 1]).localeCompare(key(t)) <= 0), 'titles A to Z, without their opening punctuation or article: ' + titles.slice(0, 4).join(' | '));
    await open('#sources?sort=title&page=2');
    assert.equal(await page.inputValue('#srcSort'), 'title'); assert.equal(await page.inputValue('#srcPage'), '2');
    pass('the catalog sorts by citation, title or year, and the order is part of its address');

    // ── searching: one search, typed in either field ──
    await open('#sources');
    const word = ['learning', 'education', 'teaching', 'generative'].find(x => { const n = sorted.filter(w => matchesQuery(w, x)).length; return n > 20 && n < W.length; });
    assert.ok(word, 'a search with more than one page of matches');
    const found = sorted.filter(w => matchesQuery(w, word));
    await page.fill('#srcq', word);
    await page.waitForFunction(() => /match/.test(document.getElementById('srcCount').textContent));
    assert.equal(await status(), `${num(found.length)} sources match “${word}”. Showing 1–20, page 1 of ${Math.ceil(found.length / 20)}.`);
    assert.equal(await page.inputValue('#gq'), word, 'the search above the sections shows the same words');
    assert.equal(await hash(), '#sources?q=' + word);
    assert.deepEqual(await everyPage(), found.map(w => w.id));
    await page.click('#clearSrcSearch');
    assert.equal(await hash(), '#sources'); assert.equal(await page.inputValue('#srcq'), ''); assert.equal(await page.inputValue('#gq'), '');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'h-catalog');
    await page.fill('#gq', 'zzzznomatch');
    await page.waitForSelector('#sources .empty');
    assert.equal(await status(), '0 sources match “zzzznomatch”.');
    assert.equal(await page.inputValue('#srcq'), 'zzzznomatch'); assert.equal(await page.locator('#sources .pager').count(), 0);
    // from the use-case ideas: "N sources also match your search" leads to those sources
    const author = sorted.find(w => /^[A-Z][a-z]{5,}, [A-Z]\./.test(w.a)).a.split(',')[0], byAuthor = sorted.filter(w => matchesQuery(w, author));
    await open('#activities?q=' + encodeURIComponent(author));
    await page.click('[data-goto-sources]');
    assert.equal(await hash(), '#sources?q=' + encodeURIComponent(author));
    assert.deepEqual(await ids(), byAuthor.slice(0, 20).map(w => w.id));
    pass('searching from either field filters the catalog, records its address, and clears back to every source');

    // ── browse by faculty task ──
    await open('#sources');
    assert.deepEqual(await page.$$eval('#sources [data-src-task]', bs => bs.map(b => b.textContent.trim())), TASKS.map(t => t.label));
    for (const t of TASKS) {
      const works = taskWorks(t).sort(byCitation), acts = taskActs(t), chip = page.locator(`[data-src-task="${t.key}"]`);
      await chip.click();
      assert.equal(await chip.getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('#sources [data-src-task][aria-pressed="true"]').count(), 1);
      assert.equal(await hash(), '#sources?task=' + t.key);
      assert.equal(await page.textContent('#h-catalog'), t.label);
      assert.ok((await status()).startsWith(`${num(works.length)} work${works.length === 1 ? '' : 's'} cited for this task.`), t.key + ': ' + await status());
      assert.deepEqual(await everyPage(), works.map(w => w.id), t.key + ': exactly the works its use-case ideas cite');
      // the filters are named, and the link leads to the same use-case ideas
      const tags = await page.$$eval('#sources .src-task .tag', ts => ts.map(x => x.textContent));
      assert.equal(tags.length, Object.keys(t.match).length);
      const see = page.locator('#sources .src-task a.btn');
      assert.equal((await see.textContent()).trim(), `See the ${num(acts.length)} use-case idea${acts.length === 1 ? '' : 's'}`);
      const href = await see.getAttribute('href');
      const expected = '#activities?' + ['focus', 'task', 'theme', 'cap', 'role', 'move', 'op'].filter(k => t.match[k]).map(k => k + '=' + encodeURIComponent(t.match[k])).join('&');
      assert.equal(href, expected);
    }
    // the last task's link, followed: the Register's own filter returns the same number of ideas
    const last = TASKS[TASKS.length - 1];
    await page.click('#sources .src-task a.btn');
    await page.waitForFunction(() => /matching your filters/.test(document.getElementById('actCount').textContent));
    assert.ok((await page.textContent('#actCount')).includes('of ' + num(taskActs(last).length) + ' use-case idea'), 'the linked list holds the same use-case ideas');
    // an opened row sorts its related ideas into those for the task and the rest
    const t0 = TASKS[0], set0 = new Set(taskActs(t0).map(a => a.id));
    const mixed = taskWorks(t0).sort(byCitation).find(w => w.acts.some(id => set0.has(id)) && w.acts.some(id => !set0.has(id)));
    await open('#sources?task=' + t0.key);
    assert.equal(await page.getAttribute(`[data-src-task="${t0.key}"]`, 'aria-pressed'), 'true', 'a task address restores the task');
    if (mixed) {
      while (!(await ids()).includes(mixed.id)) await page.click('#srcNext');
      await page.click('#src-' + mixed.id + ' .src__toggle');
      const groups = await page.$$eval('#src-' + mixed.id + ' .src__sub', ps => ps.map(p => p.textContent));
      assert.deepEqual(groups, ['Related use-case ideas for this task', 'Other use-case ideas that cite this work']);
      assert.deepEqual(await page.$$eval('#src-' + mixed.id + ' .src__acts:first-of-type [data-open]', bs => bs.map(b => b.getAttribute('data-open'))), mixed.acts.filter(id => set0.has(id)));
    }
    // a search within a task, cleared on its own; then the task chosen again to leave it
    const big = TASKS.map(t => [t, taskWorks(t)]).sort((x, y) => y[1].length - x[1].length)[0], inTask = big[1].filter(w => matchesQuery(w, 'ai')).sort(byCitation);
    await open('#sources?task=' + big[0].key);
    await page.fill('#srcq', 'ai');
    await page.waitForFunction(() => /match/.test(document.getElementById('srcCount').textContent));
    assert.ok((await status()).startsWith(`${num(inTask.length)} work${inTask.length === 1 ? '' : 's'} cited for this task match${inTask.length === 1 ? 'es' : ''} “ai”.`), await status());
    assert.equal(await hash(), '#sources?q=ai&task=' + big[0].key);
    assert.deepEqual(await ids(), inTask.slice(0, 20).map(w => w.id));
    await page.click('[data-src-clear="q"]');
    assert.equal(await hash(), '#sources?task=' + big[0].key);
    await page.click(`[data-src-task="${big[0].key}"]`);
    assert.equal(await hash(), '#sources'); assert.equal(await page.locator('#sources [data-src-task][aria-pressed="true"]').count(), 0);
    assert.equal(await page.locator('#sources .src-task').count(), 0);
    await page.click(`[data-src-task="${t0.key}"]`); await page.click('#clearSrcSearch');
    assert.equal(await hash(), '#sources', '"Show all sources" leaves the task');
    await open('#sources?task=no-such-task');
    assert.equal(await hash(), '#sources', 'an unknown task is dropped from the address');
    pass('each faculty task lists exactly the works its use-case ideas cite, names its filters, and links to the same ideas');

    // ── one work by its address ──
    const far = sorted[sorted.length - 1];
    await open('#sources?q=feedback&task=' + t0.key);
    await page.evaluate(id => { location.hash = '#src=' + id; }, far.id);
    await page.waitForSelector('#src-' + far.id + '.is-target');
    assert.ok(await page.locator('#src-' + far.id + ' .src__panel').isVisible());
    assert.equal(await page.inputValue('#srcPage'), String(pages)); assert.equal(await page.inputValue('#srcq'), '');
    assert.equal(await hash(), '#src=' + far.id, 'the address stays the work\'s own');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'src-' + far.id);
    assert.equal(await page.locator('#sources .is-target').count(), 1);
    await page.click('#srcPrev');
    assert.equal(await hash(), '#sources?page=' + (pages - 1)); assert.equal(await page.locator('#sources .is-target').count(), 0);
    await open('#src=NOT-A-SOURCE');
    assert.ok(await page.isVisible('#missingSrc')); assert.equal((await ids()).length, 20);
    pass('#src=<id> turns to the work\'s page of the whole catalog, opens it and marks it; an unknown identifier gets a plain note');

    // ── section tabs and history ──
    await open('#sources?page=3');
    await page.click('#secnav a[data-sec="policies"]');
    await page.click('#secnav a[data-sec="sources"]');
    assert.equal(await hash(), '#sources?page=3', 'the Sources tab returns to the catalog as it was left');
    await page.goBack(); assert.equal(await hash(), '#policies');
    await page.goBack(); await page.waitForFunction(() => location.hash === '#sources?page=3');
    assert.deepEqual(await ids(), sorted.slice(40, 60).map(w => w.id));
    assert.deepEqual(errors, [], 'no script errors');
    await context.close();
    pass('the catalog keeps its place across section tabs and Back');

    // ── narrow screens ──
    const phone = await createContext(browser, { viewport: { width: 320, height: 700 } }), small = await phone.newPage();
    await small.goto(server.url('register.html#sources?task=' + t0.key)); await small.waitForSelector('html[data-ready]'); await small.waitForSelector('#srcCount');
    for (const b of await small.$$('#sources .src__toggle')) await b.click();
    assert.ok(await small.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'no sideways scrolling at 320px with every row open');
    assert.equal(await small.locator('#sources .srchead').isVisible(), false, 'the column header gives way to stacked rows');
    await phone.close();
    pass('rows stack on a narrow screen without sideways scrolling');
  } finally { await browser.close(); await server.close(); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });

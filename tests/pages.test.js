/* Browser checks for What If AI and The Register. Run after `python3 scripts/build.py`:
 *   npm ci && npx playwright install chromium   (first time)
 *   npm run test:pages                            (or: node tests/pages.test.js [distDir])
 * Exits non-zero if any check fails. Every check prints PASS/FAIL with a reason.
 */
const { chromium } = require('playwright');
const { createContext } = require('./browser');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = path.resolve(process.argv[2] || path.join(ROOT, '_site'));
const { start } = require('./serve');
let SRV = null;
const URL = f => SRV.url(f);
const results = [];
function check(name, ok, detail) { results.push({ name, ok: !!ok, detail }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); }
/* the manifest a page's boot.js reads: which data files and scripts it loads */
function manifest(file) {
  const html = fs.readFileSync(path.join(SITE, file), 'utf8');
  const m = /<script id="site-manifest" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
  return m ? JSON.parse(m[1]) : null;
}
const siteFile = rel => fs.readFileSync(path.join(SITE, rel.replace(/^\/?/, '')), 'utf8');
/* navigate, then wait until boot.js has loaded the data and run the page's scripts */
async function go(p, f) {
  /* closing a dialog that opened its own history entry goes Back; if that traversal is still pending, it can
     interrupt the next navigation, so wait for it and navigate again */
  try { await p.goto(URL(f)); }
  catch (e) { if (!/interrupted by another navigation|ERR_ABORTED/.test(String(e))) throw e; await p.waitForTimeout(150); await p.goto(URL(f)); }
  await p.waitForSelector('html[data-ready]', { state: 'attached', timeout: 15000 });
}
/* phrases whose audience is the project, not a faculty reader; none may appear in either page */
const INTERNAL = ['crosswalk', 'assignment pass', 'fingerprint', 'build 5ffdfb', 'schema v3',
  'csr-0', 'stamped from', 'canonical record', 'mechanism grid', 'void cell'];
function leaks(text) { const t = text.toLowerCase(); return INTERNAL.filter(w => t.indexOf(w) >= 0); }
async function overflow(page) { return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); }

(async () => {
  SRV = await start({ dir: SITE });
  // ── static: one store, public fields only
  const m1 = manifest('what-if-ai.html'), m2 = manifest('register.html');
  check('both pages load the same activity file (one download, cached for the other page)', m1 && m2 && m1.data.acts === m2.data.acts, m1 && m1.data.acts);
  const a1 = siteFile(m1.data.acts);
  const ACTS = JSON.parse(a1);
  const REGD = JSON.parse(siteFile(m2.data.register));
  const RELEASE = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'release.json'), 'utf8'));
  const ids = new Set(ACTS.acts.map(a => a.id)), liveIdsAll = ids;
  check('the page store holds exactly the approved public activities', ids.size === RELEASE.counts.activities && ACTS.acts.length === ids.size, ids.size + ' activities');
  check('the served data matches the public collection with its license scope, byte for byte', require('crypto').createHash('sha256').update(fs.readFileSync(path.join(SITE, m1.data.acts))).digest('hex') === require('../content/tool-license.json').output_sha256['acts.json'], RELEASE.release);
  const internalKeys = ['rq', 'vs', 'nf', 'ibasis', 'org', 'capb', 'fl', 'rs', 'cell', 'adm', 'gateb'];
  check('activity records carry no review or build fields', ACTS.acts.every(a => internalKeys.every(k => !(k in a))), internalKeys.join(', '));
  const regInternal = ['held', 'retired', 'xw', 'queues', 'audit', 'decisions', 'schema_map', 'schema_gaps', 'recon', 'rules', 'platforms'];
  check('The Register store carries no project-record sections', regInternal.every(k => !(k in REGD)), Object.keys(REGD).join(', '));
  check('stamps agree', JSON.stringify(ACTS.stamp) === JSON.stringify(REGD.stamp), ACTS.stamp.fingerprint);
  for (const f of ['what-if-ai.html', 'register.html']) {
    const html = fs.readFileSync(path.join(SITE, f), 'utf8');
    check(f + ': footer states the scoped CC BY-NC-ND 4.0 tool license with the deed link',
      html.includes('https://creativecommons.org/licenses/by-nc-nd/4.0/') && html.includes('Attribution-NonCommercial-NoDerivatives 4.0 International License') && html.includes('Each use-case idea keeps its own stated license'),
      'license text and link');
  }

  const browser = await chromium.launch();
  const ctx = await createContext(browser, { viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  // ══════════════ What If AI ══════════════
  await go(page, 'what-if-ai.html');
  check('What If AI: document title', (await page.title()) === 'What If AI | Lewis University Library', await page.title());
  check('What If AI: display title', (await page.textContent('h1')).replace(/\s+/g, ' ').trim() === 'What If AI');
  const hdrText = (await page.textContent('header.hdr, .hdr')).replace(/\s+/g, ' ');
  check('What If AI: the header names the tool an AI use-case explorer for faculty and says what it is for',
    hdrText.includes('Lewis University Library · AI Use-Case Explorer for Faculty') &&
    hdrText.includes('A context-driven tool for exploring whether and how generative AI could assist given your goals and constraints. Start with a task from your teaching, research, or administrative work. No AI experience needed.'), hdrText.slice(0, 160));
  const landmarks = await page.evaluate(() => ['header', 'main', 'footer', 'nav'].map(t => document.querySelectorAll(t).length));
  check('What If AI: landmarks present (header, main, footer, nav)', landmarks.every(n => n > 0), landmarks.join('/'));
  check('What If AI: skip link targets main', await page.$eval('.skip', a => a.getAttribute('href') === '#main' && !!document.getElementById('main')));
  const radios = await page.$$('#wizard input[type=radio][name="q-focus"]');
  check('What If AI: first question offers three real radio options', radios.length === 3, radios.length + ' options');
  // no activity counts beside options on any of the four choice questions; every option offered still leads somewhere
  const countsShown = [];
  await page.check('input[value="teaching"]');
  for (const key of ['focus', 'task', 'disc', 'depth']) {
    await go(page, 'what-if-ai.html#q=' + key + '&a=focus:teaching'); await page.waitForTimeout(40);
    const t = await page.$$eval('#wizard .opt', os => os.map(o => o.textContent));
    if (await page.$('#wizard .opt__n') || t.some(x => /\b\d+\s*(matching\s*)?(?:activit|use-case idea)/i.test(x))) countsShown.push(key);
  }
  check('What If AI: the four choice questions show no activity counts beside options', countsShown.length === 0, countsShown.join(', ') || 'none shown');
  await go(page, 'what-if-ai.html#q=task&a=focus:teaching'); await page.waitForTimeout(40);
  const taskVals = await page.$$eval('#wizard input[name="q-task"]', is => is.map(i => i.value));
  const deadTasks = [];
  for (const v of taskVals) { await go(page, 'what-if-ai.html#a=focus:teaching;task:' + v); if ((await page.$$('#plan [data-card]')).length === 0) deadTasks.push(v); }
  check('What If AI: every option offered still leads to activities', taskVals.length > 1 && deadTasks.length === 0, taskVals.length + ' task options, dead: ' + (deadTasks.join(',') || 'none'));

  // keyboard: choose with arrows, advance, focus moves to the new question
  await go(page, 'what-if-ai.html');
  await page.focus('input[value="teaching"]');
  await page.keyboard.press('ArrowDown');
  const sel = await page.$eval('input[name="q-focus"]:checked', i => i.value);
  check('What If AI: options operate from the keyboard (arrow keys)', sel === 'research_own', 'selected ' + sel);
  await page.click('#next');
  const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
  check('What If AI: focus moves to the new question heading', focused === 'qTitle', focused);

  // limits: every activity shown satisfies the rule-out
  await go(page, 'what-if-ai.html#a=focus:teaching;task:design;lim:noai');
  const shownIds = await page.$$eval('#plan [data-card]', cs => cs.map(c => c.getAttribute('data-card')));
  const unknownIds = await page.$$eval('#plan [data-match-group="unknown"] [data-card]', cs => cs.map(c => c.getAttribute('data-card')));
  const BY = {}; ACTS.acts.forEach(a => BY[a.id] = a);
  check('What If AI: a rule-out removes every activity it names', shownIds.length > 0 && shownIds.every(i => !!BY[i].na || ['faculty_or_staff', 'optional', 'none'].includes(BY[i].op) ||
    (unknownIds.includes(i) && BY[i].op === 'not_specified')) && !shownIds.some(i => BY[i].op === 'students' && !BY[i].na), shownIds.length + ' checked, ' + unknownIds.length + ' to verify');
  check('What If AI: with students using no AI tool, activities where only the instructor uses one are offered', shownIds.some(i => BY[i].op === 'faculty_or_staff' && BY[i].ac === 'student'), shownIds.length + ' checked');
  // gate: nothing that fails the admission test is recommended
  await go(page, 'what-if-ai.html#a=focus:teaching');
  const allShown = await page.$$eval('#plan [data-card]', cs => cs.map(c => c.getAttribute('data-card')));
  check('What If AI: activities that fail the admission test are never recommended', allShown.every(i => !['active', 'passive'].includes(BY[i].icap)));

  // deep links
  await go(page, 'what-if-ai.html#a=focus:teaching;task:feedback');
  const n1 = (await page.$$('#plan [data-card]')).length;
  await go(page, 'what-if-ai.html#a=focus:teaching;task:feedback');
  check('What If AI: a shared link restores the same results', n1 > 0 && n1 === (await page.$$('#plan [data-card]')).length, n1 + ' cards');
  await page.goto('about:blank'); await go(page, 'what-if-ai.html#a=focus:nonsense;task:<script>');
  check('What If AI: a malformed link falls back to the questions', await page.isVisible('#wizard .qpanel'));
  await go(page, 'what-if-ai.html#a=focus:admin;task:creative;lim:noai+nostudent+nopaid+noaccount+nokit+nodisclose+noapproval');
  check('What If AI: a very narrow answer set ends in results or a clear empty state',
    (await page.$$('#plan [data-card]')).length > 0 || await page.isVisible('#plan .empty'));

  // detail dialog: opens, shows provenance, Escape closes, focus returns
  await go(page, 'what-if-ai.html#a=focus:teaching;task:feedback');
  const opener = await page.$('#plan [data-open]');
  const oid = await opener.getAttribute('data-open');
  await opener.click();
  check('What If AI: activity details open in a dialog', await page.$eval('#actDialog', d => d.open));
  const dtext = await page.textContent('#actDialog');
  check('What If AI: details carry source, license and attribution', /Source and license/.test(dtext) && dtext.includes(BY[oid].lic), BY[oid].lic);
  check('What If AI: details carry cautions before use', /Before you use it|How people and the AI tool divide the work/.test(dtext));
  check('What If AI: details no longer show the activity ID', !/Activity ID/i.test(dtext) && !dtext.includes(oid));
  const regLink = await page.$eval('#actDialog .idline a', a => ({ href: a.getAttribute('href'), text: a.textContent.trim() })).catch(() => null);
  check('What If AI: details end with "Open in The Register" linking to that activity', regLink && regLink.text === 'Open in The Register' && regLink.href === 'register.html#act=' + encodeURIComponent(oid), JSON.stringify(regLink));
  check('What If AI: no blank separator or dangling punctuation at the foot of details', (await page.$eval('#actDialog .idline', p => p.textContent.trim())) === 'Open in The Register');
  await page.keyboard.press('Escape');
  const back = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-open'));
  check('What If AI: Escape closes the dialog and returns focus to its opener', !(await page.$eval('#actDialog', d => d.open)) && back === oid);

  // field tags on result cards
  const tagInfo = await page.$$eval('#plan [data-card]', cs => cs.map(c => ({ id: c.getAttribute('data-card'), tags: [...c.querySelectorAll('.ftag')].map(t => t.textContent.trim()) })));
  check('What If AI: every result card shows at least one field tag', tagInfo.length > 0 && tagInfo.every(x => x.tags.length > 0), tagInfo.length + ' cards');
  check('What If AI: field tags match the activity\'s own field metadata', tagInfo.every(x => (BY[x.id].ft || []).length ? JSON.stringify(x.tags) === JSON.stringify(BY[x.id].ft) : x.tags[0] === 'Field not specified'));
  const crossMisuse = ACTS.acts.filter(a => (a.ft || []).includes('Cross-curricular') && a.ft.length > 1);
  check('What If AI: "Cross-curricular" is never combined with named fields', crossMisuse.length === 0, crossMisuse.length + ' misuses');
  const crossOk = ACTS.acts.filter(a => (a.ft || []).includes('Cross-curricular')).every(a => a.disc === 'interdisciplinary' || /discipline_general|interdisciplinary|Any course|Any field/.test(a.fld || ''));
  check('What If AI: "Cross-curricular" appears only where the record says so', crossOk);
  const multi = ACTS.acts.filter(a => (a.ft || []).length > 1).length;
  check('What If AI: multi-field activities carry each field', multi > 0, multi + ' multi-field activities');

  // walkthrough
  await go(page, 'what-if-ai.html');
  await page.click('.hdr [data-open-tour]');
  check('What If AI: the walkthrough opens from the header', await page.$eval('#tourDialog', d => d.open));
  const nSlides = (await page.$$('#tourDialog [data-slide]')).length;
  check('What If AI: the walkthrough has nine steps and shows its position', nSlides === 9 && (await page.textContent('#tourPos')) === '1 of 9', nSlides + ' / ' + await page.textContent('#tourPos'));
  await page.click('#tourNext');
  check('What If AI: Next moves to step 2 and announces it', (await page.textContent('#tourPos')) === '2 of 9' && await page.$eval('#tourDialog [data-slide]:nth-child(2)', s => !s.hidden && s.getAttribute('aria-label') === '2 of 9'));
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  check('What If AI: arrow keys move through the walkthrough', (await page.textContent('#tourPos')) === '4 of 9');
  await page.click('#tourPrev');
  check('What If AI: Previous moves back', (await page.textContent('#tourPos')) === '3 of 9');
  await page.keyboard.press('End');
  check('What If AI: the last step offers Finish', (await page.textContent('#tourNext')).includes('Finish') && (await page.textContent('#tourPos')) === '9 of 9');
  const autoAdvance = await page.textContent('#tourPos'); await page.waitForTimeout(1200);
  check('What If AI: the walkthrough never advances by itself', (await page.textContent('#tourPos')) === autoAdvance);
  await page.click('#tourNext');
  const tourFocus = await page.evaluate(() => document.activeElement && document.activeElement.hasAttribute('data-open-tour'));
  check('What If AI: Finish closes the walkthrough and returns focus to its button', !(await page.$eval('#tourDialog', d => d.open)) && tourFocus);
  await page.click('.hdr [data-open-tour]'); await page.keyboard.press('Escape');
  check('What If AI: Escape dismisses the walkthrough', !(await page.$eval('#tourDialog', d => d.open)));
  await page.goto('about:blank'); await go(page, 'what-if-ai.html#tour'); await page.waitForTimeout(80);
  check('What If AI: a #tour link opens the walkthrough', await page.$eval('#tourDialog', d => d.open));
  const artText = await page.$$eval('#tourDialog .tour__art svg text', t => t.length);
  check('What If AI: walkthrough illustrations carry no text and are hidden from assistive technology', artText === 0 && await page.$$eval('#tourDialog .tour__art', as => as.every(a => a.getAttribute('aria-hidden') === 'true')));

  // history: questions and results have addresses, so Back and Forward work
  await page.goto('about:blank'); await go(page, 'what-if-ai.html');
  await page.check('input[value="teaching"]'); await page.click('#next');
  check('What If AI: moving to a question gives it an address', /#q=task&a=focus:teaching/.test(page.url()), page.url().split('#')[1]);
  await page.goBack(); await page.waitForTimeout(80);
  check('What If AI: browser Back returns to the previous question with the answer kept',
    (await page.textContent('#qTitle')) === 'What are you working on?' && await page.isChecked('input[value="teaching"]'));
  await page.goForward(); await page.waitForTimeout(80);
  check('What If AI: browser Forward returns to the next question', (await page.textContent('#qTitle')) === 'What would you like to do?');
  const fwdFocus = await page.evaluate(() => document.activeElement && document.activeElement.id);
  check('What If AI: after Back or Forward, focus is on the question heading', fwdFocus === 'qTitle', fwdFocus);
  await go(page, 'what-if-ai.html#a=focus:teaching;task:feedback'); await page.waitForTimeout(40);
  await page.click('#redo'); await page.waitForTimeout(40);
  await page.goBack(); await page.waitForTimeout(80);
  check('What If AI: Back from “Change my answers” returns to the results', await page.isVisible('#plan [data-card]'));
  // an answer that no longer applies after an earlier change is cleared, not left hidden
  await go(page, 'what-if-ai.html#q=focus&a=focus:admin;task:creative'); await page.waitForTimeout(40);
  await page.check('input[value="teaching"]');
  const pruned = await page.evaluate(() => location.hash);
  const creativeTeach = ACTS.acts.some(a => a.focus === 'teaching' && a.task.includes('creative') && !['active','passive'].includes(a.icap));
  check('What If AI: changing the first answer clears a later answer that no longer applies', creativeTeach ? /task:creative/.test(pruned) : !/task:creative/.test(pruned), pruned);
  // a chip for level/setting opens the field question with a sensible position
  await go(page, 'what-if-ai.html#a=focus:teaching;lvl:grad'); await page.waitForTimeout(40);
  await page.click('#plan .answer:has-text("Level")');
  const qs = await page.textContent('.qstep');
  check('What If AI: the Level chip opens the field question with a real position', /Question [1-9] of [1-9]/.test(qs) && (await page.textContent('#qTitle')) === 'What is your field?', qs);

  // saved activities
  await page.evaluate(() => localStorage.clear());
  await go(page, 'what-if-ai.html#a=focus:teaching;task:feedback');
  let saves = await page.$$('#plan button[data-save]');
  await saves[0].click();
  check('What If AI: Save marks the activity saved', (await saves[0].getAttribute('aria-pressed')) === 'true' && (await saves[0].textContent()).includes('Saved'));
  check('What If AI: saved count updates', (await page.textContent('.topbar [data-saved-count]')) === '1');
  await page.waitForTimeout(120);
  check('What If AI: saving is announced to assistive technology', /Saved:/.test(await page.textContent('#srStatus')), await page.textContent('#srStatus'));
  await saves[0].click();
  check('What If AI: pressing Save again unsaves (no duplicates)', (await page.textContent('.topbar [data-saved-count]')) === '0');
  await saves[0].click(); await saves[1].click(); await saves[2].click();
  const savedIds = await page.evaluate(() => SITE.Saved.ids());
  check('What If AI: saved list has no duplicates', new Set(savedIds).size === savedIds.length && savedIds.length === 3, savedIds.length + ' saved');
  await page.reload(); await page.waitForSelector('html[data-ready]', { state: 'attached' });
  check('What If AI: saved activities persist across a reload', (await page.textContent('.topbar [data-saved-count]')) === '3');
  await page.click('.topbar [data-open-saved]');
  check('What If AI: the saved drawer opens and lists the selection', await page.$eval('#savedDrawer', d => d.open) && (await page.$$('#savedBody .saved-item')).length === 3);
  await page.click('#savedBody [data-open]');
  check('What If AI: an activity opens from the saved drawer', await page.$eval('#actDialog', d => d.open));
  await page.keyboard.press('Escape');
  const inDrawer = await page.evaluate(() => !!document.activeElement.closest('#savedDrawer') && document.activeElement.hasAttribute('data-open'));
  check('What If AI: closing that activity returns focus to its View button in the drawer', inDrawer);
  await page.keyboard.press('Escape');
  const toSavedBtn = await page.evaluate(() => document.activeElement && document.activeElement.hasAttribute('data-open-saved'));
  check('What If AI: closing the drawer returns focus to the Saved activities button', toSavedBtn);
  await page.click('.topbar [data-open-saved]');
  await page.click('#savedBody [data-unsave]');
  check('What If AI: an item can be removed from the drawer', (await page.$$('#savedBody .saved-item')).length === 2 && (await page.textContent('.topbar [data-saved-count]')) === '2');
  // print
  await page.evaluate(() => { window.__printed = 0; window.print = function () { window.__printed++; }; });
  await page.click('#printSaved');
  await page.waitForTimeout(150);
  const pr = await page.evaluate(() => ({ printed: window.__printed, arts: document.querySelectorAll('#printRoot article').length,
    buttons: document.querySelectorAll('#printRoot button').length, cls: document.body.classList.contains('print-saved') }));
  check('What If AI: Print builds a clean print view of exactly the saved activities', pr.printed === 1 && pr.arts === 2 && pr.buttons === 0, JSON.stringify(pr));
  await page.evaluate(() => document.body.classList.add('print-saved'));
  await page.emulateMedia({ media: 'print' });
  const pv = await page.evaluate(() => ({ app: getComputedStyle(document.querySelector('.app')).display,
    root: getComputedStyle(document.getElementById('printRoot')).display, top: getComputedStyle(document.querySelector('.topbar')).display,
    foot: getComputedStyle(document.querySelector('.site-foot')).display }));
  check('What If AI: in print, only the saved activities appear', pv.app === 'none' && pv.root === 'block' && pv.top === 'none' && pv.foot === 'none', JSON.stringify(pv));
  const prText = await page.textContent('#printRoot');
  check('What If AI: printed activities keep citation and license', /Source and license/.test(prText) && /License/.test(prText));
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => document.body.classList.remove('print-saved'));
  // clear all, with confirmation
  await page.click('.topbar [data-open-saved]');
  await page.click('#clearSaved');
  check('What If AI: Clear all asks for confirmation first', await page.isVisible('#clearConfirm') && (await page.textContent('.topbar [data-saved-count]')) === '2');
  await page.click('#clearYes');
  check('What If AI: confirmed Clear all empties the selection', (await page.textContent('.topbar [data-saved-count]')) === '0' && /No saved use-case ideas yet/.test(await page.textContent('#savedBody')));
  await page.keyboard.press('Escape');

  const guideIcons = await page.$$eval('a[href*="genaifacultystaff"]', as => as.map(a => (a.querySelector('use') || {}).getAttribute ? a.querySelector('use').getAttribute('href') : ''));
  // the floating menu and the footer link to the guide (the header's copy was removed on 2026-11-03)
  check('What If AI: every link to the Gen AI Guide carries the robot icon', guideIcons.length >= 2 && guideIcons.every(h => h === '#i-robot'), guideIcons.join(' '));
  check('What If AI: no internal project language in the page', leaks(await page.evaluate(() => document.body.innerText)).length === 0,
    leaks(await page.evaluate(() => document.body.innerText)).join(', ') || 'clean');

  // ══════════════ The Register ══════════════
  await go(page, 'register.html');
  check('The Register: document title names the section', /The Register \| Lewis University Library$/.test(await page.title()), await page.title());
  check('The Register: display title', (await page.textContent('h1')).replace(/\s+/g, ' ').trim() === 'The Register');
  const navs = await page.$$eval('#secnav a', as => as.map(a => a.textContent.replace(/\d[\d,]*/g, '').trim()));
  check('The Register: four collection sections, with How to use in the header',
    navs.length === 4 && !navs.some(t => /How to use|Platforms|Provenance|Held|Crosswalk|Method/.test(t)) && await page.locator('.hdr [data-open-register-tour]').count() === 1, navs.join(' | '));
  for (const s of ['activities', 'ai-types', 'policies', 'sources']) {
    await go(page, 'register.html#' + s); await page.waitForTimeout(60);
    const vis = await page.isVisible('#h-' + s);
    const cur = await page.$eval('#secnav a[aria-current="page"]', a => a.getAttribute('data-sec')).catch(() => '');
    check('The Register: section "' + s + '" renders and is marked current', vis && cur === s, cur);
    check('The Register: section "' + s + '" has no internal project language', leaks(await page.textContent('#' + s)).length === 0, leaks(await page.textContent('#' + s)).join(', ') || 'clean');
  }
  // How to use The Register: one dialog, also reached through the existing #about URL.
  await go(page, 'register.html#about'); await page.waitForTimeout(80);
  const rState = () => page.evaluate(() => [...document.querySelectorAll('#rtour [data-slide]')].map(s => !s.classList.contains('is-off') && !s.inert && s.getAttribute('aria-hidden') !== 'true'));
  const rN = (await page.$$('#rtour [data-slide]')).length;
  check('The Register: "How to use" is a nine-step walkthrough that shows its position', rN === 9 && (await page.textContent('#rtourPos')) === '1 of 9' && (await page.getAttribute('#rtourPrev', 'aria-disabled')) === 'true', rN + ' / ' + await page.textContent('#rtourPos'));
  check('The Register: only the current step is shown and reachable', JSON.stringify(await rState()) === JSON.stringify([true, false, false, false, false, false, false, false, false]));
  const rH0 = await page.$eval('#rtour', e => Math.round(e.getBoundingClientRect().height));
  await page.click('#rtourNext');
  const rs2 = await rState();
  check('The Register: Next moves to step 2 and announces it', (await page.textContent('#rtourPos')) === '2 of 9' && rs2[1] && !rs2[0] && (await page.$eval('#rtour [data-slide]:nth-child(2)', s => s.getAttribute('aria-label'))) === '2 of 9');
  check('The Register: the walkthrough keeps one height, so its controls stay put', rH0 === await page.$eval('#rtour', e => Math.round(e.getBoundingClientRect().height)));
  await page.focus('#rtourNext'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  check('The Register: arrow keys move through the walkthrough', (await page.textContent('#rtourPos')) === '4 of 9');
  await page.click('#rtourPrev');
  check('The Register: Previous moves back', (await page.textContent('#rtourPos')) === '3 of 9');
  const rDots = await page.$$('#rtour .tour__dot');
  await rDots[6].click();
  check('The Register: a step lamp jumps to its step', rDots.length === 9 && (await page.textContent('#rtourPos')) === '7 of 9' && (await page.$eval('#rtour .tour__dot[aria-current="step"]', d => d.getAttribute('data-rdot'))) === '6');
  await page.focus('#rtourNext'); await page.keyboard.press('End');
  check('The Register: the last step offers Start again', (await page.textContent('#rtourNext')).includes('Start again') && (await page.textContent('#rtourPos')) === '9 of 9');
  const rStay = await page.textContent('#rtourPos'); await page.waitForTimeout(1200);
  check('The Register: the walkthrough never advances by itself', (await page.textContent('#rtourPos')) === rStay);
  await page.click('#rtourNext');
  check('The Register: Start again returns to step 1', (await page.textContent('#rtourPos')) === '1 of 9');
  const rArt = await page.$$eval('#rtour .tour__art svg text', t => t.length);
  check('The Register: walkthrough illustrations carry no text and are hidden from assistive technology', rArt === 0 && await page.$$eval('#rtour .tour__art', as => as.length === 9 && as.every(a => a.getAttribute('aria-hidden') === 'true')));
  const rTitles = await page.$$eval('#rtour [data-slide] h3', h => h.map(x => x.textContent));
  check('The Register: the walkthrough keeps every part of the old "How to use" page',
    ['What is here', 'Source and license', 'How the collection was assembled', 'Saving and printing', 'Comparing saved use-case ideas', 'Feedback and corrections'].every(t => rTitles.includes(t)) &&
    /* the merged last step still covers giving feedback, corrections, and Ask Us */
    await page.$eval('#rtour [data-slide]:last-child', s => ['Give feedback', 'send feedback', 'Ask Us'].every(t => s.textContent.includes(t))), rTitles.join(' | '));
  const rTerms = await page.$$eval('#rtour .gloss dt', d => d.map(x => x.textContent));
  check('The Register: the walkthrough explains every part of an activity', ['Who does it', 'Scale', 'AI use', 'How the work is divided', 'Course AI policy', 'Before you use it'].every(t => rTerms.includes(t)), rTerms.join(' | '));
  await require('./register-tour-checks')(page,check);
  for (const [old, now] of [['platforms', 'ai-types'], ['provenance', 'sources'], ['held', 'about'], ['crosswalk', 'about'], ['method', 'about']]) {
    await go(page, 'register.html#' + old); await page.waitForTimeout(60);
    check('The Register: an old #' + old + ' address lands on "' + now + '"', await page.isVisible('#h-' + now));
  }
  // header: logo in the upper-left of the header, title centered on the page (both pages)
  for (const f of ['what-if-ai.html', 'register.html']) {
    await go(page, f); await page.waitForTimeout(60);
    const g = await page.evaluate(() => { const h = document.querySelector('header.hdr').getBoundingClientRect(), l = document.querySelector('.hdr__logo img').getBoundingClientRect(),
      t = document.querySelector('.hdr__title'), r = document.createRange(); r.selectNodeContents(t); const tr = r.getBoundingClientRect();
      return { logoLeft: l.left - h.left, logoTop: l.top - h.top, titleMid: (tr.left + tr.right) / 2, page: document.documentElement.clientWidth / 2, overlap: !(l.right < tr.left || l.bottom < tr.top) }; });
    check(f + ': the logo sits in the upper-left of the header', g.logoLeft < 60 && g.logoTop < 60, JSON.stringify({ l: Math.round(g.logoLeft), t: Math.round(g.logoTop) }));
    check(f + ': the title is centered on the page and clear of the logo', Math.abs(g.titleMid - g.page) < 6 && !g.overlap, Math.round(g.titleMid) + ' vs ' + g.page);
  }
  check('The published store agrees with itself on its totals', ACTS.n === ACTS.acts.length && REGD.counts.activities === ACTS.acts.length && REGD.counts.works === REGD.works.length,
    [ACTS.n, REGD.counts.activities, REGD.counts.works].join(' / '));
  // The size of the collection is not put on show: not in the section tabs, the section introductions, the
  // unfiltered lists' status lines, or What If AI's links to The Register. (Counts that answer a reader's own
  // search or filter stay.)
  const sizes = [ACTS.acts.length, REGD.works.length, ACTS.acts.filter(a => a.op === 'none').length].map(n => n.toLocaleString('en-US'));
  const onShow = text => sizes.filter(n => new RegExp('(^|[^\\d,])' + n + '(?![\\d,])').test(text));
  const seen = {};
  await go(page, 'register.html#activities');
  seen['section tabs'] = await page.textContent('#secnav');
  seen['use-case ideas, introduction'] = await page.textContent('#activities .sec-head');
  seen['use-case ideas, status line'] = await page.textContent('#actCount');
  await go(page, 'register.html#sources');
  seen['sources, introduction'] = await page.textContent('#sources .sec-head');
  seen['sources, status line'] = await page.textContent('#srcCount');
  await go(page, 'what-if-ai.html');
  seen['What If AI, first question'] = await page.textContent('#wizard');
  await go(page, 'what-if-ai.html#a='); await page.waitForTimeout(40);
  seen['What If AI, link to The Register'] = await page.textContent('#plan .browse');
  const shown = Object.keys(seen).filter(k => onShow(seen[k]).length);
  check('Neither page puts the size of the collection on show', shown.length === 0 && (await page.$$('#secnav .n, [data-count]')).length === 0 &&
    /Browse all use-case ideas in The Register/.test(seen['What If AI, link to The Register']) && /Showing the first 24 use-case ideas\./.test(seen['use-case ideas, status line']), shown.join('; ') || 'no totals');
  const synthCls = ['original_synthesis', 'hybrid_synthesis'], tierKeys = (ACTS.tiers || []).map(t => t[0]);
  check('No published activity belongs to a removed provenance class', ACTS.acts.every(a => a.cls !== 'source_uncertain') && ACTS.origin.every(o => o[0] !== 'source_uncertain') && REGD.origin.every(o => o[0] !== 'source_uncertain'));
  check('Synthesis classes appear only in the two labeled sets, and every set record is labeled', ACTS.acts.every(a => !synthCls.includes(a.cls) || tierKeys.includes(a.tier)) &&
    ACTS.acts.filter(a => a.tier).every(a => tierKeys.includes(a.tier)) && JSON.stringify(tierKeys) === JSON.stringify(['synthesis', 'remix']));
  await go(page, 'register.html#sources'); await page.click('#sources details.card summary');
  const legendText = await page.textContent('#sources');
  check('The Register: the provenance legend describes each class and both sets, and never the retired class', /Licensed Adaptation/.test(legendText) && /Hybrid Synthesis/.test(legendText) && /Original Synthesis/.test(legendText) &&
    /Synthesis set/.test(legendText) && /Remix set/.test(legendText) && !/Source Under Review|not fully traced/i.test(legendText));
  for (const t of ACTS.tiers) {
    const sample = ACTS.acts.find(a => a.tier === t[0]);
    await go(page, 'register.html#act=' + sample.id); await page.waitForSelector('#actDialog[open]');
    const body = await page.textContent('#actDialog .dlg__body');
    check('The Register: a ' + t[1].toLowerCase() + ' activity says which set it belongs to, that it is not yet tried, and what it draws on',
      body.includes(t[1] + '.') && body.includes('not yet tried') && body.includes('Works it draws on') && body.includes('What the output is checked against'), sample.id);
    if (sample.par) check('The Register: a remix names the published activity it builds on', body.includes('Builds on') && body.includes(ACTS.acts.find(a => a.id === sample.par).t), sample.par);
    await page.keyboard.press('Escape');
  }
  await go(page, 'register.html#activities?set=remix');
  const remixCount = ACTS.acts.filter(a => a.tier === 'remix').length;
  check('The Register: filtering by where an activity comes from returns the set', (await page.textContent('#actCount')).includes('of ' + Number(remixCount).toLocaleString('en-US')) &&
    (await page.$$eval('#actResults [data-card] .acard__facts', d => d.every(x => x.textContent.includes('Remix set')))), remixCount + ' expected');
  await go(page, 'register.html#activities?set=licensed');
  check('The Register: the licensed collection carries no set label', (await page.textContent('#actCount')).includes('of ' + Number(ACTS.acts.filter(a => !a.tier).length).toLocaleString('en-US')) &&
    (await page.$$eval('#actResults [data-card] .acard__facts', d => d.every(x => !/ set · not yet tried/.test(x.textContent)))));
  // Who uses the AI tool, and the renamed No-AI option
  const OPS = Object.fromEntries(ACTS.operators.map(o => [o[0], o]));
  const noaiLimit = ACTS.limits.find(l => l[0] === 'noai');
  check('The No-AI limit says students will not use an AI tool themselves', noaiLimit[1] === 'My students won’t use an AI tool themselves' && noaiLimit[2] === 'Includes use-case ideas where only the instructor uses an AI tool, use-case ideas that examine AI without one, use-case ideas whose AI step is optional, and use-case ideas with a stated route that uses no AI.');
  await go(page, 'what-if-ai.html#q=limits&a=focus:teaching;task:design');
  const limitsText = await page.textContent('#wizard');
  check('What If AI: the limit question offers the renamed option and explains it', limitsText.includes('My students won’t use an AI tool themselves') && limitsText.includes('students do not have to operate an AI tool') && limitsText.includes('the AI step is optional') && !/rather my students not use AI at all/.test(limitsText));
  for (const op of ['faculty_or_staff', 'optional', 'none', 'not_specified']) {
    const sample = ACTS.acts.find(a => a.op === op);
    await go(page, 'register.html#act=' + sample.id); await page.waitForSelector('#actDialog[open]');
    const body = await page.textContent('#actDialog .dlg__body');
    check('The Register: an activity says who uses the AI tool (' + op + ')', body.includes('Who uses an AI tool') && body.includes(OPS[op][2]), sample.id);
    await page.keyboard.press('Escape');
  }
  await go(page, 'register.html#activities?noai=1');
  check('The Register: “Students use no AI tool” returns what the limit admits', (await page.textContent('#actCount')).includes('of ' + Number(REGD.types.no_ai.n).toLocaleString('en-US')) &&
    REGD.types.no_ai.n === ACTS.acts.filter(a => a.na || ['faculty_or_staff','optional','none'].includes(a.op)).length && !!(await page.$('.fchip[data-clear="noai"]')) && (await page.textContent('.fchip[data-clear="noai"]')).includes('Students use no AI tool'), REGD.types.no_ai.n + ' expected');
  await go(page, 'what-if-ai.html');
  await go(page, 'register.html#activities?op=none');
  const noneCount = ACTS.acts.filter(a => a.op === 'none').length;
  check('The Register: filtering by who uses an AI tool returns the activities with that value', (await page.textContent('#actCount')).includes('of ' + Number(noneCount).toLocaleString('en-US')) &&
    (await page.$eval('#f-op', s => s.value)) === 'none' && (await page.textContent('.fchip[data-clear="op"]')).includes('No one'), noneCount + ' expected');
  await go(page, 'what-if-ai.html');   // a fresh load, so the checks below start with no filters
  const unknownId = 'UNKNOWN-ACTIVITY';
  const liveIds = new Set(ACTS.acts.map(a => a.id)), workIds = new Set(REGD.works.map(w => w.id));
  check('Every source lists only published activities, and every activity\'s sources are listed', REGD.works.every(w => w.acts.length && w.acts.every(i => liveIds.has(i))) && ACTS.acts.every(a => (a.rel || []).every(r => workIds.has(r[0]))));
  await go(page, 'register.html#act=' + unknownId); await page.waitForTimeout(80);
  check('The Register: an unknown activity\'s address gets a plain message', await page.isVisible('#missingAct') && !(await page.$eval('#actDialog', d => d.open)));

  await go(page, 'register.html#activities');
  // the unfiltered list holds the whole published collection, and says how far it is open rather than how long it is
  const cl = await page.textContent('#actCount');
  const taskTotals = await page.$$eval('#f-focus option', os => os.slice(1).reduce((n, o) => n + Number((o.textContent.match(/\((\d+)\)$/) || [])[1]), 0));
  check('The Register: the unfiltered list holds the published collection', cl.trim() === 'Showing the first 24 use-case ideas.' && taskTotals === ACTS.acts.length &&
    await page.evaluate(() => window.SITE.A.length) === ACTS.acts.length, cl.trim() + ' / ' + taskTotals);
  await page.selectOption('#f-cap', 'image_generation');
  const want = ACTS.acts.filter(a => a.cap.includes('image_generation')).length;
  check('The Register: filtering by kind of AI tool returns the right count', (await page.textContent('#actCount')).includes('of ' + Number(want).toLocaleString('en-US')), want + ' expected');
  check('The Register: an active filter can be removed from its chip', !!(await page.$('.fchip[data-clear="cap"]')));
  await page.click('.fchip[data-clear="cap"]');
  check('The Register: removing the chip restores the full list', (await page.textContent('#actCount')).trim() === 'Showing the first 24 use-case ideas.' && (await page.$$('#actResults .acard')).length === 24);
  // filters live in the address, survive an activity being opened and closed, and Back works
  await page.selectOption('#f-cap', 'image_generation'); await page.waitForTimeout(40);
  check('The Register: a filter change updates the address', /#activities\?cap=image_generation$/.test(page.url()), page.url().split('#')[1]);
  await page.click('#actResults [data-open]'); await page.waitForTimeout(60);
  check('The Register: opening an activity gives it an address', /#act=/.test(page.url()));
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => /^#activities/.test(location.hash), null, { timeout: 3000 }).catch(() => {});
  check('The Register: closing it restores the filtered address and list', /#activities\?cap=image_generation$/.test(page.url()) && (await page.textContent('#actCount')).includes('of ' + Number(want).toLocaleString('en-US')), page.url().split('#')[1]);
  const fback = await page.evaluate(() => document.activeElement && document.activeElement.hasAttribute('data-open'));
  check('The Register: focus returns to the activity\'s button, not the page heading', fback);
  await page.click('#actResults [data-open]'); await page.waitForTimeout(60);
  await page.goBack(); await page.waitForTimeout(120);
  check('The Register: browser Back closes the activity and keeps the filters', !(await page.$eval('#actDialog', d => d.open)) && /cap=image_generation/.test(page.url()));
  await page.click('#secnav a[data-sec="policies"]'); await page.waitForTimeout(60);
  await page.goBack(); await page.waitForTimeout(100);
  check('The Register: Back from another section returns to the filtered list', await page.isVisible('#h-activities') && (await page.textContent('#actCount')).includes('of ' + Number(want).toLocaleString('en-US')));
  await page.goForward(); await page.waitForTimeout(100);
  check('The Register: Forward returns to that section', await page.isVisible('#h-policies'));
  await go(page, 'register.html#activities'); await page.click('.fchip[data-clear="cap"]').catch(() => {});
  // filters flow with the page: no scroll area of their own
  const fs1 = await page.$eval('#filters', f => ({ ov: getComputedStyle(f).overflowY, sh: f.scrollHeight, ch: f.clientHeight, pos: getComputedStyle(f).position, mh: getComputedStyle(f).maxHeight }));
  check('The Register: the filter panel has no inner scrollbar and is not a fixed-height sticky box', fs1.ov === 'visible' && fs1.sh <= fs1.ch + 1 && fs1.pos === 'static' && fs1.mh === 'none', JSON.stringify(fs1));
  await go(page, 'register.html#activities?pol=open&cost=1');
  const want2 = ACTS.acts.filter(a => a.pol === 'open' && ['no_tool_needed', 'free_tier', 'institution_provided'].includes(a.eq) && a.sa !== 'restricted' && !(a.eq === 'no_tool_needed' && a.op === 'faculty_or_staff')).length;
  check('The Register: a filtered address restores those filters', (await page.textContent('#actCount')).includes('of ' + Number(want2).toLocaleString('en-US')), want2 + ' expected');
  await page.goto('about:blank'); await go(page, 'register.html#activities');
  await page.fill('#gq', 'debate');
  await page.waitForTimeout(400);
  const nSearch = ACTS.acts.filter(a => (a.t + ' ' + a.sum + ' ' + (a.cit || '') + ' ' + (a.cr || '') + ' ' + (a.fld || '') + ' ' + (a.f || '') + ' ' + a.id + ' ' + (a.al || []).join(' ')).toLowerCase().includes('debate')).length;
  check('The Register: search finds activities', (await page.textContent('#actCount')).includes('of ' + Number(nSearch).toLocaleString('en-US')), nSearch + ' expected');
  await page.click('#moreActs').catch(() => {});
  // AI system types
  await go(page, 'register.html#ai-types');
  const types = await page.$$('#ai-types article.type');
  check('The Register: platform-neutral AI system types replace the platform catalog', types.length === REGD.types.types.length + 1, types.length + ' types');
  const typeText = await page.textContent('#ai-types');
  check('The Register: type cards stay platform-neutral; products are inside their dialogs', !/ChatGPT|Claude|Gemini|Copilot|Perplexity|NotebookLM|Midjourney|ElevenLabs/.test(typeText));
  const typeState = await page.$$eval('#ai-types article.type', cards => cards.map(card => ({
    preview: !!card.querySelector('.type-preview')?.checkVisibility(),
    button: !!card.querySelector('button[data-open-type][aria-haspopup="dialog"]'),
    inlineDetails: !!card.querySelector('details')
  })));
  check('The Register: type cards show compact descriptions and open a dialog', typeState.every(t => t.preview && t.button && !t.inlineDetails));
  await page.focus('[data-open-type="conversational"]'); await page.keyboard.press('Enter');
  check('The Register: a type opens from the keyboard with full details visible',
    await page.isVisible('#aiTypeDialog .type-info .type-slide:not([hidden])') && await page.textContent('#aiTypeDialogTitle') === REGD.types.types[0].name);
  check('The Register: current examples wait on their own slide in the type dialog',
    (await page.$$('#aiTypeDialog details')).length === 0 && !(await page.isVisible('#aiTypeDialog .type-example')) && (await page.textContent('#aiTypeDialog [data-type-goto]')).trim() === 'Examples (3)');
  await page.keyboard.press('Escape'); await page.waitForTimeout(60);
  check('The Register: closing a type restores focus to its card',
    !(await page.$eval('#aiTypeDialog', d => d.open)) && (await page.evaluate(() => document.activeElement.getAttribute('data-open-type'))) === 'conversational');
  const navIcon = await page.$eval('#secnav a[data-sec="ai-types"] use', u => u.getAttribute('href'));
  check('The Register: Types of AI systems uses the robot icon', navIcon === '#i-robot', navIcon);
  check('The Register: "Whatever the tool" is a console panel separate from the cards', !!(await page.$('#ai-types .protocols #h-protocols')) && (await page.textContent('#h-protocols')) === 'Whatever the tool' && (await page.$$('#ai-types .protocols__list li')).length === REGD.types.general.length);
  await page.click('[data-open-type="image"]');
  await page.click('#aiTypeDialog a[href="#activities?cap=image_generation"]');
  await page.waitForTimeout(80);
  check('The Register: "see activities" from a type lands on the filtered list', (await page.textContent('#actCount')).includes('of ' + Number(want).toLocaleString('en-US')));
  // policies
  await go(page, 'register.html#policies');
  const tabs = await page.$$('#policies [role="tab"]');
  check('The Register: policy spectrum has four positions as tabs', tabs.length === 4);
  await tabs[0].focus(); await page.keyboard.press('ArrowRight');
  const selTab = await page.$eval('#policies [role="tab"][aria-selected="true"]', b => b.getAttribute('data-pol'));
  const focusTab = await page.evaluate(() => document.activeElement.getAttribute('data-pol'));
  check('The Register: arrow keys move between policy positions', selTab === 'conditional' && focusTab === 'conditional', selTab);
  check('The Register: each position shows attributed, licensed examples', (await page.$$('#pp .quotes li')).length > 0 && /CC|Public Domain/.test(await page.textContent('#pp')));
  // sources
  // the catalog shows twenty works to a page; turning every page lists every work once
  // (tests/sources-catalog.test.js covers the catalog's search, tasks, sorting and addresses)
  await go(page, 'register.html#sources');
  const shownOrder = [], perPage = [];
  for (let turn = 0; turn < 200; turn++) {
    const ids = await page.$$eval('#sources .srclist > li', ls => ls.map(l => l.id.slice(4)));
    shownOrder.push(...ids); perPage.push(ids.length);
    if ((await page.getAttribute('#srcNext', 'aria-disabled')) === 'true') break;
    await page.click('#srcNext');
  }
  check('The Register: the source catalog shows twenty works to a page', perPage.slice(0, -1).every(n => n === 20) && perPage[perPage.length - 1] <= 20 && perPage.length === Math.ceil(REGD.works.length / 20), perPage.length + ' pages');
  check('The Register: every source is listed', shownOrder.length === REGD.works.length && new Set(shownOrder).size === REGD.works.length, REGD.works.length + ' works');
  // sources are filed alphabetically by the surname (or group name) their citation starts with
  const W = {}; REGD.works.forEach(w => W[w.id] = w);
  const keys = shownOrder.map(id => W[id].sk);
  check('The Register: sources are in alphabetical order by surname', keys.every((k, i) => i === 0 || keys[i - 1] <= k), keys.length + ' sources');
  const letterOfCit = cit => { const w = REGD.works.find(x => x.cit.startsWith(cit)); return w && w.lt; };
  const filed = [['Ashley Fansher', 'F'], ['Antonio Julio López-Galisteo', 'L'], ['Naomi E. Winstone', 'W'], ['AI Pedagogy Project', 'A'], ['The Carpentries', 'C'], ['Abegglen, S.', 'A']];
  const misfiled = filed.filter(([c, l]) => letterOfCit(c) && letterOfCit(c) !== l);
  check('The Register: first-name-first citations file under the surname; group authors under their names', misfiled.length === 0, JSON.stringify(misfiled));
  const headsOk = await page.$$eval('#srcPage option', os => os.map(o => o.textContent.split(' · ')[1].split('–')[0]));
  check('The Register: the page menu names the letters on each page, A to Z', headsOk.length === perPage.length && headsOk.every((h, i) => i === 0 || headsOk[i - 1] <= h || headsOk[i - 1] === '#'), headsOk.join(''));
    const w0 = REGD.works[5];
  await go(page, 'register.html#src=' + w0.id); await page.waitForTimeout(80);
  check('The Register: a source address highlights that source', await page.$eval('#src-' + w0.id, li => li.classList.contains('is-target')));
  const far = REGD.works.slice().sort((x, y) => (x.sk < y.sk ? -1 : x.sk > y.sk ? 1 : 0)).pop();
  await go(page, 'register.html#src=' + far.id); await page.waitForTimeout(80);
  check('The Register: a source address turns to that source\'s page and opens it', await page.isVisible('#src-' + far.id + ' .src__panel') &&
    await page.$eval('#src-' + far.id, li => li.classList.contains('is-target')) && (await page.textContent('#src-' + far.id + ' .src__cit')).includes(far.cit), far.id);
  // activity addresses
  const a0 = ACTS.acts[10];
  await go(page, 'register.html#act=' + a0.id); await page.waitForTimeout(80);
  check('The Register: #act= opens that activity', await page.$eval('#actDialog', d => d.open) && (await page.textContent('#actDialogTitle')) === a0.t, a0.id);
  const withAlias = ACTS.acts.find(a => a.al && a.al.length);
  await go(page, 'register.html#act=' + withAlias.al[0]); await page.waitForTimeout(80);
  check('The Register: an earlier identifier opens the current activity', (await page.textContent('#actDialogTitle')) === withAlias.t, withAlias.al[0] + ' → ' + withAlias.id);
  const heldId = 'CAN-XX-NOT-PUBLISHED';
  await go(page, 'register.html#act=' + heldId); await page.waitForTimeout(80);
  check('The Register: an unpublished identifier gets a plain message, not a dead end', await page.isVisible('#missingAct'), heldId);
  // from a record to its source
  const withRel = ACTS.acts.find(a => a.rel && a.rel.length);
  await go(page, 'register.html#act=' + withRel.id); await page.waitForTimeout(80);
  const works = page.locator('#actDialog .use-case-accordion').filter({ has: page.getByRole('heading', {name:'Works it draws on',exact:true}) });
  await works.locator('summary').click();
  await works.locator('a[href*="#src="]').first().click(); await page.waitForTimeout(120);
  check('The Register: a record links to the works it draws on', !(await page.$eval('#actDialog', d => d.open)) && await page.isVisible('#src-' + withRel.rel[0][0]));
  // shared saved list
  await go(page, 'register.html#activities');
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForSelector('html[data-ready]', { state: 'attached' });
  await page.click('#activities button[data-save]');
  check('The Register: activities can be saved here too', (await page.textContent('.topbar [data-saved-count]')) === '1');

  // ══════════════ phones ══════════════
  const m = await createContext(browser, { viewport: { width: 390, height: 844 } }); const mp = await m.newPage();
  mp.on('pageerror', e => errors.push(e.message));
  for (const [label, u] of [['What If AI questions', 'what-if-ai.html'], ['What If AI results', 'what-if-ai.html#a=focus:teaching;task:design'],
                            ['Register activities', 'register.html#activities'], ['Register AI types', 'register.html#ai-types'],
                            ['Register policies', 'register.html#policies'], ['Register sources', 'register.html#sources'], ['Register how to use', 'register.html#about']]) {
    await go(mp, u); await mp.waitForTimeout(120);
    const o = await overflow(mp);
    check('Phone: ' + label + ' fits the width', o <= 0, o + 'px');
  }
  await go(mp, 'register.html#activities');
  check('Phone: filters start collapsed behind a labeled toggle', !(await mp.isVisible('#filters')) && (await mp.getAttribute('#filtersToggle', 'aria-expanded')) === 'false');
  await mp.click('#filtersToggle');
  check('Phone: the toggle opens the filters', await mp.isVisible('#filters') && (await mp.getAttribute('#filtersToggle', 'aria-expanded')) === 'true');
  await go(mp, 'what-if-ai.html#a=focus:teaching;task:feedback');
  await mp.click('#plan [data-open]');
  const dlgW = await mp.$eval('#actDialog', d => d.getBoundingClientRect().width);
  check('Phone: activity details use the full screen', dlgW >= 380, Math.round(dlgW) + 'px');
  await mp.keyboard.press('Escape'); await mp.waitForFunction(() => !/^#act=/.test(location.hash));   /* closing goes Back to the results address */
  await go(mp, 'what-if-ai.html'); await mp.click('.hdr [data-open-tour]');
  const tb = await mp.evaluate(() => { const d = document.getElementById('tourDialog'); return { w: d.getBoundingClientRect().width, sw: d.querySelector('.dlg__body').scrollWidth - d.querySelector('.dlg__body').clientWidth }; });
  await mp.click('#tourNext');
  check('Phone: the walkthrough fits the screen and works', tb.w <= 390 && tb.sw <= 0 && (await mp.textContent('#tourPos')) === '2 of 9', JSON.stringify(tb));
  await go(mp, 'register.html#about'); await mp.waitForTimeout(80);
  const rtb = await mp.evaluate(() => { const r = document.getElementById('rtour'); return { w: Math.round(r.getBoundingClientRect().width), sw: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  await mp.click('#rtourNext');
  check('Phone: The Register walkthrough fits the screen and works', rtb.w <= 390 && rtb.sw <= 0 && (await mp.textContent('#rtourPos')) === '2 of 9', JSON.stringify(rtb));
  const hdrPhone = await mp.evaluate(() => { const l = document.querySelector('.hdr__logo img').getBoundingClientRect(), t = document.querySelector('.hdr__title').getBoundingClientRect(); return l.bottom <= t.top + 1; });
  check('Phone: the logo moves above the title rather than overlapping it', hdrPhone);
  await m.close();

  // ══════════════ 200% zoom (reflow) ══════════════
  const z = await createContext(browser, { viewport: { width: 640, height: 450 } }); const zp = await z.newPage();
  for (const u of ['what-if-ai.html', 'register.html#activities', 'register.html#policies', 'register.html#ai-types', 'what-if-ai.html#tour']) {
    await go(zp, u); await zp.waitForTimeout(100);
    const o = await overflow(zp);
    check('Reflow at 200% zoom (1280px screen): ' + u + ' needs no horizontal scrolling', o <= 0, o + 'px');
  }
  await z.close();

  // cross-page transitions, and Back across them
  await page.goto('about:blank'); await go(page, 'what-if-ai.html#a=focus:teaching;task:feedback');
  const xid = await page.getAttribute('#plan [data-open]', 'data-open');
  await page.click('#plan [data-open]'); await page.click('#actDialog .dlg__foot a[href^="register.html#act="]'); await page.waitForLoadState('load'); await page.waitForSelector('html[data-ready]', { state: 'attached' }); await page.waitForTimeout(150);
  check('Cross-page: "Open in The Register" opens the same activity there', /register\.html#act=/.test(page.url()) && await page.$eval('#actDialog', d => d.open) && (await page.textContent('#actDialogTitle')) === BY[xid].t);
  await page.goBack(); await page.waitForLoadState('load'); await page.waitForSelector('html[data-ready]', { state: 'attached' }); await page.waitForTimeout(150);
  check('Cross-page: Back returns to the same activity, over the same What If AI results', page.url().endsWith('what-if-ai.html#act=' + encodeURIComponent(xid)) &&
    await page.$eval('#actDialog', d => d.open) && await page.isVisible('#plan [data-card]'));
  await page.keyboard.press('Escape'); await page.waitForURL(/what-if-ai\.html#a=/); await page.waitForSelector('html[data-ready]', { state: 'attached' }); await page.waitForTimeout(150);
  check('Cross-page: closing it returns to those results', /what-if-ai\.html#a=focus:teaching;task:feedback/.test(page.url()) && await page.isVisible('#plan [data-card]'));
  await page.click('#plan .browse a'); await page.waitForLoadState('load'); await page.waitForSelector('html[data-ready]', { state: 'attached' }); await page.waitForTimeout(120);
  check('Cross-page: "Browse all … in The Register" lands on its activities', /register\.html#activities$/.test(page.url()) && await page.isVisible('#h-activities'));
  await go(page, 'register.html#about'); await page.click('#rtour a[href="what-if-ai.html#tour"]'); await page.waitForLoadState('load'); await page.waitForSelector('html[data-ready]', { state: 'attached' }); await page.waitForTimeout(150);
  check('Cross-page: The Register\'s walkthrough link opens the walkthrough in What If AI', await page.$eval('#tourDialog', d => d.open));
  await page.focus('#tourNext'); await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.getElementById('tourDialog').open && location.hash !== '#tour', null, { timeout: 2000 }).catch(() => {});
  check('Cross-page: closing a walkthrough opened by link leaves a clean address', !/#tour/.test(page.url()), page.url().split('/').pop());
  await go(page, 'register.html#activities'); await page.click('#activities a[href="what-if-ai.html"]'); await page.waitForLoadState('load'); await page.waitForSelector('html[data-ready]', { state: 'attached' });
  check('Cross-page: "Try What If AI" opens the first question', await page.isVisible('#qTitle') && (await page.textContent('#qTitle')) === 'What are you working on?');
  // Floating navigation is available from either tool, including from the keyboard.
  for (const [width, height] of [[1440, 844], [390, 844], [844, 390]]) {
    const fc = await createContext(browser, { viewport: { width, height } });
    const fp = await fc.newPage();
    for (const [from, to, label] of [['what-if-ai.html', 'register.html', 'The Register'], ['register.html', 'what-if-ai.html', 'What If AI']]) {
      await go(fp, from);
      const link = fp.locator('#fabMenu').getByRole('link', { name: label, exact: true });
      check('Floating navigation @' + width + ': closed links stay hidden on ' + from, !(await link.isVisible()));
      await fp.focus('#fabToggle'); await fp.keyboard.press('Enter');
      check('Floating navigation @' + width + ': opening focuses ' + label, await link.evaluate(e => e === document.activeElement));
      const menuBox = await fp.locator('#fabMenu').boundingBox();
      check('Floating navigation @' + width + ': the menu stays inside the viewport on ' + from,
        menuBox.x >= 0 && menuBox.y >= 0 && menuBox.x + menuBox.width <= width + 1 && menuBox.y + menuBox.height <= height + 1);
      await fp.keyboard.press('Escape');
      check('Floating navigation @' + width + ': Escape closes and returns focus on ' + from,
        (await fp.getAttribute('#fabToggle', 'aria-expanded')) === 'false' && await fp.$eval('#fabToggle', e => e === document.activeElement) && !(await link.isVisible()));
      await fp.keyboard.press('Enter'); await fp.keyboard.press('Enter');
      await fp.waitForURL(u => u.pathname.endsWith('/' + to));
      await fp.waitForSelector('html[data-ready]', { state: 'attached' });
      check('Floating navigation @' + width + ': ' + label + ' opens the other tool in the same tab',
        (await fp.textContent('h1')).replace(/\s+/g, ' ').trim() === label && fc.pages().length === 1);
    }
    await fc.close();
  }
  const localLinks = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => !/^(https?:|mailto:|#)/.test(h)));
  check('Local links point only at the two pages', localLinks.every(h => /^(what-if-ai|register)\.html(#.*)?$/.test(h)), [...new Set(localLinks)].join(' '));
  const useRefs = await page.evaluate(() => [...document.querySelectorAll('use')].map(u => u.getAttribute('href')).filter(h => !document.getElementById(h.slice(1))));
  check('Every icon reference resolves to a symbol in the page', useRefs.length === 0, useRefs.join(' ') || 'all resolve');

    // the pulse of current: sparse, transform/opacity only, gone with reduced motion
  const cur = await page.evaluate(() => [...document.querySelectorAll('.current')].map(c => { const s = getComputedStyle(c, '::before'); return { anim: s.animationName, dur: parseFloat(s.animationDuration), pos: getComputedStyle(c).position }; }));
  check('Current pulses are few, slow and positioned out of flow', cur.length > 0 && cur.length <= 6 && cur.every(c => c.anim === 'lab-current' && c.dur >= 14 && c.pos === 'absolute'), JSON.stringify(cur.map(c => c.dur)));
  const rm = await createContext(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const rp = await rm.newPage();
  await go(rp, 'what-if-ai.html');
  check('Reduced motion removes the moving light', await rp.$$eval('.current', cs => cs.every(c => getComputedStyle(c).display === 'none')));
  await rm.close();
  const hc = await createContext(browser, { viewport: { width: 1440, height: 900 } }); const hp = await hc.newPage();
  await hp.emulateMedia({ contrast: 'more' }); await go(hp, 'register.html#ai-types');
  check('More-contrast mode removes the decoration', await hp.$$eval('.current, .lamps', cs => cs.every(c => getComputedStyle(c).display === 'none')));
  await hc.close();

  await require('./dialog-scroll-checks')(browser, go, check);
  check('no page errors or console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await browser.close(); await SRV.close();
  const failed = results.filter(r => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

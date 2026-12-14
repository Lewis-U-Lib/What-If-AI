/* axe-core audit (WCAG 2.0/2.1/2.2 A and AA) of What If AI and The Register across the states a
 * reader actually reaches, at desktop and phone widths. Run after a build:
 *   npm run test:a11y   (or node tests/a11y.test.js [distDir])
 * Exits non-zero on any violation. Automated checks cover part of WCAG only; see docs for manual checks. */
const { chromium } = require('playwright');
const { createContext } = require('./browser');
const { AxeBuilder } = require('@axe-core/playwright');
const path = require('path');
const SITE = path.resolve(process.argv[2] || path.join(__dirname, '..', '_site'));
const { start } = require('./serve');
let SRV = null;
const URL = f => SRV.url(f);
/* pages with data are ready once boot.js has loaded it; the landing and 404 pages have none */
async function ready(page) { await page.waitForFunction(() => document.documentElement.hasAttribute('data-ready') || !document.getElementById('site-manifest'), null, { timeout: 15000 }); }

const STATES = [
  ['What If AI · first question', 'what-if-ai.html', async p => {}],
  ['What If AI · floating navigation open', 'what-if-ai.html', async p => { await p.click('#fabToggle'); }],
  ['What If AI · Ask Us', 'what-if-ai.html', async p => { await p.click('#fabToggle'); await p.click('#fabAskUs'); }],
  ['What If AI · field, with level and setting open', 'what-if-ai.html', async p => {
    await p.check('input[value="teaching"]'); await p.click('#next'); await p.click('#next');
    await p.$$eval('details.qmore', ds => ds.forEach(d => d.open = true)); }],
  ['What If AI · limits', 'what-if-ai.html', async p => {
    await p.check('input[value="teaching"]'); for (let i = 0; i < 4; i++) await p.click('#next'); }],
  ['What If AI · results', 'what-if-ai.html#a=focus:teaching;task:design;lim:nopaid', async p => {}],
  ['What If AI · compatible results', 'what-if-ai.html#a=focus:research_own;task:qualitative;disc:education;mod:online', async p => {}],
  ['What If AI · broader recovery', 'what-if-ai.html#a=focus:research_own;task:creative;disc:arts;depth:grant_proposal;lvl:grad;mod:hybrid;lim:nopaid', async p => {}],
  ['What If AI · unconfirmed requirements', 'what-if-ai.html#a=focus:teaching;task:design;lim:noaccount+nodisclose', async p => {
    await p.click('.requirement-checks > summary'); }],
  ['What If AI · activity details open', 'what-if-ai.html#a=focus:teaching;task:design', async p => { await p.click('#plan [data-open]'); }],
  ['What If AI · every use-case section expanded', 'what-if-ai.html#act=CAN-G-GAP-004', async p => {
    await p.locator('#actDialog details').evaluateAll(ds => ds.forEach(d => d.open = true)); }],
  ['What If AI · saved drawer with items', 'what-if-ai.html#a=focus:teaching;task:design', async p => {
    const s = await p.$$('#plan button[data-save]'); await s[0].click(); await s[1].click(); await p.click('.topbar [data-open-saved]'); }],
  ['What If AI · walkthrough, first step', 'what-if-ai.html', async p => { await p.click('.hdr [data-open-tour]'); }],
  ['What If AI · walkthrough, last step', 'what-if-ai.html#tour', async p => { await p.keyboard.press('End'); }],
  ['What If AI · how this site works', 'what-if-ai.html', async p => { await p.click('#fabToggle'); await p.click('#fabMenu [data-open-about]'); }],
  ['What If AI · library instruction on AI', 'what-if-ai.html', async p => { await p.click('.hdr [data-open-instruction]'); }],
  ['What If AI · how this site works, last slide', 'what-if-ai.html', async p => { await p.click('#fabToggle'); await p.click('#fabMenu [data-open-about]'); await p.keyboard.press('End'); }],
  ['What If AI · question two (back navigation available)', 'what-if-ai.html#q=task&a=focus:teaching', async p => {}],
    ['What If AI · saved drawer empty', 'what-if-ai.html', async p => { await p.evaluate(() => SITE.Saved.clear()); await p.click('.topbar [data-open-saved]'); }],
  ['The Register · activities', 'register.html#activities', async p => {}],
  ['The Register · floating navigation open', 'register.html#activities', async p => { await p.click('#fabToggle'); }],
  ['The Register · Ask Us', 'register.html#activities', async p => { await p.click('#fabToggle'); await p.click('#fabAskUs'); }],
  ['The Register · activities filtered', 'register.html#activities?cap=text_chat&pol=open', async p => {}],
  ['The Register · activity details open', 'register.html#activities', async p => { await p.click('#activities [data-open]'); }],
  ['The Register · every use-case section expanded', 'register.html#act=CAN-G-GAP-004', async p => {
    await p.locator('#actDialog details').evaluateAll(ds => ds.forEach(d => d.open = true)); }],
  ['The Register · remix set, filtered', 'register.html#activities?set=remix', async p => {}],
  ['The Register · remix activity details open', 'register.html#activities?set=remix', async p => { await p.click('#activities [data-open]'); }],
  ['The Register · who uses an AI tool, filtered', 'register.html#activities?op=faculty_or_staff&noai=1', async p => {}],
  ['What If AI · the renamed No-AI limit', 'what-if-ai.html#q=limits&a=focus:teaching;task:design', async p => {}],
  ['The Register · synthesis activity details open', 'register.html#activities?set=synthesis', async p => { await p.click('#activities [data-open]'); }],
  ['The Register · source item that needs access, details open', 'register.html#act=WIA-S-BUS-B-04', async p => {
    await p.locator('#actDialog summary').filter({hasText:'Before you use it'}).click();
    await p.$eval('#actDialog .note--caution', e => e.scrollIntoView({block:'center'})); }],
  ['The Register · source items open to adapt', 'register.html#activities?set=synthesis&open=1', async p => {}],
  ['The Register · types of AI systems', 'register.html#ai-types', async p => {}],
  ['The Register · citation destination and return to the AI-system dialog', 'register.html#ai-types', async p => {
    await p.click('[data-open-type="agentic"]');
    await p.locator('#aiTypeDialog .type-slide:not([hidden]) .type-cite').first().click();
    await p.locator('.type-bibliography__list[open] li.is-current a:focus').waitFor();
    await p.locator('li.is-current [data-type-return]').waitFor(); }],
  ['The Register · AI guide references expanded', 'register.html#ai-types', async p => {
    await p.click('.type-bibliography__list > summary'); }],
  ['The Register · AI-system details dialog', 'register.html#ai-types', async p => {
    await p.click('[data-open-type="conversational"]'); }],
  ['The Register · AI-system examples expanded', 'register.html#ai-types', async p => {
    await p.click('[data-open-type="conversational"]'); await p.click('[data-type-goto]');
    await p.$eval('#aiTypeDialog .dlg__body', e => e.scrollTop = e.scrollHeight); }],
  ['The Register · course AI policies', 'register.html#policies', async p => {}],
  ['The Register · how this site works', 'register.html', async p => { await p.click('#fabToggle'); await p.click('#fabMenu [data-open-about]'); }],
  ['The Register · library instruction on AI', 'register.html', async p => { await p.click('.hdr [data-open-instruction]'); }],
  ['The Register · sources, the catalog', 'register.html#sources', async p => {}],
  ['The Register · sources, rows and the provenance legend opened', 'register.html#sources', async p => {
    for (const b of (await p.$$('#sources .src__toggle')).slice(0, 3)) await b.click();
    await p.$$eval('#sources details', ds => ds.forEach(d => d.open = true)); }],
  ['The Register · sources, a faculty task chosen and a row opened', 'register.html#sources?task=verifying-ai-output', async p => { await p.click('#sources .src__toggle'); }],
  ['The Register · sources, a search within a faculty task', 'register.html#sources?q=ai&task=assessments&sort=year&page=2', async p => {}],
  ['The Register · sources, a search with no match', 'register.html#sources?q=zzzznomatch', async p => {}],
  ['The Register · sources, one work by its address', 'register.html#src=SRC-0181', async p => {}],
  ...Array.from({length:9}, (_,i) => ['The Register · how to use, step '+(i+1), 'register.html#about', async p => {
    await p.focus('#rtourNext'); for(let n=0;n<i;n++) await p.keyboard.press('ArrowRight'); }]),
  ['Landing page', '', async p => {}],
  ['Page not found (404)', 'no/such/page', async p => {}],
];

(async () => {
  SRV = await start({ dir: SITE });
  const browser = await chromium.launch();
  let total = 0;
  for (const [name, file, act] of STATES) {
    for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const ctx = await createContext(browser, { viewport: vp }); const page = await ctx.newPage();
      await page.goto(URL(file)); await page.waitForTimeout(150); await ready(page);
      if (vp.width < 800 && file.startsWith('register.html#activities')) await page.click('#filtersToggle');
      await act(page); await page.waitForTimeout(200);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      total += r.violations.length;
      console.log((r.violations.length ? 'FAIL ' : 'PASS ') + name + ' @' + vp.width + 'px — ' + r.violations.length + ' violation(s)');
      r.violations.forEach(v => console.log('   ', v.id, v.impact, v.nodes.length + ' node(s):', v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')));
      await ctx.close();
    }
  }
  await browser.close(); await SRV.close();
  console.log(`\n${total} violation(s) across ${STATES.length * 2} states`);
  process.exit(total ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

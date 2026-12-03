/* "Library instruction on AI": the header's second button on both pages opens one short dialog, and
   "How this site works" stays reachable from the help menu (both pages) and the Finder's rail. */
const assert = require('assert/strict'), path = require('path'), fs = require('fs');
const engines = require('playwright'), { createContext } = require('./browser'), { start } = require('./serve');
const GUIDE = 'https://lewisu.libguides.com/c.php?g=1501284&p=11333987';
(async () => {
  const server = await start(path.resolve(__dirname, '../_site')), browser = await engines.chromium.launch();
  try {
    for (const [w, h] of [[1280, 900], [390, 844]]) {
      const ctx = await createContext(browser, { viewport: { width: w, height: h }, reducedMotion: 'reduce' }), p = await ctx.newPage();
      for (const file of ['what-if-ai.html', 'register.html']) {
        await p.goto('about:blank'); await p.goto(server.url(file)); await p.waitForSelector('html[data-ready]');
        const btn = p.locator('.hdr [data-open-instruction]');
        assert.equal((await btn.textContent()).replace(/\s+/g, ' ').trim(), 'Library instruction on AI');
        assert.equal(await p.locator('.hdr [data-open-about]').count(), 0, file + ': the header no longer carries How this site works');
        await btn.click();
        const dlg = p.locator('#instructionDialog');
        assert.ok(await dlg.evaluate(d => d.open && document.activeElement.id === 'instructionTitle'), file + ': opens with focus on its title');
        const text = (await dlg.locator('.dlg__body').textContent()).replace(/\s+/g, ' ');
        for (const part of ['An Instruction Librarian can visit your class', 'from the perspective of information', 'Please note:', 'does not set or recommend a course’s AI policy', 'argue for or against the technology', 'the Instruction Librarians will tailor the session to match the specifications.'])
          assert.ok(text.includes(part), file + ': text includes "' + part + '"');
        // the text is the overview and the note, then the link to the guide page; the earlier session outline is gone
        assert.equal(await dlg.locator('.dlg__body > p:not(.instruction__more)').count(), 2, file + ': two paragraphs of text');
        assert.equal(await dlg.locator('.dlg__body ul').count(), 0, file + ': no list');
        const note = await dlg.locator('.instruction__note em').evaluate(e => getComputedStyle(e).fontStyle);
        assert.equal(note, 'italic');
        const link = dlg.locator('.instruction__more a');
        assert.equal(await link.getAttribute('href'), GUIDE);
        assert.equal(await link.getAttribute('target'), '_blank');
        const fits = await dlg.evaluate(d => { const r = d.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && d.scrollWidth <= d.clientWidth + 1; });
        assert.ok(fits, file + ' @' + w + ': the dialog fits the viewport without sideways scrolling');
        if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, file.replace('.html', '') + '-' + w + '.png') });
        await p.keyboard.press('Escape');
        assert.ok(await p.evaluate(() => !document.getElementById('instructionDialog').open && document.activeElement.matches('.hdr [data-open-instruction]')), file + ': Escape closes it and returns focus to the button');
        // How this site works, from the help menu
        await p.click('#fabToggle'); await p.click('#fabMenu [data-open-about]');
        assert.ok(await p.evaluate(() => document.getElementById('aboutDialog').open && !document.getElementById('fabWrap').classList.contains('open')), file + ': the help menu opens How this site works and closes behind it');
        await p.keyboard.press('Escape');
        assert.ok(await p.evaluate(() => document.activeElement.id === 'fabToggle'), file + ': focus returns to the help menu button');
      }
      await ctx.close();
      console.log('PASS library instruction dialog and How this site works entry at ' + w + 'px on both pages');
    }
    assert.ok(fs.readFileSync(path.resolve(__dirname, '../_site/what-if-ai.html'), 'utf8').includes('rail__about') || fs.readFileSync(path.resolve(__dirname, '../src/js/what-if-ai.js'), 'utf8').includes('rail__about'), 'the Finder rail keeps its How this site works link');
  } finally { await browser.close(); server.close && server.close(); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });

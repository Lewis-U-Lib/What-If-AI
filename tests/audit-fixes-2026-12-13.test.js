/* Exercise the shared renderer against the public records in all four contexts.
   No network, browser profile, or student data are needed for this check. */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const site = path.resolve(__dirname, '../_site');
const version = require(path.join(site, 'version.json'));
const data = {};
for (const name of ['acts', 'register', 'guide', 'source-links']) {
  data[name] = require(path.join(site, version.assets['data/'+name+'.json']));
}
const context = vm.createContext({
  URL, SITE_DATA: data, TOOL_LICENSE: version.tool_license, LICENSE_BADGES: {},
  location: {href: 'https://example.org/what-if-ai.html'},
  document: {getElementById: () => null, querySelectorAll: () => []},
  addEventListener() {}
});
context.window = context;
for (const name of ['source-links', 'license-badges', 'matching', 'linkify', 'shared']) {
  const file = path.resolve(__dirname, '../src/js', name+'.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, {filename: file});
}
const S = context.SITE, earlier = new Set();
const previous = data.register.works.find(w => w.id === 'CSR-0513');
const framework = data.register.works.find(w => w.id === 'CSR-0515');
for (const a of S.A) {
  const prior = previous.acts.includes(a.id);
  if (prior) earlier.add(a.prior_line);
  for (const opts of [{}, {inRegister:true}, {print:true}, {print:true, brief:true}]) {
    const html = S.detailHTML(a, opts);
    if (a.op === 'none') {
      assert.doesNotMatch(html, /What it depends on the AI tool for|The AI tool produces|The AI tool does one|What students produce that the tool did not/, a.id);
    }
    if (framework.acts.includes(a.id)) {
      assert.match(html, /ACRL licenses it under CC BY-NC-SA 4\.0/, a.id);
      assert.doesNotMatch(html, /Source item: use only as published/i, a.id);
    }
    if (prior && !opts.brief) {
      assert.ok(html.includes('/data/rules.json#L'+a.prior_line), a.id);
      if (!opts.print) assert.ok(html.includes('#src=CSR-0513') && html.includes('View earlier idea'), a.id);
    }
    if (a.id === 'CAN-W-gapwork-009' && !opts.brief) {
      assert.match(html, /Instructions for participants/);
      assert.doesNotMatch(html, /A prompt the source provides/);
    }
  }
}
assert.equal(earlier.size, previous.acts.length);
assert.equal(S.BYID['WIA-S-LIB-C-01'].prior_line, 2215);
assert.equal(S.earlierIdea({prior_line:'1" onclick="x'}), '');
const grammar = S.BYID['CAN-B-PROC-05'];
const starter = grammar.starter.grammar;
for (const opts of [{}, {inRegister:true}, {print:true}, {print:true, brief:true}]) {
  const html = S.detailHTML(grammar, opts);
  const code = html.match(/<code class="starter-grammar">([^<]+)<\/code>/)[1];
  assert.deepEqual(JSON.parse(code.replace(/&quot;/g, '"')), starter);
  assert.ok(html.includes(grammar.starter.url));
}
assert.equal(starter.origin[0].replace('#thing#',starter.thing[1]).replace('#verb#',starter.verb[1]), 'The kettle vanishes.');
assert.match(grammar.ad, /On paper/);
assert.equal(grammar.starter.url, 'https://tracery.io/editor/');
for (const k of ['noaccount', 'nopaid']) {
  assert.equal(context.FINDER_MATCH.requirement(S.BYID['WIA-S-CRO-A-07'], k), 'unknown');
}
assert.match(data.register.types.types.find(t => t.key === 'grounded').does, /Some systems show citations/);
console.log('PASS shared details for '+S.A.length+' ideas, '+earlier.size+' earlier records, source terms, prompts and access limits');

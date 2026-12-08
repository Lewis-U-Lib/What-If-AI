/* Regression checks for the December 8 audit corrections: full Register citations, the December 2
   source notes, license statements for the later TextGenEd releases, routes named for who uses AI,
   the ACRL Framework's 2026 revision, and the note on unrecorded requirements.
   External tracking/chat are intercepted; nothing is submitted. */
const assert=require('assert/strict'),path=require('path');
const engines=require('playwright'),{createContext}=require('./browser'),{start}=require('./serve');
const M=require('../src/js/matching'),D=require('./public-data');
const reg=require('../data/register.json');
const SITE=path.resolve(process.argv[2]||path.join(__dirname,'../_site'));
let count=0;function pass(m){count++;console.log('PASS '+m);}
async function ready(p){await p.waitForSelector('html[data-ready]',{state:'attached'});await p.evaluate(()=>document.fonts.ready);}
const BY=new Map(D.acts.map(a=>[a.id,a])),W=new Map(reg.works.map(w=>[w.id,w]));
const firstSentence=t=>(/^[\s\S]*?[.!?](?=\s|$)/.exec(t.trim())||[t.trim()])[0];

/* ── Register citations ── */
for(const w of reg.works)assert.ok(!/^[^\s,.()]+ \(\d{4}[a-z]?\)\./.test(w.cit),w.id+': a citation names more than a bare surname and year');
for(const [id,authors] of [['CSR-0072',2],['CSR-0074',2],['CSR-0077',5],['CSR-0115',3],['CSR-0130',6],['CSR-0180',1],['CSR-0181',2],['CSR-0194',6]]){
  const w=W.get(id);
  assert.ok(w.cit.includes('https://doi.org/'+w.doi),id+': the citation carries its DOI');
  assert.equal((w.a.match(/(?:^|,\s(?:&\s)?)[^\s,.]+,\s[A-Z]\./g)||[]).length,authors,id+': every author is listed');
  assert.equal(w.sk,w.cit.toLowerCase(),id+': the sort key follows the citation');
  assert.equal(w.a,w.cit.split(/\s\(\d{4}\)/)[0],id+': the author field follows the citation');
}
pass('Register: no citation stops at the first author; the eight shortened entries list every author with volume, pages, and DOI');

/* ── December 2 source notes and the later TextGenEd releases ── */
assert.match(W.get('SRC-0175').access,/requires a free Digital Inquiry Group account/);
assert.equal(BY.get('WIA-S-HUM-B-03').sa,'restricted');
assert.match(W.get('CSR-0205').access,/License locator/);
for(const id of ['CSR-0206','CSR-0210','CSR-0213'])assert.match(W.get(id).access,/License locator: .*no version is given there/,id);
const unversioned=D.acts.filter(a=>a.lic==='CC BY-NC (version not stated)');
assert.equal(unversioned.length,51);
for(const a of unversioned)assert.ok(a.licu||(a.lics&&/https:\/\/\S+/.test(a.lics)),a.id+': an unversioned license is shown with where the source states it');
for(const a of D.acts.filter(a=>a.rel.some(r=>r[0]==='CSR-0205')))assert.ok(a.lics&&a.lics.includes('wacclearinghouse.org'),a.id+': TextGenEd statement line');
assert.match(BY.get('CAN-L-060').evs,/more than 20,000 reviews selected for optional feedback; 18,946 received it/);
pass('source notes: Digital Inquiry Group access, TextGenEd license statements for all four collections, CAN-L-060 evidence line');

/* ── who uses AI ── */
const prepared=D.acts.filter(a=>a.nak);
assert.deepEqual(prepared.map(a=>a.id).sort(),['CAN-L-046','WIA-R-AUDI-01','WIA-R-IMGN-08','WIA-R-VIDG-07']);
for(const a of prepared){assert.equal(a.nak,'prepared',a.id);assert.ok(a.na&&a.na.trim(),a.id);assert.equal(M.requirement(a,'noai'),'confirmed',a.id);}
/* a route that is not labeled as relying on prepared AI material names none; "generated" here always refers to people's own work or to AI being left out */
for(const a of D.acts.filter(a=>a.na&&!a.nak))
  assert.ok(!/(generated|synthetic) (tracks?|images?|charts?|clips?|items?|specimens?|abstracts?|summar(y|ies)|paragraphs?)|AI-generated/i.test(a.na),a.id+': a route without AI names no AI-generated material');
/* a route tells the reader what to do; it does not report what a study's comparison group did */
for(const a of D.acts.filter(a=>a.na))
  assert.ok(!/^(The source’s )?(control|comparison) group\b|^Use was voluntary|^Teachers scored\b/.test(a.na),a.id+': the route is written as a route');
for(const id of ['CAN-W-human-013','CAN-W-stem-024','CAN-L-077'])assert.match(BY.get(id).na,/, as (the source’s|they did)/,id);
const gov=BY.get('CAN-W-gov-007');
assert.ok(!gov.na&&/use was voluntary/.test(gov.ad)&&M.requirement(gov,'noai')==='excluded','an idea that is a student practice tool does not qualify through a route');
const logs=BY.get('CAN-W-human-006');
assert.ok(logs.op==='students'&&!logs.cap.includes('none_required')&&M.requirement(logs,'noai')==='excluded','a study of students’ own chat logs is not labeled as no one using AI');
assert.equal(reg.types.no_ai.n,D.acts.filter(a=>M.requirement(a,'noai')==='confirmed').length);
pass('who uses AI: four routes labeled as relying on prepared AI material, three report-style routes rewritten, two ideas no longer qualify');

/* ── the ACRL Framework: the edition the link serves, the frame each idea names, and narrower wording ── */
const acrl=W.get('CSR-0515'),ANCHOR={'Authority Is Constructed and Contextual':'authority','Information Has Value':'value','Research as Inquiry':'inquiry',
  'Scholarship as Conversation':'conversation','Searching as Strategic Exploration':'exploration','Information Creation as a Process':'process'};
assert.match(acrl.cit,/\(2026\)\. Framework for information literacy for higher education\..*\(Original work adopted 2016; revisions approved September 2, 2026\)$/);
assert.equal(acrl.y,'2026');assert.equal(acrl.sk,acrl.cit.toLowerCase());
assert.match(acrl.lic,/Attribution-NonCommercial-ShareAlike 4\.0.*CC BY-NC-ND 4\.0.*links to the item and does not adapt it/);
assert.equal(acrl.acts.length,15);
for(const a of D.acts)assert.ok(!/\(2016\)\. Framework for information literacy/.test(a.cit||''),a.id+': cites the edition now published');
for(const id of acrl.acts){
  const a=BY.get(id),loc=a.rel.find(r=>r[0]==='CSR-0515')[3],frame=Object.keys(ANCHOR).filter(k=>loc.includes(k));
  assert.ok(a.cit.includes(acrl.cit),id+': the card and The Register give the same citation');
  assert.equal(a.url,'https://www.ala.org/acrl/standards/ilframework#'+(frame.length===1?ANCHOR[frame[0]]:'frames'),id+': the source link opens the frame the idea names');
  assert.equal(a.sa,'unmodified',id);
}
assert.match(BY.get('WIA-S-LIB-C-01').sum,/is the Library’s application of the frame/);
assert.match(BY.get('WIA-S-LIB-C-01').chk,/the frame’s knowledge practice on information privilege/);
assert.match(BY.get('WIA-S-LIB-C-21').sum,/You draw the criteria from the frame/);
assert.ok(!/older competencies/.test(BY.get('WIA-S-LIB-C-17').sum)&&!/account of authority indicators/.test(BY.get('WIA-S-LIB-C-41').sum));
pass('ACRL Framework: 2026 revision cited in The Register and on 15 cards, each linked to its frame; four descriptions narrowed');

(async()=>{
  const server=await start({dir:SITE}),browser=await engines.chromium.launch();
  try{
    const ctx=await createContext(browser,{viewport:{width:1280,height:900},reducedMotion:'reduce'}),p=await ctx.newPage();
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    const go=async(file,hash='')=>{await p.goto('about:blank');await p.goto(server.url(file+hash));await ready(p);};
    const tick=()=>p.waitForTimeout(60);
    const showUntil=async(group,id)=>{
      for(let i=0;i<60&&!(await p.locator(`[data-match-group="${group}"] [data-card="${id}"]`).count());i++){
        const more=p.locator(`[data-more-matches="${group}"]`);if(!(await more.count()))break;await more.evaluate(b=>{const d=b.closest('details');if(d)d.open=true;});await more.click();await tick();}
      return p.locator(`[data-match-group="${group}"] [data-card="${id}"]`);
    };

    /* What If AI: the card note and the section heading name the route for what it is */
    const photo=BY.get('CAN-L-046');
    const state={focus:'teaching',task:'creative',disc:'arts',depth:'assignment',limits:{noai:true}};
    const found=M.search(D.acts,state),group=['exact','compatible','close'].find(k=>found[k].some(r=>r.activity.id===photo.id));
    assert.ok(group,'CAN-L-046 is a confirmed result when students will not use an AI tool themselves');
    await go('what-if-ai.html','#a=focus:teaching;task:creative;disc:arts;depth:assignment;lim:noai');
    const note=await (await showUntil(group,photo.id)).locator('.match-note').textContent();
    assert.ok(note.includes('Qualifies through a route in which students do not operate an AI tool:')&&note.includes(firstSentence(photo.na))&&!note.includes('route without AI'),note);
    const shown=await p.locator('#plan [data-card]').evaluateAll(cs=>cs.map(c=>[c.getAttribute('data-card'),c.textContent]));
    for(const [id,t] of shown){const a=BY.get(id),via=!!a.na&&!['faculty_or_staff','optional','none'].includes(a.op);
      assert.equal(t.includes('Qualifies through its route without AI'),via&&!a.nak,id);
      assert.equal(t.includes('Qualifies through a route in which students do not operate an AI tool'),via&&!!a.nak,id);}
    pass('What If AI: a card that qualifies through a route using prepared AI material says students do not operate a tool, not “without AI”');

    for(const [file,id,who] of [['what-if-ai.html','CAN-L-046','students'],['register.html','WIA-R-IMGN-08','participants'],['what-if-ai.html','WIA-R-AUDI-01','students'],['register.html','WIA-R-VIDG-07','students']]){
      await go(file,'#act='+id);await p.waitForSelector('#actDialog[open]');
      const heads=await p.locator('#actDialog .use-case-accordion summary').allTextContents();
      assert.ok(heads.includes('A route in which '+who+' do not operate an AI tool')&&!heads.includes('A route without AI'),id+' '+heads.join(' | '));
      const body=await p.locator('#actDialog .use-case-accordion').filter({hasText:'do not operate an AI tool'}).first().evaluate(d=>{d.open=true;return d.textContent;});
      assert.ok(body.includes(BY.get(id).na)&&body.includes('AI-generated material can still be part of this route when someone prepares or supplies it beforehand.'),id);
    }
    await go('what-if-ai.html','#act=CAN-A1-EQ-018');await p.waitForSelector('#actDialog[open]');
    const plain=await p.locator('#actDialog .use-case-accordion summary').allTextContents();
    assert.ok(plain.includes('A route without AI')&&!plain.some(t=>/do not operate/.test(t)),plain.join(' | '));
    assert.ok(!(await p.locator('#actDialog').textContent()).includes('AI-generated material can still be part of this route'));
    for(const id of ['CAN-W-gov-007','CAN-W-human-006']){
      await go('register.html','#act='+id);await p.waitForSelector('#actDialog[open]');
      assert.ok(!(await p.locator('#actDialog .use-case-accordion summary').allTextContents()).some(t=>/^A route/.test(t)),id+': no route section');
      assert.match(await p.locator('#actDialog').textContent(),/Students operate an AI tool themselves|Students/,id);
    }
    pass('details: the heading reads “students” or “participants” for prepared routes, and “A route without AI” everywhere else');

    /* The Register: the same note under “Students use no AI tool” */
    await go('register.html','#activities?noai=1&q=CAN-L-046');
    assert.match(await p.locator('#actResults').innerText(),/Qualifies through a route in which students do not operate an AI tool:/);
    await go('register.html','#activities?noai=1&q=CAN-W-gov-007');
    assert.equal(await p.locator('#actResults [data-card="CAN-W-gov-007"]').count(),0,'CAN-W-gov-007 is not offered when students use no AI tool');
    await go('register.html','#activities?noai=1&q=CAN-W-human-006');
    assert.equal(await p.locator('#actResults [data-card="CAN-W-human-006"]').count(),0,'CAN-W-human-006 is not offered when students use no AI tool');
    pass('The Register: route note matches What If AI; the two ideas that depend on students’ AI use are left out');

    /* the Register entries show the fuller citations and the access note */
    await go('register.html','#src=CSR-0130');
    assert.match(await p.locator('#main').innerText(),/Noroozi, O\., Haddadian, G\., Gao, X\., Schunn, C\., Alqassab, M\., & Banihashem, S\. K\. \(2025\)/);
    await go('register.html','#src=SRC-0175');
    assert.match(await p.locator('#main').innerText(),/requires a free Digital Inquiry Group account/);
    pass('The Register shows the full citation and the registration note');

    /* a card does not attribute a NoDerivatives license to an item whose own page states another license */
    await go('what-if-ai.html','#act=WIA-S-LIB-C-01');await p.waitForSelector('#actDialog[open]');
    const before=await p.locator('#actDialog .use-case-accordion').filter({hasText:'Before you use it'}).first().evaluate(d=>{d.open=true;return d.textContent;});
    assert.ok(before.includes('Source item: use only as published.')&&before.includes('or its published license statements differ and the stricter one is followed')&&!before.includes('may be shared as published but not changed'),before);
    assert.equal(await p.locator('#actDialog a[href="https://www.ala.org/acrl/standards/ilframework#value"]').count(),1,'the primary source link opens the frame');
    await go('register.html','#src=CSR-0515');
    const entry=await p.locator('#main').innerText();
    assert.ok(/revisions approved September 2, 2026/.test(entry)&&/links to the item and does not adapt it/.test(entry),'The Register entry gives the revision and both license statements');
    pass('ACRL Framework: the card states why the item is used only as published; The Register entry gives the revision and both license statements');

    /* the limits question says what to expect from the requirement limits */
    await go('what-if-ai.html','#q=limits&a=focus:teaching');await p.waitForSelector('#wizard .qnote');
    assert.match(await p.locator('#wizard').innerText(),/Many records do not state cost, account, or disclosure requirements, so those limits place many use-case ideas in that group\./);
    pass('What If AI: the limits question says that unrecorded requirements move ideas to “Check requirements before considering”');

    assert.deepEqual(errors,[]);
  }finally{await browser.close();await server.close();}
  console.log(count+' December 8 audit-fix checks passed.');
})().catch(e=>{console.error(e);process.exit(1);});

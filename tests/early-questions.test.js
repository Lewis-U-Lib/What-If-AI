/* What If AI starts from an early index of the collection, so the questions can be answered while the
   whole collection is still downloading. These checks hold the whole file back and confirm that the
   questions work without it, that anything needing a record's text waits and says so, and that the page
   ends up exactly as it would have with everything loaded at once.
   External tracking/chat are intercepted; nothing is submitted. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const engines=require('playwright'),{createContext}=require('./browser'),{start}=require('./serve');
const M=require('../src/js/matching');
const SITE=path.resolve(process.argv[2]||path.join(__dirname,'../_site'));
let count=0;function pass(m){count++;console.log('PASS '+m);}

const html=fs.readFileSync(path.join(SITE,'what-if-ai.html'),'utf8');
const man=JSON.parse(html.match(/<script id="site-manifest" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const fullBytes=fs.readFileSync(path.join(SITE,man.data.acts)),indexBytes=fs.readFileSync(path.join(SITE,man.early.acts));
const FULL=JSON.parse(fullBytes),INDEX=JSON.parse(indexBytes);

/* ── the index: same sections, same records in the same order, only the fields the questions need ── */
assert.deepEqual(Object.keys(INDEX).sort(),Object.keys(FULL).sort());
for(const k of Object.keys(FULL))if(k!=='acts')assert.deepEqual(INDEX[k],FULL[k],k+' is identical in the index');
assert.deepEqual(INDEX.acts.map(a=>a.id),FULL.acts.map(a=>a.id));
INDEX.acts.forEach((a,i)=>{for(const k of Object.keys(a))assert.deepEqual(a[k],FULL.acts[i][k],a.id+'.'+k);
  for(const k of ['sum','t','cit','attr','chg','rel','lic'])assert.ok(!(k in a),a.id+': no text field in the index');});
assert.ok(zlib.gzipSync(indexBytes).length*12<zlib.gzipSync(fullBytes).length,'the index is a small fraction of the collection');
assert.ok(!/<link rel="preload"[^>]+data\/acts\.[0-9a-f]+\.json/.test(html),'the whole collection is not preloaded ahead of the index');
assert.ok(html.includes('<link rel="preload" href="'+man.early.acts+'" as="fetch" crossorigin/>'));
const reg=fs.readFileSync(path.join(SITE,'register.html'),'utf8');
assert.ok(!/"early"/.test(reg.match(/<script id="site-manifest" type="application\/json">([\s\S]*?)<\/script>/)[1]),'The Register still loads the whole collection first');
pass('index: every section and identifier, matching fields only, '+Math.round(zlib.gzipSync(indexBytes).length/1024)+' KB compressed against '+Math.round(zlib.gzipSync(fullBytes).length/1024)+' KB');

/* ── the matching rules give the same answers from the index as from the whole collection ── */
const focusOpts=FULL.intake.focus.map(o=>o[0]);let states=0;
for(const focus of focusOpts)for(const task of FULL.intake.task.map(o=>o[0]).slice(0,8))for(const limits of [{}, {noai:true}, {nopaid:true,noaccount:true}, {nostudent:true,nodisclose:true,noapproval:true,nokit:true}]){
  const s={focus,task,limits},a=M.search(FULL.acts,s),b=M.search(INDEX.acts,s);
  for(const g of ['exact','compatible','close','broader','unknown'])assert.deepEqual(b[g].map(r=>r.activity.id),a[g].map(r=>r.activity.id),JSON.stringify(s)+' '+g);
  assert.equal(b.near,a.near);
  for(const key of ['task','disc','depth','lvl','mod'])assert.deepEqual(M.viable(INDEX.acts,s,key,FULL.intake[key]),M.viable(FULL.acts,s,key,FULL.intake[key]),key);
  states++;
}
pass('matching: identical groups, order, and available answers from the index across '+states+' states');

(async()=>{
  const server=await start({dir:SITE}),browser=await engines.chromium.launch();
  const WHOLE=/\/data\/acts\.[0-9a-f]+\.json$/;
  /* a page whose whole-collection request is held until release() */
  const held=async(opts={})=>{
    const ctx=await createContext(browser,{viewport:{width:390,height:844},reducedMotion:'reduce'});
    if(opts.saved)await ctx.addInitScript(ids=>{try{localStorage.setItem('lul-whatifai-saved-v1',JSON.stringify(ids));}catch(_){}} ,opts.saved);
    let release;const gate=new Promise(r=>{release=r;});let asked=0;
    await ctx.route(WHOLE,async route=>{asked++;await gate;if(opts.fail)await route.abort();else await route.continue();});
    const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    return {ctx,p,errors,release,asked:()=>asked};
  };
  const interactive=p=>p.waitForSelector('html[data-interactive]',{state:'attached'});
  const done=p=>p.waitForSelector('html[data-ready]',{state:'attached'});
  try{
    /* 1 · the questions work before the whole collection arrives */
    let t=await held({saved:['CAN-L-046','LUL-0297']});let p=t.p;
    await p.goto(server.url('what-if-ai.html'));await interactive(p);
    assert.equal(await p.locator('html[data-ready]').count(),0,'the whole collection is still on its way');
    assert.equal(t.asked(),1,'it was requested once, in the background');
    assert.equal(await p.locator('#boot-msg').count(),0);assert.equal(await p.getAttribute('#main','aria-busy'),null);
    const options=p.locator('#wizard input[name="q-focus"]');
    assert.ok(await options.count()>=3&&await options.first().isEnabled(),'the first question is on the page and can be answered');
    await p.locator('#wizard label').filter({has:p.locator('input[value="teaching"]')}).click();
    if(await p.locator('#wizard #next').count())await p.locator('#wizard #next').click();
    await p.waitForSelector('#wizard input[name="q-task"]');
    assert.match(await p.evaluate(()=>location.hash),/^#q=task&a=focus:teaching$/);
    const offered=await p.locator('#wizard input[name="q-task"]:not([disabled])').evaluateAll(els=>els.map(e=>e.value));
    const viable=M.viable(FULL.acts,{focus:'teaching',limits:{}},'task',FULL.intake.task);
    assert.deepEqual(offered.sort(),Object.keys(viable).filter(k=>viable[k]).sort(),'the answers offered are the ones the whole collection supports');
    pass('first question usable from the index; the second offers the same answers as the whole collection');

    /* 2 · results asked for early: the page says they are loading, and keeps the answers */
    await p.evaluate(()=>{location.hash='#a=focus:teaching;task:feedback;lim:noai';});
    await p.waitForFunction(()=>!document.getElementById('plan').hidden&&/Loading the use-case ideas/.test(document.getElementById('rTitle').textContent));
    assert.equal(await p.locator('#plan [data-card]').count(),0);
    assert.match(await p.locator('#plan [role="status"]').textContent(),/Your answers are kept/);
    const want=M.search(FULL.acts,{focus:'teaching',task:'feedback',limits:{noai:true}});
    assert.match(await p.locator('#rail').innerText(),new RegExp(want.near.toLocaleString('en-US')+' match'),'the count beside the questions is already right');
    /* 3 · the saved list waits for titles; an alias saved under an earlier identifier is kept */
    await p.locator('#plan #redo').click();await p.waitForSelector('#wizard input[name="q-focus"]');
    await p.evaluate(()=>{location.hash='#a=focus:teaching;task:feedback;lim:noai';});
    await p.waitForFunction(()=>!document.getElementById('plan').hidden);
    await p.locator('[data-open-saved]:visible').first().click();await p.waitForSelector('#savedDrawer[open]');
    assert.match(await p.locator('#savedBody').textContent(),/Loading your saved use-case ideas/);
    assert.match(await p.locator('#savedTitle').textContent(),/\(2\)/);
    assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('lul-whatifai-saved-v1'))),['CAN-L-046','LUL-0297'],'nothing saved is rewritten while the page waits');
    pass('results and the saved list asked for early say they are loading; answers, counts, and saved identifiers are intact');

    /* 4 · the whole collection arrives: results, saved list, and details are what a full load gives */
    t.release();await done(p);
    await p.waitForFunction(()=>/use-case idea|possible fit|close match/.test((document.querySelector('#savedDrawer .dlg-status')||{}).textContent||''));
    await p.waitForFunction(()=>document.querySelectorAll('#savedBody .saved-item').length===2);
    const alias=FULL.acts.find(a=>(a.al||[]).includes('LUL-0297'));
    assert.match(await p.locator('#savedBody').textContent(),new RegExp(alias.t.slice(0,30).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
    await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.getElementById('savedDrawer').open);
    const lead=['exact','compatible','close'].find(k=>want[k].length);
    const cards=await p.locator(`#plan [data-match-group="${lead}"] [data-card]`).evaluateAll(cs=>cs.map(c=>c.getAttribute('data-card')));
    assert.deepEqual(cards,want[lead].slice(0,cards.length).map(r=>r.activity.id));assert.ok(cards.length>0);
    assert.ok(!/Loading the use-case ideas/.test(await p.locator('#rTitle').textContent()));
    const first=FULL.acts.find(a=>a.id===cards[0]);
    assert.ok((await p.locator(`#plan [data-card="${cards[0]}"]`).textContent()).includes(first.t),'cards carry their full text');
    await p.locator(`#plan [data-card="${cards[0]}"] [data-open]`).first().click();await p.waitForSelector('#actDialog[open]');
    assert.equal(await p.locator('#actDialog [data-dlg-title]').textContent(),first.t);
    assert.deepEqual(t.errors,[]);await t.ctx.close();
    pass('when the collection arrives the results appear in place, in the same order, with full cards and details');

    /* focus that was in the waiting results area moves to the new heading, so it is not lost when the area is redrawn */
    t=await held();p=t.p;
    await p.goto(server.url('what-if-ai.html#a=focus:teaching;task:feedback'));await interactive(p);
    await p.locator('#plan #redo').focus();
    t.release();await done(p);
    assert.equal(await p.evaluate(()=>document.activeElement.id),'rTitle');
    assert.ok(!/Loading/.test(await p.locator('#rTitle').textContent()));assert.deepEqual(t.errors,[]);await t.ctx.close();
    pass('focus inside the waiting results moves to the results heading when they arrive; elsewhere, the heading is announced');

    /* 5 · the same page with nothing held back ends in the same state */
    const ctx=await createContext(browser,{viewport:{width:390,height:844},reducedMotion:'reduce'});p=await ctx.newPage();
    await p.goto(server.url('what-if-ai.html#a=focus:teaching;task:feedback;lim:noai'));await done(p);
    assert.deepEqual(await p.locator(`#plan [data-match-group="${lead}"] [data-card]`).evaluateAll(cs=>cs.map(c=>c.getAttribute('data-card'))),cards);
    assert.equal(await p.locator('html[data-interactive][data-ready]').count(),1);await ctx.close();
    pass('an unheld load gives the same results');

    /* 6 · a link to one use-case idea: the questions show first, the idea opens when its text arrives */
    t=await held();p=t.p;
    await p.goto(server.url('what-if-ai.html#act=CAN-L-046'));await interactive(p);
    assert.ok(await p.locator('#wizard input[name="q-focus"]').first().isVisible());
    assert.equal(await p.locator('#actDialog[open]').count(),0);
    t.release();await done(p);await p.waitForSelector('#actDialog[open]');
    assert.equal(await p.locator('#actDialog [data-dlg-title]').textContent(),FULL.acts.find(a=>a.id==='CAN-L-046').t);
    assert.match(await p.evaluate(()=>location.hash),/^#act=CAN-L-046$/);assert.deepEqual(t.errors,[]);await t.ctx.close();
    /* …unless the reader has started answering by then */
    t=await held();p=t.p;
    await p.goto(server.url('what-if-ai.html#act=CAN-L-046'));await interactive(p);
    await p.locator('#wizard label').filter({has:p.locator('input[value="teaching"]')}).click();
    if(await p.locator('#wizard #next').count())await p.locator('#wizard #next').click();
    await p.waitForSelector('#wizard input[name="q-task"]');
    t.release();await done(p);await p.waitForTimeout(300);
    assert.equal(await p.locator('#actDialog[open]').count(),0,'the idea does not open over answers in progress');
    assert.ok(await p.locator('#wizard input[name="q-task"]').first().isVisible());assert.deepEqual(t.errors,[]);await t.ctx.close();
    /* an unknown identifier is still reported once the collection is known */
    t=await held();p=t.p;
    await p.goto(server.url('what-if-ai.html#act=NOT-A-REAL-ID'));await interactive(p);t.release();await done(p);
    await p.waitForSelector('#missingAct');assert.deepEqual(t.errors,[]);await t.ctx.close();
    pass('a link to a use-case idea opens it when its text arrives, not over answers in progress; an unknown identifier is reported');

    /* the whole file is the collection: if it ever differed from the index, the page follows the whole file */
    {const c=await createContext(browser,{viewport:{width:390,height:844},reducedMotion:'reduce'});
     const one={...FULL,acts:[{...FULL.acts.find(a=>a.focus==='teaching'),pc:'account_verification'}]};
     await c.route(WHOLE,route=>route.fulfill({contentType:'application/json',body:JSON.stringify(one)}));
     const q=await c.newPage(),errs=[];q.on('pageerror',e=>errs.push(e.message));
     await q.goto(server.url('what-if-ai.html#a=focus:teaching;lim:noaccount'));await done(q);
     assert.ok(await q.locator('#plan .empty').isVisible());assert.equal(await q.locator('#plan [data-card]').count(),0);
     assert.equal(await q.evaluate(()=>window.SITE.A.length+':'+Object.keys(window.SITE.BYID).length),'1:1');
     assert.deepEqual(errs,[]);await c.close();}
    pass('a whole file that differs from the index replaces it: list, lookups, and results follow the whole file');

    /* 7 · if the whole collection cannot be loaded, the page says so and offers a retry */
    t=await held({fail:true});p=t.p;
    await p.goto(server.url('what-if-ai.html'));await interactive(p);t.release();
    await p.waitForSelector('#boot-msg.boot-msg--error[role="alert"]');
    assert.match(await p.locator('#boot-msg').textContent(),/could not be loaded.*Try again/);
    assert.equal(await p.locator('html[data-ready]').count(),0);await t.ctx.close();
    pass('a failed download is reported with a way to retry');
  }finally{await browser.close();await server.close();}
  console.log(count+' early-question checks passed.');
})().catch(e=>{console.error(e);process.exit(1);});

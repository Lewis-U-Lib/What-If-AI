/* ════════════════════════════════════════════════════════════
   WHAT IF AI · questions → matching activities
   Matching uses the pure FINDER_MATCH rules: focus and known limits are gates.
   Exact, compatible, and close matches stay distinct; unknown requirements
   are shown separately and never counted as confirmed matches.

   Every view has an address, so the browser's Back and Forward move between
   questions and results:  (none) = first question · #q=task&a=focus:teaching
   = a question with the answers so far · #a=focus:teaching;task:design =
   results · #act=<id> opens an activity · #tour opens the walkthrough.
   Moving between views pushes a history entry; changing an answer only
   updates the current one.
════════════════════════════════════════════════════════════ */
(function(){
"use strict";
var S_ = window.SITE, D = S_.D, A = S_.A, IN = S_.IN, esc = S_.esc, icon = S_.icon;
var LIM = D.limits;
/* History: an activity opened from the page gets its own entry (#act=…), as in The Register, so Back
   (or the phone's back gesture) closes it and the results underneath, expanded lists included, stay.
   The entry remembers the view underneath (history.state.base), so returning to it from another page
   shows the activity over the same results. */
var actPushed = false, actBase = null;
S_.init({page:'finder', onOpen:function(id, wasOpen, byUser){
  var h = '#act='+encodeURIComponent(id);
  if(location.hash === h) return;
  if(!wasOpen) actBase = location.hash || '';
  var st = {wif:1, base:actBase};
  try {
    if(byUser && !wasOpen){ history.pushState(st, '', h); actPushed = true; }
    else history.replaceState(st, '', h);
  } catch(_){}
  routed = location.hash;
}});

function blank(){ return {focus:null, task:null, disc:null, lvl:null, mod:null, depth:null, limits:{}}; }
var S = blank();
var M = window.FINDER_MATCH;
/* Results lead with one group, six cards at a time; the groups after it are folded until asked for (FOLDS). */
var step = 0, shown = {exact:6,compatible:6,close:6,broader:6,unknown:6}, FOLDS = {};
function resetShown(){ shown={exact:6,compatible:6,close:6,broader:6,unknown:6}; FOLDS={}; }
var NO_TOOL = A.filter(function(a){ return a.op==='none'; }).length;
function results(){ return M.search(A,S); }
function viable(key){ return M.viable(A,S,key,IN[key]); }

/* ─────────── the questions ─────────── */
var STEPS = [
  {key:'focus', rail:'Your work', icon:'i-bulb', q:'What are you working on?',
   sub:'Describe your own work, not what an AI tool would do. Everything else follows from this.'},
  {key:'task', rail:'The task', icon:'i-gear', q:'What would you like to do?', two:true,
   sub:'Pick the closest match. You are describing a task, not choosing a technology.'},
  {key:'disc', rail:'Your field', icon:'i-cap', q:'What is your field?', two:true,
   sub:'Your field moves matching use-case ideas to the top. Use-case ideas recorded for any course, or without a field, still appear, because much of the pedagogy travels.'},
  {key:'depth', rail:'Scale', icon:'i-gauge', q:'How large a piece of work are you picturing?',
   sub:'Scale is described in units of academic work rather than minutes.'},
  {key:'limits', rail:'Limits', icon:'i-switch', q:'Is anything off the table?',
   sub:'Choose any that apply, or none.'}
];
var STEP_OF = {}; STEPS.forEach(function(st,i){ STEP_OF[st.key]=i; });
function opts(key){
  if(key==='task'){ var o=(D.task_labels||{})[S.focus]||{}; return IN.task.map(function(t){ return o[t[0]] ? [t[0],o[t[0]]] : t; }); }
  return IN[key];
}
function split(label){ var i=label.indexOf(' — '); return i>0 ? [label.slice(0,i), label.slice(i+3)] : [label,'']; }
/* a question with fewer than two live options is skipped: there is nothing to choose */
function isSkipped(i){
  var st=STEPS[i]; if(!st || st.key==='limits') return false;
  var can=viable(st.key);
  return opts(st.key).filter(function(o){ return can[o[0]]; }).length < 2;
}
function realSteps(){
  var out=[]; for(var i=0;i<STEPS.length;i++){ if(i===step || !isSkipped(i)) out.push(i); } return out;
}
function answerText(key){
  if(key==='limits'){ var n=Object.keys(S.limits).filter(function(k){return S.limits[k];}).length; return n ? n+' ruled out' : ''; }
  if(!S[key]) return '';
  var o=opts(key); for(var i=0;i<o.length;i++) if(o[i][0]===S[key]) return split(o[i][1])[0];
  return '';
}
function hasAnswer(){ return !!(S.focus||S.task||S.disc||S.depth||S.lvl||S.mod||Object.keys(S.limits).some(function(k){return S.limits[k];})); }
/* A changed work focus can invalidate a task. Limits never clear preferences;
   the results explain conflicts and let the reader decide what to adjust. */
var RAIL = {task:'the task', disc:'your field', lvl:'level', mod:'setting', depth:'scale'};
function prune(){
  var gone=[];
  ['task','disc','lvl','mod','depth'].forEach(function(k){
    if(S[k] && !viable(k)[S[k]]){ S[k]=null; gone.push(RAIL[k]); }
  });
  if(gone.length) S_.announce('Cleared '+(gone.length<3 ? gone.join(' and ') : gone.slice(0,-1).join(', ')+', and '+gone[gone.length-1])+', which no longer match'+(gone.length===1?'es':'')+' anything with your other answers.');
  return gone;
}

function drawRail(){
  var onPlan = step>=STEPS.length;
  var h = '<div class="rail__label">Your answers</div>';
  realSteps().forEach(function(i, n){
    var st=STEPS[i], ans=answerText(st.key);
    h += '<button type="button" class="railitem'+(ans?' is-done':'')+'" data-goto="'+i+'"'+(i===step&&!onPlan?' aria-current="step"':'')+'>'+
      '<span class="railitem__n" aria-hidden="true">'+(n+1)+'</span><span class="railitem__txt"><span>'+esc(st.rail)+'</span>'+
      '<span class="railitem__ans">'+(ans?esc(ans):'Not answered')+'</span></span></button>';
  });
  h += '<button type="button" class="railitem" data-goto="plan"'+(onPlan?' aria-current="step"':'')+'>'+
    '<span class="railitem__n" aria-hidden="true">✓</span><span class="railitem__txt"><span>Results</span>'+
    '<span class="railitem__ans">'+(function(n){ return S_.num(n)+(n===1?' match':' matches'); })(results().near)+' to explore</span></span></button>';
  h +=
    /* beside the questions, after the list of answers: how the answers are used */
    '<p class="rail__note">'+icon('i-flow')+'<span>Results come from fixed matching rules set by the Library. No AI system reads your answers or generates your results, and your answers stay in this browser. '+
    '<button type="button" class="rail__about" data-open-about aria-haspopup="dialog" aria-controls="aboutDialog">How this site works</button></span></p>';
  document.getElementById('rail').innerHTML = h;
}

function optionHTML(name, v, label, checked, type){
  var parts = split(label);
  return '<label class="opt'+(type==='checkbox'?' is-check':'')+'"><input type="'+(type||'radio')+'" name="'+name+'" value="'+esc(v)+'"'+(checked?' checked':'')+'>'+
    '<span class="opt__mark" aria-hidden="true"></span><span class="opt__main"><span class="opt__label">'+esc(parts[0])+'</span>'+
    (parts[1]?'<span class="opt__desc">'+esc(parts[1])+'</span>':'')+'</span></label>';
}
function group(key, legend, list, two, sr){
  var can = viable(key);
  var shown = list.filter(function(o){ return can[o[0]] || S[key]===o[0]; });
  var hidden = list.length - shown.length;
  var h = '<fieldset class="opts"><legend'+(sr?' class="sr-only"':'')+'>'+esc(legend)+'</legend><div class="optgrid'+(two?' two':'')+'">';
  h += shown.map(function(o){ return optionHTML('q-'+key, o[0], o[1], S[key]===o[0]); }).join('');
  h += '</div></fieldset>';
  if(hidden) h += '<p class="qnote">'+hidden+' option'+(hidden===1?' is':'s are')+' not represented in the current pool for your work and limits. Your other preferences affect the result groups.</p>';
  return h;
}
function drawWizard(focusTitle){
  var st = STEPS[step], real = realSteps(), at = real.indexOf(step)+1;
  var h = '<div class="panel qpanel"><div class="panel__head"><span class="lamps" aria-hidden="true"><span class="lamp lamp--on"></span><span class="lamp"></span><span class="lamp lamp--green"></span></span>'+
    '<div class="panel__icon" aria-hidden="true">'+icon(st.icon)+'</div><div>'+
    '<div class="qstep">Question '+at+' of '+real.length+'</div>'+
    '<h2 class="panel__title" id="qTitle" tabindex="-1">'+esc(st.q)+'</h2><p class="panel__sub">'+esc(st.sub)+'</p></div></div>';
  h += '<div class="panel__body">';
  /* below 980px the rail (and its note) is hidden, so the first question carries the same note */
  if(step===0) h += '<p class="qsignal no-print">'+icon('i-flow')+'<span>Results come from fixed matching rules set by the Library. No AI system reads your answers or generates your results, and your answers stay in this browser. '+
    '<button type="button" class="rail__about" data-open-about aria-haspopup="dialog" aria-controls="aboutDialog">How this site works</button></span></p>';
  h += '<div class="qbar" aria-hidden="true">'+real.map(function(i){
    return '<span class="'+(i===step?'on':(real.indexOf(i)<real.indexOf(step)?'done':''))+'"></span>'; }).join('')+'</div>';
  if(st.key==='limits'){
    h += '<fieldset class="opts"><legend class="sr-only">'+esc(st.q)+'</legend><div class="optgrid">';
    h += LIM.map(function(l){ return optionHTML('q-limits', l[0], l[1]+(l[2]?' — '+l[2]:''), !!S.limits[l[0]], 'checkbox'); }).join('');
    h += '</div></fieldset><p class="qnote">When a requirement is not established, the use-case idea appears separately under “Check requirements before considering,” with what you need to confirm. Many records do not state cost, account, or disclosure requirements, so those limits place many use-case ideas in that group.</p>';
    h += '<p class="note noai"><strong>On the first option.</strong> It keeps use-case ideas in which students do not have to operate an AI tool: the instructor uses one beforehand and students work with what it produced, the use-case idea examines AI without any tool, the AI step is optional, or the record describes a route with no AI. When a use-case idea qualifies through that route, its card says so.</p>';
  } else {
    h += group(st.key, st.q, opts(st.key), st.two, true);
    if(st.key==='disc'){
      var open = S.lvl||S.mod;
      /* the same bar as the expandable sections in a use-case idea's details, with a note of what is inside */
      h += '<details class="qmore"'+(open?' open':'')+'><summary><span class="qmore__label">Optional: level and setting</span><span class="qmore__hint">2 more choices</span></summary>'+
        '<div class="use-case-accordion__body"><p class="qnote">Use-case ideas without a specific level or setting remain possible fits, with a note to check suitability.</p>'+
        group('lvl','Who is in the room?', IN.lvl, true) + group('mod','Where does it happen?', IN.mod, false) + '</div></details>';
    }
  }
  /* a way in for readers who do not plan for anyone to use an AI tool: the same records, in The Register */
  if(step===0 && NO_TOOL) h += '<p class="qalt no-print">'+icon('i-robot-off')+'<span>Not planning for anyone to use an AI tool? <a href="register.html#activities?op=none">See the use-case ideas in which no one uses one</a>. Many other use-case ideas also describe a route without AI.</span></p>';
  var last = step===STEPS.length-1;
  h += '<div class="qnav">'+(at>1?'<button type="button" class="btn" id="back">← Back</button>':'')+
    '<span class="spacer"></span><button type="button" class="btn btn--quiet" id="skip">'+(st.key==='limits'?'Nothing is off the table':'Skip this question')+'</button>'+
    '<button type="button" class="btn btn--primary" id="next">'+(last?'Show use-case ideas':'Next →')+'</button></div></div></div>';
  var w = document.getElementById('wizard'); w.innerHTML = h;
  if(focusTitle){ var t=document.getElementById('qTitle'); if(t) t.focus(); }
}

/* ─────────── results ─────────── */
function answersHTML(){
  var h='<ul class="answers" aria-label="Your answers">';
  var any=false;
  STEPS.forEach(function(st,i){
    var t=answerText(st.key); if(!t) return; any=true;
    h+='<li><button type="button" class="answer" data-goto="'+i+'"><span class="k">'+esc(st.rail)+':</span> '+esc(t)+' <span class="ed">Change</span></button></li>';
  });
  ['lvl','mod'].forEach(function(k){
    if(!S[k]) return; any=true;
    h+='<li><button type="button" class="answer" data-goto="'+STEP_OF.disc+'"><span class="k">'+(k==='lvl'?'Level':'Setting')+':</span> '+
      esc(split(k==='lvl'?S_.lvlLabel(S[k]):S_.modLabel(S[k]))[0])+' <span class="ed">Change</span></button></li>';
  });
  return any ? h+'</ul>' : '<p class="qnote">No preferences selected. Explore the collection below.</p>';
}
var REQUIREMENT_LABELS={noai:'whether students operate an AI tool themselves',nostudent:'whether student-authored work goes into a tool',nopaid:'whether the use-case idea can be completed without payment',noaccount:'whether personal account or phone verification is needed',nokit:'whether equipment, travel, or purchases are needed',nodisclose:'whether a formal disclosure statement is needed',noapproval:'whether ethics or institutional approval is needed'};
var PREFERENCE_LABELS={task:'task',disc:'field',depth:'scale',lvl:'level',mod:'setting'};
function preferenceLabel(k){ var v=S[k], list=opts(k); for(var i=0;i<list.length;i++) if(list[i][0]===v) return split(list[i][1])[0]; return v; }
/* the first sentence of the route without AI, for the note on a card that qualifies through it */
function firstSentence(t){ var m=/^[\s\S]*?[.!?](?=\s|$)/.exec(String(t||'').trim()); return m?m[0]:String(t||'').trim(); }
function viaRoute(a){ return !!(S.limits.noai && a.na && ['faculty_or_staff','optional','none'].indexOf(a.op)<0); }
function matchCard(row){
  var notes=[];
  if(viaRoute(row.activity)) notes.push('<strong>'+S_.routeNote(row.activity)+':</strong> '+esc(firstSentence(row.activity.na)));
  if(row.unknown.length) notes.push('<strong>Check first:</strong> The record does not establish '+row.unknown.map(function(k){return esc(REQUIREMENT_LABELS[k]);}).join('; ')+'.');
  if(row.mismatch.length) notes.push('<strong>Different from your preferences:</strong> '+row.mismatch.map(function(k){return esc(PREFERENCE_LABELS[k]+' ('+preferenceLabel(k)+')');}).join('; ')+'.');
  if(row.compatible.length){
    var unspecified=row.compatible.filter(function(k){return k!=='disc';});
    var anyCourse=row.activity.disc==='interdisciplinary';
    notes.push('<strong>Check suitability:</strong> '+(row.compatible.indexOf('disc')>=0?(anyCourse?'Recorded for any course. ':'Consider how this use-case idea fits your field. '):'')+
      (unspecified.length?'No specific '+unspecified.map(function(k){return esc(PREFERENCE_LABELS[k]);}).join(' or ')+' is recorded for this use-case idea.':''));
  }
  var note=notes.length?'<div class="match-note">'+notes.map(function(n){return '<p>'+n+'</p>';}).join('')+'</div>':'';
  // Keep the explanation inside its activity card, before the existing controls.
  return S_.cardHTML(row.activity,{h:4}).replace('<div class="acard__foot',note+'<div class="acard__foot');
}
/* folded: the group sits in a closed disclosure whose summary is its heading and count */
/* lead: the page title and invitation already introduce the group, so its own heading is kept for structure only */
function band(key,title,note,list,folded,lead){
  if(!list.length) return '';
  var visible=list.slice(0,shown[key]);
  var head=folded ? '' : '<h3 class="band__h'+(lead?' sr-only':'')+'" id="b-'+key+'">'+esc(title)+'</h3>';
  if(lead) note='';
  var body='<section class="band" data-match-group="'+key+'" aria-labelledby="b-'+key+'">'+head+bandBody(key,note,list,visible);
  return folded ? '<details class="fold" data-fold="'+key+'"'+(FOLDS[key]?' open':'')+'><summary><h3 class="band__h" id="b-'+key+'">'+esc(title)+
    ' <span class="fold__n">('+S_.num(list.length)+')</span></h3></summary><div class="fold__body">'+body+'</div></details>' : body;
}
function bandBody(key,note,list,visible){
  return (note?'<p class="band__note">'+esc(note)+'</p>':'')+'<div class="cards">'+visible.map(matchCard).join('')+'</div>'+
    (list.length>visible.length?'<div class="more no-print"><button type="button" class="btn" '+(key==='exact'?'id="moreExact" ':'')+'data-more-matches="'+key+'">Show more '+(key==='unknown'?'use-case ideas to check':'matches')+' ('+S_.num(list.length-visible.length)+' more)</button></div>':'')+'</section>';
}
function recoveryHTML(){
  var h='<div class="empty"><strong>No close matches for those preferences</strong><p>Try adjusting a preference. Any broader starting points below keep your selected limits and name every preference they miss.</p><div class="ractions">';
  M.keys.forEach(function(k){
    if(!S[k]) return;
    h+='<button type="button" class="btn btn--sm" data-relax="'+k+'">Skip '+esc(PREFERENCE_LABELS[k])+': '+esc(preferenceLabel(k))+'</button>';
  });
  return h+'</div></div>';
}
function drawPlan(focusTitle){
  var p=results(), n=M.keys.filter(function(k){return S[k];}).length;
  var limited=Object.keys(S.limits).some(function(k){return S.limits[k];});
  /* the group the page leads with: the closest one that has anything in it */
  var lead=!p.confirmed ? null : p.exact.length ? 'exact' : p.compatible.length ? 'compatible' : p.close.length ? 'close' : null;
  var count=function(k,one,many){ return S_.num(p[k].length)+' '+(p[k].length===1?one:many); };
  var title=lead==='exact' ? (n ? count('exact','use-case idea matches','use-case ideas match')+' your answers' : count('exact','use-case idea','use-case ideas')+' to explore')
    : lead==='compatible' ? count('compatible','possible fit','possible fits')+' to check'
    : lead==='close' ? count('close','close match','close matches')
    : p.confirmed?'Broader starting points':p.unknown.length?'Some requirements need checking':'No use-case ideas meet these limits';
  var invite=lead==='exact' ? (n ? 'These match the details you gave'+(limited?' and have no unresolved selected limits':'')+'. ' : 'You have not narrowed the collection yet. ')+
      'Choose <strong>View details</strong> on any one to read the whole use-case idea, or <strong>Save</strong> it to come back to. Saved use-case ideas can be compared two or three at a time.'
    : lead==='compatible' ? 'Nothing matches every detail you gave. These have no known mismatch; each card notes what to check. Choose <strong>View details</strong> to read the whole use-case idea.'
    : lead==='close' ? 'Nothing matches every detail you gave. Each of these names the one preference it misses. Choose <strong>View details</strong> to read the whole use-case idea.' : '';
  var h='<div class="rhead"><div class="kicker">Your results</div><h2 id="rTitle" tabindex="-1">'+title+'</h2>'+
    (invite?'<p class="rlead">'+invite+'</p>':'')+answersHTML()+
    '<div class="ractions no-print"><button type="button" class="btn" id="redo">Change my answers</button>'+
    '<button type="button" class="btn" id="copylink">Copy a link to these results</button>'+
    '<button type="button" class="btn" data-open-saved aria-haspopup="dialog">View saved use-case ideas (<span data-saved-count>0</span>)</button></div></div>';
  h+='<p class="print-note">This printout lists summaries only. Each use-case idea’s source, license, and attribution are in its full details. To keep them, print an idea from its details, or save ideas and print them from Saved use-case ideas.</p>';
  var BANDS={
    exact:[n?'Matches your stated preferences':'Use-case ideas to explore','These match the recorded details'+(limited?' and have no unresolved selected limits.':'.')],
    compatible:['Possible fits: check suitability','These have no known preference mismatch. Check the notes on each use-case idea for details that need your judgment.'],
    close:['Close matches: one preference to adjust','Each use-case idea names the preference it misses. Selected limits remain in force.']
  };
  if(!p.confirmed){
    h+='<div class="empty"><strong>No use-case ideas have all selected limits confirmed.</strong><p>'+
      (p.unknown.length?'You can inspect the separate group below to see what needs checking. Those use-case ideas are not confirmed matches.':'The collection does not currently establish a fit for these limits. Review them if you want to change your selection.')+
      '</p><button type="button" class="btn" data-goto="'+STEP_OF.limits+'">Review the limits</button></div>';
  } else if(lead){
    h+=band(lead,BANDS[lead][0],BANDS[lead][1],p[lead],false,true);
  }
  /* everything after the lead group: counted in one line, then folded until asked for */
  var rest=['exact','compatible','close'].filter(function(k){ return p.confirmed && k!==lead && p[k].length; });
  var further=rest.length || p.unknown.length || (p.confirmed && !p.near);
  h+='<section class="further" aria-labelledby="h-further">'+(further?'<h3 class="further__h" id="h-further">Broader possibilities</h3>':'<h3 class="sr-only" id="h-further">All results</h3>');
  h+='<p class="countline"><strong>'+S_.num(p.exact.length)+'</strong> '+(n?(p.exact.length===1?'exact match':'exact matches'):(p.exact.length===1?'use-case idea to explore':'use-case ideas to explore'))+
    '; <strong>'+S_.num(p.compatible.length)+'</strong> possible fit'+(p.compatible.length===1?'':'s')+' to check; <strong>'+S_.num(p.close.length)+'</strong> close match'+(p.close.length===1?'':'es')+'.'+
    (p.unknown.length?' <strong>'+S_.num(p.unknown.length)+'</strong> additional use-case idea'+(p.unknown.length===1?' has':'s have')+' requirements to check.':'')+'</p>';
  rest.forEach(function(k){ h+=band(k,BANDS[k][0],BANDS[k][1],p[k],true); });
  if(p.confirmed && !p.near){ h+=recoveryHTML();h+=band('broader','Broader starting points','These miss more than one preference. Review the differences before choosing a use-case idea.',p.broader); }
  if(p.unknown.length){
    h+='<details class="requirement-checks"><summary>Check requirements before considering ('+S_.num(p.unknown.length)+')</summary><div class="requirement-checks__body">'+
      band('unknown','Requirements not yet confirmed','These are outside the confirmed results. Each card names the requirement to verify and any preference differences. Known conflicts with your limits are excluded.',p.unknown)+'</div></details>';
  }
  h+='</section>';
  h+='<div class="browse no-print"><p>Want to look further? <a href="register.html#activities">'+icon('i-crt')+' Browse all use-case ideas in The Register</a>, where you can search and filter the whole collection.</p></div>';
  document.getElementById('plan').innerHTML=h;afterDraw(focusTitle);
}
function afterDraw(focusTitle){
  if(focusTitle){ var t=document.getElementById('rTitle'); if(t) t.focus(); }
  [].forEach.call(document.querySelectorAll('#plan [data-saved-count]'),function(el){ el.textContent=S_.num(S_.Saved.ids().length); });
}

/* ─────────── addresses ─────────── */
var KEYS=['focus','task','disc','depth','lvl','mod'];
function answersHash(){
  var parts=[]; KEYS.forEach(function(k){ if(S[k]) parts.push(k+':'+S[k]); });
  var l=Object.keys(S.limits).filter(function(k){return S.limits[k];});
  if(l.length) parts.push('lim:'+l.join('+'));
  return 'a='+parts.join(';');
}
function hashFor(){
  if(step>=STEPS.length) return '#'+answersHash();
  if(step===0 && !hasAnswer()) return '';
  return '#q='+STEPS[step].key+'&'+answersHash();
}
function known(k,v){ var L=IN[k]||[]; for(var i=0;i<L.length;i++) if(L[i][0]===v) return true; return false; }
/* read answers from an address into a fresh state; returns whether any were valid */
function parseAnswers(hsh, into){
  var m=/(?:^#|&)a=([^&]*)/.exec(hsh||''); if(!m) return false;
  var any=false, text=S_.decode(m[1]);
  if(text===null) return false;               /* a broken %-escape: treat the whole address as unrecognized */
  text.split(';').forEach(function(p){
    var kv=p.split(':'), k=kv[0], v=kv.slice(1).join(':');
    if(k==='lim'){ v.split('+').forEach(function(x){ if(M.limits.indexOf(x)>=0){ into.limits[x]=true; any=true; } }); }
    else if(KEYS.indexOf(k)>=0 && known(k,v)){ into[k]=v; any=true; }
  });
  return any;
}
var routed = null;                               /* the address the page currently shows */
function record(push){
  var h = hashFor(), here = location.hash || '';
  if(h === here){ routed = h; return; }
  try { history[push ? 'pushState' : 'replaceState']({wif:1}, '', h || (location.pathname + location.search)); } catch(_){}
  routed = location.hash || '';
}

/* ─────────── navigation ─────────── */
function advance(dir){
  var i = step;
  do { i += dir; } while(i >= 0 && i < STEPS.length && isSkipped(i));
  if(i >= 0) step = Math.min(i, STEPS.length);
}
/* The questions need only the early index of the collection; the results need every record's text. Asked for before
   the whole collection has arrived, the results area says so, and it is drawn the moment the collection is ready. */
function drawPlanWaiting(focusTitle){
  document.getElementById('plan').innerHTML='<div class="rhead"><div class="kicker">Your results</div>'+
    '<h2 id="rTitle" tabindex="-1">Loading the use-case ideas…</h2>'+
    '<p class="rlead" role="status">Your answers are kept. The use-case ideas that match them will appear here as soon as the collection has finished loading.</p>'+
    answersHTML()+'<div class="ractions no-print"><button type="button" class="btn" id="redo">Change my answers</button></div></div>';
  if(focusTitle){ var t=document.getElementById('rTitle'); if(t) t.focus(); }
}
function show(focus){
  var w=document.getElementById('wizard'), pl=document.getElementById('plan');
  if(step>=STEPS.length){ w.hidden=true; pl.hidden=false; if(S_.isReady()) drawPlan(focus); else drawPlanWaiting(focus); }
  else { w.hidden=false; pl.hidden=true; drawWizard(focus); }
  drawRail();
}
function go(push){
  show(true); record(push);
  var m=document.getElementById('main'); if(m && m.getBoundingClientRect().top<0) m.scrollIntoView({block:'start'});
}
function goto(target){
  step = target==='plan' ? STEPS.length : +target;
  resetShown();
  go(true);
}
/* Selecting the answer that is already selected clears it. A radio button reports no change when it is chosen again,
   so a pointer is read from the click (the stored answer still equals the option's value only when it was selected
   before the click) and the keyboard from Space on the selected option. A second click that lands within a moment of
   the first (a double-click) is ignored. */
var pickedAt=0;
function clearAnswer(key, val){
  S[key]=null;
  if(key==='disc'){ S.lvl=null; S.mod=null; }
  if(key==='focus') prune();
  drawWizard(false); drawRail(); record(false);
  var again=document.querySelector('input[name="q-'+key+'"][value="'+val+'"]'); if(again) again.focus();
  S_.announce('Answer cleared.');
}
function isAnswer(t){ return t && t.matches && t.matches('input[type="radio"][name^="q-"]'); }
document.addEventListener('click', function(e){
  var t=e.target; if(!isAnswer(t)) return;
  var key=t.name.slice(2);
  if(S[key]!==t.value || Date.now()-pickedAt<400) return;
  clearAnswer(key, t.value);
});
document.addEventListener('keydown', function(e){
  var t=e.target; if(e.key!==' ' || !isAnswer(t) || !t.checked || e.repeat) return;
  var key=t.name.slice(2); if(S[key]!==t.value) return;
  e.preventDefault(); pickedAt=0;
  clearAnswer(key, t.value);
});
document.addEventListener('change', function(e){
  var t=e.target; if(!t.name || t.name.indexOf('q-')!==0) return;
  var key=t.name.slice(2);
  if(key==='limits'){ S.limits[t.value]=t.checked; drawRail(); record(false); return; }
  S[key]=t.value; pickedAt=Date.now();
  if(key==='focus') prune();
  /* later questions depend on this answer, so redraw them; keep focus on the option */
  var val=t.value;
  drawWizard(false); drawRail(); record(false);
  var again=document.querySelector('input[name="q-'+key+'"][value="'+val+'"]'); if(again) again.focus();
});
document.addEventListener('click', function(e){
  var t=e.target;
  if(t.closest('[data-open-tour]')){ var o = t.closest('[data-open-tour]'); openTour(o.closest('#fabMenu') ? document.getElementById('fabToggle') : o); return; }
  var g=t.closest('[data-goto]'); if(g){ goto(g.getAttribute('data-goto')); return; }
  if(t.closest('#next')){ advance(1); resetShown(); go(true); return; }
  if(t.closest('#back')){ advance(-1); go(true); return; }
  if(t.closest('#skip')){
    var st=STEPS[step];
    if(st.key==='limits'){ S.limits={}; } else { S[st.key]=null; if(st.key==='disc'){ S.lvl=null; S.mod=null; } }
    advance(1); resetShown(); go(true); return;
  }
  if(t.closest('#redo')){ step=0; go(true); return; }
  var relax=t.closest('[data-relax]');
  if(relax){ S[relax.getAttribute('data-relax')]=null; resetShown(); go(true); return; }
  var more=t.closest('[data-more-matches]');
  if(more){
    var key=more.getAttribute('data-more-matches'), old=shown[key], pending=document.querySelector('.requirement-checks'), wasOpen=pending && pending.open;
    shown[key]+=6; drawPlan(false);
    var again=document.querySelector('.requirement-checks'); if(again) again.open=wasOpen;
    var cards=document.querySelectorAll('[data-match-group="'+key+'"] [data-open]');
    if(cards[old]) cards[old].focus();
    return;
  }
  if(t.closest('#copylink')){ S_.copyText(location.href.split('#')[0]+'#'+answersHash(), 'Link to these results copied.', t.closest('#copylink')); return; }
});

/* toggle does not bubble, so listen in the capture phase */
document.addEventListener('toggle', function(e){
  var d=e.target; if(d && d.matches && d.matches('details[data-fold]')) FOLDS[d.getAttribute('data-fold')]=d.open;
}, true);

/* one router for load, Back/Forward (popstate) and typed or followed links (hashchange); it does nothing
   when the address already matches what is shown, so the two events never double-render */
function closeDialogs(except){
  ['actDialog','savedDrawer','tourDialog'].forEach(function(id){
    var d=document.getElementById(id); if(d && d.open && id!==except) S_.closeDialog(d);
  });
}
/* An unknown or incomplete activity link gets a message above the questions, as in The Register. */
function clearMissing(){ var old=document.getElementById('missingAct'); if(old) old.parentNode.removeChild(old); }
function missingActivity(id){
  clearMissing();
  var shown = id===null ? 'in this link' : esc(id);
  S_.announce('No use-case idea with that identifier is in the published collection.');
  document.getElementById('wizard').insertAdjacentHTML('beforebegin','<div class="note" id="missingAct"><strong>That use-case idea is not in the published collection.</strong> '+
    'The identifier '+shown+' may belong to an earlier edition or may have been cut off. '+
    'You can search for its title in <a href="register.html#activities">The Register</a>, or answer the questions below.</div>');
}
function route(first){
  var hsh = location.hash || '';
  if(hsh === routed) return;
  var m;
  if((m=/^#act=([^&]+)/.exec(hsh))){
    /* A use-case idea's text arrives with the whole collection. Until then the questions are shown and usable,
       and the link is followed as soon as the collection is ready, unless the reader has moved on by then. */
    if(!S_.isReady()){
      if(first) show(false);
      S_.whenReady(function(){ if((location.hash||'')===hsh) route(first); });
      return;
    }
    /* An activity entry made on this page remembers the view underneath (history.state.base). Arriving
       at it by load, by Back from another page, or by Forward restores that link, so the next Back or
       close returns to the view as it was. The view is redrawn only when the page shows something else. */
    var prev = routed, st = history.state;
    var under = st && typeof st.base === 'string' && !/^#act=/.test(st.base) ? st.base : null;
    var id = S_.decode(m[1]);
    if(under !== null){
      actBase = under; actPushed = true;
      if(prev !== under){ closeDialogs('actDialog'); viewFrom(under); show(false); }
      else if(!first && id !== null){
        /* Forward over the same view: the card's button takes focus back when the activity closes */
        var btn = [].filter.call(document.querySelectorAll('#plan [data-open]'), function(b){ return b.getAttribute('data-open')===id; })[0];
        if(btn) try{ btn.focus({preventScroll:true}); }catch(_){}
      }
    } else if(first) show(false);
    routed = hsh; clearMissing();
    if(id===null || !S_.openActivity(id)){ closeDialogs(); missingActivity(id); }
    return;
  }
  clearMissing();
  /* Back from an activity opened on this page: close it and keep the view underneath exactly as it was */
  if(!first && actBase !== null && hsh === actBase){
    actPushed = false; actBase = null; routed = hsh;
    var open = document.getElementById('actDialog'); if(open && open.open) S_.closeDialog(open);
    return;
  }
  if(hsh === '#tour'){
    if(first){ show(false); }
    routed = hsh; openTour(null); return;
  }
  closeDialogs();
  viewFrom(hsh);
  routed = hsh;
  show(!first);
}
/* the answers and step an address describes */
function viewFrom(hsh){
  var next = blank(), any = parseAnswers(hsh, next), q = /^#q=([a-z]+)/.exec(hsh);
  S = next; resetShown();
  if(q && STEP_OF[q[1]]!=null){ step = STEP_OF[q[1]]; if(isSkipped(step)) advance(1); }
  /* results: any valid answers, or an explicit empty answer set (#a=, "show everything"); a link whose
     answers are all unrecognized falls back to the first question */
  else step = (any || /^#a=$/.test(hsh)) ? STEPS.length : 0;
}
window.addEventListener('popstate', function(){ route(false); });
window.addEventListener('hashchange', function(){ route(false); });

/* ─────────── walkthrough (#tourDialog): optional, never opens by itself ─────────── */
var tour = document.getElementById('tourDialog');
var slides = tour ? [].slice.call(tour.querySelectorAll('[data-slide]')) : [];
var ti = 0;
function titleOf(i){ var h=slides[i].querySelector('h3'); return h ? h.textContent : ''; }
function drawTour(){
  slides.forEach(function(s,i){ s.hidden = i!==ti; });
  document.getElementById('tourPos').textContent = (ti+1)+' of '+slides.length;
  var prev=document.getElementById('tourPrev'), next=document.getElementById('tourNext');
  prev.setAttribute('aria-disabled', String(ti===0));
  next.querySelector('.tour__nextlabel').textContent = ti===slides.length-1 ? 'Finish' : 'Next';
  [].forEach.call(tour.querySelectorAll('.tour__dot'), function(d,i){
    if(i===ti) d.setAttribute('aria-current','step'); else d.removeAttribute('aria-current'); });
}
function tourTo(i){ if(i<0||i>=slides.length) return; ti=i; drawTour(); S_.resetDialogScroll(tour); }
function openTour(opener){
  if(!tour) return;
  ti = 0; drawTour();
  S_.openDialog(tour, opener);
}
if(tour){
  var menu = document.getElementById('fabMenu');
  if(menu) menu.querySelector('a').insertAdjacentHTML('afterend', '<button type="button" class="fab-item" data-open-tour aria-haspopup="dialog" aria-controls="tourDialog"><span class="fab-item__icon">'+icon('i-manual')+'</span> How to use What If AI</button>');
  tour.querySelector('.tour__dots').innerHTML = slides.map(function(s,i){
    return '<button type="button" class="tour__dot" data-dot="'+i+'" aria-label="Step '+(i+1)+': '+esc(titleOf(i))+'"><span class="lamp"></span></button>';
  }).join('');
  S_.wireDialog(tour);
  tour.addEventListener('click', function(e){
    var t=e.target;
    if(t.closest('#tourPrev')){ if(ti>0) tourTo(ti-1); return; }
    if(t.closest('#tourNext')){ if(ti<slides.length-1) tourTo(ti+1); else S_.closeDialog(tour); return; }
    var d=t.closest('[data-dot]'); if(d){ tourTo(+d.getAttribute('data-dot')); return; }
  });
  tour.addEventListener('keydown', function(e){
    var tag=(e.target.tagName||'').toLowerCase(); if(tag==='input'||tag==='textarea'||tag==='select') return;
    var n=-1;
    if(e.key==='ArrowRight') n=ti+1; else if(e.key==='ArrowLeft') n=ti-1;
    else if(e.key==='Home') n=0; else if(e.key==='End') n=slides.length-1;
    if(n>=0 && n<slides.length){ e.preventDefault(); tourTo(n); }
  });
  /* a walkthrough opened from an address leaves the address clean when it closes */
  tour.addEventListener('close', function(){ if(location.hash==='#tour') record(false); });
}

/* closing an activity returns to the address underneath: by going back when opening it made an entry,
   otherwise (it arrived by link) by replacing the address */
document.getElementById('actDialog').addEventListener('close', function(){
  /* closed because the address moved elsewhere (Back, or a typed or followed link): nothing to undo */
  if(!/^#act=/.test(location.hash)){ actPushed = false; actBase = null; return; }
  if(actPushed){ actPushed = false; routed = actBase; actBase = null; history.back(); S_.refocusAfterBack(this._lastOpener); }
  else { actBase = null; record(false); }
});

/* Results asked for before the whole collection arrived are drawn when it does. If focus was anywhere in the results
   area it moves to the new heading, which names what was found; otherwise the heading is announced without moving focus. */
S_.whenReady(function(){
  NO_TOOL = A.filter(function(a){ return a.op==='none'; }).length;
  var pl=document.getElementById('plan');
  if(step>=STEPS.length && pl && !pl.hidden){
    var a=document.activeElement, inside=!!(a && pl.contains(a));
    drawPlan(inside);
    if(!inside){ var t=document.getElementById('rTitle'); if(t) S_.announce(t.textContent+'.'); }
  }
});
route(true);
})();

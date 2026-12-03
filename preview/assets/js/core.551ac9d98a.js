/* ── source-links.js ── */
/* Shared, explicit source-link decisions. No requests, redirects or file loading. */
(function(root){
'use strict';
function safe(value){
  if(typeof value !== 'string' || /[\u0000-\u001f\u007f]/.test(value)) return '';
  try {
    var u = new URL(value);
    return /^(https?:)$/.test(u.protocol) && u.hostname && !u.username && !u.password ? u.href : '';
  } catch(_) { return ''; }
}
function key(value){ return safe(value).split('#')[0]; }
function create(data){
  var index = Object.create(null);
  (data.entries || []).forEach(function(e){
    e.urls.forEach(function(u){ index[key(u)] = e; });
  });
  function lookup(value){ return index[key(value)] || null; }
  function file(value){
    var e = lookup(value);
    if(!e || e.kind === 'page') return '';
    // DOI aliases use the recorded original file; source page fragments stay on that file.
    return key(value) === key(e.urls[0]) ? safe(value) : safe(e.urls[0]);
  }
  return {lookup:lookup, file:file, noticeURL:function(value){
    var u = file(value);
    return u ? 'source-file.html#' + encodeURIComponent(u) : '';
  }};
}
var api = {safe:safe, key:key, create:create};
if(typeof module === 'object' && module.exports) module.exports = api;
else root.SourceLinks = api;
})(typeof window === 'undefined' ? this : window);

;
/* ── license-badges.js ── */
/* Recognize explicit CC labels without assigning a license to ambiguous rights statements.
   Artwork is version-neutral; the original label and exact deed carry the version. */
(function(root){
'use strict';
var families = ['by','by-sa','by-nd','by-nc','by-nc-sa','by-nc-nd','zero'];
function identify(label){
  var s = String(label || '').trim().toLowerCase().replace(/[\u2010-\u2015]/g,'-');
  var direct = /^https?:\/\/creativecommons\.org\/(?:licenses\/(by(?:-nc)?(?:-sa|-nd)?)\/([1-4]\.0|2\.5)(?:\/(igo|us))?\/?|publicdomain\/(zero)\/(1\.0)\/?)(?:deed(?:\.[a-z-]+)?)?$/.exec(s);
  if(direct) return {family:direct[1] || direct[4], url:s.replace(/^http:/,'https:')};
  // Only a leading license declaration qualifies. A site-footer mention inside a
  // longer rights statement must never turn an unlicensed item into a CC item.
  s = s.replace(/^["\u201c]+/,'').replace(/^license:\s*/, '')
    .replace(/^this work is licensed under (?:the |a )?/, '')
    .replace(/^creative commons\s+/, 'cc ')
    .replace(/^(cc\s+)?attribution/, 'cc by')
    .replace(/non[ -]?commercial/g,'nc').replace(/share[ -]?alike/g,'sa')
    .replace(/no[ -]?derivatives/g,'nd');
  var match = /^cc[ -]*(by(?:[ -]+nc)?(?:[ -]+(?:sa|nd))?|0)\b/.exec(s);
  if(!match) return null;
  var family = match[1]==='0' ? 'zero' : match[1].replace(/[ -]+/g,'-');
  if(families.indexOf(family)<0) return null;
  var tail = s.slice(match[0].length);
  // Do not silently accept an unsupported combination or version.
  if(/^[ -]*(?:nc|sa|nd)\b/.test(tail)) return null;
  var versions = tail.match(/\b\d+\.\d+\b/g) || [];
  if(versions.some(function(v){ return v!==versions[0]; })) return null;
  var version = versions[0] || '';
  var url = '';
  if(version && !/version not stated|jurisdiction differently/.test(tail)){
    if(family==='zero' && version==='1.0') url = 'https://creativecommons.org/publicdomain/zero/1.0/';
    if(family!=='zero' && /^(?:[1-4]\.0|2\.5)$/.test(version)){
      var jurisdiction = /\bigo\b/.test(tail) ? 'igo/' : /\bunited states\b/.test(tail) ? 'us/' : '';
      url = 'https://creativecommons.org/licenses/'+family+'/'+version+'/'+jurisdiction;
    }
  }
  return {family:family, url:url};
}
var api = {identify:identify};
if(typeof module!=='undefined' && module.exports) module.exports = api;
else root.LicenseBadges = api;
})(typeof window!=='undefined' ? window : this);

;
/* ── matching.js ── */
/* Shared, pure matching rules. Missing evidence is never a confirmed requirement. */
(function(root, factory){
  var api=factory();
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.FINDER_MATCH=api;
})(typeof window!=='undefined'?window:this, function(){
  'use strict';
  var KEYS=['task','disc','depth','lvl','mod'];
  var LIMITS=['noai','nostudent','nopaid','noaccount','nokit','nodisclose','noapproval'];
  var WEIGHTS={task:8,disc:4,depth:3,lvl:2,mod:1};
  /* How near a miss is, on the answers that have a natural order. Distances are in sixths, so sums stay
     whole numbers: 0 is as near as a miss can be, 6 means nothing comparable (a different task or field). */
  var LEVEL_STEPS={firstyear:0,upper:1,grad:2,scholarly:3};             // first-year → own scholarship
  var SETTING_STEPS={in_person:0,hybrid:1,online:2};                    // hybrid sits between the two
  var SCALE_STEPS={quick:0,assignment:1,module:2,writing_cycle:2,litreview_phase:2,
                   capstone:3,grant_proposal:3,research_phase:3};       // one class → term-long; recurring work has no place on it
  function has(list,value){ return (list||[]).indexOf(value)>=0; }
  function list(v){ return Array.isArray(v)?v:(v?[v]:[]); }
  function steps(map,vals,want,span){
    var best=span;
    if(map[want]===undefined) return 6;
    vals.forEach(function(v){ if(map[v]!==undefined) best=Math.min(best,Math.abs(map[v]-map[want])); });
    return best*6/span;
  }
  function nearness(a,key,want){
    var v=list(a[key]);
    if(key==='lvl') return steps(LEVEL_STEPS,v,want,3);
    if(key==='mod') return steps(SETTING_STEPS,v,want,2);
    if(key==='depth') return steps(SCALE_STEPS,v,want,3);
    return 6;
  }
  /* How targeted a use-case idea is to what the reader asked: the number of tasks, levels, and settings it
     lists, counted only for the questions answered. "Any" level counts as all four, "any" setting as all three. */
  function breadth(a,s){
    var n=0;
    ['task','lvl','mod'].forEach(function(k){
      if(!s[k]) return;
      var v=list(a[k]);
      n+=has(v,'any') ? (k==='lvl'?4:3) : v.length;
    });
    return n;
  }
  function hasRoute(a){ return typeof a.na==='string' && !!a.na.trim(); }
  function admitted(a){ return a.icap!=='active' && a.icap!=='passive'; }
  function compare(a,key,value){
    if(!value) return 'unasked';
    var v=a[key];
    if(Array.isArray(v)?has(v,value):v===value) return 'exact';
    if((key==='lvl'||key==='mod') && has(v,'any')) return 'compatible';
    /* no field recorded, or recorded for any course ("interdisciplinary"): a possible fit for every field;
       a reader who picks Cross-curricular gets the exact match above */
    if(key==='disc' && (!v || v==='interdisciplinary')) return 'compatible';
    return 'mismatch';
  }
  function requirement(a,key){
    var v;
    /* noai reads "My students won't use an AI tool themselves". A stated route without AI always
       qualifies. Otherwise the reviewed operator decides: only students operating a tool rules an
       activity out, and a record that does not say who operates it is never a confirmed fit. */
    if(key==='noai'){
      if(hasRoute(a)) return 'confirmed';
      v=a.op;
      if(v==='students') return 'excluded';
      return has(['faculty_or_staff','optional','none'],v)?'confirmed':'unknown';
    }
    if(key==='nostudent'){
      /* students who operate a tool type, paste, or upload something into it, so nothing students
         wrote can be said to stay out of it, whatever else the input category records */
      if(a.op==='students') return 'excluded';
      v=a.sen;
      /* information derived from students' own writing, even de-identified, still needs checking */
      if(!v || v==='not_specified' || v==='student_derived_deidentified') return 'unknown';
      return has(['none','research_participant_deidentified'],v)?'confirmed':'excluded';
    }
    /* a source item that needs a purchase, membership, subscription, or permission first (sa:
       restricted) is never a confirmed fit for "nothing to pay for" or "no purchases" */
    var gated=a.sa==='restricted';
    if(key==='nopaid'){
      v=a.eq;
      if(['paid_required','paid_with_stated_alternative'].includes(v)) return 'excluded';
      // A no-student-tool label does not establish the cost of instructor preparation.
      if(v==='no_tool_needed' && a.op==='faculty_or_staff') return 'unknown';
      return !gated && has(['no_tool_needed','free_tier','institution_provided'],v)?'confirmed':'unknown';
    }
    if(key==='nodisclose'){
      v=a.dis;
      if(v==='formal_statement') return 'excluded';
      return has(['none_required','informal_acknowledgement','documented_log','anonymity_by_design'],v)?'confirmed':'unknown';
    }
    /* pc is a single legacy category, not independent yes/no answers. Only an
       explicit 'none' establishes absence; a different requirement proves neither absence nor presence. */
    if(key==='noaccount'||key==='nokit'||key==='noapproval'){
      v=a.pc;
      var blocked=key==='noaccount'?['account_verification']:key==='nokit'?['equipment_required','travel_or_attendance','purchased_material']:['institutional_approval_required'];
      if(has(blocked,v)) return 'excluded';
      if(key==='nokit' && gated) return 'unknown';
      if((key==='noaccount'||key==='noapproval') && a.eq==='no_tool_needed' && a.op==='faculty_or_staff') return 'unknown';
      return v==='none'?'confirmed':'unknown';
    }
    return 'unknown';
  }
  function assess(a,s,index){
    var row={activity:a,index:index||0,score:0,near:0,breadth:breadth(a,s),exact:[],compatible:[],mismatch:[],unknown:[],excluded:[],status:'confirmed'};
    if(!admitted(a) || (s.focus && a.focus!==s.focus)) row.status='excluded';
    LIMITS.forEach(function(k){
      if(!(s.limits||{})[k]) return;
      var r=requirement(a,k);
      if(r==='excluded') row.excluded.push(k);
      if(r==='unknown') row.unknown.push(k);
    });
    if(row.excluded.length) row.status='excluded';
    else if(row.status!=='excluded' && row.unknown.length) row.status='unknown';
    KEYS.forEach(function(k){
      var c=compare(a,k,s[k]);
      if(c==='unasked') return;
      row[c].push(k);
      if(c==='mismatch') row.near+=nearness(a,k,s[k]);
      if(c==='exact') row.score+=WEIGHTS[k];
      else if(c==='compatible') row.score+=k==='disc'||k==='lvl'?1:0;
    });
    return row;
  }
  /* Order within a group, by fit first:
     1. the match score (how many answers match, weighted by question);
     2. how near the misses are, where an answer has a natural order (level, setting, scale);
     3. how targeted the use-case idea is to what was asked (fewer tasks, levels, and settings listed);
     4. origin: an adaptation of a published activity before one written for the collection;
     5. explicit evidence of use (only use "reported" on an adaptation; missing or unknown is neutral);
     6. a fixed hash of the identifier, which favors no import batch, source, or letter.
     The top results are the best matches even when they share a source; nothing enforces source diversity. */
  function used(a){ return a.use==='reported' && !a.tier ? 1 : 0; }
  function neutral(id){                       // FNV-1a, 32-bit: stable across releases and browsers
    var h=0x811c9dc5; for(var i=0;i<id.length;i++){ h^=id.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; }
    return h;
  }
  function rank(x,y){
    var a=x.activity, b=y.activity;
    return y.score-x.score || x.near-y.near || x.breadth-y.breadth || (a.tier?1:0)-(b.tier?1:0) || used(b)-used(a) ||
      neutral(a.id)-neutral(b.id) || (a.id<b.id?-1:a.id>b.id?1:0);
  }
  function search(activities,s){
    var plan={exact:[],compatible:[],close:[],broader:[],unknown:[],confirmed:0,excluded:0};
    activities.forEach(function(a,i){
      var r=assess(a,s,i);
      if(r.status==='excluded'){plan.excluded++;return;}
      if(r.status==='unknown'){plan.unknown.push(r);return;}
      plan.confirmed++;
      if(r.mismatch.length===0) plan[r.compatible.length?'compatible':'exact'].push(r);
      else plan[r.mismatch.length===1?'close':'broader'].push(r);
    });
    ['exact','compatible','close'].forEach(function(k){plan[k].sort(rank);});
    ['broader','unknown'].forEach(function(k){plan[k].sort(function(a,b){return a.mismatch.length-b.mismatch.length || rank(a,b);});});
    plan.near=plan.exact.length+plan.compatible.length+plan.close.length;
    return plan;
  }
  function viable(activities,s,key,options){
    var seen={},state={};Object.keys(s).forEach(function(k){state[k]=s[k];});state[key]=null;
    activities.forEach(function(a){
      if(assess(a,state).status==='excluded') return;
      options.forEach(function(o){
        var v=o[0];
        // 'Scholarly' describes the reader's own work, not a student course level.
        if(key==='lvl' && v==='scholarly' && s.focus && s.focus!=='research_own' && !has(a.lvl,v)) return;
        var c=key==='focus'?(a.focus===v?'exact':'mismatch'):compare(a,key,v);
        if(c==='exact'||c==='compatible') seen[v]=(seen[v]||0)+1;
      });
    });
    return seen;
  }
  return {keys:KEYS,limits:LIMITS,compare:compare,requirement:requirement,assess:assess,rank:rank,nearness:nearness,breadth:breadth,admitted:admitted,search:search,viable:viable};
});

;
/* ── linkify.js ── */
/* ── LibGuide context links ──────────────────────────────────────────────
   Restored from the previous edition of the Reference page. A concept the
   Library already has a page about becomes a link to that page, so a reader
   who wants the background can leave for it and come back.

   Three properties the naive version does not have:
   · it runs over ALREADY-ESCAPED text, never over raw HTML, so a match can
     never straddle a tag or inject one;
   · every pattern is matched against the ORIGINAL string and the anchors are
     assembled in one pass at the end, so a later pattern cannot match inside
     an earlier pattern's href or title attribute;
   · overlapping matches are resolved in favor of the longer one, and each
     guide page is linked at most once per block, so a word repeated through a
     paragraph does not produce a row of identical links. */
var linkifyGuide = (function () {
  var L = null;
  function load() {
    /* data arrives through boot.js (window.SITE_DATA), fetched from data/guide.<hash>.json */
    var raw = (window.SITE_DATA && window.SITE_DATA.guide) || [];
    return raw.map(function (g) {
      var f = g.flags || '';
      if (f.indexOf('g') < 0) f += 'g';
      try {
        var u=new URL(g.url);
        if(!/^https?:$/.test(u.protocol) || !u.hostname || /[\u0000-\u001f\u007f]/.test(g.url)) return null;
        return { re: new RegExp(g.pattern, f), url: u.href, label: g.label };
      }
      catch (_) { return null; }
    }).filter(Boolean);
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  return function (escaped) {
    if (L === null) L = load();
    if (!escaped || !L.length) return escaped || '';
    var s = String(escaped), hits = [], i, g, m;
    for (i = 0; i < L.length; i++) {
      g = L[i]; g.re.lastIndex = 0;
      while ((m = g.re.exec(s)) !== null) {
        if (m[0].length) hits.push({ a: m.index, b: m.index + m[0].length, url: g.url, label: g.label });
        if (g.re.lastIndex === m.index) g.re.lastIndex++;   /* zero-width guard */
      }
    }
    if (!hits.length) return s;
    /* longest first so an overlap keeps the more specific phrase */
    hits.sort(function (x, y) { return (y.b - y.a) - (x.b - x.a) || x.a - y.a; });
    var taken = [], seen = {};
    for (i = 0; i < hits.length; i++) {
      var h = hits[i], clash = false;
      if (seen[h.url]) continue;
      for (var j = 0; j < taken.length; j++) {
        if (h.a < taken[j].b && taken[j].a < h.b) { clash = true; break; }
      }
      /* never open a link inside an entity such as &amp; or &#39; */
      if (!clash && /&[a-z#0-9]*$/i.test(s.slice(0, h.a))) clash = true;
      if (clash) continue;
      taken.push(h); seen[h.url] = 1;
    }
    taken.sort(function (x, y) { return x.a - y.a; });
    var out = '', at = 0;
    for (i = 0; i < taken.length; i++) {
      var t = taken[i];
      out += s.slice(at, t.a) +
        '<a href="' + esc(t.url) + '" class="guide-link" target="_blank" rel="noopener noreferrer" title="' +
        esc(t.label) + '">' + s.slice(t.a, t.b) + '</a>';
      at = t.b;
    }
    return out + s.slice(at);
  };
})();

/* Same thing for a string that already carries intentional markup (a <b>, an
   <a> the author wrote). Only the text between tags is offered to the linkifier,
   and anything inside an existing anchor is left alone, so a hand-written link is
   never nested inside a generated one. */
function linkifyGuideHTML(html) {
  if (!html) return '';
  var parts = String(html).split(/(<[^>]*>)/), depth = 0, out = '';
  for (var i = 0; i < parts.length; i++) {
    var t = parts[i];
    if (t.charAt(0) === '<') {
      if (/^<a[\s>]/i.test(t)) depth++;
      else if (/^<\/a\s*>/i.test(t)) depth = Math.max(0, depth - 1);
      out += t;
    } else {
      out += depth ? t : linkifyGuide(t);
    }
  }
  return out;
}

;
/* ── activity-feedback.js ── */
/* Optional activity feedback, shared by both tools. No names, contact details,
 * free text or visitor identifiers. A local receipt prevents repeat submissions;
 * a changed response is a separate update event, not another first response. */
(function(){
'use strict';
var KEY = 'lul-whatifai-feedback-v1', memory = {}, pending = {};
var RESPONSES = [
  ['exploring', 'Just exploring'],
  ['considering', 'Considering using or adapting it'],
  ['planning', 'Planning to use or adapt it'],
  ['used', 'Already used or adapted it'],
  ['not_fit', 'Not a fit for my needs']
];
var OUTCOMES = [['worked_well','Worked well'], ['mixed','Mixed results'], ['did_not_work','Didn’t work well']];
var REASONS = [['unclear','Unclear instructions'], ['time','Time required'], ['relevance','Not relevant to my needs'],
  ['access','Cost or access'], ['ai_concerns','Concerns about AI use'], ['other','Something else']];
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function allowed(list, value){ return list.some(function(row){ return row[0] === value; }); }
function clean(value){
  if(!value || !allowed(RESPONSES, value.response)) return null;
  return {response:value.response,
    outcome:value.response === 'used' && allowed(OUTCOMES, value.outcome) ? value.outcome : '',
    reason:value.response === 'not_fit' && allowed(REASONS, value.reason) ? value.reason : ''};
}
function receipt(id){
  if(memory[id]) return clean(memory[id]);
  try {
    var stored = JSON.parse(localStorage.getItem(KEY) || '{}');
    return clean(stored && stored[id]);
  } catch(_){ return null; }
}
window.addEventListener('storage', function(event){ if(event.key === KEY || event.key === null) memory = {}; });
function remember(id, value){
  memory[id] = value;
  try {
    var stored = JSON.parse(localStorage.getItem(KEY) || '{}');
    if(!stored || typeof stored !== 'object' || Array.isArray(stored)) stored = {};
    stored[id] = value;
    localStorage.setItem(KEY, JSON.stringify(stored));
  } catch(_){ /* storage unavailable: keep the receipt for this page only */ }
}
function same(a, b){ return !!a && !!b && a.response === b.response && a.outcome === b.outcome && a.reason === b.reason; }
function radios(name, rows, selected){
  return '<div class="activity-feedback__choices">' + rows.map(function(row){
    return '<label class="activity-feedback__choice"><input type="radio" name="'+name+'" value="'+row[0]+'"'+
      (selected === row[0] ? ' checked' : '')+'><span>'+row[1]+'</span></label>';
  }).join('') + '</div>';
}
function render(id, surface){
  var saved = (pending[id] && pending[id].value) || receipt(id) || {};
  return '<form class="activity-feedback no-print" data-activity="'+esc(id)+'" data-surface="'+esc(surface)+'" aria-labelledby="activity-feedback-title">'+
    '<div class="activity-feedback__heading"><h3 id="activity-feedback-title">Share your experience</h3><span class="kicker">Optional</span></div>'+
    '<p class="activity-feedback__note" id="activity-feedback-privacy">Help us improve the collection. No name or email is collected and only the library team sees the answers.</p>'+
    '<details class="feedback-accordion"><summary id="activity-feedback-question">Where are you with this use-case idea?</summary><div class="feedback-accordion__body">'+
    '<fieldset class="activity-feedback__main" aria-labelledby="activity-feedback-question" aria-describedby="activity-feedback-privacy">'+
    radios('activity-response', RESPONSES, saved.response)+'</fieldset>'+
    '<fieldset class="activity-feedback__followup" data-followup="used" hidden><legend>How did it go? <span>(Optional)</span></legend>'+
    radios('activity-outcome', OUTCOMES, saved.outcome)+'<button type="button" class="btn btn--sm btn--quiet" data-clear-followup>Clear optional answer</button></fieldset>'+
    '<fieldset class="activity-feedback__followup" data-followup="not_fit" hidden><legend>What was the main reason? <span>(Optional)</span></legend>'+
    radios('activity-reason', REASONS, saved.reason)+'<button type="button" class="btn btn--sm btn--quiet" data-clear-followup>Clear optional answer</button></fieldset>'+
    '<div class="activity-feedback__actions"><button type="submit" class="btn btn--sm btn--primary" disabled>Send feedback</button>'+
    '<p class="activity-feedback__status" role="status" aria-live="polite" aria-atomic="true"></p></div></div></details></form>';
}
function selection(form){
  function value(name){ var input = form.querySelector('input[name="'+name+'"]:checked'); return input ? input.value : ''; }
  return clean({response:value('activity-response'), outcome:value('activity-outcome'), reason:value('activity-reason')});
}
function status(form, text){ form.querySelector('.activity-feedback__status').textContent = text; }
function refresh(form){
  var id = form.getAttribute('data-activity'), value = selection(form), saved = receipt(id), busy = !!pending[id];
  [].forEach.call(form.querySelectorAll('[data-followup]'), function(group){
    var shown = !!value && value.response === group.getAttribute('data-followup');
    group.hidden = !shown;
    group.disabled = !shown || busy;
    if(!shown) [].forEach.call(group.querySelectorAll('input'), function(input){ input.checked = false; });
  });
  form.querySelector('.activity-feedback__main').disabled = busy;
  var button = form.querySelector('[type="submit"]');
  button.disabled = busy || !value || same(value, saved);
  button.textContent = busy ? 'Sending…' : saved ? 'Update feedback' : 'Send feedback';
  form.setAttribute('aria-busy', busy ? 'true' : 'false');
}
function mount(form){
  refresh(form);
  var id = form.getAttribute('data-activity');
  if(pending[id]) status(form, 'Sending your feedback…');
  else if(receipt(id)) status(form, 'Your previous response is shown. You can update it whenever you like.');
}
function tracker(){
  var script = document.querySelector('script[data-website-id][data-host-url]');
  if(!script || !window.umami || typeof window.umami.track !== 'function') throw new Error('unavailable');
  var domains = (script.getAttribute('data-domains') || '').split(',').map(function(d){ return d.trim(); });
  if(domains.indexOf(location.hostname) < 0 || script.getAttribute('data-auto-track') === 'false') throw new Error('excluded');
  var optedOut = false;
  try { optedOut = !!localStorage.getItem('umami.disabled'); } catch(_){}
  var dnt = window.doNotTrack || navigator.doNotTrack || navigator.msDoNotTrack;
  if(optedOut || (script.getAttribute('data-do-not-track') === 'true' && /^(1|yes)$/.test(String(dnt)))) throw new Error('excluded');
  return script;
}
function send(id, surface, value, previous){
  var script;
  try { script = tracker(); } catch(error){ return Promise.reject(error); }
  var website = script.getAttribute('data-website-id');
  var data = {activity_id:id, response:value.response, surface:surface};
  if(value.outcome) data.outcome = value.outcome;
  if(value.reason) data.reason = value.reason;
  if(previous) data.previous_response = previous.response;
  var payload = {website:website, hostname:location.hostname, url:location.pathname,
    title:document.title, language:navigator.language, screen:screen.width+'x'+screen.height,
    referrer:'', tag:script.getAttribute('data-tag'),
    name:previous ? 'activity-feedback-updated' : 'activity-feedback', data:data};
  var headers = {'Content-Type':'application/json', 'x-umami-website-id':website, 'x-umami-hostname':location.hostname};
  if(typeof window.umami.getSession === 'function'){
    var session = window.umami.getSession();
    if(session && session.cache) headers['x-umami-cache'] = session.cache;
  }
  // The tracker intentionally swallows network failures. Use its configured intake
  // endpoint for this explicit form so a success message requires an acknowledgment.
  // Keep the same domain/opt-out guards; never route around a blocked tracker.
  var controller = new AbortController();
  var timeout = setTimeout(function(){ controller.abort(); }, 12000);
  return fetch(script.getAttribute('data-host-url').replace(/\/$/, '')+'/api/send', {
    method:'POST', credentials:'omit', headers:headers, signal:controller.signal,
    body:JSON.stringify({type:'event', payload:payload})
  }).then(function(response){
    if(!response.ok) throw new Error('unavailable');
    return response.json();
  }).then(function(reply){
    var accepted = reply && ((typeof reply.cache === 'string' && reply.cache.length > 0) ||
      (typeof reply.sessionId === 'string' && reply.sessionId.length > 0));
    if(!accepted || reply.disabled || reply.error) throw new Error('unavailable');
  }).then(function(){ clearTimeout(timeout); }, function(error){ clearTimeout(timeout); throw error; });
}
function currentForm(id){
  var form = document.querySelector('#actDialog .activity-feedback');
  return form && form.getAttribute('data-activity') === id ? form : null;
}
document.addEventListener('change', function(event){
  var form = event.target.closest('.activity-feedback'); if(!form) return;
  refresh(form);
  status(form, same(selection(form), receipt(form.getAttribute('data-activity'))) ? 'This response has already been sent.' : '');
});
document.addEventListener('click', function(event){
  var button = event.target.closest('[data-clear-followup]'); if(!button) return;
  var form = button.closest('.activity-feedback'); if(!form) return;
  [].forEach.call(button.closest('fieldset').querySelectorAll('input'), function(input){ input.checked = false; });
  refresh(form); status(form, 'Optional answer cleared.');
});
document.addEventListener('submit', function(event){
  var form = event.target.closest('.activity-feedback'); if(!form) return;
  event.preventDefault();
  var id = form.getAttribute('data-activity'), value = selection(form), previous = receipt(id);
  if(!value || pending[id] || same(value, previous)) return;
  pending[id] = {value:value}; refresh(form); status(form, 'Sending your feedback…');
  Promise.resolve().then(function(){ return send(id, form.getAttribute('data-surface'), value, previous); }).then(function(){
    remember(id, value); delete pending[id];
    var active = currentForm(id);
    if(active){ refresh(active); status(active, 'Thank you — your feedback was sent. You can update it later.'); }
  }, function(){
    delete pending[id];
    var active = currentForm(id);
    if(active){ refresh(active); status(active, 'Your feedback couldn’t be sent right now. Please try again later.'); }
  });
});
window.ActivityFeedback = {render:render, mount:mount};
})();

;
/* ── shared.js ── */
/* ════════════════════════════════════════════════════════════
   WHAT IF AI + THE REGISTER · SHARED BEHAVIOR
   One renderer for an activity (card, full detail, print), one saved-activities
   store, the dialogs, and status announcements. Both pages read the same
   activity store (data/acts.<hash>.json, fetched once), so an activity reads identically everywhere.
   ES5, no dependencies.
════════════════════════════════════════════════════════════ */
(function(){
"use strict";
var D = window.SITE_DATA.acts;   /* fetched by boot.js from data/acts.<hash>.json */
var A = D.acts, IN = D.intake, TOOL_LICENSE = window.TOOL_LICENSE;
var BYID = {}, ALIAS = {};
A.forEach(function(a){ BYID[a.id] = a; (a.al||[]).forEach(function(x){ if(!ALIAS[x]) ALIAS[x] = a.id; }); });

function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function pretty(s){ return String(s||'').replace(/_/g,' '); }
/* counts read with a thousands separator everywhere (1,033) */
function num(n){ return Number(n||0).toLocaleString('en-US'); }
/* labels in a run: the first is capitalized and the rest read as part of the sentence;
   a first word with more capitals or a digit (AI, GPT-4) keeps its form */
function labelList(items, sep){
  return (items||[]).filter(Boolean).map(function(s, i){
    s = String(s);
    if(/[A-Z].*[A-Z]|\d/.test(s.split(' ')[0])) return s;
    return (i ? s.charAt(0).toLowerCase() : s.charAt(0).toUpperCase()) + s.slice(1);
  }).join(sep || '; ');
}
function G(s){ return (typeof linkifyGuide==='function') ? linkifyGuide(esc(s)) : esc(s); }
function lab(list, v){ for(var i=0;i<(list||[]).length;i++) if(list[i][0]===v) return list[i][1]; return ''; }
function safeURL(value){
  if(typeof value!=='string' || /[\u0000-\u001f\u007f]/.test(value)) return '';
  try { var u=new URL(value); return (u.protocol==='https:'||u.protocol==='http:') && u.hostname ? u.href : ''; }
  catch(_){ return ''; }
}
function externalLink(url, html, attrs){
  var safe=safeURL(url);
  return safe ? '<a href="'+esc(safe)+'" target="_blank" rel="noopener noreferrer"'+(attrs||'')+'>'+html+'</a>' : '<span>'+html+'</span>';
}
function licenseHTML(label, url, print){
  var info = window.LicenseBadges.identify(label);
  var deed = safeURL(url || (info && info.url));
  var asset = info && window.LICENSE_BADGES[info.family];
  var badge = asset ? '<img class="license-badge" data-license-badge="'+info.family+'" src="'+esc(asset)+'" width="88" height="31" alt=""/>' : '';
  var text = '<span>'+esc(label || 'Not stated')+'</span>';
  if(print) return '<span class="license-mark">'+badge+text+'</span>'+(deed ? ' <span class="license-deed">('+esc(deed)+')</span>' : '');
  if(deed) return '<a class="license-mark" href="'+esc(deed)+'" target="_blank" rel="noopener noreferrer">'+badge+text+'<span class="sr-only"> (opens in a new tab)</span></a>';
  return '<span class="license-mark">'+badge+text+'</span>';
}
var SOURCE_POLICY = window.SourceLinks.create(window.SITE_DATA['source-links']);
/* A source link in two parts: the link to follow first, then what goes with it (a locator note, and the choice to
   open an original file through its notice). sourceLink() joins them; The Register's catalog shows the first part
   in a source's row and the rest with its full citation. pageHtml, when given, is the wording for a link that
   leads to a verified source webpage (the catalog's rows all read "Open work"); a file notice keeps its own. */
function sourceLinkParts(url, html, pageHtml){
  var e = SOURCE_POLICY.lookup(url);
  if(!e) return {primary: externalLink(url, html), more: ''};
  var newTab = '<span class="sr-only"> (opens in a new tab)</span> ↗';
  var fileNotice = SOURCE_POLICY.noticeURL(url);
  var fileLink = fileNotice ? '<a href="'+esc(fileNotice)+'" target="_blank" rel="noopener noreferrer" data-source-file>Read file notice — '+(e.kind==='pdf' ? 'PDF' : 'file')+' may download'+newTab+'</a>' : '';
  var primary = e.page ? externalLink(e.page, pageHtml || 'Open source webpage'+newTab) : (fileLink || externalLink(url, html));
  return {primary: primary, more: (e.note ? '<span class="source-link-note">'+esc(e.note)+'</span>' : '') +
    (e.page && fileLink ? '<span class="source-file-option">'+fileLink+'</span>' : '')};
}
function sourceLink(url, html){
  var parts = sourceLinkParts(url, html);
  return parts.primary + parts.more;
}

/* ─────────── plain-language labels ─────────── */
var L = {
  focus: {teaching:'Teaching', research_own:'Your own research or writing', admin:'Program, committee, or administrative work'},
  actor: {'student':'Students', 'instructor-pedagogical':'You, as the instructor', 'instructor-scholarly':'You, as a researcher',
          'instructor-service':'You, in a service or committee role', 'library-staff':'Library staff'},
  scale: {individual:'individually', pair:'in pairs', small_group:'in small groups', whole_class:'as a whole class',
          committee_or_team:'as a committee or team', program_or_cohort:'across a program or cohort'},
  stakes:{formative:'Low stakes (formative)', summative:'Graded (summative)', ungraded:'Ungraded'},
  cap:   {text_chat:'Text chat', image_generation:'Image generation', audio_or_voice:'Speech or audio',
          code_execution:'Code or data analysis', retrieval_grounded:'Works from documents you supply',
          image_understanding:'Reads images', external_retrieval:'Searches for current information',
          workflow_automation:'Multi-step automation', video_generation:'Video generation', none_required:'No AI tool'},
  capLong:{text_chat:'a conversational AI tool that reads and writes text',
          image_generation:'a tool that generates images', audio_or_voice:'a speech, transcription, or audio tool',
          code_execution:'a tool that writes or runs code', retrieval_grounded:'a tool that answers from documents you supply',
          image_understanding:'a tool that can read an image you supply', external_retrieval:'a tool that searches for current information',
          workflow_automation:'a tool that carries out steps across applications', video_generation:'a tool that generates video',
          none_required:'no AI tool'},
  capType:{text_chat:'conversational', retrieval_grounded:'grounded', external_retrieval:'search', image_understanding:'multimodal',
          image_generation:'image', video_generation:'video', audio_or_voice:'audio', code_execution:'code', workflow_automation:'agentic'},
  eq:    {no_tool_needed:'No AI tool needed', free_tier:'A free version is enough', institution_provided:'Institutional access; check availability',
          paid_required:'Paid tool required',
          paid_with_stated_alternative:'Paid tool, with a free alternative described', not_specified:'Not stated'},
  pc:    {human_checking_required:'A person needs to check the output', institutional_approval_required:'Needs ethics or institutional approval first',
          equipment_required:'Needs special equipment', purchased_material:'Needs purchased materials',
          travel_or_attendance:'Needs travel or in-person attendance', account_verification:'Participants need to create or verify an account'},
  sen:   {student_work:'students’ own work', student_derived_deidentified:'de-identified information derived from students',
          identifiable_student_data:'identifiable student information', own_personal_data:'your own personal information',
          personal_sensitive:'sensitive personal information', identifiable_third_party:'information about identifiable people',
          confidential_third_party:'confidential information belonging to others',
          research_participant_deidentified:'de-identified research participant data',
          restricted_institutional_data:'restricted institutional data'},
  dis:   {none_required:'No disclosure step', informal_acknowledgement:'An informal acknowledgment of AI use',
          documented_log:'A documented record of AI use', formal_statement:'A formal disclosure statement',
          anonymity_by_design:'Anonymous by design'},
  role:  {generator:'AI produces material to work with', interlocutor:'AI as a conversation partner',
          evaluator:'AI comments on existing work', instrument:'AI does one bounded task',
          specimen:'AI output is examined as the object of study', withheld:'AI is deliberately left out'},
  /* source access: a source item used as published, by link, that is not openly
     licensed. Absent means every work the use-case idea adapts or uses is openly licensed. */
  sa:    {not_open:'No clear open license', unmodified:'Use only as published', restricted:'Access or permission needed'},
  saLong:{not_open:'The source item it uses states no clear open license for the item itself. Use the item from its own page as published, and ask its owner before copying or adapting it.',
          unmodified:'The source item it uses may be shared as published but not changed (a NoDerivatives license or a reproduce-only permission).',
          restricted:'Using the source item needs a purchase, membership, subscription, or permission before classroom use.'},
  move:  {produce_first:'Produce your own version first', verify:'Check against sources', critique:'Critique against a standard',
          revise:'Revise your own work', analyze_as_data:'Analyze the output as evidence', constrain:'Set limits, or decide not to use it'}
};
var ORIGIN = {};
(D.origin||[]).forEach(function(o){ ORIGIN[o[0]] = {label:o[1], text:o[2]}; });
/* the two sets written for the collection (synthesis, remix); records without a set are the licensed collection */
var TIER = {};
(D.tiers||[]).forEach(function(t){ TIER[t[0]] = {label:t[1], text:t[2]}; });
function tierOf(a){ return a.tier && TIER[a.tier]; }
/* who operates an AI tool in the use-case idea */
var OPERATOR = {};
(D.operators||[]).forEach(function(o){ OPERATOR[o[0]] = {label:o[1], text:o[2]}; });
function operatorLabel(v){ return (OPERATOR[v]||{}).label || pretty(v); }
/* the Register's copy of FINDER_MATCH.requirement(a,'noai'): "My students won't use an AI tool themselves" */
function noToolForStudents(a){
  return FINDER_MATCH.requirement(a,'noai');
}
function costLabel(a){
  if(a.eq==='no_tool_needed' && a.op==='faculty_or_staff')
    return a.ac==='student' ? 'No student AI tool; instructor access and cost need checking' : 'Tool access and cost need checking';
  if(a.eq==='no_tool_needed' && a.op==='optional') return 'No AI tool needed for the unaided route';
  return L.eq[a.eq]||pretty(a.eq);
}
function lines(s){ return String(s||'').split('\n').filter(function(x){ return x.trim(); }); }

function taskLabel(v, focus){ var o=(D.task_labels||{})[focus]||{}; return o[v] || lab(IN.task, v) || pretty(v); }
function depthLabel(v){ return lab(IN.depth, v) || pretty(v); }
function discLabel(v){ return lab(IN.disc, v) || ''; }
/* a few use-case ideas carry only field codes; show them as words */
var FIELD_LABELS = {discipline_general:'Any discipline', business_management:'business and management', computer_science:'computer science',
  data_science_ml:'data science and machine learning', english_composition_rhetoric:'English composition and rhetoric',
  environmental_science:'environmental science', health_informatics:'health informatics', journalism_media:'journalism and media',
  library_information_science:'library and information science', research_and_scholarly_practice:'research and scholarly practice',
  tvet_professional:'technical and vocational education (TVET)'};
function fieldLabel(v){
  v = String(v||'');
  if(!/^[a-z_]+(, [a-z_]+)*$/.test(v)) return v;
  var s = v.split(', ').map(function(k){ return FIELD_LABELS[k] || pretty(k); }).join(', ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function lvlLabel(v){ return v==='any' ? 'Any level' : (lab(IN.lvl, v) || pretty(v)); }
function modLabel(v){ return v==='any' ? 'Any setting' : (lab(IN.mod, v) || pretty(v)); }
function capsShort(a){ return labelList((a.cap||[]).map(function(c){ return L.cap[c]||pretty(c); }), ', '); }
// Keep theme filter values stable while applying the site's punctuation style to labels.
var FAMILY_LABELS = {
  "Auditing AI Outputs for Bias, Defaults and Influence": "Auditing AI Outputs for Bias, Defaults, and Influence",
  "AI Ethics, Governance, Privacy and Public Discourse": "AI Ethics, Governance, Privacy, and Public Discourse",
  "Academic Integrity, Authorship and Course AI Policy": "Academic Integrity, Authorship, and Course AI Policy",
  "Using AI to Read, Explain and Understand": "Using AI to Read, Explain, and Understand",
  "Simulations, Personas and AI Role-Play": "Simulations, Personas, and AI Role-Play",
  "Study Support, Tutoring and Practice": "Study Support, Tutoring, and Practice",
  "Style, Genre and Language Through AI Imitation": "Style, Genre, and Language Through AI Imitation",
  "Verifying AI Output: Facts, Sources and Fabrication": "Verifying AI Output: Facts, Sources, and Fabrication",
  "Visual, Multimodal and Performance Making": "Visual, Multimodal, and Performance Making",
  "AI in the Writing Process: Invention, Feedback and Revision": "AI in the Writing Process: Invention, Feedback, and Revision",
  "How Generative AI Works—and What It Can and Can't Do": "How Generative AI Works — and What It Can and Can’t Do"
};
function familyLabel(key){ return FAMILY_LABELS[key] || key; }
function kickerOf(a){ return a.f ? familyLabel(a.f) : taskLabel((a.task||[])[0], a.focus); }
function scaleText(a){
  var d = depthLabel(a.depth), g = (a.sc||[]).filter(function(v){return L.scale[v];}).map(function(v){return L.scale[v];});
  return d + (g.length ? ' · done ' + g.join(' or ') : '');
}
function howItWorks(a){
  var role={generator:'The AI tool produces something that people then work on',
   interlocutor:'The AI tool holds up its end of a conversation',
   evaluator:'The AI tool comments on work that already exists',
   instrument:'The AI tool does one bounded job inside a process a person runs',
   specimen:'What the AI tool produces is itself the thing being examined',
   withheld:'The AI tool is deliberately kept out of the use-case idea'}[a.ar]||'';
  var move={produce_first:'participants commit to their own version before they see the tool’s.',
   verify:'participants check what it said against real sources.',
   critique:'participants judge what came back against a standard they already hold.',
   revise:'participants change their own work in light of what came back.',
   analyze_as_data:'participants treat what it produced as evidence about the tool.',
   constrain:'participants set the limits of its use or decide not to use it.'}[a.hm]||'';
  /* with the tool kept out, nothing "comes back" from it: these moves describe the work without it */
  if(a.ar==='withheld'){
    var without={produce_first:'participants produce their own version without it.',
     verify:'participants check claims about AI against real sources.',
     critique:'participants judge claims about AI against a standard they already hold.',
     revise:'participants revise their own work without it.',
     analyze_as_data:'participants examine evidence about AI rather than output from a tool.',
     constrain:'participants decide where its use should stop, or that it should not be used.'}[a.hm]||'';
    return role && without ? role + '; ' + without : '';
  }
  return role && move ? role + ', and ' + move : '';
}
function sensitive(a){ return a.sen && L.sen[a.sen]; }
/* the source items an activity uses as published, by link ("Used unmodified" in its list of works) */
function usedItems(a){ return (a.rel||[]).filter(function(r){ return /^Used unmodified/.test(r[1]); }); }
function sourceAccess(a){ return a.sa && L.sa[a.sa] ? a.sa : ''; }
/* where the data goes: an AI tool when someone operates one, otherwise the activity's other tools */
function dataTool(a){ return a.op==='none' ? 'a third-party tool' : 'an AI tool'; }

/* ─────────── saved activities (this browser only) ─────────── */
var KEY = 'lul-whatifai-saved-v1';
var mem = null, listeners = [], storageOK = true;
function savedId(id){
  return Object.prototype.hasOwnProperty.call(BYID,id) ? id :
    (Object.prototype.hasOwnProperty.call(ALIAS,id) ? ALIAS[id] : id);
}
function normalizeIds(ids){
  /* Keep unavailable ideas so readers can remove them, but count an alias and its current ID once. */
  return ids.filter(function(id){return typeof id==='string';}).map(savedId)
    .filter(function(id,i,all){return all.indexOf(id)===i;});
}
function readIds(){
  if(mem) return mem.slice();
  try { var v = JSON.parse(window.localStorage.getItem(KEY)||'[]'); mem = Array.isArray(v) ? normalizeIds(v) : []; }
  catch(_){ mem = []; storageOK = false; }
  return mem.slice();
}
function writeIds(ids){
  ids = normalizeIds(ids);
  mem = ids.slice();
  try { var value=JSON.stringify(ids); window.localStorage.setItem(KEY,value); storageOK=window.localStorage.getItem(KEY)===value; }
  catch(_){ storageOK=false; }
  listeners.forEach(function(fn){ try{ fn(ids.slice(),storageOK); }catch(_){} });
  return storageOK;
}
var Saved = {
  ids: readIds,
  has: function(id){ return readIds().indexOf(savedId(id)) >= 0; },
  isPersistent: function(){ readIds(); return storageOK; },
  add: function(id){ id=savedId(id); var ids=readIds(); if(ids.indexOf(id)<0){ ids.push(id); return writeIds(ids); } return storageOK; },
  remove: function(id){ id=savedId(id); return writeIds(readIds().filter(function(x){return x!==id;})); },
  toggle: function(id){ if(Saved.has(id)){ Saved.remove(id); return false; } Saved.add(id); return true; },
  clear: function(){ return writeIds([]); },
  onChange: function(fn){ listeners.push(fn); }
};
window.addEventListener('storage', function(e){
  if(e.key !== KEY || !storageOK) return;
  mem = null; var ids = readIds(); listeners.forEach(function(fn){ try{ fn(ids); }catch(_){} });
});

/* ─────────── status announcements ─────────── */
var dialogStack = [];
/* A modal dialog makes the rest of the page inert, so a live region outside it is not announced while it is
   open. Each dialog carries its own status region (added when it is wired, so it exists before any message);
   messages go to the most recently opened dialog, or to the page's region when no dialog is open. */
function statusRegion(host){
  var el = host.querySelector('.dlg-status');
  if(!el){
    el = document.createElement('div'); el.className = 'dlg-status sr-only';
    el.setAttribute('role','status'); el.setAttribute('aria-live','polite'); el.setAttribute('aria-atomic','true');
    host.appendChild(el);
  }
  return el;
}
function announce(msg){
  dialogStack = dialogStack.filter(function(dlg){return dlg.open;});
  var host = dialogStack.length ? dialogStack[dialogStack.length-1] : null;
  var el = host ? statusRegion(host) : document.getElementById('srStatus'); if(!el) return;
  el.textContent = ''; setTimeout(function(){ el.textContent = msg; }, 40);
}

/* ─────────── addresses ─────────── */
/* A pasted or truncated link can carry a broken %-escape. decodeURIComponent would throw and leave the
   page blank, so a part that cannot be decoded is treated as unrecognized (null) instead. */
function decode(s){ try { return decodeURIComponent(s); } catch(_){ return null; } }

/* ─────────── icons ─────────── */
/* line icons from the shared sprite (templates/partials/icons.svg); always decorative, the control carries the name */
function icon(name, cls){ return '<svg class="ico'+(cls?' '+cls:'')+'" aria-hidden="true" focusable="false"><use href="#'+name+'"/></svg>'; }
var ICON_BOOKMARK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="fill" d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

function saveButton(a, cls){
  var on = Saved.has(a.id);
  return '<button type="button" class="btn btn--sm save '+(cls||'')+'" data-save="'+esc(a.id)+'" aria-pressed="'+on+'">'+
    ICON_BOOKMARK+'<span class="save__txt">'+(on?(Saved.isPersistent()?'Saved':'Saved temporarily'):'Save')+'</span><span class="sr-only"> use-case idea: '+esc(a.t)+'</span></button>';
}

/* ─────────── activity card ─────────── */
function cardHTML(a, opts){
  opts = opts || {}; var h = opts.h || 3;
  var on = Saved.has(a.id);
  var s = '<article class="acard'+(on?' is-saved':'')+'" data-card="'+esc(a.id)+'" aria-labelledby="t-'+esc(a.id)+(opts.suffix||'')+'">';
  s += '<div class="acard__kicker">'+esc(kickerOf(a))+'</div>';
  s += '<h'+h+' class="acard__title" id="t-'+esc(a.id)+(opts.suffix||'')+'">'+esc(a.t)+'</h'+h+'>';
  s += fieldTags(a);
  s += '<p class="acard__sum">'+esc(a.sum)+'</p>';
  s += '<dl class="acard__facts">';
  s += '<dt>Who</dt><dd>'+esc(L.actor[a.ac]||pretty(a.ac))+'</dd>';
  s += '<dt>Scale</dt><dd>'+esc(depthLabel(a.depth))+'</dd>';
  s += '<dt>AI use</dt><dd>'+esc(capsShort(a)||'Not stated')+'</dd>';
  if(OPERATOR[a.op]) s += '<dt>Who uses AI</dt><dd>'+esc(OPERATOR[a.op].label)+'</dd>';
  if(a.eq && a.eq!=='not_specified') s += '<dt>Cost</dt><dd>'+esc(costLabel(a))+'</dd>';
  if(sourceAccess(a)) s += '<dt>Source item</dt><dd>'+esc(L.sa[a.sa])+'</dd>';
  var T = tierOf(a);
  if(T) s += '<dt>Origin</dt><dd>'+esc(T.label)+' · not yet tried</dd>';
  s += '</dl>';
  if(sensitive(a)) s += '<p class="acard__note"><span aria-hidden="true">⚠</span><span>Involves putting '+esc(L.sen[a.sen])+' into '+dataTool(a)+'.</span></p>';
  s += '<div class="acard__foot no-print">'+
       '<button type="button" class="btn btn--sm" data-open="'+esc(a.id)+'">View details<span class="sr-only">: '+esc(a.t)+'</span></button>'+
       saveButton(a)+'</div>'+storageNotice(false,true);
  return s + '</article>';
}

/* fields the activity's own metadata supports (see scripts/corpus_pages.py field_tags) */
function fieldTags(a){
  var ft = a.ft || [];
  if(!ft.length) return '<ul class="ftags" aria-label="Field"><li><span class="ftag ftag--none">Field not specified</span></li></ul>';
  return '<ul class="ftags" aria-label="'+(ft.length===1?'Field':'Fields')+'">'+ft.map(function(f){ return '<li><span class="ftag">'+esc(f)+'</span></li>'; }).join('')+'</ul>';
}

/* ─────────── full activity detail (screen dialog and print) ─────────── */
function sec(title, body){ return body ? '<section><h3>'+title+'</h3>'+body+'</section>' : ''; }
/* Screen sections use native disclosures; print copies are ordinary, fully visible
   sections built from the record, independent of every disclosure's open state. */
function detailSection(title, body, opts){
  if(!body) return '';
  if(opts.print) return sec(title, body);
  return '<details class="use-case-accordion"><summary><h3>'+title+'</h3></summary><div class="use-case-accordion__body">'+body+'</div></details>';
}
function p(t, cls){ return t ? '<p'+(cls?' class="'+cls+'"':'')+'>'+G(t)+'</p>' : ''; }
function detailHTML(a, opts){
  opts = opts || {};
  var reg = opts.registerHref || 'register.html';
  var h = '';

  /* 1 · the activity */
  h += sec('The use-case idea', p(a.sum, 'lead'));

  /* 2 · at a glance */
  var f = '<dl class="facts">';
  f += '<dt>Who does it</dt><dd>'+esc(L.actor[a.ac]||pretty(a.ac))+'</dd>';
  f += '<dt>Area of work</dt><dd>'+esc(L.focus[a.focus]||pretty(a.focus))+' · '+esc(labelList((a.task||[]).map(function(t){return taskLabel(t,a.focus);})))+'</dd>';
  f += '<dt>Scale</dt><dd>'+esc(scaleText(a))+'</dd>';
  if(a.st && L.stakes[a.st]) f += '<dt>Stakes</dt><dd>'+esc(L.stakes[a.st])+'</dd>';
  if(a.dl) f += '<dt>What is produced</dt><dd>'+esc(a.dl)+'</dd>';
  if(a.rf) f += '<dt>Reflection or assessment</dt><dd>'+esc(a.rf)+'</dd>';
  var disc = discLabel(a.disc) || fieldLabel(a.fld);
  if(disc) f += '<dt>Discipline</dt><dd>'+esc(disc)+'</dd>';
  f += '<dt>Level</dt><dd>'+esc(labelList((a.lvl||[]).map(lvlLabel), ', ')||'Not stated')+'</dd>';
  f += '<dt>Setting</dt><dd>'+esc(labelList((a.mod||[]).map(modLabel), ', ')||'Not stated')+'</dd>';
  if(OPERATOR[a.op]) f += '<dt>Who uses an AI tool</dt><dd>'+esc(OPERATOR[a.op].text)+'</dd>';
  f += '<dt>AI tool needed</dt><dd>'+esc(labelList((a.cap||[]).map(function(c){return L.capLong[c]||pretty(c);}))||'Not stated')+'</dd>';
  if(a.eq && a.eq!=='not_specified') f += '<dt>Cost and access</dt><dd>'+esc(costLabel(a))+'</dd>';
  if(a.pc && L.pc[a.pc]) f += '<dt>Also required</dt><dd>'+esc(a.pc==='none' && a.eq==='no_tool_needed' && a.op==='faculty_or_staff'?'Instructor account and approval requirements need checking':L.pc[a.pc])+'</dd>';
  if(sourceAccess(a)) f += '<dt>Source item</dt><dd>'+esc(L.sa[a.sa])+'</dd>';
  f += '</dl>';
  h += detailSection('At a glance', f, opts);

  /* 3 · how people and the tool divide the work */
  var how = '';
  var hw = howItWorks(a); if(hw) how += '<p>'+esc(hw)+'</p>';
  if(a.gate) how += '<h4>'+(a.ac==='student'?(a.ar==='withheld'?'What students produce':'What students produce that the tool did not'):'The judgment that stays with you')+'</h4>'+p(a.gate);
  if(a.dep) how += '<h4>What it depends on the AI tool for</h4>'+p(a.dep);
  if(a.chk) how += '<h4>What the output is checked against</h4>'+p(a.chk);
  h += detailSection('How people and the AI tool divide the work', how, opts);

  /* 4 · before you use it */
  var b = '';
  if(a.evs && a.evs.trim()) b += '<h4>Evidence and limitations</h4>'+p(a.evs);
  if(a.eq==='no_tool_needed' && a.op==='faculty_or_staff') b += '<h4>Preparation and access</h4><p>The instructor or staff member supplies or works with AI-generated material. A no-student-tool arrangement does not establish whether preparation needs an account, approved access, or payment. Check those requirements before using this idea.</p>';
  if(a.eq==='institution_provided') b += '<h4>Institutional access</h4><p>Check that your institution supplies the required access and that it covers this use. This access label does not establish institutional approval.</p>';
  if(sensitive(a)) b += '<div class="note note--caution"><strong>Data.</strong> This use-case idea involves putting '+esc(L.sen[a.sen])+
    ' into '+dataTool(a)+'. Before using it, consider your institution’s guidance on data and approved tools, whether consent is needed, and whether a de-identified or institutionally provided option is available.</div>';
  if(sourceAccess(a)){
    var items = usedItems(a), named = items.map(function(r){ return '“'+esc(r[2])+'”'; }).join(' and ');
    var where = opts.print ? 'Its terms are recorded with the source in The Register.' :
      'Its terms are in '+items.map(function(r){ return '<a href="'+reg+'#src='+encodeURIComponent(r[0])+'">The Register’s entry for '+esc(r[2])+'</a>'; }).join(' and ')+'.';
    b += '<div class="note'+(a.sa==='restricted'?' note--caution':'')+'"><strong>Source item: '+esc(L.sa[a.sa].toLowerCase())+'.</strong> '+
      'This use-case idea uses '+(named||'its source item')+' as published, by link; the item is not copied into the use-case idea. '+
      esc(L.saLong[a.sa])+' '+where+' The use-case idea’s own license is shown in its Source and license section.</div>';
  }
  var PL = (D.pol||{})[a.pol];
  if(PL){
    b += '<h4>Course AI policy it assumes</h4><p><strong>'+esc(PL.pill)+' — '+esc(PL.label)+'.</strong> '+esc(PL.reads)+
      (opts.print ? '' : ' <a href="'+reg+'#policies">About the policy spectrum</a>')+'</p>';
  }
  if(a.dis && L.dis[a.dis] && a.dis!=='none_required') b += '<h4>Disclosure built into the design</h4><p>'+esc(L.dis[a.dis])+'.</p>';
  if(a.risk) b += '<h4>Risks and accessibility</h4>'+p(a.risk);
  if(tierOf(a)) b += '<div class="note"><strong>Written for this collection, not yet tried.</strong> '+
    'This use-case idea is part of the '+esc(tierOf(a).label.toLowerCase())+'. No one has reported teaching or running it yet. Consider treating it as a starting design rather than a tested one.</div>';
  if(a.use==='unreported') b +='<div class="note"><strong>A published prompt or workflow.</strong> '+
    'It is openly licensed and cited, but no results from using it have been reported. Consider treating it as a starting design rather than a tested one.</div>';
  h += detailSection('Before you use it', b, opts);

  /* 5 · without AI */
  var na = '';
  if(typeof a.na==='string' && a.na.trim()) na = p(a.na)+'<p class="meta-line">Check this route’s costs, materials, permissions, and disclosure requirements separately. The requirements recorded above describe the main design; they do not independently verify this alternative.</p>';
  else if(a.op==='none') na = '<p>This use-case idea runs without any AI tool.</p>';
  else if(a.op==='optional') na = '<p>The use-case idea as described is complete without an AI tool; the AI step it mentions is optional.</p>';
  else if(!a.op && (a.cap||[]).indexOf('none_required')>=0) na = '<p>This use-case idea runs without any AI tool.</p>';
  h += detailSection('A route without AI', na, opts);

  /* 6 · adapting it */
  var ad = '';
  if(a.ad) ad += p(a.ad);
  if(a.pa && a.pa.length){
    ad += '<h4>A possible adaptation</h4><p class="meta-line">Suggested by the compilers of this collection; not from the source and not yet tried.</p><dl class="facts">'+
      a.pa.map(function(x){ return (x[0]?'<dt>'+esc(x[0])+'</dt>':'<dt>Suggestion</dt>')+'<dd>'+G(x[1])+'</dd>'; }).join('')+'</dl>';
  }
  if(a.miss && a.miss.length) ad += '<h4>Details the source leaves open</h4><ul>'+a.miss.map(function(m){return '<li>'+esc(m)+'</li>';}).join('')+'</ul>';
  if(a.ev && a.ev.length) ad += '<h4>Also described for</h4><ul>'+a.ev.map(function(v){return '<li>'+esc(v[0])+(v[1]?' ('+esc(v[1])+')':'')+'</li>';}).join('')+'</ul>';
  if(a.var && BYID[a.var]) ad += '<h4>Related use-case idea</h4><p>A variation of '+
      (opts.print ? '“'+esc(BYID[a.var].t)+'”' : '<a href="#" data-open="'+esc(a.var)+'">'+esc(BYID[a.var].t)+'</a>')+'.</p>';
  /* opts.brief (planning summary printout and the printed trial plan; copies and exports use the whole record): the same fields, complete, without the three reference
     sections: adaptation notes, what the source reports, and the list of works. Nothing is shortened. */
  if(!opts.brief) h += detailSection('Adapting it', ad, opts);

  /* 7 · what the source reports */
  var sr = '';
  if(a.srp && a.srp.length){
    var SRL={goal:'Goal',procedure:'Procedure',expected_output:'Expected output',verification_step:'How results are checked'};
    sr += '<dl class="facts">'+a.srp.map(function(x){return '<dt>'+esc(SRL[x[0]]||pretty(x[0]))+'</dt><dd>'+G(x[1])+'</dd>';}).join('')+'</dl>';
  }
  if(a.pr) sr += '<h4>A prompt the source provides</h4><p>“'+G(a.pr)+'”</p>';
  if(a.tool) sr += '<p class="meta-line">Tool named in the source: '+esc(a.tool)+'. Recorded as reported, not as a recommendation.</p>';
  if(!opts.brief) h += detailSection('What the source reports', sr, opts);

  /* 8 · source, license, attribution */
  var o = ORIGIN[a.cls], T = tierOf(a);
  var src = '';
  if(o) src += '<p><strong>'+esc(o.label)+'.</strong> '+esc(o.text)+'</p>';
  if(T) src += '<p><strong>'+esc(T.label)+'.</strong> '+esc(T.text)+'</p>';
  if(a.par && BYID[a.par]) src += '<h4>Builds on</h4><p>The use-case idea '+
    (opts.print ? '“'+esc(BYID[a.par].t)+'”' : '<a href="#" data-open="'+esc(a.par)+'">'+esc(BYID[a.par].t)+'</a>')+' in this collection.</p>';
  if(T && a.cit){
    src += '<h4>Sources</h4><div class="cite-block">'+lines(a.cit).map(function(c){ return '<p>'+esc(c)+'</p>'; }).join('')+
      (a.url && !opts.print ? '<p>'+sourceLink(a.url,'Open the primary source<span class="sr-only"> (opens in a new tab)</span> ↗')+'</p>' : (safeURL(a.url) ? '<p>'+esc(a.url)+'</p>' : ''))+'</div>';
  } else if(a.cit){
    src += '<h4>Source</h4><div class="cite-block">'+esc(a.cit)+
      (a.url && !opts.print ? ' '+sourceLink(a.url,'Open the source<span class="sr-only"> (opens in a new tab)</span> ↗') : (safeURL(a.url) ? ' '+esc(a.url) : ''))+'</div>';
    if(a.loc) src += '<p class="meta-line">Location in the source: '+esc(a.loc)+'</p>';
  }
  if(a.url && !opts.print) src += '<p class="meta-line">'+esc(window.SITE_DATA['source-links'].notice)+'</p>';
  src += '<h4>License for this use-case idea</h4><p data-entry-license>'+licenseHTML(a.lic,a.licu,opts.print)+
    (a.lics ? ' <span class="meta-line">— as stated by the source: '+esc(a.lics)+'</span>' : '')+'</p>';
  src += '<p class="meta-line" data-entry-license-scope>'+esc(TOOL_LICENSE.entry_notice)+'</p>';
  if(a.licn) src += '<p class="meta-line">'+esc(a.licn)+'</p>';
  if(a.attr) src += '<h4>Attribution to keep when reusing</h4>'+lines(a.attr).map(function(x){ return '<p>'+esc(x)+'</p>'; }).join('');
  if(a.chg) src += '<h4>'+(T ? 'How it was put together' : 'How this version differs from the source')+'</h4>'+p(a.chg);
  var works = '';
  if(a.rel && a.rel.length){
    works = '<ul>'+a.rel.map(function(r){
      var t = esc(r[2]);
      var link = opts.print ? t : '<a href="'+reg+'#src='+encodeURIComponent(r[0])+'">'+t+'</a>';
      return '<li>'+esc(r[1])+': '+link+(r[3]?' <span class="meta-line">('+esc(r[3])+')</span>':'')+'</li>';
    }).join('')+'</ul>';
  }
  /* the identifier stays internal (deep links, saving, sources); only the way into The Register is shown */
  if(!opts.print && !opts.inRegister)
    src += '<p class="idline"><a href="'+reg+'#act='+encodeURIComponent(a.id)+'">'+icon('i-crt')+' Open in The Register</a></p>';
  h += detailSection('Source and license', src, opts);
  if(!opts.brief) h += detailSection('Works it draws on', works, opts);

  return '<div class="detail">'+h+'</div>';
}

/* ─────────── dialogs ─────────── */
/* each dialog remembers the control that opened it, so two open at once (an activity opened from
   the saved drawer) each hand focus back to the right place; a dialog re-filled while open keeps
   its original opener */
function resetDialogScroll(dlg){
  dlg.scrollTo({top:0,left:0,behavior:'instant'});
  [].forEach.call(dlg.querySelectorAll('.dlg__body'), function(body){
    body.scrollTo({top:0,left:0,behavior:'instant'});
  });
}
function openDialog(dlg, opener){
  var wasOpen = dlg.open;
  if(!dlg.open) dlg._opener = opener || document.activeElement;
  if(typeof dlg.showModal === 'function'){ if(!dlg.open) dlg.showModal(); }
  else { dlg.setAttribute('open',''); }
  if(!wasOpen){
    dialogStack = dialogStack.filter(function(open){return open.open && open!==dlg;});
    dialogStack.push(dlg);
  }
  var t = dlg.querySelector('[data-dlg-title]'); if(t){ t.setAttribute('tabindex','-1'); t.focus({preventScroll:true}); }
  // Reset only after showModal and focus: a hidden dialog has no usable scroll layout.
  resetDialogScroll(dlg);
}
function closeDialog(dlg){
  if(typeof dlg.close === 'function' && dlg.open) dlg.close(); else dlg.removeAttribute('open');
}
function wireDialog(dlg){
  statusRegion(dlg);
  dlg.addEventListener('click', function(e){
    if(e.target === dlg) closeDialog(dlg);                        /* backdrop */
    if(e.target.closest('[data-close]')) closeDialog(dlg);
  });
  dlg.addEventListener('close', function(){
    var op = dlg._opener; dlg._opener = null; dlg._lastOpener = op;
    var closedHost = op && op.closest ? op.closest('dialog') : null;
    if(op && document.contains(op) && (!closedHost || closedHost.open)) { try{ op.focus({preventScroll:true}); }catch(_){} }
  });
}

/* Going back in history to a section address (#activities, #policies) makes the browser move focus to the
   page itself, after the dialog's close handler has already returned focus to its opener. Put focus back on
   that control once the history step has finished, but only if focus was lost (never move it away from
   something the reader has since chosen). */
function refocusAfterBack(el){
  if(!el || !el.focus) return;
  var until = Date.now() + 1500;
  function fix(){
    if(Date.now() > until || !document.contains(el) || document.querySelector('dialog[open]')) return;
    var ae = document.activeElement;
    if(ae && ae !== document.body && ae !== document.documentElement) return;
    try{ el.focus({preventScroll:true}); }catch(_){ return; }
    var r = el.getBoundingClientRect();
    if(r.bottom < 0 || r.top > (window.innerHeight || document.documentElement.clientHeight)) el.scrollIntoView({block:'center'});
  }
  function soon(){ setTimeout(fix, 0); setTimeout(fix, 80); }
  window.addEventListener('popstate', soon, {once:true});
  window.addEventListener('hashchange', soon, {once:true});
  setTimeout(fix, 250); setTimeout(fix, 700);
}

var CTX = {page:'finder'};
/* compare, move and export (src/js/saved-tools.js) load after this file; pages without them work as before */
function TOOLS(){ return window.SITE_TOOLS || null; }
function openActivity(id, opener){
  var a = BYID[id] || BYID[ALIAS[id]]; if(!a) return false;
  var dlg = document.getElementById('actDialog'); if(!dlg) return false;
  dlg.querySelector('[data-dlg-kicker]').textContent = kickerOf(a);
  dlg.querySelector('[data-dlg-title]').textContent = a.t;
  dlg.querySelector('.dlg__body').innerHTML = detailHTML(a, {inRegister: CTX.page==='register'}) + (TOOLS() ? TOOLS().exportHTML(a) : '') + ActivityFeedback.render(a.id, CTX.page);
  ActivityFeedback.mount(dlg.querySelector('.activity-feedback'));
  var foot = dlg.querySelector('.dlg__foot');
  foot.innerHTML = saveButton(a) +
    '<button type="button" class="btn btn--sm" data-give-feedback>Give feedback</button>'+
    (CTX.page==='register'
      ? '<button type="button" class="btn btn--sm" data-copy-act="'+esc(a.id)+'">Copy a link to this use-case idea</button>'
      : '<a class="btn btn--sm" href="register.html#act='+encodeURIComponent(a.id)+'">'+icon('i-crt')+' Open in The Register</a>') +
    '<button type="button" class="btn btn--sm" data-print-act="'+esc(a.id)+'">Print or save as PDF</button>'+
    (TOOLS() ? '<button type="button" class="btn btn--sm" data-export-jump>Copy or export</button>' : '')+
    '<button type="button" class="btn btn--sm btn--quiet" data-close>Close</button>'+storageNotice();
  syncStorageUI();
  var wasOpen = dlg.open;
  dlg.setAttribute('data-act', a.id);
  openDialog(dlg, opener);
  if(CTX.onOpen) CTX.onOpen(a.id, wasOpen, !!opener);
  return true;
}

/* ─────────── saved drawer ─────────── */
function storageNotice(inDrawer,inCard){
  return '<p class="note saved-storage-note'+(inCard?' no-print':'')+'" data-storage-warning'+(Saved.isPersistent()?' hidden':'')+'>Saved selections are temporary in this tab because browser storage is unavailable. Changes may be lost when you reload or open the other tool; earlier saved selections may return. '+
    (inDrawer?'Use Print or save as PDF below to keep a copy.':'<button type="button" class="btn btn--sm" data-open-saved>Print or save as PDF now</button>')+'</p>';
}
function syncStorageUI(){
  [].forEach.call(document.querySelectorAll('[data-storage-warning]'),function(el){el.hidden=Saved.isPersistent();});
}
function savedMeta(a){ return [kickerOf(a), L.actor[a.ac]||'', depthLabel(a.depth)].filter(Boolean).join(' · '); }
function renderSaved(){
  var box = document.getElementById('savedBody'); if(!box) return;
  var ids = Saved.ids();
  var head = document.getElementById('savedTitle');
  if(head) head.textContent = 'Saved use-case ideas' + (ids.length ? ' ('+num(ids.length)+')' : '');
  var foot = document.getElementById('savedFoot');
  if(!ids.length){
    box.innerHTML = storageNotice(true)+'<div class="saved-empty"><p><strong>No saved use-case ideas yet.</strong></p>'+
      '<p>Use the Save button on any use-case idea to keep it here while you browse. You can then review your selection, compare two or three, and print it or save it as a PDF.</p></div>'+
      (TOOLS() ? TOOLS().transferHTML(false) : '')+
      '<p class="privacy">Your selection is kept in this browser only. There is no account, and your saved list is not sent to the library or anyone else.</p>';
    if(foot) foot.hidden = true;
    return;
  }
  var h = storageNotice(true)+(TOOLS() ? TOOLS().compareBarHTML() : '')+'<ol class="saved-list">';
  ids.forEach(function(id){
    /* readIds normalizes earlier-edition identifiers before rendering or changing saved state. */
    var a = BYID[id] || BYID[ALIAS[id]];
    if(!a){
      h += '<li class="saved-item"><div class="saved-item__t">A use-case idea that is no longer in the collection</div>'+
        '<div class="saved-item__m">ID '+esc(id)+'</div><div class="saved-item__a">'+
        '<button type="button" class="btn btn--sm" data-unsave="'+esc(id)+'">Remove<span class="sr-only"> '+esc(id)+'</span></button></div></li>';
      return;
    }
    h += '<li class="saved-item"><div class="saved-item__t">'+esc(a.t)+'</div><div class="saved-item__m">'+esc(savedMeta(a))+'</div>'+
      '<div class="saved-item__a">'+(TOOLS() ? TOOLS().compareCheckHTML(a) : '')+'<button type="button" class="btn btn--sm" data-open="'+esc(a.id)+'">View<span class="sr-only"> '+esc(a.t)+'</span></button>'+
      (TOOLS() && TOOLS().itemActionsHTML ? TOOLS().itemActionsHTML(a) : '')+
      '<button type="button" class="btn btn--sm btn--quiet" data-unsave="'+esc(id)+'">Remove<span class="sr-only"> '+esc(a.t)+'</span></button></div></li>';
  });
  h += '</ol>'+printChoiceHTML()+(TOOLS() ? TOOLS().transferHTML(true) : '')+
    '<p class="privacy">Your selection is kept in this browser only. There is no account, and your saved list is not sent to the library or anyone else.</p>';
  h += '<div class="confirm" id="clearConfirm" hidden><p>Remove '+(ids.length===1?'the saved use-case idea':'all '+num(ids.length)+' saved use-case ideas')+'?'+(TOOLS() && TOOLS().clearNote ? TOOLS().clearNote() : '')+'</p>'+
       '<button type="button" class="btn btn--sm" id="clearYes">Remove all</button> '+
       '<button type="button" class="btn btn--sm btn--quiet" id="clearNo">Keep them</button></div>';
  box.innerHTML = h;
  if(foot) foot.hidden = false;
}
/* two printouts of the saved list: everything in each record, or a planning summary (see detailHTML's opts.brief) */
var printMode = 'full';
function printChoiceHTML(){
  function opt(v, label, text){
    return '<label class="printopt"><input type="radio" name="print-mode" value="'+v+'"'+(printMode===v?' checked':'')+'><span><strong>'+label+'</strong> '+text+'</span></label>';
  }
  return '<fieldset class="printchoice"><legend>Printout</legend>'+
    opt('full','Full reference.','Everything in each record, one use-case idea to a page.')+
    opt('brief','Planning summary.','Each complete description with its requirements, cautions, route without AI, source, license, and attribution. Adaptation notes, what the source reports, and the list of works are left out.')+
    '</fieldset>';
}
function syncSaveUI(){
  var ids = Saved.ids();
  syncStorageUI();
  [].forEach.call(document.querySelectorAll('[data-saved-count]'), function(el){ el.textContent = num(ids.length); });
  [].forEach.call(document.querySelectorAll('[data-saved-label]'), function(el){
    el.textContent = ids.length===1 ? '1 saved use-case idea' : num(ids.length)+' saved use-case ideas'; });
  [].forEach.call(document.querySelectorAll('button[data-save]'), function(b){
    var on = ids.indexOf(b.getAttribute('data-save')) >= 0;
    b.setAttribute('aria-pressed', String(on));
    var t = b.querySelector('.save__txt'); if(t) t.textContent = on ? (Saved.isPersistent()?'Saved':'Saved temporarily') : 'Save';
  });
  [].forEach.call(document.querySelectorAll('[data-card]'), function(c){
    c.classList.toggle('is-saved', ids.indexOf(c.getAttribute('data-card')) >= 0); });
  var dr = document.getElementById('savedDrawer'); if(dr && dr.open) renderSaved();
}

/* ─────────── printing ─────────── */
/* Every printout is built in #printRoot from the full record, so each idea keeps its source, license,
   attribution, and change notes on paper. Pages under an open dialog are never printed in its place. */
var printCleanup = null;
function toolName(){ return CTX.page==='register' ? 'The Register' : 'What If AI'; }
function fillPrintRoot(ids, single, brief){
  var root = document.getElementById('printRoot'); if(!root) return null;
  root.className = brief ? 'pr-brief' : '';
  var today = new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
  var h;
  if(single){
    var one = BYID[ids[0]];
    h = '<h1>'+esc(one.t)+'</h1><div class="pr-sub">'+esc(kickerOf(one))+' · '+toolName()+' · Lewis University Library · printed '+esc(today)+'</div>'+
      '<article>'+detailHTML(one,{print:true})+'</article>';
  } else {
    h = '<h1>Saved use-case ideas'+(brief?': planning summary':'')+'</h1><div class="pr-sub">'+toolName()+' · Lewis University Library · '+num(ids.length)+
      ' use-case idea'+(ids.length===1?'':'s')+' · printed '+esc(today)+'</div>';
    if(brief) h += '<p class="pr-note">This planning summary gives each use-case idea’s complete description, requirements, cautions, source, license, and attribution. '+
      'It leaves out adaptation notes, what each source reports, and the list of works each idea draws on; those are in the full reference printout and in each idea’s details.</p>';
    ids.forEach(function(id){
      var a = BYID[id];
      h += '<article><div class="kicker">'+esc(kickerOf(a))+'</div><h2>'+esc(a.t)+'</h2>'+detailHTML(a,{print:true,brief:brief})+
        (TOOLS() && TOOLS().printExtra ? TOOLS().printExtra(a, brief) : '')+'</article>';
    });
  }
  h += '<div class="pr-foot">Tool credit: What If AI and The Register, Lewis University Library. '+
    esc(TOOL_LICENSE.scope)+' are licensed '+licenseHTML(TOOL_LICENSE.label,TOOL_LICENSE.url,true)+'. '+
    esc(TOOL_LICENSE.exceptions)+' Retain each entry’s own attribution, license, and change notices.</div>';
  root.innerHTML = h;
  return root;
}
function preparePrint(ids, single, brief, html){
  var root = html==null ? fillPrintRoot(ids, single, brief) : document.getElementById('printRoot'); if(!root) return false;
  if(html!=null){ root.className = 'pr-custom'; root.innerHTML = html; }
  document.body.classList.add('print-saved');
  /* the print copy is hidden from assistive technology on screen, but a saved PDF needs its headings
     and reading order, so it is exposed while printing (as the Register walkthrough's print is) */
  root.removeAttribute('aria-hidden');
  var done = function(){
    document.body.classList.remove('print-saved'); root.setAttribute('aria-hidden','true');
    window.removeEventListener('afterprint', done); if(printCleanup === done) printCleanup = null;
  };
  printCleanup = done;
  window.addEventListener('afterprint', done);
  return done;
}
function printSaved(){
  var ids = Saved.ids().map(function(id){ return BYID[id] ? id : ALIAS[id]; }).filter(function(id, i, all){ return id && BYID[id] && all.indexOf(id) === i; });
  if(!ids.length){ announce('There are no saved use-case ideas to print.'); return; }
  var dr = document.getElementById('savedDrawer'); if(dr && dr.open) closeDialog(dr);
  var done = preparePrint(ids, false, printMode==='brief'); if(!done) return;
  setTimeout(function(){ window.print(); setTimeout(done, 1500); }, 60);
}
/* print something built elsewhere (the comparison table) through the same print copy */
function printHTML(html){
  var done = preparePrint(null, false, false, html); if(!done) return;
  setTimeout(function(){ window.print(); setTimeout(done, 1500); }, 60);
}
function printFooterHTML(){
  return '<div class="pr-foot">Tool credit: What If AI and The Register, Lewis University Library. '+
    esc(TOOL_LICENSE.scope)+' are licensed '+licenseHTML(TOOL_LICENSE.label,TOOL_LICENSE.url,true)+'. '+
    esc(TOOL_LICENSE.exceptions)+' Retain each entry’s own attribution, license, and change notices.</div>';
}
function printActivity(id){
  var a = BYID[id] || BYID[ALIAS[id]]; if(!a) return;
  var done = preparePrint([a.id], true); if(!done) return;
  setTimeout(function(){ window.print(); setTimeout(done, 1500); }, 60);
}
/* the browser's own Print command while an idea is open prints that idea, not the page underneath */
window.addEventListener('beforeprint', function(){
  if(document.body.classList.contains('print-saved') || document.body.classList.contains('print-register-tour')) return;
  var dlg = document.getElementById('actDialog');
  if(dlg && dlg.open && dlg.getAttribute('data-act') && BYID[dlg.getAttribute('data-act')]) preparePrint([dlg.getAttribute('data-act')], true);
});

/* ─────────── "How this site works": a six-slide carousel, like the walkthroughs; never advances by itself ─────────── */
function wireAbout(dlg){
  var slides = [].slice.call(dlg.querySelectorAll('[data-slide]')), at = 0;
  var pos = dlg.querySelector('#aboutPos'), prev = dlg.querySelector('#aboutPrev'), next = dlg.querySelector('#aboutNext'), dots = dlg.querySelector('.tour__dots');
  dots.innerHTML = slides.map(function(s, i){
    var h = s.querySelector('h3');
    return '<button type="button" class="tour__dot" data-about-dot="'+i+'" aria-label="Slide '+(i+1)+': '+esc(h ? h.textContent : '')+'"><span class="lamp"></span></button>';
  }).join('');
  function draw(){
    /* the other slides stay in place, invisible and inert, so the frame keeps one height and the controls stay put */
    slides.forEach(function(s, i){ var off = i !== at; s.classList.toggle('is-off', off); s.inert = off;
      if(off) s.setAttribute('aria-hidden','true'); else s.removeAttribute('aria-hidden'); });
    pos.textContent = (at+1)+' of '+slides.length;
    prev.setAttribute('aria-disabled', String(at === 0));
    next.querySelector('.tour__nextlabel').textContent = at === slides.length-1 ? 'Finish' : 'Next';
    [].forEach.call(dots.children, function(d, i){ if(i === at) d.setAttribute('aria-current','step'); else d.removeAttribute('aria-current'); });
  }
  function go(i){ if(i < 0 || i >= slides.length) return; at = i; draw(); resetDialogScroll(dlg); }
  dlg.addEventListener('click', function(e){
    var t = e.target;
    if(t.closest('#aboutPrev')){ go(at-1); return; }
    if(t.closest('#aboutNext')){ if(at < slides.length-1) go(at+1); else closeDialog(dlg); return; }
    var d = t.closest('[data-about-dot]'); if(d) go(+d.getAttribute('data-about-dot'));
  });
  dlg.addEventListener('keydown', function(e){
    var tag = (e.target.tagName||'').toLowerCase(); if(tag==='input'||tag==='textarea'||tag==='select') return;
    var n = -1;
    if(e.key==='ArrowRight') n = at+1; else if(e.key==='ArrowLeft') n = at-1;
    else if(e.key==='Home') n = 0; else if(e.key==='End') n = slides.length-1;
    if(n >= 0 && n < slides.length){ e.preventDefault(); go(n); }
  });
  draw();
  /* every opening starts at the first slide */
  return function(){ at = 0; draw(); };
}

/* ─────────── wiring ─────────── */
function init(ctx){
  CTX = ctx || CTX;
  var ad = document.getElementById('actDialog'), sd = document.getElementById('savedDrawer'), about = document.getElementById('aboutDialog');
  if(ad) wireDialog(ad);
  if(sd) wireDialog(sd);
  if(TOOLS()) TOOLS().init();
  var aboutFromStart = null;
  if(about){ wireDialog(about); aboutFromStart = wireAbout(about); }
  var instruction = document.getElementById('instructionDialog');
  if(instruction) wireDialog(instruction);
  document.addEventListener('change', function(e){
    if(e.target && e.target.name==='print-mode' && e.target.checked) printMode = e.target.value==='brief' ? 'brief' : 'full';
  });
  document.addEventListener('click', function(e){
    var t = e.target;
    if(TOOLS() && TOOLS().click(e)) return;
    /* "How this site works": the same dialog from the help menu on both pages and from the Finder's rail.
       Opened from the menu, focus returns to the menu's button, because the menu closes behind the dialog. */
    var ab = t.closest('[data-open-about]');
    if(ab && about){ if(!about.open) aboutFromStart(); openDialog(about, ab.closest('#fabMenu') ? document.getElementById('fabToggle') : ab); return; }
    /* "Library instruction on AI": one page of text, opened from the header on both pages */
    var li = t.closest('[data-open-instruction]');
    if(li && instruction){ openDialog(instruction, li); return; }
    if(t.closest('[data-give-feedback]')){
      var feedback = ad.querySelector('.activity-feedback');
      if(feedback){
        var disclosure = feedback.querySelector('details');
        if(disclosure) disclosure.open = true;
        var input = feedback.querySelector('.activity-feedback__main input:checked') || feedback.querySelector('.activity-feedback__main input');
        input.focus({preventScroll:true});
        var body = getComputedStyle(ad).overflowY==='auto' ? ad : ad.querySelector('.dlg__body'), zoom = parseFloat(getComputedStyle(document.body).zoom) || 1;
        body.scrollTop += (feedback.getBoundingClientRect().top - body.getBoundingClientRect().top) / zoom;
      }
      return;
    }
    var sv = t.closest('button[data-save]');
    if(sv){
      var id = sv.getAttribute('data-save'), a = BYID[id];
      var on = Saved.toggle(id);
      announce((on ? (Saved.isPersistent()?'Saved: ':'Saved temporarily in this tab: ') : 'Removed from saved: ') + (a ? a.t : id) + '. ' +
        (Saved.isPersistent()?'':'Browser storage is unavailable. This selection may disappear when you reload or open the other tool. Print or save it as a PDF now. ')+
        num(Saved.ids().length) + ' saved use-case idea'+(Saved.ids().length===1?'':'s') + '.');
      return;
    }
    var op = t.closest('[data-open]');
    if(op){ e.preventDefault(); openActivity(op.getAttribute('data-open'), op); return; }
    var un = t.closest('[data-unsave]');
    if(un){
      var uid = un.getAttribute('data-unsave'), ua = BYID[uid] || BYID[ALIAS[uid]];
      Saved.remove(uid); announce('Removed from saved'+(Saved.isPersistent()?'':' in this tab only')+': ' + (ua ? ua.t : uid) + '.'+(Saved.isPersistent()?'':' Browser storage is unavailable; it may return after reloading.'));
      var first = document.querySelector('#savedBody [data-unsave], #savedDrawer [data-close]'); if(first) first.focus();
      return;
    }
    if(t.closest('[data-open-saved]')){ renderSaved(); openDialog(sd, t.closest('[data-open-saved]')); return; }
    if(t.closest('#printSaved')){ printSaved(); return; }
    var pa = t.closest('[data-print-act]');
    if(pa){ printActivity(pa.getAttribute('data-print-act')); return; }
    if(t.closest('#clearSaved')){ var c=document.getElementById('clearConfirm'); if(c){ c.hidden=false; document.getElementById('clearYes').focus(); } return; }
    if(t.closest('#clearNo')){ var c2=document.getElementById('clearConfirm'); if(c2) c2.hidden=true; var cs=document.getElementById('clearSaved'); if(cs) cs.focus(); return; }
    if(t.closest('#clearYes')){ Saved.clear(); announce('All saved use-case ideas removed'+(Saved.isPersistent()?'.':' in this tab only. Browser storage is unavailable; earlier selections may return after reloading.')); var cl=sd.querySelector('[data-close]'); if(cl) cl.focus(); return; }
    var cp = t.closest('[data-copy-act]');
    if(cp){ copyText(location.href.split('#')[0]+'#act='+encodeURIComponent(cp.getAttribute('data-copy-act')), 'Link to this use-case idea copied.', cp); return; }
  });
  Saved.onChange(syncSaveUI);
  syncSaveUI();
  [].forEach.call(document.querySelectorAll('.current'), function(el, i){
    el.style.setProperty('--cur-dur', (15 + Math.random()*16).toFixed(1) + 's');
    el.style.setProperty('--cur-delay', (2 + i*3.5 + Math.random()*9).toFixed(1) + 's');
  });
  /* the footer's "Updated" date is written at build time from the latest reviewed data stage */
}
function copyStatus(btn){
  if(!btn || !btn.parentNode) return null;
  var box = btn.parentNode.querySelector('.copy-status');
  if(!box){ box = document.createElement('p'); box.className = 'copy-status'; btn.parentNode.insertBefore(box, btn.nextSibling); }
  return box;
}
function copyText(text, okMsg, btn){
  var box = copyStatus(btn);
  function ok(){
    var msg = okMsg || 'Copied.';
    if(box){ box.textContent = msg; clearTimeout(box._t); box._t = setTimeout(function(){ if(box.parentNode) box.textContent = ''; }, 8000); }
    announce(msg);
  }
  function fallback(){
    var msg = 'Copying is not available here. Select the address and copy it:';
    if(box){
      clearTimeout(box._t); box.textContent = msg + ' ';
      var input = document.createElement('input');
      input.type = 'text'; input.readOnly = true; input.className = 'copy-status__url'; input.value = text;
      input.setAttribute('aria-label', 'Address to copy');
      box.appendChild(input); input.focus(); input.select();
    }
    announce(msg + ' ' + text);
  }
  try{
    navigator.clipboard.writeText(text).then(ok, fallback);
  }catch(_){ fallback(); }
}

window.SITE = {D:D, A:A, IN:IN, BYID:BYID, ALIAS:ALIAS, L:L, ORIGIN:ORIGIN, TIER:TIER, tierOf:tierOf, OPERATOR:OPERATOR, operatorLabel:operatorLabel, noToolForStudents:noToolForStudents, usedItems:usedItems, esc:esc, safeURL:safeURL, externalLink:externalLink, licenseHTML:licenseHTML, sourceLink:sourceLink, sourceLinkParts:sourceLinkParts, costLabel:costLabel, pretty:pretty, G:G, icon:icon, fieldTags:fieldTags,
  taskLabel:taskLabel, depthLabel:depthLabel, discLabel:discLabel, lvlLabel:lvlLabel, modLabel:modLabel, familyLabel:familyLabel, num:num, labelList:labelList,
  cardHTML:cardHTML, detailHTML:detailHTML, openActivity:openActivity, openDialog:openDialog, closeDialog:closeDialog, wireDialog:wireDialog, resetDialogScroll:resetDialogScroll,
  Saved:Saved, renderSaved:renderSaved, scaleText:scaleText, sensitive:sensitive, sourceAccess:sourceAccess, dataTool:dataTool, toolName:toolName, printHTML:printHTML, printFooterHTML:printFooterHTML, lines:lines, announce:announce, decode:decode, printSaved:printSaved, printActivity:printActivity, refocusAfterBack:refocusAfterBack, copyText:copyText, howItWorks:howItWorks, init:init, kickerOf:kickerOf};
})();

;
/* ── saved-tools.js ── */
/* ════════════════════════════════════════════════════════════
   SAVED TOOLS · compare, move, and export
   Three things a reader can do with use-case ideas after finding them. Everything runs in this
   browser: nothing here sends a saved list, a comparison, or an export anywhere.

   · Compare two or three saved use-case ideas side by side, by purpose, participants, preparation,
     access requirements, human judgment, and the route without AI. Each cell quotes the record;
     where a record says nothing, the cell says "Not stated" and nothing is inferred.
   · Download the saved list as a small file and restore it in another browser. No account.
   · Copy one use-case idea as text, or download it (or the whole saved list) as a Word document.
     The text is the whole record, reproduced as written (the same sections as the full details),
     and always carries the source, license, attribution, and change notes.

   src/js/shared.js calls in through window.SITE_TOOLS and works without this file.
════════════════════════════════════════════════════════════ */
(function(){
"use strict";
var S_ = window.SITE, D = S_.D, L = S_.L, BYID = S_.BYID, ALIAS = S_.ALIAS, esc = S_.esc, num = S_.num, Saved = S_.Saved;
var NOT = 'Not stated';
function act(id){ return BYID[id] || BYID[ALIAS[id]] || null; }
function today(){ return new Date().toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric'}); }
function stamp(){ var d = new Date(), z = function(n){ return (n<10?'0':'')+n; }; return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()); }
function recordURL(a){ return location.href.split('#')[0].replace(/[^\/]*$/, '') + 'register.html#act=' + encodeURIComponent(a.id); }

/* ─────────── compare ─────────── */
var MAX = 3;
var picked = [];                       /* ids ticked for comparison, in the order ticked */
function pickedIds(){
  var saved = Saved.ids();
  picked = picked.filter(function(id){ return saved.indexOf(id) >= 0 && act(id); });
  return picked.slice();
}
function compareBarHTML(){
  var n = pickedIds().length, ready = n >= 2 && n <= MAX;
  return '<div class="saved-tools"><button type="button" class="btn btn--sm" id="compareSaved" aria-disabled="'+(ready?'false':'true')+'">Compare selected'+(n?' ('+n+')':'')+'</button>'+
    '<p class="saved-tools__hint" id="compareHint">'+(ready ? 'Opens the selected use-case ideas side by side.' : 'Tick <strong>Compare</strong> on two or three use-case ideas to see them side by side.')+'</p></div>';
}
function compareCheckHTML(a){
  return '<label class="check saved-item__cmp"><input type="checkbox" data-compare="'+esc(a.id)+'"'+(picked.indexOf(a.id)>=0?' checked':'')+'> Compare<span class="sr-only"> '+esc(a.t)+'</span></label>';
}
/* what each aspect draws on: the record's own fields, under the labels the details use */
function facets(a){
  var policy = (D.pol||{})[a.pol];
  var noTool = a.op==='none' || (!a.op && (a.cap||[]).indexOf('none_required')>=0);
  var also = L.pc[a.pc] ? (a.pc==='none' && a.eq==='no_tool_needed' && a.op==='faculty_or_staff' ? 'Instructor account and approval requirements need checking' : L.pc[a.pc]) : '';
  var gateLabel = a.ac==='student' ? (a.ar==='withheld' ? 'What students produce' : 'What students produce that the tool did not') : 'The judgment that stays with you';
  return [
    ['Purpose', [
      ['Area of work', (L.focus[a.focus]||S_.pretty(a.focus))+' · '+S_.labelList((a.task||[]).map(function(t){ return S_.taskLabel(t, a.focus); }))],
      ['What is produced', a.dl || NOT],
      ['Reflection or assessment', a.rf || '']]],
    ['Participants', [
      ['Who does it', L.actor[a.ac] || S_.pretty(a.ac)],
      ['Scale', S_.scaleText(a)],
      ['Level', S_.labelList((a.lvl||[]).map(S_.lvlLabel), ', ') || NOT],
      ['Setting', S_.labelList((a.mod||[]).map(S_.modLabel), ', ') || NOT],
      ['Who uses an AI tool', S_.OPERATOR[a.op] ? S_.OPERATOR[a.op].text : NOT]]],
    ['Preparation', [
      ['AI tool needed', S_.labelList((a.cap||[]).map(function(c){ return L.capLong[c] || S_.pretty(c); })) || NOT],
      ['What it depends on the AI tool for', a.dep || ''],
      ['Data', S_.sensitive(a) ? 'Involves putting '+L.sen[a.sen]+' into '+S_.dataTool(a)+'.' : ''],
      ['Disclosure built into the design', a.dis && L.dis[a.dis] && a.dis!=='none_required' ? L.dis[a.dis] : ''],
      ['Course AI policy it assumes', policy ? policy.pill+' — '+policy.label : NOT]]],
    ['Access requirements', [
      ['Cost and access', a.eq && a.eq!=='not_specified' ? S_.costLabel(a) : NOT],
      ['Also required', also],
      ['Source item', S_.sourceAccess(a) ? L.sa[a.sa] : '']]],
    ['Human judgment', [
      ['How the work is divided', S_.howItWorks(a) || NOT],
      [gateLabel, a.gate || ''],
      ['What the output is checked against', a.chk || '']]],
    ['A route without AI', [
      ['', typeof a.na==='string' && a.na.trim() ? a.na : noTool ? 'This use-case idea runs without any AI tool.' :
        a.op==='optional' ? 'The use-case idea as described is complete without an AI tool; the AI step it mentions is optional.' : 'The record describes no route without AI.']]]
  ];
}
function cellHTML(pairs){
  var shown = pairs.filter(function(p){ return p[1]; });
  if(!shown.length) return '<p>'+NOT+'</p>';
  if(shown.every(function(p){ return !p[0]; })) return shown.map(function(p){ return '<p>'+esc(p[1])+'</p>'; }).join('');   /* a list needs terms */
  return '<dl class="cmp__dl">'+shown.map(function(p){ return (p[0] ? '<dt>'+esc(p[0])+'</dt>' : '')+'<dd>'+esc(p[1])+'</dd>'; }).join('')+'</dl>';
}
function compareTableHTML(ids, print){
  var list = ids.map(act).filter(Boolean), all = list.map(facets);
  var h = '<table class="cmp"><caption class="sr-only">'+list.length+' saved use-case ideas compared by purpose, participants, preparation, access requirements, human judgment, and the route without AI</caption>'+
    '<thead><tr><th scope="col" class="cmp__corner"><span class="sr-only">Aspect</span></th>'+list.map(function(a){
      return '<th scope="col"><span class="kicker">'+esc(S_.kickerOf(a))+'</span><span class="cmp__t">'+esc(a.t)+'</span>'+
        (print ? '' : '<button type="button" class="btn btn--sm" data-open="'+esc(a.id)+'">View details<span class="sr-only"> of '+esc(a.t)+'</span></button>')+'</th>';
    }).join('')+'</tr></thead><tbody>';
  all[0].forEach(function(row, r){
    h += '<tr><th scope="row">'+esc(row[0])+'</th>'+all.map(function(f){ return '<td>'+cellHTML(f[r][1])+'</td>'; }).join('')+'</tr>';
  });
  return h+'</tbody></table>';
}
function sourcesHTML(ids){
  return '<h2>Sources, licenses, and attribution</h2>'+ids.map(act).filter(Boolean).map(function(a){
    return '<section><h3>'+esc(a.t)+'</h3>'+(a.cit ? S_.lines(a.cit).map(function(c){ return '<p>'+esc(c)+'</p>'; }).join('') : '')+
      (S_.safeURL(a.url) ? '<p>'+esc(a.url)+'</p>' : '')+
      '<p>License: '+S_.licenseHTML(a.lic, a.licu, true)+'</p>'+
      (a.attr ? '<p>Attribution to keep when reusing: '+S_.lines(a.attr).map(esc).join(' ')+'</p>' : '')+'</section>';
  }).join('');
}
function openCompare(opener){
  var ids = pickedIds();
  if(ids.length < 2 || ids.length > MAX){ S_.announce('Tick Compare on two or three saved use-case ideas first.'); return; }
  var dlg = document.getElementById('compareDialog'); if(!dlg) return;
  document.getElementById('compareBody').innerHTML =
    '<p class="cmp-note">Each cell quotes the use-case idea’s record. “Not stated” means the record does not say; nothing is inferred.</p>'+
    '<div class="cmp-wrap" role="region" aria-labelledby="compareTitle" tabindex="0">'+compareTableHTML(ids)+'</div>';
  dlg.setAttribute('data-ids', ids.join(' '));
  S_.openDialog(dlg, opener);
}
function printCompare(){
  var dlg = document.getElementById('compareDialog'), ids = (dlg.getAttribute('data-ids')||'').split(' ').filter(act);
  if(ids.length < 2) return;
  S_.printHTML('<h1>Use-case ideas compared</h1><div class="pr-sub">'+S_.toolName()+' · Lewis University Library · printed '+esc(today())+'</div>'+
    '<p class="pr-note">Each cell quotes the use-case idea’s record. “Not stated” means the record does not say.</p>'+
    compareTableHTML(ids, true)+sourcesHTML(ids)+S_.printFooterHTML());
}

/* ─────────── move a saved list between browsers ─────────── */
var FORMAT = 'what-if-ai-saved-list', lastMessage = '';
var MAXFILE = 2e6, MAXIDEAS = 3000, IDSHAPE = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/;
var pending = null;                    /* a file that was read and checked, waiting for the reader to add it: {data, summary} */
function transferHTML(hasItems){
  return '<div class="transfer"><h3 class="transfer__h">Move this list to another browser</h3>'+
    '<p>'+(hasItems ? 'Download the list as a small file, then restore it in another browser or on another device. ' : 'If you downloaded a list of saved use-case ideas, restore it here. ')+
    'The file is read in this browser and is not uploaded anywhere. There is still no account.</p><div class="transfer__actions">'+
    (hasItems ? '<button type="button" class="btn btn--sm" id="downloadSaved">Download this list</button>' : '')+
    '<button type="button" class="btn btn--sm" id="restoreSaved">Restore a list from a file</button></div>'+
    '<p class="transfer__status" id="transferStatus" role="status">'+esc(lastMessage)+'</p>'+
    (pending ? '<div class="confirm transfer__preview" id="restorePreview"><p>'+esc(pending.summary)+'</p>'+
      '<button type="button" class="btn btn--sm" id="restoreConfirm">Add to my saved list</button> <button type="button" class="btn btn--sm btn--quiet" id="restoreCancel">Cancel</button></div>' : '')+
    '</div>'+
    (hasItems ? '<div class="transfer"><h3 class="transfer__h">Take the whole list into a document</h3>'+
      '<p>One Word document with every saved use-case idea as written, each with its source, license, attribution, and change notes'+
      (window.SITE_TOOLS.plans ? ', followed by any trial plan you have written for it' : '')+'. It is made in this browser.</p>'+
      '<div class="transfer__actions"><button type="button" class="btn btn--sm" id="docxSaved">Download all as a Word document</button></div></div>' : '');
}
function saveBlob(name, blob){
  var url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; a.hidden = true; document.body.appendChild(a); a.click();
  setTimeout(function(){ if(a.parentNode) a.parentNode.removeChild(a); URL.revokeObjectURL(url); }, 4000);
}
function say(msg){
  lastMessage = msg;
  var box = document.getElementById('transferStatus'); if(box) box.textContent = msg;
  S_.announce(msg);
}
function listFile(){
  var ideas = Saved.ids().map(function(id){ var a = act(id); return {id: a ? a.id : id, title: a ? a.t : ''}; });
  var extra = window.SITE_TOOLS.fileExtra ? window.SITE_TOOLS.fileExtra() : null;      /* e.g. trial plans */
  var data = {format: FORMAT, version: 1, exported: new Date().toISOString(), from: 'What If AI and The Register, Lewis University Library', ideas: ideas};
  if(extra) Object.keys(extra).forEach(function(k){ data[k] = extra[k]; });
  return data;
}
function downloadList(){
  var data = listFile();
  saveBlob('saved-use-case-ideas-'+stamp()+'.json', new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}));
  say('Downloaded a list of '+num(data.ideas.length)+' saved use-case idea'+(data.ideas.length===1?'':'s')+'. Restore it from Saved use-case ideas in another browser.');
}
/* Reads and checks a file without changing anything. Returns {error} or {data, summary}; the summary is what the
   reader sees before choosing to add the file's contents. */
function inspect(text){
  var data;
  try { data = JSON.parse(text); } catch(_){ return {error: 'That file could not be read. Choose a list downloaded from Saved use-case ideas.'}; }
  if(!data || typeof data!=='object' || data.format !== FORMAT || !Array.isArray(data.ideas)) return {error: 'That file is not a list of saved use-case ideas from this site.'};
  if(data.version !== 1) return {error: 'That list was made by a different version of this site and cannot be restored here.'};
  if(data.ideas.length > MAXIDEAS) return {error: 'That file lists more use-case ideas than a saved list can hold.'};
  var ids = [], bad = false;
  data.ideas.forEach(function(x){
    var id = typeof x==='string' ? x : (x && typeof x.id==='string' ? x.id : '');
    if(!IDSHAPE.test(id)) bad = true; else ids.push(id);
  });
  if(bad) return {error: 'That file has an entry that is not a use-case idea from this site, so nothing was added.'};
  var add = 0, already = 0, gone = 0, seen = {};
  ids.forEach(function(id){ var a = act(id); if(!a) gone++; else if(seen[a.id]) return; else { seen[a.id] = 1; if(Saved.has(a.id)) already++; else add++; } });
  var plans = window.SITE_TOOLS.fileCount ? window.SITE_TOOLS.fileCount(data, Object.keys(seen)) : 0;      /* e.g. trial plans */
  var n = add + already + gone, parts = ['This file lists '+num(n)+' use-case idea'+(n===1?'':'s')+'.'];
  parts.push(add ? num(add)+' would be added to your saved list.' : 'None of them would be new to your saved list.');
  if(already) parts.push(num(already)+(already===1?' is':' are')+' already saved.');
  if(gone) parts.push(num(gone)+(gone===1?' is':' are')+' no longer in the collection and would be left out.');
  if(plans) parts.push('It also carries '+num(plans)+' trial plan'+(plans===1?'':'s')+'; an answer already written in this browser is kept.');
  parts.push('Nothing already saved here is removed.');
  return {data: data, ids: Object.keys(seen), summary: parts.join(' ')};
}
/* adds a checked file's contents; returns the message shown to the reader */
function apply(found){
  var added = 0, already = 0;
  found.ids.forEach(function(id){ if(Saved.has(id)){ already++; return; } Saved.add(id); added++; });
  var extra = window.SITE_TOOLS.fileRestore ? window.SITE_TOOLS.fileRestore(found.data) : '';     /* e.g. trial plans */
  var parts = ['Added '+num(added)+' use-case idea'+(added===1?'':'s')+' from the file.'];
  if(already) parts.push(num(already)+(already===1?' was':' were')+' already saved.');
  if(extra) parts.push(extra);
  if(!Saved.isPersistent()) parts.push('Browser storage is unavailable, so this list is temporary in this tab.');
  return parts.join(' ');
}
/* kept for callers that restore in one step (tests): check, then add */
function restoreText(text){ var found = inspect(text); return found.error ? found.error : apply(found); }
function restoreFile(file){
  if(!file) return;
  pending = null;
  if(file.size > MAXFILE){ S_.renderSaved(); say('That file is too large to be a list of saved use-case ideas (the limit is 2 MB).'); return; }
  var reader = new FileReader();
  reader.onload = function(){
    var found = inspect(String(reader.result||''));
    if(found.error){ S_.renderSaved(); say(found.error); var back = document.getElementById('restoreSaved'); if(back) back.focus(); return; }
    pending = found; lastMessage = '';
    S_.renderSaved(); S_.announce(found.summary);
    var go = document.getElementById('restoreConfirm'); if(go) go.focus();
  };
  reader.onerror = function(){ say('That file could not be read.'); };
  reader.readAsText(file);
}
function finishRestore(add){
  var found = pending; pending = null; if(!found) return;
  lastMessage = add ? apply(found) : 'Nothing was added from the file.';
  S_.renderSaved(); say(lastMessage);
  var b = document.getElementById('restoreSaved'); if(b) b.focus();
}

/* ─────────── one use-case idea as text or as a Word document ─────────── */
function copyLabel(a){ return a.focus==='teaching' ? 'Copy as assignment text' : 'Copy as text'; }
function exportHTML(a){
  return '<section class="takeaway no-print" aria-labelledby="takeawayTitle"><h3 id="takeawayTitle">Copy or export this use-case idea</h3>'+
    '<p>Take the use-case idea into an assignment sheet, a syllabus, or a planning document. The text is the whole record, reproduced as written, and it carries the source, license, attribution, and change notes with it.</p>'+
    '<label class="check takeaway__plan" data-plan-opt="'+esc(a.id)+'"'+(window.SITE_TOOLS.plans && window.SITE_TOOLS.plans.has(a.id) ? '' : ' hidden')+'><input type="checkbox" data-include-plan> Include my trial plan for this use-case idea</label>'+
    '<div class="takeaway__actions"><button type="button" class="btn btn--sm" data-copy-text="'+esc(a.id)+'">'+copyLabel(a)+'</button>'+
    '<button type="button" class="btn btn--sm" data-export-docx="'+esc(a.id)+'">Download as a Word document</button></div>'+
    '<p class="meta-line">License for this use-case idea: '+esc(a.lic || NOT)+'. Keep its attribution when you reuse it, and follow the license if you change the text.</p>'+
    '<p class="takeaway__status" role="status"></p></section>';
}
/* the whole record as a flat list of blocks: {k: title|meta|h2|h3|p|fact|li|small, t, label}.
   withPlan adds the reader's own trial plan, if there is one, after the record. */
function blocks(a, withPlan){
  var doc = new DOMParser().parseFromString(S_.detailHTML(a, {print:true}), 'text/html');
  var out = [{k:'title', t:a.t}, {k:'meta', t:[S_.kickerOf(a), L.focus[a.focus]||''].filter(Boolean).join(' · ')}];
  function text(el){ return el.textContent.replace(/\s+/g, ' ').trim(); }
  function walk(el){
    [].forEach.call(el.children, function(c){
      var tag = c.tagName, cls = c.classList;
      if(tag==='SECTION' || (tag==='DIV' && cls.contains('detail'))) walk(c);
      else if(tag==='H3') out.push({k:'h2', t:text(c)});
      else if(tag==='H4') out.push({k:'h3', t:text(c)});
      else if(tag==='DL'){
        var label = '';
        [].forEach.call(c.children, function(x){ if(x.tagName==='DT') label = text(x); else if(x.tagName==='DD'){ out.push({k:'fact', label:label, t:text(x)}); label = ''; } });
      }
      else if(tag==='UL' || tag==='OL') [].forEach.call(c.children, function(li){ out.push({k:'li', t:text(li)}); });
      else if(tag==='DIV' && cls.contains('cite-block') && c.querySelector('p')) [].forEach.call(c.children, function(x){ if(text(x)) out.push({k:'p', t:text(x)}); });
      else if(text(c)) out.push({k: cls.contains('meta-line') ? 'small' : 'p', t:text(c)});
    });
  }
  walk(doc.body);
  if(withPlan && window.SITE_TOOLS.planBlocks) out = out.concat(window.SITE_TOOLS.planBlocks(a));
  out.push({k:'small', t:'Exported from What If AI and The Register, Lewis University Library, on '+today()+'. The text is reproduced from the record as written. '+
    'The record online: '+recordURL(a)});
  return out;
}
function asText(a, withPlan){
  return blocks(a, withPlan).map(function(b){
    if(b.k==='title') return b.t+'\n';
    if(b.k==='meta') return b.t+'\n';
    if(b.k==='h2') return '\n'+b.t.toUpperCase()+'\n';
    if(b.k==='h3') return '\n'+b.t+'\n';
    if(b.k==='fact') return (b.label ? b.label+': ' : '')+b.t+'\n';
    if(b.k==='li') return '- '+b.t+'\n';
    return (b.k==='small' ? '\n' : '')+b.t+'\n';
  }).join('').replace(/\n{3,}/g, '\n\n').trim()+'\n';
}
function status(btn, msg){
  var box = btn && btn.closest('.takeaway') ? btn.closest('.takeaway').querySelector('.takeaway__status') : null;
  if(box) box.textContent = msg;
  S_.announce(msg);
  return box;
}
/* the reader chooses, each time, whether their own trial plan goes with a copy or an export */
function wantsPlan(btn){ var box = btn && btn.closest('.takeaway') ? btn.closest('.takeaway').querySelector('[data-plan-opt]:not([hidden]) [data-include-plan]') : null; return !!(box && box.checked); }
function copyIdea(id, btn){
  var a = act(id); if(!a) return;
  var plan = wantsPlan(btn), text = asText(a, plan), ok = function(){ status(btn, 'Copied “'+a.t+'” as text, with its source, license, and attribution'+(plan?', and your trial plan':'')+'.'); };
  var fallback = function(){
    var box = status(btn, 'Copying is not available here. The text is selected below; copy it from there.');
    if(!box) return;
    var area = document.createElement('textarea');
    area.className = 'takeaway__text'; area.readOnly = true; area.rows = 10; area.value = text; area.setAttribute('aria-label', 'Text of this use-case idea');
    box.parentNode.insertBefore(area, box.nextSibling); area.focus(); area.select();
  };
  try { navigator.clipboard.writeText(text).then(ok, fallback); } catch(_){ fallback(); }
}

/* a .docx is a ZIP of XML parts. This writes one with stored (uncompressed) entries. */
var CRC = (function(){ var t = [], c, n, k; for(n=0;n<256;n++){ c=n; for(k=0;k<8;k++) c = c&1 ? 0xEDB88320 ^ (c>>>1) : c>>>1; t[n]=c>>>0; } return t; })();
function crc32(bytes){ var c = 0xFFFFFFFF; for(var i=0;i<bytes.length;i++) c = CRC[(c ^ bytes[i]) & 0xFF] ^ (c>>>8); return (c ^ 0xFFFFFFFF)>>>0; }
function zip(files){
  var enc = new TextEncoder(), chunks = [], central = [], offset = 0, d = new Date();
  var time = (d.getHours()<<11) | (d.getMinutes()<<5) | (d.getSeconds()>>1), date = ((d.getFullYear()-1980)<<9) | ((d.getMonth()+1)<<5) | d.getDate();
  function local(name, crc, size){
    var buf = new Uint8Array(30 + name.length), v = new DataView(buf.buffer);
    v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true); v.setUint16(8, 0, true); v.setUint16(10, time, true); v.setUint16(12, date, true);
    v.setUint32(14, crc, true); v.setUint32(18, size, true); v.setUint32(22, size, true); v.setUint16(26, name.length, true); v.setUint16(28, 0, true);
    buf.set(name, 30);
    return buf;
  }
  files.forEach(function(f){
    var name = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data);
    var head = local(name, crc, data.length);
    chunks.push(head, data);
    var c = new Uint8Array(46 + name.length), v = new DataView(c.buffer);
    v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); v.setUint16(6, 20, true); v.setUint16(8, 0x0800, true); v.setUint16(10, 0, true);
    v.setUint16(12, time, true); v.setUint16(14, date, true); v.setUint32(16, crc, true); v.setUint32(20, data.length, true); v.setUint32(24, data.length, true);
    v.setUint16(28, name.length, true); v.setUint32(42, offset, true); c.set(name, 46);
    central.push(c);
    offset += head.length + data.length;
  });
  var size = central.reduce(function(n, c){ return n + c.length; }, 0), end = new Uint8Array(22), ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, size, true); ev.setUint32(16, offset, true);
  return new Blob(chunks.concat(central, [end]), {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
function x(s){ return String(s==null?'':s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function run(t, bold){ return '<w:r>'+(bold?'<w:rPr><w:b/></w:rPr>':'')+'<w:t xml:space="preserve">'+x(t)+'</w:t></w:r>'; }
function para(style, runs){ return '<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+runs+'</w:p>'; }
var STYLE = {title:'Title', meta:'Subtitle', h2:'Heading1', h3:'Heading2', small:'Small', li:'ListItem'};
function docxBlob(a, withPlan){ return docxOf(blocks(a, withPlan)); }
/* every saved use-case idea in one document, each starting a new page, with any trial plan written for it */
function docxAll(ids){
  var list = [];
  ids.map(act).filter(Boolean).forEach(function(a, i){ if(i) list.push({k:'break'}); list = list.concat(blocks(a, true)); });
  return docxOf(list);
}
function docxOf(list){
  var W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  var body = list.map(function(b){
    if(b.k==='break') return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    if(b.k==='fact') return para('', (b.label ? run(b.label+': ', true) : '')+run(b.t));
    if(b.k==='li') return para(STYLE.li, run('• '+b.t));
    return para(STYLE[b.k]||'', run(b.t));
  }).join('');
  function style(id, name, ppr, rpr, based){
    return '<w:style w:type="paragraph" w:styleId="'+id+'"'+(id==='Normal'?' w:default="1"':'')+'><w:name w:val="'+name+'"/>'+(based?'<w:basedOn w:val="Normal"/>':'')+
      (id==='Heading1'||id==='Heading2'?'<w:next w:val="Normal"/>':'')+'<w:qFormat/>'+(ppr?'<w:pPr>'+ppr+'</w:pPr>':'')+(rpr?'<w:rPr>'+rpr+'</w:rPr>':'')+'</w:style>';
  }
  var styles = head+'<w:styles '+W+'><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault>'+
    '<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+
    style('Normal','Normal','','')+
    style('Title','Title','<w:spacing w:after="60"/>','<w:b/><w:sz w:val="40"/><w:szCs w:val="40"/>',true)+
    style('Subtitle','Subtitle','<w:spacing w:after="240"/>','<w:color w:val="595959"/>',true)+
    style('Heading1','heading 1','<w:keepNext/><w:spacing w:before="280" w:after="80"/><w:outlineLvl w:val="0"/>','<w:b/><w:sz w:val="28"/><w:szCs w:val="28"/>',true)+
    style('Heading2','heading 2','<w:keepNext/><w:spacing w:before="160" w:after="60"/><w:outlineLvl w:val="1"/>','<w:b/><w:sz w:val="24"/><w:szCs w:val="24"/>',true)+
    style('ListItem','List Item','<w:ind w:left="360" w:hanging="240"/>','',true)+
    style('Small','Small','<w:spacing w:before="120"/>','<w:color w:val="595959"/><w:sz w:val="18"/><w:szCs w:val="18"/>',true)+'</w:styles>';
  return zip([
    ['[Content_Types].xml', head+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'+
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels', head+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', head+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['word/styles.xml', styles],
    ['word/document.xml', head+'<w:document '+W+'><w:body>'+body+'<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>']
  ]);
}
function fileName(a){ return (a.t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') || 'use-case-idea') + '.docx'; }
function exportDocx(id, btn){
  var a = act(id); if(!a) return;
  var plan = wantsPlan(btn);
  saveBlob(fileName(a), docxBlob(a, plan));
  status(btn, 'Downloaded “'+a.t+'” as a Word document, with its source, license, and attribution'+(plan?', and your trial plan':'')+'.');
}
function exportAll(){
  var ids = Saved.ids().filter(act); if(!ids.length) return;
  saveBlob('saved-use-case-ideas-'+stamp()+'.docx', docxAll(ids));
  say('Downloaded '+num(ids.length)+' saved use-case idea'+(ids.length===1?'':'s')+' as one Word document, each with its source, license, and attribution.');
}

/* ─────────── wiring ─────────── */
function init(){
  var cmp = document.getElementById('compareDialog'); if(cmp) S_.wireDialog(cmp);
  var input = document.getElementById('restoreFile');
  if(input) input.addEventListener('change', function(){ restoreFile(input.files && input.files[0]); input.value = ''; });
  document.addEventListener('change', function(e){
    var box = e.target && e.target.matches && e.target.matches('input[data-compare]') ? e.target : null; if(!box) return;
    var id = box.getAttribute('data-compare');
    if(box.checked){
      if(pickedIds().length >= MAX){ box.checked = false; S_.announce('Compare up to three use-case ideas at a time. Untick one to choose another.'); return; }
      if(picked.indexOf(id) < 0) picked.push(id);
    } else picked = picked.filter(function(v){ return v !== id; });
    var n = pickedIds().length, btn = document.getElementById('compareSaved'), hint = document.getElementById('compareHint');
    if(btn){ btn.setAttribute('aria-disabled', n>=2 && n<=MAX ? 'false' : 'true'); btn.textContent = 'Compare selected'+(n?' ('+n+')':''); }
    if(hint) hint.innerHTML = n>=2 ? 'Opens the selected use-case ideas side by side.' : 'Tick <strong>Compare</strong> on two or three use-case ideas to see them side by side.';
  });
}
/* called first by the page's click handler; returns true when the click was one of these controls */
function click(e){
  var t = e.target, b;
  if((b = t.closest('#compareSaved'))){ openCompare(b); return true; }
  if(t.closest('#printCompare')){ printCompare(); return true; }
  if(t.closest('#downloadSaved')){ downloadList(); return true; }
  if(t.closest('#restoreSaved')){ var input = document.getElementById('restoreFile'); if(input) input.click(); return true; }
  if(t.closest('#restoreConfirm')){ finishRestore(true); return true; }
  if(t.closest('#restoreCancel')){ finishRestore(false); return true; }
  if(t.closest('#docxSaved')){ exportAll(); return true; }
  if((b = t.closest('[data-copy-text]'))){ copyIdea(b.getAttribute('data-copy-text'), b); return true; }
  if((b = t.closest('[data-export-docx]'))){ exportDocx(b.getAttribute('data-export-docx'), b); return true; }
  if(t.closest('[data-export-jump]')){
    var dlg = document.getElementById('actDialog'), block = dlg && dlg.querySelector('.takeaway');
    if(block){
      var body = getComputedStyle(dlg).overflowY==='auto' ? dlg : dlg.querySelector('.dlg__body'), zoom = parseFloat(getComputedStyle(document.body).zoom) || 1;
      body.scrollTop += (block.getBoundingClientRect().top - body.getBoundingClientRect().top) / zoom;
      block.querySelector('button').focus({preventScroll:true});
    }
    return true;
  }
  return false;
}

window.SITE_TOOLS = {init:init, click:click, compareBarHTML:compareBarHTML, compareCheckHTML:compareCheckHTML, transferHTML:transferHTML, exportHTML:exportHTML,
  /* for tests and for the trial plan (src/js/trial-plan.js) */
  facets:facets, blocks:blocks, asText:asText, docxBlob:docxBlob, docxAll:docxAll, listFile:listFile, restoreText:restoreText, inspect:inspect, saveBlob:saveBlob, act:act, para:para, run:run, zip:zip};
})();

;
/* ── trial-plan.js ── */
/* ════════════════════════════════════════════════════════════
   PLAN A SMALL TRIAL · an optional worksheet attached to a saved use-case idea
   Five questions a reader answers for themselves, in their own words, about trying one use-case
   idea in their own situation. The Library supplies the questions and, beside them, what the
   record already says (including its route without AI, for comparison); it suggests no answers.

   A plan belongs to a saved use-case idea and is kept the way the saved list is: in this
   browser only (localStorage), never sent anywhere. Removing the idea removes its plan. Plans
   travel with a downloaded list, print after their idea, and are added to its text or Word export.
   Loaded after src/js/saved-tools.js, which it extends through window.SITE_TOOLS.
════════════════════════════════════════════════════════════ */
(function(){
"use strict";
var S_ = window.SITE, T = window.SITE_TOOLS, D = S_.D, L = S_.L, esc = S_.esc, num = S_.num, Saved = S_.Saved;
if(!T) return;
var KEY = 'lul-whatifai-plans-v1', MAXLEN = 4000;
var QUESTIONS = [
  'What am I trying to improve?',
  'What will I try, and what remains my responsibility?',
  'What preparation and checking will this require?',
  'What would indicate that it helped?',
  'When would I revise or abandon the approach?'
];

/* ─────────── storage: {id: {answers: [five strings], updated: ISO date}} ─────────── */
var mem = null, storageOK = true;
function clean(plan){
  if(!plan || !Array.isArray(plan.answers)) return null;
  var answers = QUESTIONS.map(function(_, i){ return typeof plan.answers[i]==='string' ? plan.answers[i].slice(0, MAXLEN) : ''; });
  return answers.some(function(t){ return t.trim(); }) ? {answers: answers, updated: typeof plan.updated==='string' ? plan.updated : ''} : null;
}
function read(){
  if(mem) return mem;
  mem = {};
  try {
    var v = JSON.parse(window.localStorage.getItem(KEY) || '{}');
    if(v && typeof v==='object' && !Array.isArray(v)) Object.keys(v).forEach(function(id){ var p = clean(v[id]); if(p) mem[id] = p; });
  } catch(_){ storageOK = false; }
  return mem;
}
function write(){
  try { var value = JSON.stringify(mem); if(value==='{}') window.localStorage.removeItem(KEY); else window.localStorage.setItem(KEY, value); storageOK = true; }
  catch(_){ storageOK = false; }
  return storageOK;
}
function planOf(id){ return read()[id] || null; }
function setPlan(id, answers){
  var p = clean({answers: answers, updated: new Date().toISOString()});
  if(p) read()[id] = p; else delete read()[id];
  return write();
}
/* a plan belongs to a saved idea: when an idea leaves the list, here or in another tab, its plan goes too */
function prune(ids){
  var all = read(), gone = Object.keys(all).filter(function(id){ return ids.indexOf(id) < 0; });
  if(!gone.length) return;
  gone.forEach(function(id){ delete all[id]; }); write();
}
Saved.onChange(function(ids){ prune(ids); });
/* another tab changed a plan: read it again, and show it if this worksheet is open and nothing typed here is waiting to be saved */
window.addEventListener('storage', function(e){
  if(e.key !== KEY && e.key !== null) return;
  mem = null;
  var dlg = document.getElementById('planDialog');
  if(dlg && dlg.open && openId && !timer){
    var plan = planOf(openId);
    QUESTIONS.forEach(function(_, i){ var el = document.getElementById('plan-q'+i), v = plan ? plan.answers[i] : ''; if(el && el.value !== v) el.value = v; });
    var box = document.getElementById('planStatus'); if(box) box.textContent = statusText(openId);
  }
  refreshMarks();
});

/* ─────────── what the record already says, beside the questions ─────────── */
function recordHTML(a){
  var policy = (D.pol||{})[a.pol], rows = [];
  var noTool = a.op==='none' || (!a.op && (a.cap||[]).indexOf('none_required')>=0);
  function row(label, text){ if(text) rows.push('<dt>'+esc(label)+'</dt><dd>'+esc(text)+'</dd>'); }
  row('What is produced', a.dl);
  row(a.ac==='student' ? (a.ar==='withheld' ? 'What students produce' : 'What students produce that the tool did not') : 'The judgment that stays with you', a.gate);
  row('What the output is checked against', a.chk);
  row('Cost and access', a.eq && a.eq!=='not_specified' ? S_.costLabel(a) : '');
  row('Also required', L.pc[a.pc] || '');
  row('Data', S_.sensitive(a) ? 'Involves putting '+L.sen[a.sen]+' into '+S_.dataTool(a)+'.' : '');
  row('Course AI policy it assumes', policy ? policy.pill+' — '+policy.label : '');
  row('A route without AI, for comparison', typeof a.na==='string' && a.na.trim() ? a.na : noTool ? 'This use-case idea runs without any AI tool.' :
    a.op==='optional' ? 'The use-case idea as described is complete without an AI tool; the AI step it mentions is optional.' : 'The record describes no route without AI.');
  return '<details class="plan__record"><summary>What this use-case idea’s record says</summary><dl class="facts">'+rows.join('')+'</dl>'+
    '<p class="meta-line">Quoted from the record for reference. <a href="#" data-open="'+esc(a.id)+'">View the full details</a>.</p></details>';
}
function answered(plan){ return plan ? plan.answers.filter(function(t){ return t.trim(); }).length : 0; }
function when(plan){
  if(!plan || !plan.updated) return '';
  var d = new Date(plan.updated); if(isNaN(d)) return '';
  return d.toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric'});
}
function statusText(id){
  var plan = planOf(id);
  if(!storageOK) return 'Browser storage is unavailable, so this plan is not being kept. Print it or copy your answers before you leave the page.';
  if(!plan) return 'Nothing written yet. Whatever you write is kept in this browser only and is not sent anywhere.';
  return 'Kept in this browser only'+(when(plan) ? ' (last changed '+when(plan)+')' : '')+'. Not sent anywhere.';
}

/* ─────────── the worksheet ─────────── */
var openId = null, timer = null;
function openPlan(id, opener){
  var a = T.act(id); if(!a) return;
  var dlg = document.getElementById('planDialog'); if(!dlg) return;
  var note = '';
  if(!Saved.has(a.id)){ Saved.add(a.id); note = '<p class="note">This use-case idea was added to your saved list, because a plan is kept with a saved use-case idea.</p>'; }
  openId = a.id;
  var plan = planOf(a.id);
  var h = '<p class="plan__for">For <strong>'+esc(a.t)+'</strong></p>'+note+
    '<p class="plan__intro">An optional worksheet for thinking through a small trial of this use-case idea in your own situation. Answer any of the questions, in any order, or none. '+
    'Your answers are saved as you type.</p>'+recordHTML(a)+'<form class="plan__form" id="planForm" novalidate>';
  QUESTIONS.forEach(function(q, i){
    h += '<div class="plan__q"><label for="plan-q'+i+'"><span class="plan__n" aria-hidden="true">'+(i+1)+'</span> '+esc(q)+'</label>'+
      '<textarea id="plan-q'+i+'" name="q'+i+'" rows="4" maxlength="'+MAXLEN+'" data-plan-answer="'+i+'">'+esc(plan ? plan.answers[i] : '')+'</textarea></div>';
  });
  h += '</form><p class="plan__status" id="planStatus">'+esc(statusText(a.id))+'</p>'+
    '<div class="confirm" id="planConfirm" hidden><p>Clear everything written in this plan?</p>'+
    '<button type="button" class="btn btn--sm" id="planClearYes">Clear it</button> <button type="button" class="btn btn--sm btn--quiet" id="planClearNo">Keep it</button></div>';
  document.getElementById('planBody').innerHTML = h;
  dlg.setAttribute('data-act', a.id);
  S_.openDialog(dlg, opener);
}
function answersNow(){
  return QUESTIONS.map(function(_, i){ var t = document.getElementById('plan-q'+i); return t ? t.value : ''; });
}
function save(){
  clearTimeout(timer); timer = null;
  if(!openId || !document.getElementById('plan-q0')) return;
  setPlan(openId, answersNow());
  var box = document.getElementById('planStatus'); if(box) box.textContent = statusText(openId);
  refreshMarks();
}
/* the saved drawer and an open idea show whether a plan exists */
function label(id){ var n = answered(planOf(id)); return n ? 'Edit trial plan' : 'Plan a small trial'; }
function refreshMarks(){
  [].forEach.call(document.querySelectorAll('[data-plan]'), function(b){
    var id = b.getAttribute('data-plan'), t = b.querySelector('.plan-btn__t'); if(t) t.textContent = label(id);
  });
  /* the choice to include a plan in a copy or an export appears once there is a plan */
  [].forEach.call(document.querySelectorAll('[data-plan-opt]'), function(l){
    var has = answered(planOf(l.getAttribute('data-plan-opt'))) > 0;
    if(!has){ var c = l.querySelector('input'); if(c) c.checked = false; }
    l.hidden = !has;
  });
}
function itemActionsHTML(a){
  return '<button type="button" class="btn btn--sm" data-plan="'+esc(a.id)+'"><span class="plan-btn__t">'+label(a.id)+'</span><span class="sr-only"> for '+esc(a.t)+'</span></button>';
}
function ctaHTML(a){
  return '<section class="trialcta no-print" aria-labelledby="trialTitle"><h3 id="trialTitle">Plan a small trial</h3>'+
    '<p>An optional worksheet: five questions to answer for yourself about trying this use-case idea in your own situation, with what the record says, including its route without AI, alongside for comparison. '+
    'A plan is kept with a saved use-case idea, in this browser only.</p>'+
    '<button type="button" class="btn btn--sm" data-plan="'+esc(a.id)+'"><span class="plan-btn__t">'+label(a.id)+'</span></button></section>';
}

/* ─────────── a plan on paper, in a downloaded list, and in an export ─────────── */
function planHTML(a, heading){
  var plan = planOf(a.id); if(!answered(plan)) return '';
  return '<section class="pr-plan"><h3>'+(heading || 'Your plan for a small trial')+'</h3>'+
    (when(plan) ? '<p class="meta-line">Your own notes, last changed '+esc(when(plan))+'. Not part of the use-case idea’s record.</p>' : '')+
    QUESTIONS.map(function(q, i){ return plan.answers[i].trim() ? '<h4>'+esc(q)+'</h4>'+plan.answers[i].trim().split(/\n+/).map(function(t){ return '<p>'+esc(t)+'</p>'; }).join('') : ''; }).join('')+'</section>';
}
function planBlocks(a){
  var plan = planOf(a.id); if(!answered(plan)) return [];
  var out = [{k:'h2', t:'Your plan for a small trial'}, {k:'small', t:'Your own notes'+(when(plan) ? ', last changed '+when(plan) : '')+'. Not part of the use-case idea’s record.'}];
  QUESTIONS.forEach(function(q, i){
    if(!plan.answers[i].trim()) return;
    out.push({k:'h3', t:q});
    plan.answers[i].trim().split(/\n+/).forEach(function(t){ out.push({k:'p', t:t.replace(/\s+/g, ' ').trim()}); });
  });
  return out;
}
function printPlan(){
  save();
  var a = T.act(openId); if(!a) return;
  var today = new Date().toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric'});
  var plan = planHTML(a, 'Your answers') || '<section class="pr-plan"><h3>Your answers</h3>'+QUESTIONS.map(function(q){ return '<h4>'+esc(q)+'</h4><p class="pr-blank">&nbsp;</p>'; }).join('')+'</section>';
  S_.printHTML('<h1>Plan for a small trial</h1><div class="pr-sub">'+esc(a.t)+' · '+S_.toolName()+' · Lewis University Library · printed '+esc(today)+'</div>'+
    plan+'<article><div class="kicker">The use-case idea</div><h2>'+esc(a.t)+'</h2>'+S_.detailHTML(a, {print:true, brief:true})+'</article>'+S_.printFooterHTML());
}
function fileExtra(){
  var all = read(), ids = Saved.ids(), out = {};
  Object.keys(all).forEach(function(id){ if(ids.indexOf(id) >= 0) out[id] = all[id]; });
  return Object.keys(out).length ? {plans: out} : null;
}
/* a plan in the file fills only the questions left empty here, so nothing written in this browser is overwritten */
function fileRestore(data){
  var plans = data && data.plans; if(!plans || typeof plans!=='object' || Array.isArray(plans)) return '';
  var added = 0, kept = 0;
  Object.keys(plans).slice(0, 2000).forEach(function(key){
    var a = T.act(key), incoming = clean(plans[key]); if(!a || !incoming || !Saved.has(a.id)) return;
    var mine = planOf(a.id), answers = QUESTIONS.map(function(_, i){ return mine && mine.answers[i].trim() ? mine.answers[i] : incoming.answers[i]; });
    if(mine && QUESTIONS.some(function(_, i){ return mine.answers[i].trim() && incoming.answers[i].trim() && mine.answers[i] !== incoming.answers[i]; })) kept++;
    if(!mine || answers.join('\u0000') !== mine.answers.join('\u0000')){ read()[a.id] = {answers: answers, updated: mine ? new Date().toISOString() : incoming.updated}; added++; }
  });
  if(added) write();
  return (added ? num(added)+' trial plan'+(added===1?' was':'s were')+' restored. ' : '')+
    (kept ? 'Where '+(kept===1?'a plan':'plans')+' in this browser already had an answer, that answer was kept.' : '');
}

/* ─────────── wiring ─────────── */
var baseInit = T.init, baseClick = T.click, baseExport = T.exportHTML;
T.init = function(){
  baseInit();
  var dlg = document.getElementById('planDialog'); if(!dlg) return;
  S_.wireDialog(dlg);
  dlg.addEventListener('close', save);
  prune(Saved.ids());
  document.addEventListener('input', function(e){
    if(!e.target || !e.target.matches || !e.target.matches('textarea[data-plan-answer]')) return;
    clearTimeout(timer); timer = setTimeout(save, 400);
  });
  /* answers typed just before leaving the page are still kept */
  window.addEventListener('pagehide', function(){ if(timer) save(); });
};
T.click = function(e){
  var t = e.target, b;
  if((b = t.closest('[data-plan]'))){ openPlan(b.getAttribute('data-plan'), b); return true; }
  if(t.closest('#printPlan')){ printPlan(); return true; }
  if(t.closest('#clearPlan')){ var c = document.getElementById('planConfirm'); if(c){ c.hidden = false; document.getElementById('planClearYes').focus(); } return true; }
  if(t.closest('#planClearNo')){ document.getElementById('planConfirm').hidden = true; document.getElementById('clearPlan').focus(); return true; }
  if(t.closest('#planClearYes')){
    QUESTIONS.forEach(function(_, i){ var el = document.getElementById('plan-q'+i); if(el) el.value = ''; });
    save(); document.getElementById('planConfirm').hidden = true; S_.announce('This trial plan was cleared.'); document.getElementById('plan-q0').focus(); return true;
  }
  /* removing a saved idea removes its plan: ask first when there is something written */
  if((b = t.closest('[data-unsave]')) && answered(planOf(b.getAttribute('data-unsave'))) && !b.hasAttribute('data-unsave-sure')){
    var item = b.closest('.saved-item'), id = b.getAttribute('data-unsave');
    if(item && !item.querySelector('.confirm')){
      var box = document.createElement('div'); box.className = 'confirm';
      box.innerHTML = '<p>Remove this use-case idea and the trial plan written for it?</p>'+
        '<button type="button" class="btn btn--sm" data-unsave="'+esc(id)+'" data-unsave-sure>Remove both</button> <button type="button" class="btn btn--sm btn--quiet" data-unsave-keep>Keep them</button>';
      item.appendChild(box); box.querySelector('button').focus();
    }
    return true;
  }
  if((b = t.closest('[data-unsave-keep]'))){ var it = b.closest('.saved-item'), box2 = b.closest('.confirm'); if(box2) box2.parentNode.removeChild(box2); var back = it && it.querySelector('[data-unsave]'); if(back) back.focus(); return true; }
  return baseClick(e);
};
T.exportHTML = function(a){ return baseExport(a) + ctaHTML(a); };
T.itemActionsHTML = itemActionsHTML;
T.clearNote = function(){ var n = Object.keys(read()).length; return n ? ' '+(n===1 ? 'The trial plan written for one of them is' : 'The '+num(n)+' trial plans written for them are')+' removed too.' : ''; };
T.printExtra = function(a){ return planHTML(a); };
T.planBlocks = planBlocks;
T.fileExtra = fileExtra;
T.fileRestore = fileRestore;
/* how many plans in a file belong to use-case ideas the file would leave saved (ids: the file's ideas still in the collection) */
T.fileCount = function(data, ids){
  var plans = data && data.plans; if(!plans || typeof plans!=='object' || Array.isArray(plans)) return 0;
  return Object.keys(plans).slice(0, 3000).filter(function(key){ var a = T.act(key); return a && ids.indexOf(a.id) >= 0 && clean(plans[key]); }).length;
};
T.plans = {of: planOf, has: function(id){ return answered(planOf(id)) > 0; }, questions: QUESTIONS};
})();

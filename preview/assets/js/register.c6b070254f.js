/* ── register-type-examples.js ── */
/* Editorial examples for the platform-neutral type guide.
 * Each link is the official source used to check the described capability.
 * Kept separate from the fingerprinted corpus release in data/. */
window.REGISTER_TYPE_EXAMPLES = {
  "checked": "2026-10-28",
  "checkedLabel": "October 28, 2026",
  "types": {
    "conversational": [
      [
        "ChatGPT",
        "Drafts, explains, and works through ideas in conversation.",
        "https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview"
      ],
      [
        "Claude",
        "Discusses questions and helps develop or revise writing.",
        "https://claude.com/product/overview"
      ],
      [
        "Gemini",
        "Brainstorms, explains concepts, and responds to follow-up questions.",
        "https://support.google.com/gemini/answer/13275745?hl=en"
      ]
    ],
    "grounded": [
      [
        "Gemini Notebook",
        "Explores your sources and links answers to supporting passages.",
        "https://support.google.com/gemininotebook/answer/16179559?hl=en"
      ],
      [
        "Adobe Acrobat AI Assistant",
        "Answers questions about documents with source citations.",
        "https://www.adobe.com/acrobat/generative-ai-pdf.html"
      ],
      [
        "Claude Projects",
        "Uses an uploaded collection of documents as shared context.",
        "https://support.claude.com/en/articles/9517075-what-are-projects"
      ]
    ],
    "search": [
      [
        "Perplexity",
        "Searches the web and synthesizes answers with linked sources.",
        "https://www.perplexity.ai/help-center/en/articles/10352895-how-does-perplexity-work"
      ],
      [
        "Elicit",
        "Finds research papers and extracts data into tables and reports.",
        "https://elicit.com/"
      ],
      [
        "Consensus",
        "Searches scholarly literature and summarizes findings across papers.",
        "https://help.consensus.app/en/articles/9922673-how-consensus-works"
      ]
    ],
    "multimodal": [
      [
        "ChatGPT · image input",
        "Discusses uploaded photographs, diagrams, screenshots, and charts.",
        "https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview"
      ],
      [
        "Claude · image analysis",
        "Reads and analyzes images supplied alongside your questions.",
        "https://support.claude.com/en/articles/9002504-can-claude-produce-images"
      ],
      [
        "Gemini · file analysis",
        "Answers questions about uploaded photos and documents.",
        "https://support.google.com/gemini/answer/14903178?hl=en"
      ]
    ],
    "image": [
      [
        "Adobe Firefly",
        "Generates and edits images from text prompts.",
        "https://www.adobe.com/products/firefly.html"
      ],
      [
        "Midjourney",
        "Creates images from text and optional visual references.",
        "https://docs.midjourney.com/hc/en-us/articles/33329261836941-Getting-Started-Guide"
      ],
      [
        "ChatGPT · image generation",
        "Creates and edits images through conversational instructions.",
        "https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview"
      ]
    ],
    "video": [
      [
        "Runway",
        "Generates video clips with AI video models.",
        "https://runway.com/"
      ],
      [
        "Google Flow",
        "Builds video from text prompts, images, and reference footage.",
        "https://support.google.com/flow/answer/16353334?hl=en"
      ],
      [
        "Synthesia",
        "Turns scripts into videos featuring synthetic presenters.",
        "https://www.synthesia.io/"
      ]
    ],
    "audio": [
      [
        "Otter.ai",
        "Transcribes speech and organizes meeting or interview notes.",
        "https://otter.ai/"
      ],
      [
        "ElevenLabs",
        "Converts written text into synthetic speech and narration.",
        "https://elevenlabs.io/text-to-speech"
      ],
      [
        "Suno",
        "Generates songs and instrumental music from prompts.",
        "https://suno.com/"
      ]
    ],
    "code": [
      [
        "GitHub Copilot",
        "Suggests code and assists with programming tasks.",
        "https://github.com/features/copilot"
      ],
      [
        "Cursor",
        "Helps write and revise code within a development workspace.",
        "https://cursor.com/"
      ],
      [
        "ChatGPT · data analysis",
        "Works with uploaded datasets to produce analyses and charts.",
        "https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview"
      ]
    ],
    "agentic": [
      [
        "Claude · connected tasks",
        "Carries out multi-step work across connected files and apps.",
        "https://claude.com/product/overview"
      ],
      [
        "AI by Zapier",
        "Uses connected apps and organizational information to perform tasks.",
        "https://help.zapier.com/hc/en-us/articles/45863491098893-Add-tools-to-your-AI-by-Zapier-step"
      ],
      [
        "Microsoft Copilot Studio",
        "Builds agents that carry out connected organizational workflows.",
        "https://www.microsoft.com/en-us/copilot/products/copilot-studio"
      ]
    ],
    "institutional": [
      [
        "ChatGPT Edu",
        "Provides a university-managed ChatGPT environment and controls.",
        "https://chatgpt.com/business/education/"
      ],
      [
        "Claude for higher education",
        "Provides university-wide Claude plans for students, faculty, and staff.",
        "https://claude.com/solutions/education"
      ],
      [
        "Open WebUI · self-hosted",
        "Provides an interface for locally hosted or connected AI models.",
        "https://docs.openwebui.com/"
      ]
    ],
    "discipline": [
      [
        "AlphaFold",
        "Predicts molecular structures for biological research.",
        "https://deepmind.google/science/alphafold/"
      ],
      [
        "Cellpose",
        "Identifies and separates cells in microscopy images.",
        "https://cellpose.readthedocs.io/en/latest/"
      ],
      [
        "ilastik",
        "Learns from labeled examples to classify and segment research images.",
        "https://www.ilastik.org/"
      ]
    ]
  }
};

;
/* ── register-source-tasks.js ── */
/* Starting points for "Browse by faculty task" in The Register's Sources catalog.
 *
 * Each entry names a task a faculty member would recognize and the Register filters that stand for it.
 * Choosing a task lists the works cited by the use-case ideas those filters return, and links to that
 * same filtered list of use-case ideas, so the two always agree.
 *
 *   key    appears in the address (#sources?task=<key>); keep it stable once published
 *   label  the task, as a reader would say it
 *   match  Register filters, all of which must hold: focus, task, theme, move, role, cap, op
 *          (the same names and values as the address of a filtered list, #activities?task=feedback&…)
 *
 * To add, remove, or reword a starting point, edit this list; nothing else needs to change.
 * tests/sources-catalog.test.js checks that every rule uses values the published collection has and
 * returns at least one use-case idea and one work.
 * Kept separate from the fingerprinted corpus release in data/. */
window.REGISTER_SOURCE_TASKS = [
  {
    "key": "feedback-on-writing",
    "label": "Giving feedback on writing",
    "match": {"task": "feedback", "theme": "AI in the Writing Process: Invention, Feedback and Revision"}
  },
  {
    "key": "verifying-ai-output",
    "label": "Verifying AI output",
    "match": {"theme": "Verifying AI Output: Facts, Sources and Fabrication"}
  },
  {
    "key": "research-protocol",
    "label": "Designing a research protocol",
    "match": {"task": "design", "theme": "Research Methods and Scholarly Information Workflows"}
  },
  {
    "key": "assessments",
    "label": "Designing assessments and rubrics",
    "match": {"focus": "teaching", "task": "assessment"}
  },
  {
    "key": "course-ai-policy",
    "label": "Writing a course AI policy",
    "match": {"theme": "Academic Integrity, Authorship and Course AI Policy"}
  },
  {
    "key": "literature-review",
    "label": "Working through a literature review",
    "match": {"task": "litreview"}
  },
  {
    "key": "qualitative-analysis",
    "label": "Analyzing qualitative data",
    "match": {"task": "qualitative"}
  },
  {
    "key": "committee-work",
    "label": "Committee and program work",
    "match": {"focus": "admin"}
  }
];

;
/* ── register.js ── */
/* ════════════════════════════════════════════════════════════
   THE REGISTER · the published collection
   Sections: activities (search + filters), types of AI systems, course AI
   policies, and sources, with a How to use dialog. Routing is by hash so every view has an
   address: #activities, #ai-types, #policies, #sources, #about,
   #act=<id> (opens an activity), #src=<id> (a source),
   #activities?cap=text_chat&pol=open (a filtered list),
   #sources?task=verifying-ai-output&page=2 (a view of the source catalog).
════════════════════════════════════════════════════════════ */
(function(){
"use strict";
document.documentElement.classList.add('js');
var S_ = window.SITE, D = S_.D, A = S_.A, IN = S_.IN, L = S_.L, esc = S_.esc, icon = S_.icon;
var NO_TOOL = A.filter(function(a){ return a.op==='none'; }).length;   /* use-case ideas in which no one operates an AI tool */
var R = window.SITE_DATA.register;   /* fetched by boot.js from data/register.<hash>.json */
/* History: an activity opened from the page gets its own history entry (#act=…), so Back closes it and
   the address it came from, filters included, comes back; one opened from inside another replaces it. */
var actPushed = false;
S_.init({page:'register', onOpen:function(id, wasOpen, byUser){
  var h = '#act='+encodeURIComponent(id);
  if(location.hash === h) return;
  try {
    if(byUser && !wasOpen){ history.pushState({reg:1, base:base}, '', h); actPushed = true; }
    else history.replaceState({reg:1, base:base}, '', h);
  } catch(_){}
  routed = location.hash;
}});

var SECTIONS = ['activities','ai-types','policies','sources'];
var TITLES = {activities:'Use-case ideas', 'ai-types':'Types of AI systems', policies:'Course AI policies', sources:'Sources'};
/* addresses from earlier editions land somewhere sensible rather than nowhere */
var OLD = {platforms:'ai-types', tools:'ai-types', spectrum:'policies', provenance:'sources', biblio:'sources',
           method:'about', held:'about', crosswalk:'about', collection:'activities'};
var current = 'activities';
var routed = null;          /* the address the page currently shows */
var base = '#activities';   /* the address of the view under an open activity */

/* ═════════════ activities ═════════════ */
function blankF(sort){ return {q:'', set:'', focus:'', task:'', theme:'', disc:'', cap:'', pol:'', role:'', move:'', op:'', cost:false, noai:false, nostudent:false, open:false, type:'', sort:sort||'az'}; }
var F = blankF();
var PAGE = 24, shown = PAGE;
var TYPE_IDS = {};
R.types.types.forEach(function(t){ if(t.ids && t.ids.length) TYPE_IDS[t.key] = {name:t.name, ids:t.ids}; });

function opt(v, label, sel){ return '<option value="'+esc(v)+'"'+(sel===v?' selected':'')+'>'+esc(label)+'</option>'; }
function selectField(id, label, key, options){
  return '<div class="field"><label for="'+id+'">'+esc(label)+'</label><select class="select" id="'+id+'" data-f="'+key+'">'+
    opt('', 'Any', F[key]) + options.map(function(o){ return opt(o[0], o[1], F[key]); }).join('') + '</select></div>';
}
/* the licensed collection has no set; each of the two sets written for the collection is its own value */
var LICENSED_SET = 'licensed';
function setOf(a){ return a.tier || LICENSED_SET; }
function setLabel(v){ return v===LICENSED_SET ? 'Adapted from published activities' : ((S_.TIER[v]||{}).label || v); }
function counted(list, key){
  var c = {}; A.forEach(function(a){ var v = key==='set' ? setOf(a) : a[key]; (Array.isArray(v)?v:[v]).forEach(function(x){ if(x) c[x]=(c[x]||0)+1; }); });
  return list.filter(function(o){ return c[o[0]]; }).map(function(o){ return [o[0], o[1]+' ('+c[o[0]]+')']; });
}
function filtersHTML(){
  var focus = [['teaching',L.focus.teaching],['research_own',L.focus.research_own],['admin',L.focus.admin]];
  var themes = (D.families||[]).map(function(f){ return [f[0], S_.familyLabel(f[0])]; });
  var caps = Object.keys(L.cap).map(function(k){ return [k, L.cap[k]]; });
  var pols = Object.keys(D.pol||{}).map(function(k){ return [k, D.pol[k].pill+' — '+D.pol[k].label]; });
  var roles = Object.keys(L.role).map(function(k){ return [k, L.role[k]]; });
  var moves = Object.keys(L.move).map(function(k){ return [k, L.move[k]]; });
  var ops = (D.operators||[]).map(function(o){ return [o[0], o[1]]; });
  var sets = [[LICENSED_SET, setLabel(LICENSED_SET)]].concat((D.tiers||[]).map(function(t){ return [t[0], t[1]+', not yet tried']; }));
  var h = '<h3 id="filtersTitle">Filter use-case ideas</h3>';
  if(sets.length > 1) h += selectField('f-set','Where it comes from','set', counted(sets,'set'));
  h += selectField('f-focus','Area of work','focus', counted(focus,'focus'));
  h += selectField('f-task','Task','task', counted(IN.task,'task'));
  h += selectField('f-theme','Theme','theme', counted(themes,'f'));
  h += selectField('f-disc','Discipline','disc', counted(IN.disc,'disc'));
  h += selectField('f-cap','Kind of AI tool','cap', counted(caps,'cap'));
  h += selectField('f-pol','Course AI policy it assumes','pol', counted(pols,'pol'));
  h += '<fieldset class="field field--bare"><legend class="label">Requirements</legend>'+
    '<label class="check"><input type="checkbox" data-fc="cost"'+(F.cost?' checked':'')+'> Nothing anyone has to pay for</label>'+
    '<label class="check"><input type="checkbox" data-fc="noai"'+(F.noai?' checked':'')+'> Students use no AI tool</label>'+
    '<label class="check"><input type="checkbox" data-fc="nostudent"'+(F.nostudent?' checked':'')+'> Nothing students wrote goes into a tool</label>'+
    '<label class="check"><input type="checkbox" data-fc="open"'+(F.open?' checked':'')+'> Source items open to adapt</label></fieldset>';
  h += '<details'+((F.role||F.move||F.op)?' open':'')+'><summary>How the AI and people divide the work</summary>'+
    selectField('f-op','Who uses an AI tool','op', counted(ops,'op'))+
    selectField('f-role','What the AI does','role', counted(roles,'ar'))+
    selectField('f-move','What people do','move', counted(moves,'hm'))+'</details>';
  h += '<button type="button" class="btn btn--sm" id="resetFilters">Clear all filters</button>';
  return h;
}
/* Search treats keyboard and typographic quotes alike without changing displayed text. */
function searchText(s){
  return String(s || '').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
}
/* matchesWith tests a use-case idea against any set of filter choices: the reader's (matches), or the ones that
   define a faculty task in the source catalog, so a task's works and its filtered list of ideas cannot disagree */
function matches(a){ return matchesWith(a, F); }
function matchesWith(a, F){
  if(F.set && setOf(a)!==F.set) return false;
  if(F.focus && a.focus!==F.focus) return false;
  if(F.task && a.task.indexOf(F.task)<0) return false;
  if(F.theme && a.f!==F.theme) return false;
  if(F.disc && a.disc!==F.disc) return false;
  if(F.cap && a.cap.indexOf(F.cap)<0) return false;
  if(F.pol && a.pol!==F.pol) return false;
  if(F.role && a.ar!==F.role) return false;
  if(F.move && a.hm!==F.move) return false;
  /* the same test as What If AI's "Nothing anyone has to pay for": a source item that needs a purchase,
     membership, subscription, or permission first is never confirmed free */
  if(F.cost && FINDER_MATCH.requirement(a,'nopaid')!=='confirmed') return false;
  if(F.op && a.op!==F.op) return false;
  if(F.noai && S_.noToolForStudents(a)!=='confirmed') return false;
  if(F.nostudent && FINDER_MATCH.requirement(a,'nostudent')!=='confirmed') return false;
  if(F.open && a.sa) return false;
  if(F.type && TYPE_IDS[F.type] && TYPE_IDS[F.type].ids.indexOf(a.id)<0) return false;
  if(F.q){
    var hay = searchText(a.t+' '+a.sum+' '+(a.cit||'')+' '+(a.cr||'')+' '+(a.fld||'')+' '+(a.f||'')+' '+S_.familyLabel(a.f||'')+' '+a.id+' '+(a.al||[]).join(' '));
    var words = searchText(F.q).split(/\s+/).filter(Boolean);
    for(var i=0;i<words.length;i++) if(hay.indexOf(words[i])<0) return false;
  }
  return true;
}
function filtered(){
  var list = A.filter(matches);
  if(F.sort==='theme') list.sort(function(x,y){ return S_.kickerOf(x).localeCompare(S_.kickerOf(y)) || x.t.localeCompare(y.t); });
  else list.sort(function(x,y){ return x.t.localeCompare(y.t); });
  return list;
}
function chipLabel(k){
  var v = F[k];
  switch(k){
    case 'q': return 'Search: “'+v+'”';
    case 'set': return setLabel(v);
    case 'focus': return L.focus[v];
    case 'task': return S_.taskLabel(v);
    case 'theme': return S_.familyLabel(v);
    case 'disc': return S_.discLabel(v);
    case 'cap': return L.cap[v];
    case 'pol': return (D.pol[v]||{}).pill;
    case 'role': return L.role[v];
    case 'move': return L.move[v];
    case 'op': return 'Who uses an AI tool: '+S_.operatorLabel(v);
    case 'cost': return 'Nothing anyone has to pay for';
    case 'noai': return 'Students use no AI tool';
    case 'nostudent': return 'Nothing students wrote goes into a tool';
    case 'open': return 'Source items open to adapt';
    case 'type': return (TYPE_IDS[v]||{}).name;
  }
  return v;
}
function worksMatching(q){
  if(!q) return [];
  var words = searchText(q).split(/\s+/).filter(Boolean);
  return R.works.filter(function(w){
    var hay = searchText(w.cit+' '+w.t+' '+w.a+' '+w.y+' '+w.id);
    return words.every(function(x){ return hay.indexOf(x)>=0; });
  });
}
/* With "Students use no AI tool" on, an idea whose main design has students (or unnamed people) operating AI
   qualifies only through its stated route without AI. Say so on the card, as What If AI does. */
function firstSentence(t){ var m=/^[\s\S]*?[.!?](?=\s|$)/.exec(String(t||'').trim()); return m?m[0]:String(t||'').trim(); }
function cardWithNote(a){
  var html = S_.cardHTML(a,{h:3});
  if(F.noai && a.na && ['faculty_or_staff','optional','none'].indexOf(a.op)<0)
    html = html.replace('<div class="acard__foot','<div class="match-note"><p><strong>Qualifies through its route without AI:</strong> '+esc(firstSentence(a.na))+'</p></div><div class="acard__foot');
  return html;
}
function resultsHTML(){
  var list = filtered();
  var keys = ['q','set','focus','task','theme','disc','cap','pol','role','move','op','cost','noai','nostudent','open','type'].filter(function(k){ return F[k]; });
  var h = '';
  if(keys.length) h += '<ul class="activechips" aria-label="Active filters">'+keys.map(function(k){
    return '<li><button type="button" class="fchip" data-clear="'+k+'">'+esc(chipLabel(k))+' <span class="x" aria-hidden="true">✕</span><span class="sr-only"> — remove this filter</span></button></li>'; }).join('')+'</ul>';
  var ws = worksMatching(F.q);
  /* a count answers the reader's own search or filters; the unfiltered list says only how far it has been opened */
  h += '<p class="countline" id="actCount">'+(keys.length
      ? 'Showing <strong>'+S_.num(Math.min(shown, list.length))+'</strong> of <strong>'+S_.num(list.length)+'</strong> '+(list.length===1?'use-case idea':'use-case ideas')+' matching your filters.'
      : (list.length > shown ? 'Showing the first <strong>'+S_.num(shown)+'</strong> use-case ideas.' : 'Showing every use-case idea.'))+
    (ws.length ? ' <a href="#sources" data-goto-sources>'+S_.num(ws.length)+' source'+(ws.length===1?' also matches':'s also match')+' your search</a>.' : '')+'</p>';
  h += '<p class="print-note">This printout lists summaries only. Each use-case idea’s source, license, and attribution are in its full details. To keep them, print an idea from its details, or save ideas and print them from Saved use-case ideas.</p>';
  if(!list.length){
    return h + '<div class="empty"><strong>No use-case ideas match these filters</strong><p>Try removing a filter, or use What If AI to describe what you are working on.</p>'+
      '<button type="button" class="btn" id="resetFilters2">Clear all filters</button></div>';
  }
  h += '<div class="cards">'+list.slice(0, shown).map(cardWithNote).join('')+'</div>';
  if(list.length > shown) h += '<div class="more"><button type="button" class="btn" id="moreActs">Show '+Math.min(PAGE, list.length-shown)+' more</button></div>';
  return h;
}
function drawActivities(){
  var sec = document.getElementById('activities');
  sec.innerHTML = '<div class="sec-head"><div class="sec-eyebrow">The collection</div><h2 id="h-activities" tabindex="-1">Use-case ideas</h2>'+
    '<p>Every use-case idea in the collection. Each one lists what to consider before using it. '+
    'Filter by the kind of work, the kind of AI tool, or the course AI policy a use-case idea assumes; open any use-case idea for the full description, or save it to print later.</p>'+
    (NO_TOOL ? '<p class="quickview">'+icon('i-robot-off')+'<span>Not planning for anyone to use an AI tool? <a href="#activities?op=none">See the use-case ideas in which no one uses one</a>.</span></p>' : '')+'</div>'+
    '<div class="catalog"><div><button type="button" class="btn btn--sm filters-toggle" id="filtersToggle" aria-expanded="false" aria-controls="filters">Show filters</button>'+
    '<aside class="filters is-collapsed" aria-labelledby="filtersTitle" id="filters">'+filtersHTML()+'</aside></div>'+
    '<div><div class="toolbar"><div class="field"><label for="f-sort">Sort by</label><select class="select" id="f-sort" data-f="sort">'+
      opt('az','Title (A–Z)',F.sort)+opt('theme','Theme',F.sort)+'</select></div>'+
      '<a class="btn btn--sm" href="what-if-ai.html">'+icon('i-bulb')+' Not sure where to start? Try What If AI</a></div>'+
    '<div id="actResults" aria-live="off">'+resultsHTML()+'</div></div></div>';
}
var countTimer = null;
/* the filtered list's own address: #activities?cap=text_chat&pol=open */
function filterHash(){ return hashOf(F); }
function hashOf(F){
  var q = [];
  Object.keys(F).forEach(function(k){
    var v = F[k];
    if(k==='sort' ? v!=='az' : (typeof v==='boolean' ? v : !!v)) q.push(encodeURIComponent(k)+'='+(typeof v==='boolean' ? '1' : encodeURIComponent(v)));
  });
  return '#activities' + (q.length ? '?'+q.join('&') : '');
}
function recordFilters(){
  var h = filterHash(); base = h;
  if(current!=='activities' || /^#act=/.test(location.hash) || location.hash===h) { routed = location.hash; return; }
  try { history.replaceState({reg:1}, '', h); } catch(_){}
  routed = location.hash;
}
function refreshResults(announceIt){
  document.getElementById('actResults').innerHTML = resultsHTML();
  recordFilters();
  if(announceIt){
    clearTimeout(countTimer);
    countTimer = setTimeout(function(){ var c=document.getElementById('actCount'); if(c) S_.announce(c.textContent); }, 350);
  }
}
function syncFilterControls(){
  [].forEach.call(document.querySelectorAll('#activities [data-f]'), function(s){ s.value = F[s.getAttribute('data-f')]; });
  [].forEach.call(document.querySelectorAll('#activities [data-fc]'), function(c){ c.checked = !!F[c.getAttribute('data-fc')]; });
  var gq = document.getElementById('gq'); if(gq && gq.value !== F.q) gq.value = F.q;
}
function resetF(){ F = blankF(F.sort); }

/* ═════════════ types of AI systems ═════════════ */
/* Compact type cards share one modal; the page grid stays in place. */
function typeCitations(refs){
  return (refs || []).map(function(id){
    var s = R.types.sources.filter(function(x){return x.id===id;})[0];
    return S_.externalLink(s.url,'['+id+']',' class="type-cite" aria-label="Source '+id+': '+esc(s.cite || s.title)+' (opens in a new tab)"');
  }).join('');
}
function typeParagraph(p){return '<p>'+esc(p.text)+typeCitations(p.refs)+'</p>';}
function typeReferences(ids){
  return '<ol class="type-sources">'+R.types.sources.filter(function(s){return !ids || ids.indexOf(s.id)!==-1;}).map(function(s){
    // A reference shows its citation and nothing else. Publication types and consulted sections stay in
    // content/ai-type-guide.json and the research ledger.
    return '<li value="'+s.id+'">'+S_.externalLink(s.url,esc(s.title)+'<span class="sr-only"> (opens in a new tab)</span>')+'</li>';
  }).join('')+'</ol>';
}
var typeDialog = document.getElementById('aiTypeDialog');
/* Each capability or system entry is a five-slide carousel in the walkthroughs' style: the four explanation
   fields, then References. It never advances by itself; the last slide's Next returns to the types. */
var TYPE_SLIDES = [['What it does','does'],['Inputs and outputs','io'],['Illustrative faculty use','why'],['Limits and open questions','limits']];
var typeSlide = 0;
function typeSlideTo(i){
  var slides = [].slice.call(typeDialog.querySelectorAll('[data-type-slide]'));
  if(!slides.length || i<0 || i>=slides.length) return;
  /* A citation can own focus when an arrow key changes the slide. Move that focus
     into the incoming slide before hiding the old one; footer controls keep focus. */
  var activeSlide = document.activeElement.closest('[data-type-slide]');
  var transferFocus = activeSlide && activeSlide!==slides[i];
  slides[i].hidden = false;
  if(transferFocus) slides[i].focus({preventScroll:true});
  typeSlide = i;
  slides.forEach(function(sl, n){ sl.hidden = n!==i; });
  document.getElementById('typePos').textContent = (i+1)+' of '+slides.length;
  document.getElementById('typePrev').setAttribute('aria-disabled', String(i===0));
  document.getElementById('typeNext').querySelector('.tour__nextlabel').textContent = i===slides.length-1 ? 'Back to types' : 'Next';
  [].forEach.call(typeDialog.querySelectorAll('[data-type-dot]'), function(d, n){ if(n===i) d.setAttribute('aria-current','step'); else d.removeAttribute('aria-current'); });
  var deck = typeDialog.querySelector('.type-deck'), body = typeDialog.querySelector('.dlg__body');
  /* keep the start of the new slide in view when the reader has scrolled past it */
  if(deck && body && deck.getBoundingClientRect().top < body.getBoundingClientRect().top) body.scrollTop += deck.getBoundingClientRect().top - body.getBoundingClientRect().top - 12;
}
var typeReturn = null;
var typeNavigating = false;
S_.wireDialog(typeDialog);
typeDialog.addEventListener('keydown', function(e){
  if(e.key!=='Tab') return;
  var stops = [].filter.call(typeDialog.querySelectorAll('button:not([disabled]), a[href], summary, [tabindex="0"]'), function(n){
    return n.getClientRects().length>0 && !n.closest('[hidden],[inert]') && getComputedStyle(n).visibility!=='hidden';
  });
  var first = stops[0], last = stops[stops.length-1];
  if(e.shiftKey && (document.activeElement===first || document.activeElement.hasAttribute('data-dlg-title'))){e.preventDefault();last.focus();}
  else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus();}
});
typeDialog.addEventListener('click', function(e){
  var t = e.target;
  if(t.closest('#typePrev')){ typeSlideTo(typeSlide-1); return; }
  if(t.closest('#typeNext')){
    var n = typeDialog.querySelectorAll('[data-type-slide]').length;
    if(typeSlide < n-1) typeSlideTo(typeSlide+1); else S_.closeDialog(typeDialog);
    return;
  }
  var d = t.closest('[data-type-dot]'); if(d){ typeSlideTo(+d.getAttribute('data-type-dot')); return; }
  var g = t.closest('[data-type-goto]'); if(g) typeSlideTo(+g.getAttribute('data-type-goto'));
});
typeDialog.addEventListener('keydown', function(e){
  var n = typeDialog.querySelectorAll('[data-type-slide]').length; if(!n) return;
  var tag = (e.target.tagName||'').toLowerCase(); if(tag==='input'||tag==='textarea'||tag==='select') return;
  var to = -1;
  if(e.key==='ArrowRight') to = typeSlide+1; else if(e.key==='ArrowLeft') to = typeSlide-1;
  else if(e.key==='Home') to = 0; else if(e.key==='End') to = n-1;
  if(to>=0 && to<n){ e.preventDefault(); typeSlideTo(to); }
});
typeDialog.addEventListener('close', function(){
  document.documentElement.classList.remove('type-dialog-open');
  if(typeReturn && !typeNavigating){
    window.scrollTo({left:typeReturn.x,top:typeReturn.y,behavior:'instant'});
  }
  typeReturn = null;
  typeNavigating = false;
});

function typeActivityLink(t){
  if(t.key==='noai'){
    /* the entry describes teaching choices, so it opens the teaching ideas only (administrative and research
       ideas without student participants also have no student AI use, but are not what the entry describes) */
    var nTeach = A.filter(function(a){ return a.focus==='teaching' && S_.noToolForStudents(a)==='confirmed'; }).length;
    return '<a class="btn btn--sm" data-type-activities href="#activities?focus=teaching&noai=1">See '+S_.num(nTeach)+' teaching use-case idea'+(nTeach===1?'':'s')+' where students use no AI tool</a>';
  }
  if(t.ids && t.ids.length) return '<a class="btn btn--sm" data-type-activities href="#activities?type='+t.key+'">See '+S_.num(t.n)+' related use-case idea'+(t.n===1?'':'s')+'</a>';
  if(t.caps && t.caps.length && t.n) return '<a class="btn btn--sm" data-type-activities href="#activities?cap='+t.caps[0]+'">See '+S_.num(t.n)+' related use-case idea'+(t.n===1?'':'s')+'</a>';
  return '';
}
/* Current examples are a slide of their own, before References, and a button in the footer jumps to it.
   (They used to sit in a disclosure under every slide, where they competed with Next.) */
function typeExampleItems(t){ return (window.REGISTER_TYPE_EXAMPLES.types[t.key] || []); }
function typeExamplesSlide(t){
  var examples = window.REGISTER_TYPE_EXAMPLES, items = typeExampleItems(t);
  if(!items.length) return '';
  var arrow = '<svg class="type-example__arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 18 18 6M6 6h12v12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return '<h3>Current examples</h3>'+
    '<div class="type-examples"><p class="type-examples__note">Examples may span several types. Inclusion does not indicate Lewis access or approval.</p><ul>'+items.map(function(x){
      return '<li>'+S_.externalLink(x[2],'<span class="type-example__name">'+esc(x[0])+'</span><span class="type-example__desc">'+esc(x[1])+'</span>'+arrow+'<span class="sr-only"> (opens in a new tab)</span>',' class="type-example"')+'</li>';
    }).join('')+'</ul><p class="type-examples__date">Examples checked <time datetime="'+esc(examples.checked)+'">'+esc(examples.checkedLabel)+'</time></p></div>';
}
function openType(key, opener){
  var t = R.types.types.filter(function(x){return x.key===key;})[0];
  if(key==='noai') t = {key:'noai',name:R.types.no_ai.name,icon:'i-robot-off',what:R.types.no_ai.text};
  if(!t) return;
  typeReturn = {x:window.scrollX,y:window.scrollY};
  typeNavigating = false;
  document.documentElement.classList.add('type-dialog-open');
  typeDialog.setAttribute('data-type', key);
  typeDialog.querySelector('[data-type-icon]').innerHTML = icon(t.icon);
  typeDialog.querySelector('[data-dlg-title]').textContent = t.name;
  typeDialog.querySelector('.kicker').textContent = key==='noai' || key==='institutional' ? 'Access and teaching choices' : 'Types of AI systems';
  var refs = t.citations || {};
  var h = '<p class="type-dialog__description"><span class="type-field-text">'+esc(t.what)+'</span>'+typeCitations(refs.what)+'</p>';
  var cited = [], foot;
  if(key!=='noai'){
    Object.keys(refs).forEach(function(field){cited=cited.concat(refs[field]);});
    /* slides, like the walkthroughs: four explanation fields, current examples where there are any, then the
       references the fields cite. Each entry: [title, body, illustration (a crop number, or '' for none)] */
    var deck = TYPE_SLIDES.map(function(row, i){
      return [row[0], '<h3>'+esc(row[0])+'</h3><p><span class="type-field-text">'+esc(t[row[1]])+'</span>'+typeCitations(refs[row[1]])+'</p>', i];
    });
    var examples = typeExamplesSlide(t), examplesAt = -1;
    if(examples){ examplesAt = deck.length; deck.push(['Current examples', examples, '']); }
    deck.push(['References', '<h3>References</h3>'+typeReferences(cited), TYPE_SLIDES.length]);
    var slides = deck.map(function(d){return d[1];}), titles = deck.map(function(d){return d[0];});
    h += '<section class="type-info type-deck" aria-roledescription="carousel" aria-label="'+(key==='institutional'?'More about this choice':'More about this type')+'">'+
      '<div class="type-deck__slides" aria-live="polite">'+slides.map(function(body, i){
        var art = deck[i][2];
        return '<div class="type-slide'+(art===''?' type-slide--wide':'')+'" role="group" aria-roledescription="slide" aria-label="'+(i+1)+' of '+slides.length+': '+esc(titles[i])+'" tabindex="-1" data-type-slide'+(i?' hidden':'')+'>'+
          (art==='' ? '' : '<div class="type-slide__art type-slide__art--'+esc(key)+' type-slide__art--'+art+'" aria-hidden="true"></div>')+
          '<div class="type-slide__text">'+body+'</div></div>';
      }).join('')+'</div></section>';
    var nEx = typeExampleItems(t).length;
    foot = '<div class="type-deck__links">'+typeActivityLink(t)+
      (examplesAt<0 ? '' : '<button type="button" class="btn btn--sm" data-type-goto="'+examplesAt+'" aria-label="Current examples: '+nEx+(nEx===1?' tool':' tools')+'">Examples ('+nEx+')</button>')+
      '</div><div class="type-deck__nav">'+
      '<button type="button" class="btn btn--sm" id="typePrev" aria-disabled="true">'+icon('i-arrow-left')+' Previous</button>'+
      '<p class="tour__pos readout" id="typePos">1 of '+slides.length+'</p>'+
      '<div class="tour__dots" role="group" aria-label="Go to a slide">'+titles.map(function(title, i){
        return '<button type="button" class="tour__dot" data-type-dot="'+i+'" aria-label="Slide '+(i+1)+': '+esc(title)+'"'+(i?'':' aria-current="step"')+'><span class="lamp"></span></button>';
      }).join('')+'</div>'+
      '<button type="button" class="btn btn--sm btn--primary" id="typeNext"><span class="tour__nextlabel">Next</span> '+icon('i-arrow-right')+'</button></div>';
  } else {
    h += typeParagraph(R.types.no_ai.rationale)+'<p>'+esc(R.types.no_ai.suggestion)+'</p>';
    cited = R.types.no_ai.rationale.refs;
    h += '<section class="type-evidence" aria-labelledby="typeEvidenceHeading"><h3 id="typeEvidenceHeading">References</h3>'+typeReferences(cited)+'</section>';
    foot = typeActivityLink(t)+'<button type="button" class="btn btn--sm btn--quiet" data-close>Back to types</button>';
  }
  typeDialog.querySelector('.dlg__body').innerHTML = h;
  typeDialog.querySelector('.dlg__foot').innerHTML = foot;
  typeSlide = 0;
  S_.openDialog(typeDialog, opener);
}
document.addEventListener('click', function(e){
  var opener = e.target.closest('[data-open-type]');
  if(opener){ openType(opener.getAttribute('data-open-type'),opener); return; }
  if(e.target.closest('[data-type-activities]')){
    typeNavigating = true;
    S_.closeDialog(typeDialog);
  }
});

function typeCard(t){
  return '<article class="type type--compact" aria-labelledby="ty-'+t.key+'"><div class="type__head"><div class="type__icon" aria-hidden="true">'+icon(t.icon)+'</div>'+
    '<h4 id="ty-'+t.key+'"><button type="button" class="type-launch" data-open-type="'+t.key+'" aria-haspopup="dialog" aria-controls="aiTypeDialog" aria-describedby="ty-desc-'+t.key+'">'+esc(t.name)+'</button></h4></div>'+
    '<p id="ty-desc-'+t.key+'" class="type-preview">'+esc(t.preview)+'</p><div class="type-launch-hint" aria-hidden="true">'+(t.key==='institutional'||t.key==='noai'?'Explore this choice':'Explore this type')+' <span>↗</span></div></article>';
}
function drawTypes(){
  var T = R.types;
  var h = '<div class="sec-head"><div class="sec-eyebrow">A guide</div><h2 id="h-ai-types" tabindex="-1">'+esc(T.title)+'</h2>'+
    T.intro.map(typeParagraph).join('')+'</div>';
  h += '<p class="type-grid-guide">Choose a card for an overview and linked product examples.</p>';
  T.groups.forEach(function(group){
    h += '<section class="type-group" aria-labelledby="tg-'+group.key+'"><h3 id="tg-'+group.key+'">'+esc(group.name)+'</h3><p class="type-group-intro">'+esc(group.description)+'</p><div class="types types--compact">';
    group.keys.forEach(function(key){
      var t = key==='noai' ? {key:key,name:T.no_ai.name,preview:T.no_ai.preview,icon:'i-robot-off'} : T.types.filter(function(x){return x.key===key;})[0];
      h += typeCard(t);
    });
    h += '</div></section>';
  });
  h += '<section class="protocols" aria-labelledby="h-protocols"><span class="current current--console" aria-hidden="true"></span>'+
    '<div class="protocols__head">'+icon('i-bolt')+'<h3 id="h-protocols">Whatever the tool</h3><span class="protocols__tag">Considerations</span></div>'+
    '<div class="protocols__screen"><ul class="protocols__list">'+
    T.general.map(function(g){ return '<li><span class="lamp lamp--on" aria-hidden="true"></span><span>'+esc(g.text)+typeCitations(g.refs)+'</span></li>'; }).join('')+'</ul></div></section>';
  h += '<section class="type-bibliography" aria-labelledby="typeReferencesHeading"><h3 id="typeReferencesHeading">Qualifiers</h3><ul class="type-qualifiers">'+T.qualifiers.map(function(q){ return '<li>'+esc(q)+'</li>'; }).join('')+'</ul>'+
    '<details class="type-bibliography__list"><summary>References'+icon('i-chevron')+'</summary>'+typeReferences()+'</details></section>';
  document.getElementById('ai-types').innerHTML = h;
}


/* ═════════════ course AI policies ═════════════ */
var polSel = null;
function drawPolicies(){
  var P = R.policy, tiers = P.tiers;
  if(!polSel) polSel = tiers[0].key;
  var h = '<div class="sec-head"><div class="sec-eyebrow">Syllabus policy spectrum</div><h2 id="h-policies" tabindex="-1">Course AI policies</h2>'+
    '<p>The library reads the policies in one open, crowdsourced collection as clustering around four positions, from keeping AI out of submitted work to welcoming it with citation. '+
    'These positions are a reading of that collection, not a scheme anyone has to adopt. '+
    'The examples below are openly licensed course policies and sample syllabus statements. They are starting points for your own language, not recommendations, and not a substitute for your program’s or institution’s policy.</p>'+
    '<p>The positions summarize restrictions on submitted work, not every rule in a policy. Study, research, accessibility, required uses, and permission exceptions vary. Read the complete course and assignment policy; placement here does not establish permission.</p></div>';
  h += '<div class="spectrum"><div class="spectrum__ends" aria-hidden="true"><span>← Keeps AI out of submitted work</span><span>Welcomes AI with citation →</span></div>'+
    '<ul class="spectrum__track" role="tablist" aria-label="Policy positions, from most restrictive to most open">';
  tiers.forEach(function(t, i){
    var on = t.key===polSel;
    h += '<li role="presentation"><button type="button" class="pos" role="tab" id="pt-'+t.key+'" aria-controls="pp" aria-selected="'+on+'" tabindex="'+(on?0:-1)+'" data-pol="'+t.key+'">'+
      '<span class="pos__dot" aria-hidden="true">'+(i+1)+'</span><span class="pos__txt"><span class="pos__pill">'+esc(t.pill)+'</span>'+
      '<span class="pos__label">'+esc(t.label)+'</span></span></button></li>';
  });
  h += '</ul></div>';
  var t = tiers.filter(function(x){ return x.key===polSel; })[0];
  h += '<div class="polpanel" role="tabpanel" id="pp" aria-labelledby="pt-'+t.key+'" tabindex="0">'+
    '<div class="kicker">'+esc(t.pill)+'</div><h3>'+esc(t.label)+'</h3><p class="gist">'+esc(t.gist)+'</p>'+
    '<p><strong>What a use-case idea at this position assumes:</strong> '+esc(t.reads)+'</p>'+
    (t.n ? '<p><a href="#activities?pol='+t.key+'">'+S_.num(t.n)+(t.n===1?' use-case idea in the collection assumes':' use-case ideas in the collection assume')+' this position</a></p>' : '')+
    '<h4 class="pol-examples-h">Course policies and sample statements</h4><ul class="quotes">'+
    (t.items||[]).map(function(q){
      return '<li><blockquote><p>“'+esc(q.quote)+'”</p></blockquote><div class="who"><span><strong>'+esc(q.who)+'</strong> · '+esc(q.course)+' · '+esc(q.inst)+'</span>'+
        '<span>'+S_.licenseHTML(q.lic)+'</span></div><p class="meta-line">'+S_.externalLink(q.source_url,'Policies tab, row '+esc(q.source_row)+'<span class="sr-only"> (opens in a new tab)</span>')+' · accessed '+esc(q.accessed)+'. Exact excerpts; omissions marked with ellipses. Read the complete policy before relying on it.</p>'+
        (q.version_note?'<p class="meta-line">'+esc(q.version_note)+'</p>':'')+'</li>'; }).join('')+'</ul></div>';
  var a = P.aside;
  h += '<div class="aside-card"><div class="kicker">'+esc(a.pill)+'</div><h3>'+esc(a.label)+'</h3><p>'+esc(a.gist)+'</p><p>'+esc(a.reads)+'</p>'+
    (a.n ? '<p><a href="#activities?pol=instructor_side">'+S_.num(a.n)+(a.n===1?' use-case idea in the collection is':' use-case ideas in the collection are')+' the instructor’s or staff member’s own work</a></p>' : '')+'</div>';
  h += '<p class="polsrc">Examples are drawn from '+S_.externalLink(P.source.url,esc(P.source.name)+
    '<span class="sr-only"> (opens in a new tab)</span>')+', '+esc(P.source.who)+'. '+esc(P.source.note)+' '+S_.externalLink(P.source.snapshot,'View the dated source snapshot and excerpt record<span class="sr-only"> (opens in a new tab)</span>')+'. '+
    'For guidance at Lewis, see '+S_.externalLink(P.local.url,esc(P.local.label)+'<span class="sr-only"> (opens in a new tab)</span>')+'.</p>';
  document.getElementById('policies').innerHTML = h;
}
function selectPol(key, focus){
  polSel = key; drawPolicies();
  if(focus){ var b = document.getElementById('pt-'+key); if(b) b.focus(); }
}

/* ═════════════ sources ═════════════ */
/* A catalog, twenty works to a page. A row shows a work's title, author, and year with a link to the work, and
   opens to its full citation, its license, and the use-case ideas that cite it. There are two ways in: the search
   (one search for the use-case ideas and the catalog) and a faculty task, which lists the works cited by the
   use-case ideas that the task's filters return (src/js/register-source-tasks.js).
   Every view has an address: #sources?q=…&task=…&sort=…&page=…, and #src=<id> opens one work on its page.
   "Citation (A–Z)" order and its letters come from the page store (scripts/corpus_pages.py sort_key): the
   citation's lead name filed under its surname, group authors under their own names. */
var SRC_PAGE = 20;
var SORTS = [['cite','Citation (A–Z)'],['title','Title (A–Z)'],['year','Year (newest first)']];
var TASKS = window.REGISTER_SOURCE_TASKS || [], TASK_BY = {};
TASKS.forEach(function(t){ TASK_BY[t.key] = t; });
var SV = {task:'', sort:'cite', page:1};   /* the catalog's view; its search is F.q */
var srcOpened = {};                        /* rows open on the page shown */
var srcTarget = '';                        /* the work a #src= address points at */

function sortKey(w){ return w.sk || (w.cit||w.a||w.t||'').replace(/^[^A-Za-z]+/,'').toLowerCase(); }
function letterOf(w){ if(w.lt) return w.lt; var c = sortKey(w).replace(/^[^a-z]+/,'').charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; }
function citeOf(w){ return w.cit || [w.a, w.y ? '('+w.y+').' : '', w.t].filter(Boolean).join(' '); }
/* A row shows the record's own author and year. A record that names no author takes the name its citation is filed
   under; one with no year takes the citation's, or reads "n.d." */
function authorOf(w){
  var a = String(w.a||'').replace(/\s+/g,' ').trim();
  if(!a || /^not stated/i.test(a)){
    var cit = String(w.cit||''), m = /^(.*?)\s*\((?:\d{4}|n\.d\.)/.exec(cit) || /^(.*?)\.\s/.exec(cit);
    a = m ? m[1].trim() : '';
  }
  /* a name recorded with its citation's full stop ("TensorFlow.") loses it; initials and abbreviations keep theirs */
  if(/\.$/.test(a) && !/(?:\b[A-Z]|\bal|\bInc|\bJr|\bSr|\bLtd|\bCo)\.$/.test(a)) a = a.slice(0, -1);
  return a || 'Not stated';
}
function yearOf(w){
  var y = String(w.y||'').trim(), m = /^(\d{4})/.exec(y);
  if(!m && !y) m = /\((\d{4})/.exec(w.cit||'');
  return m ? m[1] : 'n.d.';
}
/* titles file without their opening punctuation or article */
var titleKeys = {};
function titleKey(w){
  if(!(w.id in titleKeys)) titleKeys[w.id] = searchText(w.t)
    .replace(/^[\s!-/:-@[-`{-~¡-¿‐-‧‰-⁞]+/,'').replace(/^(?:a|an|the)\s+/,'');
  return titleKeys[w.id];
}
function byCitation(x, y){ return (sortKey(x) < sortKey(y) ? -1 : sortKey(x) > sortKey(y) ? 1 : 0) || String(x.y).localeCompare(String(y.y)); }

/* a faculty task: the use-case ideas its filters return, and the address of that filtered list */
var taskCache = {};
function taskActs(t){
  if(!taskCache[t.key]){
    var f = blankF(), ids = {}, n = 0;
    Object.keys(t.match||{}).forEach(function(k){ if(k in f) f[k] = t.match[k]; });
    A.forEach(function(a){ if(matchesWith(a, f)){ ids[a.id] = true; n++; } });
    taskCache[t.key] = {ids:ids, n:n, hash:hashOf(f)};
  }
  return taskCache[t.key];
}
/* the filters that define a task, named as the Register's own filters are */
function taskFilters(t){
  var m = t.match||{}, out = [];
  if(m.focus) out.push('Area of work: '+L.focus[m.focus]);
  if(m.task) out.push('Task: '+S_.taskLabel(m.task, m.focus));
  if(m.theme) out.push('Theme: '+S_.familyLabel(m.theme));
  if(m.cap) out.push('Kind of AI tool: '+L.cap[m.cap]);
  if(m.op) out.push('Who uses an AI tool: '+S_.operatorLabel(m.op));
  if(m.role) out.push('What the AI does: '+L.role[m.role]);
  if(m.move) out.push('What people do: '+L.move[m.move]);
  return out;
}
function sourceList(){
  var list = F.q ? worksMatching(F.q) : R.works.slice(), task = TASK_BY[SV.task];
  if(task){
    var ids = taskActs(task).ids;
    list = list.filter(function(w){ return (w.acts||[]).some(function(id){ return ids[id]; }); });
  }
  if(SV.sort==='title') list.sort(function(x,y){ return titleKey(x).localeCompare(titleKey(y)) || byCitation(x,y); });
  else if(SV.sort==='year') list.sort(function(x,y){ return (parseInt(yearOf(y),10)||0) - (parseInt(yearOf(x),10)||0) || byCitation(x,y); });
  else list.sort(byCitation);
  return list;
}
/* what a page holds, for the page menu: its first letters, or its years */
function spanKey(w){
  if(SV.sort==='year') return yearOf(w);
  if(SV.sort==='title'){ var c = titleKey(w).charAt(0).toUpperCase(); return !c || /[0-9]/.test(c) ? '#' : c; }
  return letterOf(w);
}
function pageSpan(list, p){
  var a = spanKey(list[(p-1)*SRC_PAGE]), b = spanKey(list[Math.min(p*SRC_PAGE, list.length)-1]);
  return a===b ? a : a+'–'+b;
}
/* the catalog's own address */
function sourceHash(){
  var q = [];
  if(F.q) q.push('q='+encodeURIComponent(F.q));
  if(SV.task) q.push('task='+encodeURIComponent(SV.task));
  if(SV.sort!=='cite') q.push('sort='+encodeURIComponent(SV.sort));
  if(SV.page>1) q.push('page='+SV.page);
  return '#sources' + (q.length ? '?'+q.join('&') : '');
}
function applySourceQuery(qs){
  var v = {q:'', task:'', sort:'cite', page:'1'};
  qs.split('&').forEach(function(p){
    var kv = p.split('='), k = S_.decode(kv[0]||''), val = S_.decode(kv[1]||'');
    if(!k || val===null || !(k in v)) return;          /* skip a part with a broken %-escape */
    v[k] = val;
  });
  F.q = v.q; shown = PAGE;
  SV.task = TASK_BY[v.task] ? v.task : ''; SV.sort = v.sort; SV.page = parseInt(v.page, 10) || 1;
  srcOpened = {}; srcTarget = '';
}
function recordSources(){
  if(current!=='sources') return;
  var h = sourceHash(); base = h;
  if(/^#act=/.test(location.hash) || location.hash===h){ routed = location.hash; return; }
  try { history.replaceState({reg:1}, '', h); } catch(_){}
  routed = location.hash;
}

function actItems(ids){
  var LIMIT = 8, more = ids.length > LIMIT + 2;      /* a list is not cut to hide only one or two */
  return ids.map(function(id, i){
    return '<li'+(more && i>=LIMIT ? ' hidden' : '')+'><button type="button" data-open="'+esc(id)+'">'+esc(S_.BYID[id].t)+'</button></li>';
  }).join('') + (more ? '<li><button type="button" class="src__all" data-src-more>Show all '+S_.num(ids.length)+'</button></li>' : '');
}
function relatedHTML(w, taskIds){
  var acts = (w.acts||[]).filter(function(id){ return S_.BYID[id]; });
  if(!acts.length) return '';
  var id = esc(w.id);
  function group(key, title, ids){
    return ids.length ? '<p class="src__sub" id="srcrel-'+key+'-'+id+'">'+title+'</p><ul class="src__acts" aria-labelledby="srcrel-'+key+'-'+id+'">'+actItems(ids)+'</ul>' : '';
  }
  if(!taskIds) return group('all', 'Related use-case ideas', acts);
  return group('task', 'Related use-case ideas for this task', acts.filter(function(a){ return taskIds[a]; })) +
         group('other', 'Other use-case ideas that cite this work', acts.filter(function(a){ return !taskIds[a]; }));
}
function sourceRow(w, taskIds){
  var id = esc(w.id), open = !!srcOpened[w.id], y = yearOf(w), yRaw = String(w.y||'').trim();
  var named = '<span class="sr-only">: '+esc(w.t)+' (opens in a new tab)</span> ↗';
  var link = w.link ? S_.sourceLinkParts(w.link, 'Open work'+named, 'Open work'+named)
           : {primary: w.search ? S_.externalLink(w.search, 'Find it in the library catalog'+named) : '', more: ''};
  return '<li class="src'+(open?' is-open':'')+(w.id===srcTarget?' is-target':'')+'" id="src-'+id+'"><div class="src__row">'+
    '<h4 class="src__title"><button type="button" class="src__toggle" aria-expanded="'+open+'" aria-controls="srcp-'+id+'">'+
      '<span class="src__chev" aria-hidden="true"></span><span class="src__t">'+esc(w.t)+'</span></button></h4>'+
    '<p class="src__author"><span class="sr-only">Author: </span>'+esc(authorOf(w))+'</p>'+
    '<p class="src__year"><span class="sr-only">Year: </span>'+(y==='n.d.' ? '<abbr title="no date">n.d.</abbr>' : esc(y))+'</p>'+
    '<p class="src__open">'+link.primary+'</p></div>'+
    (w.access ? '<p class="src__note meta-line">'+esc(w.access)+'</p>' : '')+
    '<div class="src__panel" id="srcp-'+id+'"'+(open?'':' hidden')+'>'+
      '<p class="src__cit"><strong>Citation:</strong> '+esc(citeOf(w))+'</p>'+
      (w.lic ? '<p class="src__lic"><strong>License:</strong> '+S_.licenseHTML(w.lic)+'</p>' : '')+
      (yRaw && yRaw!==y ? '<p class="src__date"><strong>Date as recorded:</strong> '+esc(yRaw)+'</p>' : '')+
      (link.more ? '<p class="src__more">'+link.more+'</p>' : '')+
      relatedHTML(w, taskIds)+'</div></li>';
}
function toggleSource(btn){
  var li = btn.closest('.src'), panel = document.getElementById(btn.getAttribute('aria-controls'));
  var open = btn.getAttribute('aria-expanded')!=='true', id = li.id.slice(4);
  btn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; li.classList.toggle('is-open', open);
  if(open) srcOpened[id] = true; else delete srcOpened[id];
}

/* The section's frame is drawn once; searching, choosing a task, sorting and turning a page redraw only the list. */
function drawSources(){
  var h = '<div class="sec-head"><div class="sec-eyebrow">Works cited</div><h2 id="h-sources" tabindex="-1">Sources</h2>'+
    '<p>Every published work a use-case idea in the collection draws on. Search the catalog, or start from a faculty task to see the works its use-case ideas cite. '+
    'Open a row for the full citation, license, and related use-case ideas.</p></div>';
  h += '<p class="meta-line">'+esc(window.SITE_DATA['source-links'].notice)+'</p>';
  if(TASKS.length) h += '<section class="src-ways no-print" aria-labelledby="h-src-tasks"><h3 id="h-src-tasks">Browse by faculty task</h3><ul class="src-tasks">'+
    TASKS.map(function(t){ return '<li><button type="button" class="btn btn--sm" data-src-task="'+esc(t.key)+'" aria-pressed="false">'+esc(t.label)+'</button></li>'; }).join('')+'</ul></section>';
  h += '<section class="srccat" aria-labelledby="h-catalog"><div class="srccat__head"><h3 id="h-catalog" tabindex="-1">All sources</h3>'+
    '<div class="srccat__tools no-print"><div class="field field--q"><label for="srcq">Search sources</label>'+
      '<input class="input" id="srcq" type="search" placeholder="Title, author, or year…" autocomplete="off"/></div>'+
    '<div class="field"><label for="srcSort">Sort by</label><select class="select" id="srcSort">'+SORTS.map(function(o){ return opt(o[0], o[1], SV.sort); }).join('')+'</select></div>'+
    '<div class="field" id="srcPageField" hidden><label for="srcPage">Page</label><select class="select" id="srcPage"></select></div></div></div>'+
    '<div id="srcResults"></div></section>';
  h += '<details class="card card--origins"><summary class="card--origins__sum">Where the use-case ideas come from</summary>'+
    '<dl class="legend">'+R.origin.filter(function(o){ return o[3]; }).map(function(o){
      var O = S_.ORIGIN[o[0]]||{label:o[1],text:o[2]};
      return '<div><dt>'+esc(O.label)+' <span class="tag">'+o[3]+'</span></dt><dd>'+esc(O.text)+'</dd></div>'; }).join('')+'</dl>'+
    ((R.tiers||[]).length ? '<p class="muted">Two smaller sets were written for the collection and are labeled on every use-case idea they hold:</p>'+
      '<dl class="legend">'+R.tiers.filter(function(t){ return t[3]; }).map(function(t){
        return '<div><dt>'+esc(t[1])+' <span class="tag">'+t[3]+'</span></dt><dd>'+esc(t[2])+'</dd></div>'; }).join('')+'</dl>' : '')+
    '<p class="muted">Use-case ideas adapt only works published under a Creative Commons license or another open license, and keep the original license, with any ShareAlike or NonCommercial terms, when they are reused. '+
    'Some synthesis use-case ideas also use a published source item as is, by link; the item keeps its own terms, which may rule out adapting it, and the use-case idea says what using it requires. '+
    'Works cited for their ideas alone also keep their own terms.</p><p class="muted" data-source-license>'+esc(window.TOOL_LICENSE.exceptions)+'</p></details>';
  document.getElementById('sources').innerHTML = h;
  refreshSources({record:false});
}
/* opts: announce (read the new count out), top (move to the start of the list, after turning a page from its foot),
   record:false (leave the address alone), missing (an identifier no published work has) */
var pageMenuFor = '';
function refreshSources(opts){
  opts = opts || {};
  var box = document.getElementById('srcResults'); if(!box) return;
  if(!TASK_BY[SV.task]) SV.task = '';
  if(!SORTS.some(function(o){ return o[0]===SV.sort; })) SV.sort = 'cite';
  if(!opts.keep){ srcOpened = {}; srcTarget = ''; }
  var task = TASK_BY[SV.task], q = F.q, list = sourceList(), n = list.length;
  var pages = Math.max(1, Math.ceil(n / SRC_PAGE));
  SV.page = Math.min(Math.max(1, parseInt(SV.page, 10) || 1), pages);
  var from = (SV.page-1)*SRC_PAGE, rows = list.slice(from, from+SRC_PAGE), to = from + rows.length;
  var span = S_.num(from+1) + (to > from+1 ? '–'+S_.num(to) : ''), where = pages>1 ? ' Showing '+span+', page '+SV.page+' of '+pages+'.' : '';
  var tk = task ? taskActs(task) : null, h = '', said;
  if(opts.missing!==undefined) h += '<div class="note" id="missingSrc"><strong>That source is not in the published collection.</strong> '+
    'The identifier '+(opts.missing ? esc(opts.missing) : 'in this link')+' may belong to an earlier edition or may have been cut off. Try searching for its title.</div>';
  if(task) h += '<div class="src-task"><p>Works cited by the use-case ideas with '+(taskFilters(task).length===1 ? 'this Register filter' : 'these Register filters')+': '+
    taskFilters(task).map(function(x){ return '<span class="tag">'+esc(x)+'</span>'; }).join(' ')+'</p>'+
    '<p class="src-task__go"><a class="btn btn--sm" href="'+esc(tk.hash)+'">'+icon('i-clipboard')+' See the '+S_.num(tk.n)+' use-case idea'+(tk.n===1?'':'s')+'</a> '+
    '<button type="button" class="btn btn--sm btn--quiet" id="clearSrcSearch" data-src-clear="all">Show all sources</button></p></div>';
  if(task && q) said = S_.num(n)+(n===1?' work cited for this task matches':' works cited for this task match')+' “'+q+'”.';
  else if(task) said = S_.num(n)+(n===1?' work':' works')+' cited for this task.';
  else if(q) said = S_.num(n)+(n===1?' source matches':' sources match')+' “'+q+'”.';
  else said = 'Showing sources '+span+(pages>1 ? ', page '+SV.page+' of '+pages : '')+'.';
  if((task || q) && n) said += where;
  /* the count is the first number in the line; the rest of the line is plain */
  h += '<p class="countline" id="srcCount">'+esc(said).replace(/^(Showing sources )?(\d+(?:,\d{3})*(?:–\d+(?:,\d{3})*)?)/, '$1<strong>$2</strong>')+
    (task && q ? ' <button type="button" class="btn btn--sm btn--quiet" data-src-clear="q">Clear search</button>'
     : q ? ' <button type="button" class="btn btn--sm btn--quiet" id="clearSrcSearch" data-src-clear="all">Show all sources</button>' : '')+'</p>';
  h += '<p class="print-note">This printout lists the sources on the page shown, each with its full citation and license.</p>';
  if(!n) h += '<div class="empty"><strong>No sources match '+(q ? 'that search' : 'this task')+'</strong>'+
    (task && q ? '<p>Try clearing the search to see every work cited for this task.</p>' : '')+'</div>';
  else {
    h += '<div class="srctable"><div class="srchead" aria-hidden="true"><span>Title</span><span>Author</span><span>Year</span><span>Link</span></div>'+
      '<ul class="srclist">'+rows.map(function(w){ return sourceRow(w, tk && tk.ids); }).join('')+'</ul></div>';
    if(pages>1) h += '<nav class="pager no-print" aria-label="Pages of sources">'+
      '<button type="button" class="btn btn--sm" id="srcPrev" aria-disabled="'+(SV.page===1)+'">'+icon('i-arrow-left')+' Previous</button>'+
      '<p class="readout pager__pos">Page '+SV.page+' of '+pages+'</p>'+
      '<button type="button" class="btn btn--sm" id="srcNext" aria-disabled="'+(SV.page===pages)+'">Next '+icon('i-arrow-right')+'</button></nav>';
  }
  box.innerHTML = h;
  /* the frame: which task is chosen, the list's heading, the search field, the order, and the page menu */
  [].forEach.call(document.querySelectorAll('#sources [data-src-task]'), function(b){
    var on = b.getAttribute('data-src-task')===SV.task; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('btn--primary', on); });
  var hd = document.getElementById('h-catalog'), sq = document.getElementById('srcq'), so = document.getElementById('srcSort'),
      pf = document.getElementById('srcPageField'), ps = document.getElementById('srcPage');
  hd.textContent = task ? task.label : 'All sources';
  if(sq.value !== q && document.activeElement !== sq) sq.value = q;
  so.value = SV.sort;
  /* the menu's choices change with the list, not with the page, so it keeps the focus while pages are turned */
  var menu = [q, SV.task, SV.sort, n].join('\n');
  if(menu !== pageMenuFor){
    pageMenuFor = menu;
    var o = ''; if(pages>1) for(var p=1; p<=pages; p++) o += '<option value="'+p+'">'+p+' of '+pages+' · '+esc(pageSpan(list, p))+'</option>';
    ps.innerHTML = o;
  }
  pf.hidden = pages<2; if(pages>1) ps.value = String(SV.page);
  if(opts.record!==false) recordSources();
  if(opts.announce) S_.announce(said);
  if(opts.top){ hd.scrollIntoView({block:'start'}); hd.focus({preventScroll:true}); }
}
/* #src=<id>: the work on its page of the whole catalog, opened and marked */
function showSource(id){
  var searched = !!F.q;
  F.q = ''; SV.task = '';
  if(searched){ shown = PAGE; syncFilterControls(); refreshResults(false); }
  var list = sourceList(), at = -1;
  for(var i=0; i<list.length; i++) if(list[i].id===id){ at = i; break; }
  srcOpened = {}; srcTarget = '';
  if(at<0){
    SV.page = 1; refreshSources({record:false, keep:true, missing:id});
    S_.announce('No source with '+(id ? 'the identifier '+id : 'that identifier')+' is in the published collection.');
  } else {
    SV.page = Math.floor(at / SRC_PAGE) + 1; srcOpened[id] = true; srcTarget = id;
    refreshSources({record:false, keep:true});
    var el = document.getElementById('src-'+id);
    if(el){ el.setAttribute('tabindex','-1'); el.scrollIntoView({block:'center'}); el.focus({preventScroll:true}); }
  }
  base = sourceHash();
}

/* ═════════════ how to use: a walkthrough that never advances by itself ═════════════
   One dialog serves the header, floating menu, and existing #about links. */
var rtour = document.getElementById('rtour'), rslides = [], ri = 0, rtourPushed = false, rtourBase = '#activities';
function openRtour(opener){
  if(opener && location.hash !== '#about'){
    rtourBase = location.hash || '#activities';
    try { history.pushState({reg:1}, '', '#about'); rtourPushed = true; } catch(_){}
    routed = location.hash;
  }
  ri = 0; drawRtour();
  S_.openDialog(rtour, opener);
}
function rtourTitle(i){ var h = rslides[i].querySelector('h3'); return h ? h.textContent : ''; }
function drawRtour(){
  /* the other slides stay in place, invisible and inert, so the frame keeps one height */
  rslides.forEach(function(s,i){ var off = i!==ri; s.classList.toggle('is-off', off); s.inert = off;
    if(off) s.setAttribute('aria-hidden','true'); else s.removeAttribute('aria-hidden'); });
  document.getElementById('rtourPos').textContent = (ri+1)+' of '+rslides.length;
  document.getElementById('rtourPrev').setAttribute('aria-disabled', String(ri===0));
  document.getElementById('rtourNext').querySelector('.tour__nextlabel').textContent = ri===rslides.length-1 ? 'Start again' : 'Next';
  [].forEach.call(rtour.querySelectorAll('.tour__dot'), function(d,i){
    if(i===ri) d.setAttribute('aria-current','step'); else d.removeAttribute('aria-current'); });
}
function rtourTo(i){
  if(i<0||i>=rslides.length||i===ri) return;
  var moveFocus = rslides[ri].contains(document.activeElement);
  // Move focus out before hiding a slide; keep navigation controls focused otherwise.
  if(moveFocus) document.getElementById('rtourNext').focus({preventScroll:true});
  ri=i; drawRtour();
  if(moveFocus){ var heading = rslides[ri].querySelector('h3'); heading.tabIndex=-1; heading.focus({preventScroll:true}); }
  S_.resetDialogScroll(rtour);
}
function drawAbout(){
  if(!rtour || rslides.length) return;
  S_.wireDialog(rtour);
  rtour.addEventListener('close', function(){
    if(location.hash !== '#about') return;
    if(rtourPushed){ rtourPushed = false; routed = rtourBase; history.back(); S_.refocusAfterBack(rtour._lastOpener || rtour._opener); }
    else { try { history.replaceState({reg:1}, '', base); } catch(_){} routed = location.hash; }
  });
  var menu = document.getElementById('fabMenu');
  if(menu) menu.querySelector('a').insertAdjacentHTML('afterend', '<button type="button" class="fab-item" data-open-register-tour aria-haspopup="dialog" aria-controls="rtour"><span class="fab-item__icon">'+icon('i-manual')+'</span> How to use The Register</button>');
  rslides = [].slice.call(rtour.querySelectorAll('[data-slide]'));
  rtour.querySelector('.tour__dots').innerHTML = rslides.map(function(s,i){
    return '<button type="button" class="tour__dot" data-rdot="'+i+'" aria-controls="rtourSlides" aria-label="Step '+(i+1)+': '+esc(rtourTitle(i))+'"><span class="lamp"></span></button>';
  }).join('');
  rtour.addEventListener('click', function(e){
    var t = e.target;
    // Following an in-page link chooses a new focus target. Do not restore the
    // walkthrough opener after the route has focused that section or record.
    var link = t.closest('a[href^="#"]');
    if(link && link.getAttribute('href')!=='#about' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && e.button===0) rtour._opener = null;
    if(t.closest('#rtourPrev')){ if(ri>0) rtourTo(ri-1); return; }
    if(t.closest('#rtourNext')){ rtourTo(ri<rslides.length-1 ? ri+1 : 0); return; }
    var d = t.closest('[data-rdot]'); if(d){ rtourTo(+d.getAttribute('data-rdot')); return; }
  });
  rtour.addEventListener('keydown', function(e){
    var tag = (e.target.tagName||'').toLowerCase();
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.isContentEditable||tag==='input'||tag==='textarea'||tag==='select') return;
    var n = -1;
    if(e.key==='ArrowRight') n = ri+1; else if(e.key==='ArrowLeft') n = ri-1;
    else if(e.key==='Home') n = 0; else if(e.key==='End') n = rslides.length-1;
    else return;
    e.preventDefault(); rtourTo(n);
  });
  // Include all nine steps in the print accessibility tree, then restore the reader's step.
  window.addEventListener('beforeprint', function(){
    if(rtour.open && !document.body.classList.contains('print-saved')) document.body.classList.add('print-register-tour');
    rslides.forEach(function(s){ s.inert=false; s.removeAttribute('aria-hidden'); });
  });
  window.addEventListener('afterprint', function(){ document.body.classList.remove('print-register-tour'); drawRtour(); });
  drawRtour();
}

/* ═════════════ routing ═════════════ */
/* Place the section menu below the rendered sticky bar after fonts and fragment navigation settle. */
function navIntoView(heading){
  var nav = document.getElementById('secnav'); if(!nav) return;
  var hash = location.hash;
  // Move keyboard focus as part of the section change; font loading must not delay it.
  if(heading && !document.querySelector('dialog[open]')) heading.focus({preventScroll:true});
  function settle(){
    function align(){
      (window.requestAnimationFrame || setTimeout)(function(){
        (window.requestAnimationFrame || setTimeout)(function(){
        if(location.hash === hash && !document.querySelector('dialog[open]')){
          // Native fragment navigation can reset focus after the route handler.
          // Recover only a lost/default focus target; leave a reader's new control alone.
          var ae = document.activeElement;
          if(heading && (!ae || ae===document.body || ae===document.documentElement || ae===heading.closest('.rsec'))) heading.focus({preventScroll:true});
          var bar = document.querySelector('.topbar');
          var clearance = (bar ? bar.getBoundingClientRect().height : 0) + 12;
          window.scrollTo({top:Math.max(0,window.scrollY + nav.getBoundingClientRect().top - clearance),behavior:'instant'});
        }
        });
      });
    }
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(align);
    else align();
  }
  // Initial fragment navigation may run at load, after the asynchronously
  // rendered sections exist. Wait for that jump as well as layout.
  if(document.readyState === 'complete') settle();
  else window.addEventListener('load', settle, {once:true});
}
function show(sec, focus){
  if(SECTIONS.indexOf(sec)<0) sec = 'activities';
  current = sec;
  SECTIONS.forEach(function(s){ document.getElementById(s).classList.toggle('is-on', s===sec); });
  [].forEach.call(document.querySelectorAll('#secnav a'), function(a){
    if(a.getAttribute('data-sec')===sec) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  document.title = TITLES[sec] + ' · The Register | Lewis University Library';
  if(focus){ var h = document.getElementById('h-'+sec); if(h) navIntoView(h); }
}
function applyQuery(qs){
  resetF();
  qs.split('&').forEach(function(p){
    var kv = p.split('='), k = S_.decode(kv[0]||''), v = S_.decode(kv[1]||'');
    if(!k || v===null || !(k in F)) return;          /* skip a part with a broken %-escape */
    if(typeof F[k]==='boolean') F[k] = v==='1'||v==='true'; else F[k] = v;
  });
  shown = PAGE;
}
/* one router for load, Back/Forward (popstate) and followed links (hashchange); it does nothing when the
   address already matches what is shown, so the two events never double-render and closing an activity
   never re-renders (or steals focus from) the list underneath */
function route(first){
  if(!first && location.hash === routed) return;
  if(typeDialog.open && location.hash !== '#ai-types'){
    typeNavigating = true; S_.closeDialog(typeDialog);
  }
  routed = location.hash;
  var hsh = (location.hash||'').replace(/^#/,'');
  var isTour = hsh==='about' || OLD[hsh]==='about';
  if(rtour.open && !isTour){ rtourPushed = false; S_.closeDialog(rtour); }
  var m, dlg = document.getElementById('actDialog');
  if(dlg && dlg.open && !/^act=/.test(hsh)){ actPushed = false; S_.closeDialog(dlg); }
  if(isTour){
    if(first) show('activities', false);
    if(hsh!=='about'){ try { history.replaceState({reg:1}, '', '#about'); } catch(_){} routed = location.hash; }
    openRtour(null); return;
  }
  if(!first && '#'+hsh === base && !/^act=/.test(hsh)) return;      /* back to the view under the activity */
  if((m = /^act=(.+)$/.exec(hsh))){
    var id = S_.decode(m[1]);
    if(first) show('activities', false);
    /* Forward to an activity this page opened over a view (its entry records the view): closing it goes back to
       that view, as it did the first time, rather than replacing the entry with a copy of it */
    else if(history.state && typeof history.state.base === 'string') actPushed = true;
    var old = document.getElementById('missingAct'); if(old) old.parentNode.removeChild(old);
    if(id===null || !S_.openActivity(id)){
      if(dlg && dlg.open){ actPushed = false; S_.closeDialog(dlg); }
      show('activities', false); base = filterHash();
      S_.announce('No use-case idea with '+(id===null ? 'that identifier' : 'the identifier '+id)+' is in the published collection.');
      var box = document.getElementById('actResults');
      if(box) box.insertAdjacentHTML('afterbegin','<div class="note" id="missingAct"><strong>That use-case idea is not in the published collection.</strong> '+
        'The identifier '+(id===null ? 'in this link' : esc(id))+' may belong to an earlier edition or may have been cut off. Try searching for its title.</div>');
    }
    return;
  }
  if((m = /^src=(.+)$/.exec(hsh))){
    show('sources', false);
    showSource(S_.decode(m[1]) || '');
    return;
  }
  if((m = /^activities\?(.*)$/.exec(hsh))){
    applyQuery(m[1]); syncFilterControls(); show('activities', !first); refreshResults(false); refreshSources(); return;
  }
  /* a view of the source catalog: a faculty task, a search, an order, a page */
  if((m = /^sources\?(.*)$/.exec(hsh))){
    applySourceQuery(m[1]); syncFilterControls(); show('sources', !first); refreshResults(false); refreshSources();
    if(first) navIntoView();
    return;
  }
  var sec = OLD[hsh] || hsh || 'activities';
  if(SECTIONS.indexOf(sec)<0) sec = 'activities';
  if(OLD[hsh]){ try { history.replaceState({reg:1}, '', '#'+sec); } catch(_){} routed = location.hash; }
  show(sec, !first && SECTIONS.indexOf(OLD[hsh] || hsh)>=0);
  /* a link straight to a section lands with the section menu in view, clear of the sticky top bar, as a click on the menu does */
  if(first && hsh && SECTIONS.indexOf(OLD[hsh] || hsh)>=0) navIntoView();
  base = sec==='activities' ? filterHash() : '#'+sec;
  /* the catalog keeps its search, task, order and page; the address says so */
  if(sec==='sources') recordSources();
}

/* ═════════════ events ═════════════ */
document.addEventListener('change', function(e){
  var t = e.target;
  if(t.id==='srcSort'){ SV.sort = t.value; SV.page = 1; refreshSources({announce:true}); return; }
  /* the page menu sits above the list and keeps the focus, so choosing a page moves nothing but the rows */
  if(t.id==='srcPage'){ SV.page = +t.value; refreshSources({announce:true}); return; }
  if(t.hasAttribute && t.hasAttribute('data-f')){ F[t.getAttribute('data-f')] = t.value; shown = PAGE; refreshResults(true); return; }
  if(t.hasAttribute && t.hasAttribute('data-fc')){ F[t.getAttribute('data-fc')] = t.checked; shown = PAGE; refreshResults(true); return; }
});
var gqTimer = null;
document.getElementById('gq').addEventListener('input', function(e){
  var v = e.target.value.trim();
  clearTimeout(gqTimer);
  gqTimer = setTimeout(function(){ searchFor(v); }, 180);
});
/* one search for the use-case ideas and the source catalog, typed in either field; the count is read out for
   the section in view */
function searchFor(v){
  F.q = v; shown = PAGE; SV.page = 1;
  refreshResults(current!=='sources'); refreshSources({announce: current==='sources'});
  if(current!=='activities' && current!=='sources'){ show('activities', false); recordFilters(); }
}
document.addEventListener('input', function(e){
  if(e.target.id!=='srcq') return;
  var v = e.target.value.trim(), gq = document.getElementById('gq');
  clearTimeout(gqTimer);
  gqTimer = setTimeout(function(){ searchFor(v); if(gq) gq.value = v; }, 180);
});
document.addEventListener('click', function(e){
  var t = e.target;
  var tourOpener = t.closest('[data-open-register-tour]');
  if(tourOpener){
    openRtour(tourOpener.closest('#fabMenu') ? document.getElementById('fabToggle') : tourOpener);
    return;
  }
  var sectionLink = t.closest('#secnav a[data-sec]');
  if(sectionLink && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && e.button===0){
    // Handle section links here so even clicking the current section cannot
    // start a competing native anchor scroll. Modified clicks keep link behavior.
    e.preventDefault();
    var section = sectionLink.getAttribute('data-sec');
    var address = section==='sources' ? sourceHash() : '#'+section;
    if(location.hash !== address){ try { history.pushState({reg:1}, '', address); } catch(_){} }
    routed = location.hash;
    base = section==='activities' ? filterHash() : address;
    show(section, true); return;
  }
  var c = t.closest('[data-clear]');
  if(c){ var k = c.getAttribute('data-clear'); F[k] = (typeof F[k]==='boolean') ? false : ''; shown = PAGE; syncFilterControls(); refreshResults(true); if(k==='q'){ SV.page = 1; refreshSources(); }
         var next = document.querySelector('#actResults .fchip') || document.getElementById('h-activities'); if(next) next.focus(); return; }
  var ft = t.closest('#filtersToggle');
  if(ft){ var fl=document.getElementById('filters'), open = fl.classList.toggle('is-collapsed')===false;
          ft.setAttribute('aria-expanded', String(open)); ft.textContent = open ? 'Hide filters' : 'Show filters'; return; }
  if(t.closest('#resetFilters') || t.closest('#resetFilters2')){
    var inResults = !!t.closest('#resetFilters2');
    resetF(); shown = PAGE; SV.page = 1; syncFilterControls(); refreshResults(true); refreshSources();
    /* the second Clear filters button is inside the results it rebuilds, so focus goes to the section heading */
    if(inResults || !document.contains(t)){ var hd = document.getElementById('h-activities'); if(hd) hd.focus(); }
    return; }
  if(t.closest('#moreActs')){
    var before = shown; shown += PAGE; refreshResults(false);
    var cards = document.querySelectorAll('#actResults .acard'); var nb = cards[before] && cards[before].querySelector('[data-open]'); if(nb) nb.focus();
    return;
  }
  /* the source catalog */
  var clr = t.closest('[data-src-clear]');
  if(clr){
    if(clr.getAttribute('data-src-clear')==='all') SV.task = '';
    F.q = ''; shown = PAGE; SV.page = 1; syncFilterControls(); refreshResults(false); refreshSources({announce:true});
    /* the button is inside the results it rebuilds */
    var ch = document.getElementById('h-catalog'); if(ch) ch.focus({preventScroll:true});
    return;
  }
  var tk = t.closest('[data-src-task]');
  if(tk){ var key = tk.getAttribute('data-src-task'); SV.task = SV.task===key ? '' : key; SV.page = 1; refreshSources({announce:true}); return; }
  var tg = t.closest('.src__toggle');
  if(tg){ toggleSource(tg); return; }
  var turn = t.closest('#srcPrev, #srcNext');
  if(turn){
    if(turn.getAttribute('aria-disabled')!=='true'){ SV.page += turn.id==='srcNext' ? 1 : -1; refreshSources({announce:true, top:true}); }
    return;
  }
  var all = t.closest('[data-src-more]');
  if(all){
    var ul = all.closest('ul'), li = all.closest('li'), firstHidden = ul.querySelector('li[hidden]');
    [].forEach.call(ul.querySelectorAll('li[hidden]'), function(x){ x.hidden = false; });
    li.parentNode.removeChild(li);
    if(firstHidden) firstHidden.querySelector('button').focus();
    return;
  }
  if(t.closest('[data-goto-sources]')){
    e.preventDefault(); SV.task = ''; SV.page = 1; refreshSources({record:false});
    try { history.pushState({reg:1}, '', sourceHash()); } catch(_){} routed = location.hash; base = sourceHash(); show('sources', true); return; }
  var pb = t.closest('[data-pol]'); if(pb){ selectPol(pb.getAttribute('data-pol'), true); return; }
});
document.addEventListener('keydown', function(e){
  var t = e.target; if(!t.closest || !t.closest('[role="tab"][data-pol]')) return;
  var keys = R.policy.tiers.map(function(x){ return x.key; }), i = keys.indexOf(polSel), n = -1;
  if(e.key==='ArrowRight'||e.key==='ArrowDown') n = (i+1)%keys.length;
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp') n = (i-1+keys.length)%keys.length;
  else if(e.key==='Home') n = 0; else if(e.key==='End') n = keys.length-1;
  if(n>=0){ e.preventDefault(); selectPol(keys[n], true); }
});
window.addEventListener('hashchange', function(){ route(false); });
window.addEventListener('popstate', function(){ route(false); });

/* closing an activity returns to the address underneath: by going back when opening it made an entry,
   otherwise (it arrived by link) by replacing the address */
document.getElementById('actDialog').addEventListener('close', function(){
  if(!/^#act=/.test(location.hash)) return;
  if(actPushed){ actPushed = false; routed = base; history.back(); S_.refocusAfterBack(this._lastOpener); }
  else { try { history.replaceState({reg:1}, '', base); } catch(_){} routed = location.hash; }
});

/* ═════════════ start ═════════════ */
drawActivities(); drawTypes(); drawPolicies(); drawSources(); drawAbout();
route(true);
})();

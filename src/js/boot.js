/* ════════════════════════════════════════════════════════════
   BOOT · loads a page's data, then its scripts, in order.
   The page carries a manifest (<script id="site-manifest" type="application/json">) that
   the build writes: fingerprinted data files and scripts. The data is fetched in
   parallel; once all of it has arrived it is exposed as window.SITE_DATA and the scripts
   run one after another, exactly as the inline scripts of the single-file pages did.
   A page may also name an early file for a data set (manifest.early): a small index holding
   only what the page needs before the whole set arrives. The page then starts from the index
   (html[data-interactive]) while the whole file downloads; when it arrives, each full record
   is copied into the index's record objects in place, window.SITE.collectionReady() is called,
   and the page is marked html[data-ready], which keeps meaning that everything has loaded.
   If anything fails, the loading message becomes an explanation and a way to retry.
   ES5 + fetch/Promise, no dependencies.
════════════════════════════════════════════════════════════ */
(function(){
"use strict";
var man = JSON.parse(document.getElementById('site-manifest').textContent);
window.TOOL_LICENSE = man.toolLicense;
window.LICENSE_BADGES = man.licenseBadges;
var main = document.getElementById('main');
var msg = document.getElementById('boot-msg');
if(main) main.setAttribute('aria-busy', 'true');

function getJSON(url, low){
  var opts = {credentials: 'same-origin'};
  if(low) opts.priority = 'low';     /* where supported, lets the small early files and the scripts go first */
  return fetch(url, opts).then(function(r){
    if(!r.ok) throw new Error(r.status + ' ' + url);
    return r.json();
  });
}
function runScript(src){
  return new Promise(function(resolve, reject){
    var s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = function(){ resolve(); };
    s.onerror = function(){ reject(new Error('script ' + src)); };
    document.body.appendChild(s);
  });
}
function fail(err){
  if(window.console) console.error('[boot]', err);
  if(main) main.removeAttribute('aria-busy');
  if(!msg) return;
  /* the page may already be in use from its early index: put the message back at the top of the main region */
  if(!msg.parentNode && main) main.insertBefore(msg, main.firstChild);
  var local = location.protocol === 'file:';
  msg.className = 'boot-msg boot-msg--error';
  msg.setAttribute('role', 'alert');
  msg.innerHTML = (document.getElementById('file-details') ? '<strong>The file notice could not be loaded.</strong> ' : '<strong>The use-case ideas could not be loaded.</strong> ') +
    (local ? 'This page reads its data over the web. Open it from the site, or run a local server (see README).'
           : 'Check your connection and try again.') +
    ' <button type="button" class="btn btn--sm" id="boot-retry">Try again</button>';
  var b = document.getElementById('boot-retry');
  if(b) b.addEventListener('click', function(){ location.reload(); });
}
function runAll(){
  return (man.scripts || []).reduce(function(p, src){ return p.then(function(){ return runScript(src); }); }, Promise.resolve());
}
function started(){
  if(msg && msg.parentNode) msg.parentNode.removeChild(msg);
  if(main) main.removeAttribute('aria-busy');
}
/* The whole file is the collection. Each of its records is copied into the record object the page already holds, so
   every reference stays valid, and the list is rewritten in place to hold exactly the whole file's records in its
   order. The build writes the index from the same file, so the two agree; if they ever did not, the whole file wins. */
function fill(index, full){
  var has = Object.prototype.hasOwnProperty, by = {}, k;
  (index.acts || []).forEach(function(a){ by[a.id] = a; });
  var list = (full.acts || []).map(function(f){
    var t = by[f.id]; if(!t) return f;
    for(k in t) if(has.call(t, k) && !has.call(f, k)) delete t[k];
    for(k in f) if(has.call(f, k)) t[k] = f[k];
    return t;
  });
  index.acts.length = 0;
  Array.prototype.push.apply(index.acts, list);
}

var keys = Object.keys(man.data || {});
var early = man.early || {};
var late = keys.filter(function(k){ return early[k]; });

if(!late.length){
  Promise.all(keys.map(function(k){ return getJSON(man.data[k]); }))
    .then(function(values){
      var d = {};
      keys.forEach(function(k, i){ d[k] = values[i]; });
      window.SITE_DATA = d;
      return runAll();
    })
    .then(function(){
      started();
      document.documentElement.setAttribute('data-ready', '');
    })
    .catch(fail);
} else {
  /* the early files and the small data sets first; the whole collection is requested after them, at low priority */
  var first = Promise.all(keys.map(function(k){ return getJSON(early[k] || man.data[k]); }));
  var whole = Promise.all(late.map(function(k){ return getJSON(man.data[k], true); }));
  whole.catch(function(){});                         /* reported below, once the page has started */
  var d = {};
  first.then(function(values){
      keys.forEach(function(k, i){ d[k] = values[i]; });
      window.SITE_DATA = d;
      window.SITE_PARTIAL = true;                      /* shared.js reads this once, as it starts */
      return runAll();
    })
    .then(function(){
      started();
      document.documentElement.setAttribute('data-interactive', '');
      return whole;
    })
    .then(function(values){
      late.forEach(function(k, i){ fill(d[k], values[i]); });
      window.SITE_PARTIAL = false;
      if(window.SITE && window.SITE.collectionReady) window.SITE.collectionReady();
      document.documentElement.setAttribute('data-ready', '');
    })
    .catch(fail);
}
})();

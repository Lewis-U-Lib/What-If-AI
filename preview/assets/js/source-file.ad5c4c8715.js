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
/* ── source-file.js ── */
(function(){
'use strict';
var policy = window.SourceLinks.create(window.SITE_DATA['source-links']);
var body = document.getElementById('file-details');
function render(){
  body.textContent = '';
  var url = '';
  try { url = decodeURIComponent(location.hash.slice(1)); } catch(_) {}
  var e = policy.lookup(url), file = policy.file(url);
  if(!e || !file){
    body.textContent = 'This file link is not recognized. Return to the source in What If AI or The Register.';
    return;
  }
  function text(tag, value){
    var node = document.createElement(tag);
    node.textContent = value; body.appendChild(node); return node;
  }
  function link(url, label){
    var a = document.createElement('a');
    a.href = url; a.textContent = label; a.target = '_blank';
    a.rel = 'noopener noreferrer'; a.className = 'btn';
    text('p','').appendChild(a);
  }
  text('h2', e.title);
  text('p','Opening this source may download a file instead of displaying it in your browser. The source website and your browser settings control what happens.');
  text('p','This page does not open or download the source file automatically. Choose an option below to continue.');
  text('p','Source host: ' + new URL(file).hostname);
  var address = text('p',file); address.className = 'source-file-address';
  if(e.page){
    link(window.SourceLinks.safe(e.page), 'Open source webpage (new tab)');
    if(e.note) text('p', e.note);
  }
  link(file, (e.kind === 'pdf' ? 'Open PDF' : 'Open source file') + ' — may download (new tab)');
}
render();
window.addEventListener('hashchange',render);
})();

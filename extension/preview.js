/* Render Markdown in an inert template, then reconstruct only an allowlist of safe elements. */
'use strict';
const Preview = globalThis.Preview = (()=>{
 const allowed=new Set('H1 H2 H3 H4 H5 H6 P BR HR STRONG B EM I U S DEL STRIKE BLOCKQUOTE PRE CODE KBD SAMP UL OL LI TABLE THEAD TBODY TFOOT TR TH TD A SPAN SUP SUB MARK DIV DL DT DD'.split(' '));
 const drop=new Set('SCRIPT STYLE IFRAME FRAME OBJECT EMBED SVG MATH TEMPLATE LINK META FORM INPUT BUTTON TEXTAREA SELECT AUDIO VIDEO CANVAS'.split(' '));
 const safeLink=v=>{try{const u=new URL(v);return /^(https?:|mailto:|tel:)$/.test(u.protocol)?u.href:'';}catch{return '';}};
 function render(md){
  const inert=document.createElement('template');
  // Limit preview work on extremely large pages. Markdown and export remain untruncated.
  const MAX=300000;const limited=md.length>MAX;
  const source=limited?md.slice(0,MAX):md;
  try{inert.innerHTML=marked.parse(source,{gfm:true,breaks:false,headerIds:false,mangle:false});}catch{const f=document.createDocumentFragment(),p=document.createElement('pre');p.textContent=source;f.append(p);return {fragment:f,limited};}
  const fragment=document.createDocumentFragment();
  function clean(n){
   if(n.nodeType===3)return document.createTextNode(n.nodeValue);
   if(n.nodeType!==1)return null;
   if(drop.has(n.tagName))return null;
   if(n.tagName==='IMG')return document.createTextNode(n.getAttribute('alt')||'');
   const el=allowed.has(n.tagName)?document.createElement(n.tagName.toLowerCase()):document.createDocumentFragment();
   if(n.tagName==='A'){const href=safeLink(n.getAttribute('href')||'');if(href){el.href=href;el.target='_blank';el.rel='noopener noreferrer';}if(n.hasAttribute('title'))el.title=n.getAttribute('title');}
   if(n.tagName==='OL'&&/^-?\d{1,8}$/.test(n.getAttribute('start')||''))el.setAttribute('start',n.getAttribute('start'));
   if(n.tagName==='SPAN'){const size=(n.getAttribute('style')||'').match(/^font-size:\s*(\d+(?:\.\d+)?)px;?$/i);if(size&&Number(size[1])>=6&&Number(size[1])<=200)el.style.fontSize=size[1]+'px';}
   if(['P','LI','H1','H2','H3','H4','H5','H6','TH','TD','BLOCKQUOTE'].includes(n.tagName))el.dir='auto';
   for(const c of n.childNodes){const child=clean(c);if(child)el.append(child);}
   return el;
  }
  for(const n of inert.content.childNodes){const el=clean(n);if(el)fragment.append(el);}
  return {fragment,limited};
 }
 function plain(md){const {fragment,limited}=render(md);if(limited)return md;const block=new Set('H1 H2 H3 H4 H5 H6 P DIV LI TR BLOCKQUOTE PRE DL DT DD'.split(' '));let out='';function walk(n){if(n.nodeType===3){out+=n.nodeValue;return;}if(n.tagName==='BR'){out+='\n';return;}if(n.tagName==='HR'){out+='\n---\n';return;}for(const c of n.childNodes)walk(c);if(['TD','TH'].includes(n.tagName))out+='\t';if(block.has(n.tagName))out+='\n';}walk(fragment);return out.replace(/[\t ]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();}
 function html(md,title){const {fragment,limited}=render(md);if(limited)throw Error('previewLimit');const holder=document.createElement('div');holder.append(fragment);const safeTitle=document.createElement('span');safeTitle.textContent=title;return '<!doctype html>\n<html lang="'+(document.documentElement.lang==='ar'?'ar':'en')+'"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+safeTitle.innerHTML+'</title><style>body{font:16px/1.7 system-ui,sans-serif;max-width:960px;margin:32px auto;padding:0 20px;overflow-wrap:anywhere}pre{white-space:pre-wrap;background:#f2f3f5;padding:12px}table{border-collapse:collapse;max-width:100%}td,th{border:1px solid #bbb;padding:6px}blockquote{border-inline-start:3px solid #bbb;padding-inline-start:12px}a{color:#3456c0}</style></head><body dir="auto">'+holder.innerHTML+'</body></html>';}
 return {render,plain,html,safeLink};
})();

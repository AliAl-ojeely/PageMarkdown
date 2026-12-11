'use strict';
(async()=>{
 const $=id=>document.getElementById(id);let capture=null,key,saveTimer,previewTimer,toastTimer,findIndex=0,view='split',lastStatus='ready',history=[],historyIndex=-1,historyTimer;
 const md=$('markdown');
 await PM.load();PM.bindCommon();
 const id=new URLSearchParams(location.search).get('id');if(id&&/^[a-f0-9-]{36}$/.test(id)){key='capture:'+id;try{capture=(await chrome.storage.session.get(key))[key];}catch{}}
 if(!capture){$('emptyState').hidden=false;$('closeEmpty').onclick=()=>window.close();return;}
 $('workspace').hidden=false;md.value=capture.draft??capture.original??'';history=[md.value];historyIndex=0;
 $('docTitle').textContent=capture.title||PM.t('untitled');document.title=(capture.title||'PageMarkdown')+' — PageMarkdown';$('sourceUrl').textContent=capture.url||'';const url=Preview.safeLink(capture.url);if(url)$('sourceUrl').href=url;
 function translateDynamic(){ $('modeBadge').textContent=PM.t(capture.mode);$('warnings').replaceChildren();for(const w of capture.warnings||[]){const li=document.createElement('li');li.textContent=PM.t(w);$('warnings').append(li);}$('warningPanel').hidden=!(capture.warnings||[]).length;status(lastStatus);stats();updateMatches();}
 function status(k){lastStatus=k;$('saveStatus').textContent=PM.t(k);}
 function notify(k){clearTimeout(toastTimer);$('toast').textContent=PM.t(k);$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2500);}
 function stats(){let s=md.value;const words=s.trim()?s.trim().split(/\s+/u).length:0;$('stats').textContent=`${words.toLocaleString(PM.settings.lang)} ${PM.t('words')} · ${[...s].length.toLocaleString(PM.settings.lang)} ${PM.t('chars')} · ${s.split('\n').length.toLocaleString(PM.settings.lang)} ${PM.t('lines')}`;}
 function preview(){if(view==='editor')return;const {fragment,limited}=Preview.render(md.value);$('preview').replaceChildren(fragment);if(limited){const n=document.createElement('p');n.className='error';n.textContent=PM.t('previewLimit');$('preview').prepend(n);}applyDir();}
 function applyDir(){const dir=['auto','ltr','rtl'].includes(PM.settings.direction)?PM.settings.direction:'auto';md.dir=dir;$('preview').dir=dir;for(const e of $('preview').querySelectorAll('[dir]'))e.dir=dir;}
 function setView(v){view=['editor','preview','split'].includes(v)?v:'split';$('panes').dataset.view=view;for(const b of document.querySelectorAll('[data-view]'))if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(b.dataset.view===view));if(view!=='editor')preview();}
 setView(PM.settings.view);for(const b of document.querySelectorAll('button[data-view]'))b.onclick=()=>{setView(b.dataset.view);PM.update({view});};
 $('wrap').checked=PM.settings.wrap;md.wrap=PM.settings.wrap?'soft':'off';$('wrap').onchange=()=>{md.wrap=$('wrap').checked?'soft':'off';PM.update({wrap:$('wrap').checked});};$('direction').value=PM.settings.direction;$('direction').onchange=()=>{PM.update({direction:$('direction').value});applyDir();};applyDir();
 function save(){clearTimeout(saveTimer);capture.draft=md.value;status('saving');return chrome.storage.session.set({[key]:capture}).then(()=>status('saved')).catch(()=>status('saveFailed'));}
 function checkpoint(){clearTimeout(historyTimer);if(history[historyIndex]===md.value)return;history.splice(historyIndex+1);history.push(md.value);while(history.length>25||history.reduce((a,s)=>a+s.length,0)>4000000&&history.length>2)history.shift();historyIndex=history.length-1;}
 function changed(record=true){stats();updateMatches();clearTimeout(previewTimer);previewTimer=setTimeout(preview,160);clearTimeout(saveTimer);status('saving');saveTimer=setTimeout(save,200);if(record){clearTimeout(historyTimer);historyTimer=setTimeout(checkpoint,350);}}
 function setText(s,record=true){if(record)checkpoint();md.value=s;if(record)checkpoint();changed(false);}
 md.addEventListener('input',()=>changed());md.addEventListener('blur',()=>{checkpoint();save();});document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});window.addEventListener('pagehide',()=>{if(capture.draft!==md.value){capture.draft=md.value;chrome.storage.session.set({[key]:capture}).catch(()=>{});}});
 $('undo').onclick=()=>{checkpoint();if(historyIndex>0){historyIndex--;setText(history[historyIndex],false);}};$('redo').onclick=()=>{if(historyIndex<history.length-1){historyIndex++;setText(history[historyIndex],false);}};
 $('reset').onclick=()=>{if(confirm(PM.t('confirmReset')))setText(capture.original||'');};
 function findPositions(){const q=$('findText').value;if(!q)return [];const result=[];let i=0;while((i=md.value.indexOf(q,i))!==-1){result.push(i);i+=q.length;}return result;}
 function updateMatches(){const n=findPositions().length;$('matches').textContent=$('findText').value?`${n.toLocaleString(PM.settings.lang)} ${PM.t('matches')}`:'';}
 function showFind(){ $('findPanel').hidden=false;$('findText').focus();}
 $('toggleFind').onclick=()=>{$('findPanel').hidden?showFind():$('findPanel').hidden=true;};$('closeFind').onclick=()=>{$('findPanel').hidden=true;};$('findText').oninput=()=>{findIndex=0;updateMatches();};$('findNext').onclick=()=>{const p=findPositions();if(!p.length)return;const at=p[findIndex++%p.length];if(view==='preview')setView('split');md.focus();md.setSelectionRange(at,at+$('findText').value.length);};$('findText').addEventListener('keydown',e=>{if(e.key==='Enter')$('findNext').click();});$('replaceAll').onclick=()=>{const q=$('findText').value;if(q)setText(md.value.split(q).join($('replaceText').value));};
 function exported(format){const text=md.value;if(format==='md')return text;if(format==='txt'){if(text.length>300000)throw Error('previewLimit');return Preview.plain(text);}if(format==='html')return Preview.html(text,capture.title||'PageMarkdown');if(format==='json')return JSON.stringify({title:capture.title,url:capture.url,mode:capture.mode,capturedAt:capture.capturedAt,markdown:text,warnings:capture.warnings,stats:capture.stats},null,2);throw Error('error');}
 function name(){return (capture.title||'PageMarkdown').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').replace(/[. ]+$/,'').slice(0,100)||'PageMarkdown';}
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(exported($('format').value));notify('copied');}catch(e){notify(e.message==='previewLimit'?'previewLimit':'error');}};
 $('export').onclick=()=>{try{if(!md.value.trim()){notify('noContent');return;}const format=$('format').value,types={md:'text/markdown',txt:'text/plain',html:'text/html',json:'application/json'},blob=new Blob([exported(format)],{type:types[format]+';charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name()+'.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('exported');}catch(e){notify(e.message==='previewLimit'?'previewLimit':'error');}};
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('export').click();}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'){e.preventDefault();showFind();}});
 document.addEventListener('pm-language',()=>{translateDynamic();preview();});translateDynamic();status('saved');
})();

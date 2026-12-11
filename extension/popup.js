'use strict';
(async()=>{
 const $=id=>document.getElementById(id);let tab,busy=false;
 const checks=['links','inferHeadings','includeAlt','includeControls','includeFrames','includeGenerated','metadata','rich'];
 for(const key of checks){const label=document.createElement('label'), input=document.createElement('input'), span=document.createElement('span');input.type='checkbox';input.id=key;span.dataset.i18n=key;label.append(input,span);$('checks').append(label);}
 await PM.load();PM.bindCommon();
 for(const k of checks){$(k).checked=!!PM.settings[k];$(k).addEventListener('change',()=>PM.update({[k]:$(k).checked}));}
 document.querySelector(`input[name=mode][value="${['full','smart','selection'].includes(PM.settings.mode)?PM.settings.mode:'full'}"]`).checked=true;
 for(const e of document.querySelectorAll('input[name=mode]'))e.addEventListener('change',()=>PM.update({mode:e.value}));
 try{[tab]=await chrome.tabs.query({active:true,currentWindow:true});}catch{}
 function showPage(){ $('pageTitle').textContent=tab?.title||PM.t('untitled');$('pageTitle').title=tab?.title||PM.t('untitled');$('pageUrl').textContent=tab?.url||'';$('pageUrl').title=tab?.url||'';}
 showPage();
 const allowed=tab?.id&&/^(https?:|file:)/.test(tab.url||'');
 function message(key){$('status').hidden=!key;$('status').textContent=key?PM.t(key):'';$('status').dataset.key=key||'';}
 document.addEventListener('pm-language',()=>{showPage();if($('status').dataset.key)message($('status').dataset.key);});
 $('extract').disabled=!allowed;if(!allowed)message('unsupported');
 $('extract').addEventListener('click',async()=>{
  if(busy)return;busy=true;message('');$('extract').disabled=true;$('extract').querySelector('span').dataset.i18n='extracting';PM.apply();
  try{
   const options={...PM.settings,mode:document.querySelector('input[name=mode]:checked').value,format:$('rich').checked?'rich':'standard'};for(const k of checks)options[k]=$(k).checked;
   await chrome.scripting.executeScript({target:{tabId:tab.id},files:['extract.js']});
   const [response]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:opts=>globalThis.PageMarkdownExtractor.extract(opts),args:[options]});
   const result=response?.result;if(!result)throw Error('unsupported');if(result.error)throw Error(result.error);
   const id=crypto.randomUUID();const {markdown,...info}=result;const capture={...info,sourceTab:tab.id,options,original:markdown,draft:markdown};
   const size=new TextEncoder().encode(JSON.stringify(capture)).length;if(size>8*1024*1024)throw Error('limit');
   // Do not silently remove other open drafts. Report the quota if exhausted.
   const used=await chrome.storage.session.getBytesInUse(null);
   if(used+size>9*1024*1024)throw Error('limit');
   await chrome.storage.session.set({['capture:'+id]:capture});
   await chrome.tabs.create({url:chrome.runtime.getURL('editor.html')+'?id='+id});window.close();
  }catch(e){const key=['unsupported','noSelection','limit'].includes(e.message)?e.message:/Cannot access|cannot be scripted|permission|chrome:\/\//i.test(e.message)?'unsupported':'error';message(key);console.warn('PageMarkdown:',e);}
  finally{busy=false;$('extract').disabled=!allowed;$('extract').querySelector('span').dataset.i18n='extract';PM.apply();}
 });
})();

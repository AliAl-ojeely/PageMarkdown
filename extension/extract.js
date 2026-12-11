/* PageMarkdown DOM extraction engine. Runs only after an explicit user action. */
(() => {
  'use strict';
  const BLOCKS = new Set('ADDRESS ARTICLE ASIDE BLOCKQUOTE DD DETAILS DIV DL DT FIELDSET FIGCAPTION FIGURE FOOTER FORM H1 H2 H3 H4 H5 H6 HEADER HGROUP HR LI MAIN NAV OL P PRE SECTION SUMMARY TABLE UL'.split(' '));
  const IGNORE = new Set('SCRIPT STYLE NOSCRIPT TEMPLATE SVG CANVAS OBJECT EMBED VIDEO AUDIO SOURCE TRACK LINK META HEAD'.split(' '));
  const normalize = s => s.replace(/\u00a0/g,' ').replace(/[\t\r\n\f ]+/g,' ');
  function escapeMd(s) {
    return s.replace(/([\\`*_\[\]<>~])/g,'\\$1').replace(/(^|\n)([ \t]*)(#{1,6}|[-+]|\d+[.)])(?=\s)/g,'$1$2\\$3');
  }
  const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = (href, base) => {try { const u=new URL(href,base); return /^(https?:|mailto:|tel:)$/.test(u.protocol) ? u.href.replace(/[()\s<>]/g,c=>encodeURIComponent(c)) : ''; }catch{return '';} };
  const trimWrap = (s, start, end=start) => s.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,b,c)=>b?a+start+b+end+c:a+c);
  const block = s => s.trim() ? '\n\n'+s.trim()+'\n\n' : '';
  function compact(md){
    // Preserve fenced code and preformatted whitespace.
    let fence=0, out=[], blanks=0;
    for (const line of md.split('\n')) {
      const m=line.match(/^\s*(`{3,})/);
      if(m){if(!fence)fence=m[1].length;else if(m[1].length>=fence)fence=0;out.push(line);blanks=0;continue;}
      if(fence){out.push(line);continue;}
      const l=line.endsWith('  ') && line.trim() ? line.trimEnd()+'  ' : line.trimEnd();
      if(!l){if(!blanks)out.push('');blanks++;}else{out.push(l);blanks=0;}
    }
    return out.join('\n').trim();
  }
  function extract(options={}) {
    const opt={mode:'full',links:true,format:'standard',inferHeadings:true,includeAlt:true,includeControls:true,includeFrames:true,includeGenerated:false,metadata:true,maxNodes:180000,...options};
    const warnings=new Set(); let count=0, truncated=false, frameCount=0, shadowCount=0, blockedFrames=0, hiddenCount=0, walked=new WeakSet(), selectionRange=null;
    const styleCache=new WeakMap();
    const style=e=>{if(!styleCache.has(e))styleCache.set(e,e.ownerDocument.defaultView.getComputedStyle(e));return styleCache.get(e);};
    function isHidden(el, cs) {
      return el.hidden || cs.display==='none' || cs.visibility==='hidden' || cs.visibility==='collapse' || cs.contentVisibility==='hidden' || Number(cs.opacity)===0 || (el.tagName==='INPUT' && el.type==='hidden');
    }
    const isBlock=(e,cs)=>BLOCKS.has(e.tagName)||/^(block|flow-root|flex|grid|table|list-item)/.test(cs.display);
    const baseSize=Number.parseFloat(style(document.body||document.documentElement).fontSize)||16;
    function formats(el,cs,ctx,content){
      if(!content.trim())return content;
      let b=/^(B|STRONG)$/.test(el.tagName)||Number(cs.fontWeight)>=600||cs.fontWeight==='bold';
      let i=/^(I|EM|CITE|VAR)$/.test(el.tagName)||/italic|oblique/.test(cs.fontStyle);
      // Semantic styles may be inherited; apply each marker only at the outer boundary.
      let u=el.tagName==='U'||cs.textDecorationLine.includes('underline');
      let s=/^(DEL|S|STRIKE)$/.test(el.tagName)||cs.textDecorationLine.includes('line-through');
      let r=content;
      if(s&&!ctx.s)r=trimWrap(r,'~~');
      if(u&&!ctx.u&&opt.format==='rich')r=trimWrap(r,'<u>','</u>');
      if(i&&!ctx.i&&b&&!ctx.b)r=trimWrap(r,'***');
      else {if(i&&!ctx.i)r=trimWrap(r,'*');if(b&&!ctx.b)r=trimWrap(r,'**');}
      if(opt.format==='rich'&&!ctx.heading){
        if(el.tagName==='SUP')r=trimWrap(r,'<sup>','</sup>');
        if(el.tagName==='SUB')r=trimWrap(r,'<sub>','</sub>');
        if(el.tagName==='MARK')r=trimWrap(r,'<mark>','</mark>');
        const px=Number.parseFloat(cs.fontSize);
        if(!isBlock(el,cs) && Number.isFinite(px)&&Math.abs(px-(ctx.size||baseSize))>=2)r=trimWrap(r,`<span style="font-size:${Math.min(200,Math.max(6,px))}px">`,'</span>');
      }
      return r;
    }
    function context(el,cs,ctx,heading=false){return {...ctx,b:ctx.b||heading||/^(B|STRONG)$/.test(el.tagName)||Number(cs.fontWeight)>=600||cs.fontWeight==='bold',i:ctx.i||/^(I|EM|CITE|VAR)$/.test(el.tagName)||/italic|oblique/.test(cs.fontStyle),u:ctx.u||el.tagName==='U'||cs.textDecorationLine.includes('underline'),s:ctx.s||/^(DEL|S|STRIKE)$/.test(el.tagName)||cs.textDecorationLine.includes('line-through'),size:Number.parseFloat(cs.fontSize)||ctx.size,block:isBlock(el,cs),heading:ctx.heading||heading};}
    function nodes(el){
      if(el.shadowRoot){shadowCount++;return [...el.shadowRoot.childNodes];}
      if(el.tagName==='SLOT'){const a=el.assignedNodes({flatten:true});if(a.length)return a;}
      if(el.tagName==='DETAILS'&&!el.open)return [...el.childNodes].filter(n=>n.nodeType===1&&n.tagName==='SUMMARY');
      return [...el.childNodes];
    }
    function pseudo(el,which){
      if(!opt.includeGenerated)return '';
      try{let cs=el.ownerDocument.defaultView.getComputedStyle(el,which);if(cs.display==='none'||cs.visibility==='hidden')return '';let s=cs.content;if(!s||s==='none'||s==='normal'||!/^(["']).*\1$/.test(s))return '';return escapeMd(s.slice(1,-1));}catch{return '';}
    }
    function children(el,ctx){return pseudo(el,'::before')+nodes(el).map(n=>render(n,ctx)).join('')+pseudo(el,'::after');}
    function inlineCell(el,ctx){return compact(render(el,ctx)).replace(/\n+/g,' <br> ').replace(/(?<!\\)\|/g,'\\|');}
    function table(el,ctx){
      const rows=[...el.rows].filter(r=>!isHidden(r,style(r))&&(!selectionRange||selectionRange.intersectsNode(r)));if(!rows.length)return '';
      const data=[];let span=false;
      for(const row of rows){let cells=[...row.cells].filter(c=>!isHidden(c,style(c))&&(!selectionRange||selectionRange.intersectsNode(c))); if(cells.some(c=>c.rowSpan>1||c.colSpan>1))span=true;
        data.push(cells.flatMap(c=>{let val=inlineCell(c,ctx);return [val,...Array(Math.min(30,Math.max(0,c.colSpan-1))).fill('')];}));}
      const cols=Math.max(1,...data.map(x=>x.length));if(span)warnings.add('tableSpans');
      const header=rows[0].parentElement.tagName==='THEAD'||[...rows[0].cells].some(c=>c.tagName==='TH');
      const fmt=r=>'| '+Array.from({length:cols},(_,i)=>r[i]||'').join(' | ')+' |';
      let out=[fmt(header?data[0]:[]),fmt(Array(cols).fill('---')),...(header?data.slice(1):data).map(fmt)].join('\n');
      const caption=el.caption&&!isHidden(el.caption,style(el.caption))?children(el.caption,ctx):'';
      return block((caption?caption+'\n\n':'')+out);
    }
    function list(el,ctx){
      const ordered=el.tagName==='OL';let index=el.hasAttribute('start')?Number(el.getAttribute('start')):(el.reversed?el.children.length:1);const step=el.reversed?-1:1;
      const parts=[];for(const li of [...el.children]){if(li.tagName!=='LI'||isHidden(li,style(li))||(selectionRange&&!selectionRange.intersectsNode(li)))continue;
        if(li.hasAttribute('value'))index=Number(li.getAttribute('value'));
        const marker=ordered?`${index}. `:'- ';index+=step;const innerCtx=context(li,style(li),ctx);let main='',sub=[];
        for(const n of nodes(li)){if(n.nodeType===1&&/^(UL|OL)$/.test(n.tagName)){sub.push(list(n,innerCtx).trim());}else main+=render(n,innerCtx);}
        main=compact(formats(li,style(li),ctx,main));const indent=' '.repeat(marker.length);
        parts.push(marker+main.replace(/\n/g,'\n'+indent)+(sub.length?'\n'+sub.join('\n').split('\n').map(x=>indent+x).join('\n'):''));
      }return block(parts.join('\n'));
    }
    function selectedText(el){const walker=el.ownerDocument.createTreeWalker(el,4);let node,out='';while((node=walker.nextNode())){if(selectionRange.intersectsNode(node)){let a=node===selectionRange.startContainer?selectionRange.startOffset:0,b=node===selectionRange.endContainer?selectionRange.endOffset:node.length;out+=node.nodeValue.slice(a,b);}}return out;}
    function render(n,ctx={size:baseSize}){
      if(selectionRange && !selectionRange.intersectsNode(n))return '';
      if(++count>opt.maxNodes){truncated=true;return '';}
      if(walked.has(n))return '';walked.add(n);
      if(n.nodeType===3){let value=n.nodeValue||'';if(selectionRange){const start=n===selectionRange.startContainer?selectionRange.startOffset:0;const end=n===selectionRange.endContainer?selectionRange.endOffset:value.length;value=value.slice(start,end);}return escapeMd(normalize(value));}
      if(n.nodeType!==1)return '';
      const el=n, tag=el.tagName;if(IGNORE.has(tag))return '';
      const cs=style(el);if(isHidden(el,cs)){hiddenCount++;return '';}
      if(tag==='IFRAME'||tag==='FRAME'){
        if(!opt.includeFrames)return '';
        try{const doc=el.contentDocument;if(doc?.body){frameCount++;return block(render(doc.body,{size:baseSize}));}}catch{}
        blockedFrames++;warnings.add('blockedFrames');return '';
      }
      if(tag==='BR')return '  \n';if(tag==='HR')return block('---');
      if(tag==='IMG')return opt.includeAlt&&el.alt?' '+escapeMd(normalize(el.alt))+' ':'';
      if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'){
        if(!opt.includeControls)return '';
        // Never extract typed values, passwords, selected options or checked state.
        if(tag==='INPUT'&&/^(button|submit|reset)$/.test(el.type))return ' '+escapeMd(el.value||el.getAttribute('aria-label')||'')+' ';
        if(tag==='SELECT')return ' '+escapeMd(el.getAttribute('aria-label')||'')+' ';
        return ' '+escapeMd(el.getAttribute('aria-label')||el.getAttribute('placeholder')||'')+' ';
      }
      if(tag==='PRE'){const raw=selectionRange?selectedText(el):el.innerText??el.textContent??'';const fence='`'.repeat(Math.max(3,...(raw.match(/`+/g)||[]).map(x=>x.length+1)));const lang=el.querySelector('code')?.className?.match(/(?:language-|lang-)([\w+-]+)/)?.[1]||'';return block(fence+lang+'\n'+raw.replace(/\n$/,'')+'\n'+fence);}
      if(tag==='CODE'||tag==='KBD'||tag==='SAMP'){const raw=normalize(selectionRange?selectedText(el):el.textContent||'');const fence='`'.repeat(Math.max(1,...(raw.match(/`+/g)||[]).map(x=>x.length+1)));return raw?fence+(raw.startsWith('`')||raw.endsWith('`')?' '+raw+' ':raw)+fence:'';}
      if(tag==='TABLE')return table(el,ctx);
      if(tag==='UL'||tag==='OL')return list(el,ctx);
      let level=/^H[1-6]$/.test(tag)?Number(tag[1]):el.getAttribute('role')==='heading'?Math.max(1,Math.min(6,Number(el.getAttribute('aria-level'))||2)):0;
      const isB=isBlock(el,cs), size=Number.parseFloat(cs.fontSize)||baseSize;
      if(!level&&opt.inferHeadings&&isB&&/^(DIV|P|SPAN)$/.test(tag)&&!el.querySelector('h1,h2,h3,h4,h5,h6,p,div,ul,ol,table,section,article,header,footer,nav')&&el.innerText?.trim().length>0&&el.innerText.trim().length<=130&&size>=baseSize*1.35&&size>=(ctx.size||baseSize)*1.20&&Number(cs.fontWeight)>=500){level=size>=baseSize*1.9?1:size>=baseSize*1.5?2:3;}
      const structural=isB&&Array.from(el.children).some(k=>!IGNORE.has(k.tagName)&&!isHidden(k,style(k))&&isBlock(k,style(k)));
      const next=context(el,cs,ctx,!!level);if(structural&&!level){next.b=ctx.b;next.i=ctx.i;next.u=ctx.u;next.s=ctx.s;}let content=children(el,next);
      if(!content.trim()&&opt.includeControls&&['BUTTON','A'].includes(tag))content=escapeMd(el.getAttribute('aria-label')||el.title||'');
      if(level){const text=compact(content).replace(/\n+/g,' ');return text?block('#'.repeat(level)+' '+text):'';}
      // Block ancestors often contain other Markdown blocks; don't wrap a whole section in emphasis.
      if(!isB||(!structural&&!/\n\n/.test(content)&&!['BODY','HTML'].includes(tag)))content=formats(el,cs,ctx,content);
      if(tag==='A'&&opt.links){const url=safeUrl(el.getAttribute('href')||'',el.ownerDocument.baseURI);if(url&&el.hasAttribute('href')&&content.trim())content=trimWrap(content,'[',']('+url+')');}
      if(tag==='BLOCKQUOTE')return block(compact(content).split('\n').map(l=>l?'> '+l:'>').join('\n'));
      if(tag==='DT')return block(content);
      if(tag==='DD')return block(content);
      if(isB)return block(content);
      return content;
    }
    let root=document.body||document.documentElement;
    if(opt.mode==='smart'){
      const candidates=[...document.querySelectorAll('article,main,[role="main"]')].filter(e=>!isHidden(e,style(e)));
      root=candidates.sort((a,b)=>(b.innerText||'').length-(a.innerText||'').length)[0]||root;
      if(root===document.body)warnings.add('smartFallback');
    }
    let markdown='';
    if(opt.mode==='selection'){
      const sel=window.getSelection();if(!sel||sel.isCollapsed)return {error:'noSelection'};
      selectionRange=sel.getRangeAt(0);
      const ancestor=selectionRange.commonAncestorContainer;
      let selectedRoot=ancestor.nodeType===1?ancestor:ancestor.parentElement;
      // Preserve list and table context where relevant, without modifying the page.
      selectedRoot=selectedRoot.closest('table,ol,ul')||selectedRoot;
      markdown=compact(render(selectedRoot,{size:baseSize}));
      if(!markdown)markdown=escapeMd(sel.toString());
    }else markdown=compact(render(root,{size:baseSize}));
    if(truncated)warnings.add('truncated');
    if(!markdown.trim())warnings.add('empty');
    const title=document.title||location.hostname;
    const url=location.href;
    if(opt.metadata&&markdown)markdown=`<!-- PageMarkdown | ${escapeHtml(title).replace(/--/g,'- -')} | ${escapeHtml(url).replace(/--/g,'- -')} -->\n\n`+markdown;
    return {markdown,title,url,mode:opt.mode,capturedAt:new Date().toISOString(),stats:{nodes:count,hidden:hiddenCount,frames:frameCount,blockedFrames,shadowRoots:shadowCount},warnings:[...warnings]};
  }
  globalThis.PageMarkdownExtractor={extract};
})();

// usage: node measure.js <featureDir>   (e.g. pkg/1-people-list) — measures every export at its board size
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const P=process.argv[2];
(async()=>{
const b=await chromium.launch();
const scrDir=P+'/screens';
const HG=require('/home/claude/hg/node_modules/@hugeicons/core-free-icons');const nrm=x=>(x||'').replace(/\s+/g,' ').trim();
const ICONS={};for(const k of Object.keys(HG)){if(!k.endsWith('Icon'))continue;const v=HG[k];if(!Array.isArray(v))continue;const key=v.map(([t,a])=>t==='path'?'path:'+nrm(a.d):t+':'+[a.cx,a.cy,a.r,a.x,a.y,a.width,a.height,a.rx].join(',')).sort().join('|');if(!ICONS[key]||k.length<ICONS[key].length)ICONS[key]=k}
const index=[];
for(const s of fs.readdirSync(scrDir)){
 const ex=scrDir+'/'+s+'/export'; if(!fs.existsSync(ex))continue;
 const css=['docs.css','cal.css','noddo-tokens.css'].map(f=>fs.readFileSync(ex+'/assets/'+f,'utf8')).join('\n');
 const VARS=[...new Set(css.match(/--[a-zA-Z0-9-]+(?=\s*:)/g))];
 fs.mkdirSync(P+'/measurements/'+s,{recursive:true});fs.mkdirSync(P+'/renders-2x/'+s,{recursive:true});
 for(const f of fs.readdirSync(ex).filter(f=>f.endsWith('.html')).sort()){
  const air=/Air13/.test(f);const vp=air?{width:1440,height:932}:{width:1710,height:1112};
  const ctx=await b.newContext({viewport:vp,deviceScaleFactor:2});const page=await ctx.newPage();
  await page.goto('file://'+path.resolve(ex,f));await page.waitForTimeout(400);
  const name=f.replace('.html','');
  await page.screenshot({path:`${P}/renders-2x/${s}/${name}@2x.png`});
  const data=await page.evaluate(([VARS,ICONS])=>{
   const app=document.querySelector('[data-theme]')||document.documentElement;
   const tmp=document.createElement('span');app.appendChild(tmp);
   const norm=v=>{tmp.style.color='';tmp.style.color=v;return tmp.style.color?getComputedStyle(tmp).color:null};
   const cs=getComputedStyle(app);const all={};
   for(const n of VARS){const v=cs.getPropertyValue(n).trim();if(!v||v.length>40)continue;const c=norm(v);if(!c||c==='rgba(0, 0, 0, 0)')continue;(all[c]=all[c]||[]).push(n)}
   const rank=(n,kind)=>{const pref={bg:['--surface','--bg','--accent','--field','--fill'],fg:['--text','--icon','--accent','--link'],bd:['--border','--divider','--field','--accent']}[kind];let i=pref.findIndex(p=>n.startsWith(p));if(i<0)i=9;if(/^--(status|on-|tag-|wine|gray|dark|cal|chart)/.test(n))i+=5;return i*100+n.length};
   tmp.remove();
   const tok=(c,kind='fg')=>{if(!c||!all[c])return c;const n=[...all[c]].sort((a,b)=>rank(a,kind)-rank(b,kind))[0];return `${c} (${n})`};
   const side=document.querySelector('nav.side');const out=[];
   const cls=e=>{const c=(e.className&&e.className.baseVal!==undefined)?e.className.baseVal:e.className;return (c||'').toString().trim().split(/\s+/).filter(Boolean).join('.')};
   const pathOf=e=>{const parts=[];let x=e;while(x&&x!==app&&parts.length<3){const c=cls(x);parts.unshift(x.tagName.toLowerCase()+(c?'.'+c:''));x=x.parentElement}return parts.join(' > ')};
   document.querySelectorAll('[data-theme] *').forEach(e=>{
    if(side&&side.contains(e))return;if(e.closest('svg')&&e.tagName!=='svg')return;
    const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return;
    const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return;
    const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();
    const boxed=s.backgroundColor!=='rgba(0, 0, 0, 0)'||(s.borderTopStyle!=='none'&&s.borderTopWidth!=='0px')||(s.borderBottomStyle!=='none'&&s.borderBottomWidth!=='0px')||s.boxShadow!=='none';
    const isIcon=e.tagName==='svg';const field=/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.tagName);
    const pse=['::before','::after'].some(pe=>{const ps=getComputedStyle(e,pe);return ps.content&&ps.content!=='none'&&ps.content!=='normal'&&ps.display!=='none'});
    if(!own&&!boxed&&!isIcon&&!field&&!pse)return;
    const o={sel:pathOf(e),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};
    if(own){o.text=own.slice(0,140);o.font=`${s.fontFamily.split(',')[0].replace(/"/g,'')} ${s.fontSize}/${s.lineHeight} ${s.fontWeight}`;if(s.letterSpacing!=='normal')o.ls=s.letterSpacing;o.color=tok(s.color)}
    if(isIcon){const nr=x=>(x||'').replace(/\s+/g,' ').trim();const key=[...e.children].map(c=>{const t=c.tagName.toLowerCase();const g=n=>c.getAttribute(n)??undefined;return t==='path'?'path:'+nr(g('d')):t+':'+[g('cx'),g('cy'),g('r'),g('x'),g('y'),g('width'),g('height'),g('rx')].join(',')}).sort().join('|');o.icon=ICONS[key]||'custom';o.color=tok(s.color);const sw=e.querySelector('[stroke-width]');if(sw)o.stroke=sw.getAttribute('stroke-width')}
    if(s.backgroundColor!=='rgba(0, 0, 0, 0)')o.bg=tok(s.backgroundColor,'bg');
    const bd=['Top','Right','Bottom','Left'].map(k=>s['border'+k+'Style']!=='none'&&s['border'+k+'Width']!=='0px'?`${s['border'+k+'Width']} ${s['border'+k+'Style']} ${tok(s['border'+k+'Color'],'bd')}`:'0');
    if(bd.some(x=>x!=='0'))o.border=bd.every(x=>x===bd[0])?bd[0]:'T '+bd.join(' | ');
    if(s.borderRadius!=='0px')o.radius=s.borderRadius;if(s.boxShadow!=='none')o.shadow=s.boxShadow;if(s.padding!=='0px')o.padding=s.padding;
    if((s.display.includes('flex')||s.display.includes('grid'))&&s.gap!=='normal'&&s.gap!=='0px')o.gap=s.gap;
    if(s.display.includes('grid')&&s.gridTemplateColumns!=='none')o.grid=s.gridTemplateColumns;
    out.push(o);
    for(const pe of ['::before','::after']){const ps=getComputedStyle(e,pe);if(!ps.content||ps.content==='none'||ps.content==='normal'||ps.display==='none')continue;
      const q={sel:o.sel+pe,pseudo:true,box:`left ${ps.left} top ${ps.top} right ${ps.right} bottom ${ps.bottom} · ${ps.width}×${ps.height}`};
      if(ps.backgroundColor!=='rgba(0, 0, 0, 0)')q.bg=tok(ps.backgroundColor,'bg');if(ps.borderRadius!=='0px')q.radius=ps.borderRadius;if(ps.backgroundImage!=='none')q.bgimg=ps.backgroundImage.slice(0,160);out.push(q)}
   });
   return {title:document.title,els:out};
  },[VARS,ICONS]);
  fs.writeFileSync(`${P}/measurements/${s}/${name}.json`,JSON.stringify(data,null,1));
  const md=[`# ${s} / ${name}`,'',`Board: ${data.title}`,'',`Rendered at ${vp.width}×${vp.height} (the board frame). x/y from the top-left of the frame; the sidebar is left out (it is the approved sidebar, shipped 30 Nov). Colours: rgb + the token they resolve to. Picture: \`renders-2x/${s}/${name}@2x.png\`, \`screens/${s}/images/${name}.png\`.`,'','| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |','|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
  data.els.forEach((o,i)=>md.push(`| ${i+1} | \`${o.sel}\`${o.icon?' (icon: '+o.icon+')':''}${o.grid?' grid '+o.grid:''} | ${(o.text||'').replace(/\|/g,'\\|')} | ${o.pseudo?o.box:o.x+','+o.y} | ${o.pseudo?'':o.w+'×'+o.h} | ${o.font||''}${o.ls?' ls '+o.ls:''} | ${o.color||''}${o.stroke?' stroke '+o.stroke:''} | ${o.bg||''}${o.bgimg?' '+o.bgimg:''} | ${o.border||''} | ${o.radius||''} | ${o.padding||''} | ${o.gap||''} | ${o.shadow||''} |`));
  fs.writeFileSync(`${P}/measurements/${s}/${name}.md`,md.join('\n')+'\n');
  index.push(`${s}/${name}: ${data.els.length} elements`);await ctx.close();
 }
}
fs.writeFileSync(P+'/measurements/INDEX.txt',index.join('\n')+'\n');await b.close();})();

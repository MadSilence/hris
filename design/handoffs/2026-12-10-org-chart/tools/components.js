const {chromium}=require('playwright');const fs=require('fs');
const P=process.argv[2];const S=P+'/screens/org-chart';
const list=JSON.parse(fs.readFileSync(__dirname+'/components.json'));
const css=['docs.css','cal.css'].map(f=>fs.readFileSync(S+'/export/assets/'+f,'utf8')).join('\n');
const rules=[];css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/([^{}]+)\{([^{}]*)\}/g,(m,sel,body)=>{rules.push([sel.trim(),body.trim()]);return ''});
(async()=>{const b=await chromium.launch();fs.mkdirSync(P+'/components',{recursive:true});const gal=[];const miss=[];
for(const [name,file,sel,desc] of list){
 const ctx=await b.newContext({viewport:/Air13/.test(file)?{width:1440,height:932}:{width:1710,height:1112},deviceScaleFactor:2});const p=await ctx.newPage();
 await p.goto(`file://${S}/export/${file}.html`);await p.waitForTimeout(250);
 const h=await p.$(sel);if(!h){miss.push(name);await ctx.close();continue}
 const bb=await h.boundingBox();const m=12;
 await p.screenshot({path:`${P}/components/${name}@2x.png`,clip:{x:Math.max(0,bb.x-m),y:Math.max(0,bb.y-m),width:Math.min(1710,bb.width+2*m),height:Math.min(1112,bb.height+2*m)}});
 const style=await p.evaluate(()=>[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n'));
 const tree=await h.evaluate(root=>{const out=[];const walk=(e,d)=>{if(out.length>160)return;const r=e.getBoundingClientRect();if(r.width<1)return;const s=getComputedStyle(e);const c=(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)||'';const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();
  const pr=[`${Math.round(r.width)}×${Math.round(r.height)}`];if(own)pr.push(`"${own.slice(0,60)}" ${s.fontFamily.split(',')[0].replace(/"/g,'')} ${s.fontSize}/${s.lineHeight} ${s.fontWeight} ${s.color}`);
  if(e.tagName==='svg')pr.push('icon '+s.color);if(s.backgroundColor!=='rgba(0, 0, 0, 0)')pr.push('bg '+s.backgroundColor);
  if(s.borderTopStyle!=='none'&&s.borderTopWidth!=='0px')pr.push('border '+s.borderTopWidth+' '+s.borderTopColor);if(s.borderRadius!=='0px')pr.push('radius '+s.borderRadius);
  if(s.padding!=='0px')pr.push('padding '+s.padding);if(s.gap&&s.gap!=='normal')pr.push('gap '+s.gap);if(s.boxShadow!=='none')pr.push('shadow '+s.boxShadow);if(s.display.includes('grid'))pr.push('grid '+s.gridTemplateColumns);
  for(const pe of ['::before','::after']){const ps=getComputedStyle(e,pe);if(ps.content&&ps.content!=='none'&&ps.content!=='normal'&&ps.display!=='none')pr.push(`${pe} ${ps.width}×${ps.height} left ${ps.left} top ${ps.top} bg ${ps.backgroundColor} radius ${ps.borderRadius}`)}
  out.push('  '.repeat(d)+`${e.tagName.toLowerCase()}${c?'.'+c.trim().split(/\s+/).join('.'):''} — ${pr.join(' · ')}`);if(e.tagName!=='svg')for(const ch of e.children)walk(ch,d+1)};walk(root,0);return out});
 const cls=await h.evaluate(e=>{const set=new Set();const add=x=>{const c=(x.className&&x.className.baseVal!==undefined?x.className.baseVal:x.className)||'';c.split(/\s+/).filter(Boolean).forEach(k=>set.add(k))};add(e);[...e.querySelectorAll('*')].slice(0,80).forEach(add);return [...set]});
 const generic=new Set(['i','i14','i16','b','on','r','t','x','grow','btn','sec','pri','gh','sm','av']);
 const keys=cls.filter(k=>!generic.has(k)&&!/^t-/.test(k));
 const allRules=[...rules];style.replace(/\/\*[\s\S]*?\*\//g,'').replace(/([^{}]+)\{([^{}]*)\}/g,(m,s2,b2)=>{allRules.push([s2.trim(),b2.trim()]);return ''});
 const matched=allRules.filter(([s])=>keys.some(k=>new RegExp('\\.'+k.replace(/-/g,'\\-')+'(?![\\w-])').test(s)));
 fs.writeFileSync(`${P}/components/${name}.md`,[`# ${name}`,'',desc,'',`Source: \`screens/org-chart/export/${file}.html\`. Crop at 2×: \`components/${name}@2x.png\`.`,'','## Computed (final values)','','```',...tree,'```','','## CSS rules for these classes (board CSS + the page\'s own styles, cascade order — later wins)','','```css',...matched.map(([s,b])=>`${s}{${b}}`),'```',''].join('\n'));
 gal.push(`<figure><img src="${name}@2x.png"><figcaption><b>${name}</b> — ${desc} · <a href="${name}.md">values</a> · ${file}</figcaption></figure>`);await ctx.close();
}
fs.writeFileSync(P+'/components/index.html',`<!DOCTYPE html><html><head><meta charset=utf-8><title>Org chart — components as drawn</title><style>body{font:13px Inter,sans-serif;margin:24px;background:#F7F7F8}figure{background:#fff;border:1px solid #EAEAEC;border-radius:12px;padding:16px;margin:0 0 16px}img{max-width:100%;display:block;margin-bottom:8px}</style></head><body><h1>Org chart — every component as drawn</h1>${gal.join('')}</body></html>`);
console.log('done',gal.length,'missing',miss.join(','));await b.close()})();

// node shots.js <screen dir>  → images/<name>.png at the board size (1710×1112; *Air13 at 1440×932), 1×
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
const S=process.argv[2];for(const f of fs.readdirSync(S+'/export').filter(f=>f.endsWith('.html')).sort()){const air=/Air13/.test(f);
const p=await b.newPage({viewport:air?{width:1440,height:932}:{width:1710,height:1112}});await p.goto('file://'+S+'/export/'+f);await p.waitForTimeout(400);
await p.screenshot({path:S+'/images/'+f.replace('.html','.png')});await p.close();}await b.close()})()

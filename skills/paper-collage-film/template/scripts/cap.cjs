// node scripts/cap.cjs still outdir "2.5 7 9.1"            quick looks (n=8)
// node scripts/cap.cjs seq outdir fromSec toSec [workers=3] real frames; only that range is redrawn
// env: FPS=30|60  W=1920 H=1080  N=32
const path=require('path'),fs=require('fs'),http=require('http'),{createRequire}=require('module');
const load=()=>{for(const d of[process.cwd(),__dirname,process.env.PW_DIR].filter(Boolean))try{return createRequire(path.join(d,'x.js'))('playwright')}catch{}console.error('Playwright not found: npm i playwright in this folder, or set PW_DIR');process.exit(1)};
const{chromium}=load(),args=[...(process.platform=='win32'?['--use-angle=d3d11']:process.platform=='darwin'?['--use-angle=metal']:[]),'--enable-gpu','--ignore-gpu-blocklist'],browser=async()=>{let err;for(const channel of process.platform=='win32'?['msedge','chrome',undefined]:['chrome','msedge',undefined])try{return await chromium.launch({channel,args})}catch(e){err=e}throw err},root=path.join(__dirname,'../web'),MT={'.js':'text/javascript','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'};
const E=process.env,FPS=+(E.FPS||30),W=+(E.W||1920),H=+(E.H||1080),[mode,dir,a,b,w]=process.argv.slice(2),N=+(E.N||(mode=='still'?8:32));fs.mkdirSync(dir,{recursive:true});
const jobs=mode=='still'?a.trim().split(/[ ,]+/).map(t=>[+t,'t'+(+t).toFixed(2)]):Array.from({length:Math.round(b*FPS)-Math.round(a*FPS)},(_,i)=>{const f=Math.round(a*FPS)+i;return[f/FPS,'f'+String(f).padStart(5,'0')]});
const srv=http.createServer((q,s)=>fs.readFile(path.join(root,decodeURIComponent(q.url.split('?')[0])),(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':MT[path.extname(q.url.split('?')[0])]||'application/octet-stream'});s.end(d)})).listen(0,async()=>{
  const t0=Date.now(),k=mode=='still'?1:Math.min(+(w||3),Math.ceil(jobs.length/20)||1);let bad=0;
  await Promise.all(Array.from({length:k},async(_,i)=>{const br=await browser();const p=await br.newPage({viewport:{width:W,height:H}});
    p.on('console',m=>/404/.test(m.text())||console.log('[page]',m.text().slice(0,500)));p.on('pageerror',e=>console.log('[err]',e.message));p.on('response',r=>r.status()>=400&&!/favicon/.test(r.url())&&console.log('[missing]',r.url()));
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?n=${N}&w=${W}&h=${H}&fps=${FPS}`);try{await p.waitForFunction(()=>window.ready,null,{timeout:20000})}catch{bad=1;console.log('Scene never became ready: see the messages above');return br.close()}
    const c=Math.ceil(jobs.length/k);for(const[t,nm]of jobs.slice(i*c,i*c+c)){const u=await p.evaluate(t=>{window.renderAt(t);return document.querySelector('canvas').toDataURL('image/jpeg',.96)},t);fs.writeFileSync(path.join(dir,nm+'.jpg'),Buffer.from(u.split(',')[1],'base64'))}await br.close()}));
  if(!bad)console.log(jobs.length,'frames',((Date.now()-t0)/1000).toFixed(1)+'s');srv.close();process.exitCode=bad});

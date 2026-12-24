import * as T from './three.module.js';
const W=1920,H=1080,PW=2.148,PH=3.2,N=+(new URLSearchParams(location.search).get('n')||16);
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
R.setSize(W,H);R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputColorSpace=T.SRGBColorSpace;document.body.appendChild(R.domElement);
const S=new T.Scene();let PAR=S;S.background=new T.Color('#1a0606');
const cam=new T.PerspectiveCamera(32,W/H,.1,60);
const L=new T.TextureLoader(),P=[];
const tex=(f,srgb=true)=>{const t=L.load('tex/'+f,()=>0,undefined,()=>console.log('MISSING '+f));P.push(new Promise(r=>{const i=setInterval(()=>{if(t.image&&t.image.complete){clearInterval(i);r()}},20)}));if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
const bump=tex('bump.png',false);bump.wrapS=bump.wrapT=T.RepeatWrapping;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,b)=>clamp((t-a)/(b-a)),io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,3),inn=x=>x*x*x,mix=(a,b,k)=>a+(b-a)*k;
const h=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const G=new T.Vector2(.5,.866).normalize();
const uF={value:-99},uHole={value:null};
// mode 0 plain, 1 painting (full until the tear passes, torn after), 2 loose piece (only what the tear has freed)
function patch(m,mode){if(!mode)return m;m.onBeforeCompile=s=>{s.uniforms.uF=uF;s.uniforms.uHole=uHole;
  s.fragmentShader='uniform float uF;uniform sampler2D uHole;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float sA=dot((vMapUv-.5)*vec2(${PW},${PH}),vec2(${G.x},${G.y}));
  ${mode==1?'if(sA>uF){vec4 hc=texture2D(uHole,vMapUv);diffuseColor=vec4(hc.rgb,hc.a);}':'if(sA<uF-.004)discard;'}`)};m.customProgramCacheKey=()=>'m'+mode;return m}
function paper(t,w,hh,{mode=0,side=T.DoubleSide,geo,bend=0,rough=.95,bs=.9}={}){
  const g=geo||new T.PlaneGeometry(w,hh,bend?14:1,bend?14:1);
  if(bend){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/w*2,y=p.getY(i)/hh*2;p.setZ(i,bend*(x*x*.6+y*y*.5-.35*x*y))}g.computeVertexNormals()}
  const m=new T.Mesh(g,patch(new T.MeshStandardMaterial({map:t,alphaTest:.5,roughness:rough,side,bumpMap:bump,bumpScale:bs}),mode));
  m.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.5,side:T.DoubleSide}),mode);
  m.castShadow=m.receiveShadow=true;return m}
const put=(m,x,y,z,r=0)=>{m.position.set(x,y,z);m.rotation.z=r;PAR.add(m);return m};

const Q=(x,a)=>a+x;const grp=()=>{const g=new T.Group();S.add(g);return g};
const A=grp(),B=grp(),C=grp(),E=grp(),FR=grp(),GG=grp();const X2=14.4,Z2=-35;
B.position.set(0,0,-11);C.position.set(X2,0,-23);E.position.set(X2,0,Z2);FR.position.set(X2,0,Z2);GG.position.set(X2,0,Z2);
const TX={};const tx=n=>TX[n]||(TX[n]=tex(n));
const later=[];const items=[];
// place a cut-out by height once its picture has loaded; every piece knows how it arrives and leaves
function card(par,f,hh,x,y,z,r=0,o={}){const it={t:tx(f),hh,x,y,z,r,b:.05,kin:'slap',in:-9,out:999,kout:'D',id:items.length+1,d:.17,...o};
  later.push(()=>{const w=hh*it.t.image.width/it.t.image.height;const g=new T.PlaneGeometry(w,hh,14,10);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/w*2,b=p.getY(i)/hh*2;p.setZ(i,it.b*(a*a*.6+b*b*.4-.35*a*b))}
    if(it.pivot=='bottom')g.translate(0,hh/2,0);if(it.pivot=='left')g.translate(w/2,0,0);g.computeVertexNormals();
    it.m=paper(it.t,w,hh,{geo:g});if(it.flip)it.m.scale.x=-1;PAR=par;put(it.m,x,y,z,r);PAR=S});items.push(it);return it}
const word=(par,pre,n,hh,x,y,z,step,t0,o={})=>[...Array(n).keys()].map(i=>card(par,pre+(i+(o.from||0))+'.png',hh,x+i*step+((o.gap&&i>=o.gap[0])?o.gap[1]:0),y+(h(i+40)-.5)*.14,z+i*.05,(h(i+50)-.5)*.24,{in:t0+i*(o.st||.07),...o}));
// ================= SET A: the wall
PAR=A;const rb=paper(tex('redbg.jpg'),9,9);put(rb,0,0,-.55,.03);
put(paper(tex('wallc.png'),6.4,8.87),.25,-.385,0);
for(const s of[-1,1]){const t=tex('wall.jpg');t.wrapS=T.RepeatWrapping;t.repeat.x=-1;put(paper(t,6.4,8.87),.25+s*6.4,-.385,0)}
uHole.value=tex('hole.png');put(paper(tex('full.png'),PW,PH,{mode:1}),0,0,.03);
const scr=(f,w,a,x,y,z,r,b=.05)=>put(paper(tex(f),w,w*a,{bend:b}),x,y,z,r);
scr('black.png',3.6,.7,-3.9,1.55,.07,-.06);scr('news1.png',3.3,.6,-3.7,1.0,.16,.07,.1);scr('red.png',2.5,.5,-4.7,-.35,.12,-.2);scr('paris.png',2.9,.65,-3.5,-1.7,.2,-.05,.09);
scr('red.png',3.1,.5,3.6,2.0,.08,.1);scr('news3.png',2.7,.74,3.9,1.1,.2,-.07,.1);scr('news2.png',2.2,.87,2.75,-1.55,.14,.06,.08);scr('crowd1.png',3.0,.49,4.4,-1.2,.28,-.09,.1);scr('black.png',2.2,.7,5.4,.0,.1,.3);
const tg=new T.MeshStandardMaterial({color:'#e2cf9a',transparent:true,opacity:.62,roughness:.5});
for(const[x,y,r]of[[-1.05,1.58,.75],[1.05,1.58,-.7],[-1.06,-1.56,-.8],[1.05,-1.57,.72]]){const m=new T.Mesh(new T.PlaneGeometry(.62,.19),tg);m.receiveShadow=true;put(m,x,y,.045,r)}
const nx=130,ny=190,geo=new T.PlaneGeometry(PW,PH,nx,ny),base=geo.attributes.position.array.slice();
const piece=new T.Group();piece.add(paper(tx('piece.png'),0,0,{geo,mode:2,side:T.FrontSide}),paper(tex('back.png'),0,0,{geo,mode:2,side:T.BackSide,bs:1.6}));A.add(piece);
function cpt(x,y,f,r,tm,wob){const s=x*G.x+y*G.y,c=-x*G.y+y*G.x,rr=r*(1+.22*c+.12*Math.sin(c*3+wob)),q=s-f-.10*Math.sin(c*2.1+wob*.7);let s2=s,z=0;
  if(q>0){const a=q/rr;if(a<tm){s2=s-q+rr*Math.sin(a);z=rr*(1-Math.cos(a))}else{const e=q-tm*rr;s2=s-q+rr*Math.sin(tm)+e*Math.cos(tm);z=rr*(1-Math.cos(tm))+e*Math.sin(tm)}z+=.035*Math.sin(s*7+wob)*clamp(q)}
  return[s2*G.x-c*G.y,s2*G.y+c*G.x,z+.034]}
let ck='';function curl(f,r,tm,wob){const k=[f,r,tm,wob].map(v=>v.toFixed(4)).join();if(k==ck)return;ck=k;const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...cpt(base[i*3],base[i*3+1],f,r,tm,wob));p.needsUpdate=true;geo.computeVertexNormals()}
let hand;later.push(()=>{const t=tx('hand1.png'),hh=2.35,w=hh*t.image.width/t.image.height,g=new T.PlaneGeometry(w,hh,8,8);g.translate(w/2-59/t.image.width*w,-hh/2+359/t.image.height*hh,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.12*p.getX(i));g.computeVertexNormals();hand=paper(t,w,hh,{geo:g});hand.scale.x=-1;PAR=A;put(hand,0,0,0);PAR=S});tx('hand1.png');
// crowd: 7 real Parisians of 1911 plus 12 new ones
let HT;P.push(fetch('tex/hats.json').then(r=>r.json()).then(j=>HT=j));for(const n of'HJKLMO'){tx('hat'+n+'.png');tx('bare'+n+'.png')}const crowd=[];for(const n of'ABCDEFGHIJKLMNOPQRS')tx(n+'.png');
const rows=[{z:1.7,y:-.62,h:2.5,n:'RMBIDLCQFNJAO',dx:.88},{z:2.8,y:-1.1,h:2.6,n:'SHPEOKBGIM',dx:1.0},{z:4.1,y:-1.46,h:2.7,n:'JDNKQAR',dx:1.14}];
later.push(()=>{PAR=A;rows.forEach((r,ri)=>[...r.n].forEach((n,i)=>{const t=tx(n+'.png'),im=t.image,id=ri*20+i,nw=n>'G',hh=r.h*(nw?im.height/1500*1.62:im.height/1040)*(.96+.08*h(id)),w=hh*im.width/im.height;
  const g=new T.PlaneGeometry(w,hh,10,1);g.translate(0,-hh/2,0);const p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,-.10*Math.pow(p.getX(k)/w*2,2));g.computeVertexNormals();
  const m=paper(t,0,0,{geo:g});m.scale.x=h(id+9)>.5?1:-1;const x=(i-(r.n.length-1)/2)*r.dx+(h(id+3)-.5)*.3;
  put(m,x,r.y+(h(id+5)-.5)*.26+({K:-.42,P:.3,R:.12,J:.12}[n]||0),r.z+(h(id+7)-.5)*.45);const c={m,x,y:m.position.y,id,ri,n,hh};crowd.push(c);if(HT[n]){const bt=tx('bare'+n+'.png'),b=paper(bt,0,0,{geo:g});b.scale.x=m.scale.x;c.bare=put(b,m.position.x,m.position.y,m.position.z);const ph=hh*HT[n],hg=new T.PlaneGeometry(w,ph,8,1);const hp=hg.attributes.position;for(let k=0;k<hp.count;k++)hp.setZ(k,-.10*Math.pow(hp.getX(k)/w*2,2));hg.computeVertexNormals();c.hat=put(paper(tx('hat'+n+'.png'),0,0,{geo:hg}),0,0,0);c.hat.scale.x=m.scale.x;c.ph=ph}}));PAR=S});
const w1=word(A,'y',4,.86,-3.02,1.32,.42,.6,.55,{out:6.84,kout:'fly',st:.1});
word(A,'g',4,.9,1.32,-.3,.5,.68,6.62,{out:12,st:.05});
const bits=[];const bg=new T.MeshStandardMaterial({color:'#f1eadb',side:T.DoubleSide,roughness:1});
for(let i=0;i<46;i++){const g=new T.BufferGeometry(),a=.018+.05*h(i+200)**2;const v=[];for(let k=0;k<5;k++){const q=k/5*6.283,r=a*(.5+h(i*7+k));v.push(Math.cos(q)*r,Math.sin(q)*r*.6,0)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex([0,1,2,0,2,3,0,3,4]);g.computeVertexNormals();const m=new T.Mesh(g,bg);m.castShadow=true;A.add(m);bits.push(m)}
// second visit: a day goes by
card(A,'guard.png',2.95,-2.25,-.85,1.3,0,{in:19.75,kin:'up',out:26,snore:1});
word(A,'h',2,1.0,1.4,1.55,.55,.72,20.25,{out:26});word(A,'h',5,.68,1.3,.72,.6,.44,20.42,{from:2,out:26});
const strollers=[['I',20.0,1],['J',20.75,-1],['P',21.35,1],['M',21.9,-1]].map(([n,t0,dir],i)=>{const s={n,t0,dir,i};later.push(()=>{const t=tx(n+'.png'),hh=3.7,w=hh*t.image.width/t.image.height;PAR=A;s.m=put(paper(t,w,hh,{bend:.05}),0,-1.1,2.5+i*.15);PAR=S});return s});
card(A,'photog.png',3.0,2.35,-1.2,1.9,0,{in:22.65,kin:'right',out:24.72,kout:'R',od:.2});
function hatsUp(s){crowd.forEach(c=>{if(!c.hat)return;const t0=46.42+h(c.id+500)*.42,a=s-t0,up=a>0;c.bare.visible=up;c.hat.visible=up;if(!up)return;c.m.visible=false;c.bare.position.copy(c.m.position);c.bare.rotation.copy(c.m.rotation);
  const v=5.6+h(c.id+510)*1.0,sg=c.x>0?1:-1;c.hat.position.set(c.m.position.x+sg*(.9+.5*h(c.id+530))*a,c.m.position.y-c.ph/2+v*a-3.7*a*a,c.m.position.z-.04-.5*Math.min(a,1.2));c.hat.rotation.set(.8*Math.sin(a*3),0,sg*a*(2.6+2.4*h(c.id+540)))})}
const shower=[];for(let i=0;i<18;i++)later.push(()=>{const n='HJKLMO'[i%6],t=tx('hat'+n+'.png'),w=1.3+.35*h(i+700),hh=w*t.image.height/t.image.width;PAR=A;const m=put(paper(t,w,hh,{bend:.06}),0,0,1);PAR=S;const sd=i%2?1:-1;shower.push({m,i,sd,x:sd*(1.3+.29*((i>>1)*5%9)+.15*h(i+710)),t0:46.45+.95*(i/18)+.1*h(i+720),v:6.9+1.5*h(i+730)})});
const late=[['C',42.7,1],['I',43.7,-1]].map(([n,t0,dir],i)=>{const q={n,t0,dir,i};later.push(()=>{const t=tx(n+'.png'),hh=3.6,w=hh*t.image.width/t.image.height;PAR=A;q.m=put(paper(t,w,hh,{bend:.05}),0,0,2.25+i*.12);PAR=S});return q});
card(A,'photog.png',2.9,3.0,-.75,1.35,0,{in:42.35,kin:'right'});
// ================= SET B: the newspaper unfolds
PAR=B;const dark=new T.MeshStandardMaterial({color:'#1b1817',roughness:1,bumpMap:bump,bumpScale:1.2});
for(const[w,hh,x,y]of[[25,14,.6,0],[12,14,21.7,0],[2.6,4,14.4,4.6],[2.6,4,14.4,-4.6]]){const m=new T.Mesh(new T.PlaneGeometry(w,hh),dark);m.receiveShadow=m.castShadow=true;put(m,x,y,-1.6)}
for(const[f,w,a,x,y,z,r]of[['red.png',7,.5,1.2,-1.5,-1.3,.08],['bignews.png',7,.6,-1.6,1.3,-1.1,-.05],['crowd1.png',5,.49,4.6,2.0,-1.2,.06],['red.png',6,.5,8,1.7,-1.35,-.1],['paris.png',5,.65,6.2,-1.9,-1.0,.05],['bignews.png',6.6,.6,9.4,-1.6,-1.2,.06],['black.png',5,.7,10.8,2.0,-.9,.1],['p_court.png',5,.52,9.9,1.9,-1.1,-.04]])scr(f,w,a,x,y,z,r,.08);
PAR=S;
card(B,'p_face.png',3.5,-1.0,.05,.2,-.04,{in:7.7,kin:'slap'});
const cas=card(B,'full.png',2.35,1.75,-.05,.25,.05,{in:8.3});
card(B,'p_smock.png',3.4,4.5,-1.7,.15,.03,{in:10.25,kin:'fold',pivot:'bottom',d:.32});
card(B,'p_take.png',3.5,7.75,-1.75,.25,-.03,{in:11.5,kin:'fold',pivot:'bottom',d:.32});
card(B,'p_carry.png',3.4,11.1,-1.7,.15,.03,{in:12.6,kin:'fold',pivot:'bottom',d:.3});
const stair=card(B,'p_stair.png',4.3,X2-1.32,0,.3,0,{in:13.2,kin:'fold',pivot:'left',d:.3,b:.02});
let glass;later.push(()=>{const g=new T.Mesh(new T.PlaneGeometry(1.85,2.65),new T.MeshStandardMaterial({color:'#dfeee9',transparent:true,opacity:.26,roughness:.08}));PAR=B;glass=new T.Group();glass.add(g);
  const fm=new T.MeshStandardMaterial({color:'#2a2523',roughness:.8});for(const[w,hh,x,y]of[[2.0,.13,0,1.33],[2.0,.13,0,-1.33],[.13,2.7,-.95,0],[.13,2.7,.95,0]]){const b=new T.Mesh(new T.BoxGeometry(w,hh,.14),fm);b.position.set(x,y,0);b.castShadow=true;glass.add(b)}
  for(const[x,r]of[[-.35,.18],[-.1,.06]]){const s=new T.Mesh(new T.PlaneGeometry(r,2.5),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.16}));s.position.set(x,0,.01);s.rotation.z=-.35;s.scale.y=.92;glass.add(s)}B.add(glass);PAR=S});
// ================= SET C: the locked door
PAR=C;const dw=2.15,dh=4.7;for(const[w,hh,x,y]of[[9,9,-dw/2-4.5+.04,0],[9,9,dw/2+4.5-.04,0],[dw+.2,3,0,dh/2+1.46],[dw+.2,3,0,-dh/2-1.46]]){const m=new T.Mesh(new T.PlaneGeometry(w,hh),dark);m.receiveShadow=m.castShadow=true;put(m,x,y,0)}
{const cm=new T.MeshStandardMaterial({color:'#efe7d6',roughness:1,bumpMap:bump});for(const[w,hh,x,y]of[[.13,dh+.2,-dw/2-.03,0],[.13,dh+.2,dw/2+.03,0],[dw+.2,.13,0,dh/2+.02]]){const m=new T.Mesh(new T.BoxGeometry(w,hh,.12),cm);m.castShadow=m.receiveShadow=true;put(m,x,y,.05)}}
scr('red.png',4.2,.5,3.4,1.9,.06,-.1);scr('news1.png',4,.6,3.6,-1.9,.08,.07);scr('red.png',4,.5,-4,-2.1,.05,.1);PAR=S;
const door=card(C,'door.png',dh,-dw/2,0,.02,0,{pivot:'left',b:0,kin:'none'});
card(C,'p_esc.png',3.1,-2.75,-.75,.4,.05,{in:14.55,kin:'left',rattle:[14.95,15.5]});
word(C,'l',6,.88,-4.0,1.62,.55,.62,15.32);
const plum=card(C,'plumber.png',3.7,1.72,-.78,.7,0,{in:16.4,kin:'right',flip:true,twist:[17.5,18.15]});
// ================= SET E: the pile of papers, Picasso
card(E,'red.png',9.5,0,0,1.5,.0,{in:24.78,d:.2,out:28.2,kout:'L',b:.02});card(E,'red.png',9.5,.5,.2,1.4,Math.PI,{in:24.86,d:.2,out:28.2,kout:'R',b:.02});
for(const[f,hh,x,y,z,r,t]of[['bignews.png',3.3,-2.2,.9,1.75,.07,25.05],['news2.png',2.7,2.5,-.9,1.85,-.08,25.2],['paris.png',2.3,-2.6,-1.3,1.95,-.06,25.38],['news3.png',2.4,2.7,1.2,2.0,.09,25.55],['crowd1.png',1.7,.2,-1.75,2.1,.04,25.7]])card(E,f,hh,x,y,z,r,{in:t,out:28.2+.03*Math.abs(x),kout:x<0?'L':'R'});
card(E,'cop1.png',2.75,-.95,-.4,2.75,0,{in:25.6,kin:'left',out:26.72,kout:'L',turn:26.4});card(E,'cop2.png',2.75,.85,-.4,2.7,0,{in:25.75,kin:'right',out:26.78,kout:'R',turn:26.2});
const cub=[];let cubMeta;P.push(fetch('tex/cub.json').then(r=>r.json()).then(j=>cubMeta=j));for(let i=0;i<12;i++)tx(`cub${i}.png`);
later.push(()=>{PAR=E;cubMeta.forEach((b,i)=>{const k=3.7/1603,w=(b[2]-b[0])*k,hh=(b[3]-b[1])*k,x=((b[0]+b[2])/2-600)*k,y=(801-(b[1]+b[3])/2)*k;const m=put(paper(tx(`cub${i}.png`),w,hh,{bend:.03}),x,y,2.6);cub.push({m,x,y,i,t0:26.45+i*.075})});PAR=S});
// ================= SET F: his room
PAR=FR;{put(paper(tex('room.jpg'),11.2,6.33),0,.25,-.2);const wt=tex('wood.jpg');put(paper(wt,12,2.4),0,-3.75,.0)}PAR=S;
const s1=card(FR,'cop1.png',3.6,-2.5,-.95,1.3,0,{out:35.6,kout:'L',od:.55});const s2=card(FR,'cop2.png',3.6,3.35,-.95,1.2,0,{out:35.7,kout:'R',od:.55});
const toss=[];for(const f of['news1.png','p_court.png','paris.png','news3.png'])tx(f);later.push(()=>{PAR=FR;[['news1.png',29.35,-2.3],['paris.png',29.6,-1.9],['news3.png',30.0,2.9],['p_court.png',30.25,2.6],['news1.png',30.55,-1.0],['paris.png',30.8,-.7],['news3.png',31.0,-.9]].forEach(([f,t0,x],i)=>{const t=tx(f),hh=.5,w=hh*t.image.width/t.image.height;toss.push({m:put(paper(t,w,hh,{bend:.12}),x,0,1.6),t0,x,i})});PAR=S});
const lamp=new T.SpotLight('#ffcf7a',0,14,.24,.55,1.1);FR.add(lamp,lamp.target);
const tf=card(FR,'p_face.png',2.2,-.55,.1,.9,-.03,{in:29.75,out:35.0,kout:'D'});
const TKX=.85,TKY=-1.35,TKZ=1.9,TW=3.0;const trunk=card(FR,'trunk.png',TW*1572/1718,TKX,TKY,TKZ,0,{in:28.95,kin:'up',b:0});
let flap,cav,glowM,lampG;later.push(()=>{PAR=FR;cav=new T.Group();cav.position.set(TKX,TKY-.783,TKZ);const bk=new T.Mesh(new T.PlaneGeometry(2.8,1.0),new T.MeshStandardMaterial({color:'#0d0807',roughness:1}));bk.position.z=.012;bk.receiveShadow=true;cav.add(bk);
  const pt=tx('piece.png');glowM=paper(pt,2.148*.41,3.2*.41);glowM.material.emissiveMap=pt;glowM.material.emissive=new T.Color('#ffffff');glowM.material.emissiveIntensity=0;glowM.rotation.z=Math.PI/2;glowM.position.set(0,-.01,.05);cav.add(glowM);
  const wm=new T.MeshStandardMaterial({map:tex('wood.jpg'),roughness:1});for(const[w,hh,x,y]of[[2.86,.07,0,.5],[2.86,.07,0,-.5],[.08,1.0,-1.4,0],[.08,1.0,1.4,0]]){const b=new T.Mesh(new T.BoxGeometry(w,hh,.16),wm);b.position.set(x,y,.08);b.castShadow=b.receiveShadow=true;cav.add(b)}
  const ft=tx('flap.png'),g=new T.PlaneGeometry(2.9,1.1);g.translate(0,.55,0);flap=paper(ft,0,0,{geo:g});flap.position.set(0,-.55,.17);cav.add(flap);FR.add(cav);
  lampG=new T.PointLight('#ffb84d',0,7,1.6);lampG.position.set(TKX,TKY-.7,TKZ+.75);FR.add(lampG);PAR=S});tx('flap.png');tx('piece.png');
word(FR,'z',4,1.15,-2.5,.62,1.6,.86,36.95,{st:.09,out:39.3});
// ================= SET G: caught
card(GG,'red.png',9.5,0,0,3.1,0,{in:38.95,d:.2,out:40.3,kout:'U',b:.02});card(GG,'red.png',9.5,.3,.2,3.05,Math.PI,{in:39.0,d:.2,out:40.3,kout:'U',b:.02});
card(GG,'bignews.png',3.0,1.4,.75,3.25,-.06,{in:39.1,out:40.3,kout:'U'});card(GG,'crowd1.png',1.8,-2.1,-1.0,3.3,.07,{in:39.16,out:40.32,kout:'U'});
card(GG,'p_face.png',3.0,-.35,.12,3.5,-.03,{in:39.24,out:40.34,kout:'U'});word(GG,'c',6,.82,-1.45,-1.2,3.75,.68,39.5,{st:.05,out:40.36,kout:'U'});
let ring;later.push(()=>{const n=140,v=[],ix=[];for(let i=0;i<=n;i++){const a=2.0-i/n*7.0,rr=1+.02*Math.sin(a*2)+i/n*.05,w=.028+.012*Math.sin(i*.7);for(const s of[-1,1])v.push(Math.cos(a)*(1.36*rr+s*w),Math.sin(a)*(1.54*rr+s*w),0);if(i<n)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();ring=new T.Mesh(g,new T.MeshBasicMaterial({color:'#b3140f',side:T.DoubleSide}));ring.position.set(-.35,.12,3.72);GG.add(ring)});
// ================= light
const hemi=new T.HemisphereLight('#fff6e6','#6a5a50',1.05);S.add(hemi);const sun=new T.DirectionalLight('#fff0d8',3.0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7.5,right:7.5,top:5.5,bottom:-5.5,near:1,far:30});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;S.add(sun,sun.target);
const kf=(t,ks,j=1)=>{if(t<=ks[0][0])return ks[0][j];for(let i=1;i<ks.length;i++)if(t<ks[i][0]){const a=ks[i-1],b=ks[i],e=typeof b.at(-1)=='function'?b.at(-1):io;return mix(a[j],b[j],e(seg(t,a[0],b[0])))}return ks.at(-1)[j]};
const lin=x=>x;
let flash=0,sunX=-4.2,FT=0;
function lights(t){let si=3,hi=1.05,col='#fff0d8';sunX=-4.2+Math.sin(t*.2)*.6;flash=0;
  if(t>19.6&&t<22.7){const p=seg(t,19.6,22.7)*2,q=p%1,day=Math.sin(q*Math.PI);sunX=mix(-9,9,q);si=.25+3.1*day;hi=.28+.85*day;const c=new T.Color('#5f7fc4').lerp(new T.Color('#fff0d8'),day);col=c;const e=io(seg(t,19.6,19.85))*(1-io(seg(t,22.4,22.7)));si=mix(3,si,e);hi=mix(1.05,hi,e);sunX=mix(-4.2,sunX,e)}
  if(t>=23.9&&t<24.6){flash=Math.exp(-(t-23.9)*9);si+=9*flash;hi+=5*flash}
  for(const[a,b]of[[43.05,.3],[44.25,.24],[45.35,.3],[46.95,.34]])if(t>=a&&t<a+.5){const f=b*Math.exp(-(t-a)*11);flash=Math.max(flash,f);si+=6*f;hi+=3*f}
  const dim=io(seg(t,32.2,33.0))*(1-io(seg(t,38.3,38.6)));si=mix(si,.16,dim);hi=mix(hi,.13,dim);
  sun.intensity=si;hemi.intensity=hi;sun.color.set(col);const gl=io(seg(t,32.35,32.9));const pu=1+.06*Math.sin(t*5.2);lampG.intensity=t<40?gl*7*pu+(t>38.3?16*seg(t,38.3,38.6):0):0;glowM.material.emissiveIntensity=gl*.62*pu}
// ================= motion, on 2s
const TF=[[5.36,1.75],[5.5,.74,out],[5.66,.68],[5.8,.05,out],[5.9,0],[6.08,-.9,out],[6.14,-.95],[6.36,-2.25,inn]];
function pose(t){const s=Math.floor(t*15+1e-4)/15,w=Math.floor(t*7.5+1e-4);
  const a3=s>30;A.position.set(s<12?0:X2,0,s<12?0:Z2);A.visible=s<8.4||(s>17.9&&s<25.15)||s>39.4;B.visible=s>7.15&&s<15.1;C.visible=s>13.3&&s<19.4;E.visible=s>24.7&&s<29;FR.visible=s>26.8&&s<39.5;GG.visible=s>38.8&&s<41;
  for(const it of items){const m=it.m,k=seg(s,it.in,it.in+it.d),o=seg(s,it.out,it.out+(it.od||.42)),e=out(k),g=inn(o);m.visible=(it.kin=='none'||k>0)&&o<1;if(!m.visible)continue;
    let x=it.x,y=it.y,z=it.z,r=it.r+(h(it.id*5+w*11)-.5)*.012,rx=0,ry=0,sc=1;
    if(it.kin=='slap'){z+=(1-e)*3;sc=mix(1.45,1,e);r+=(1-e)*(it.id%2?.6:-.6);rx=(1-e)*.5}else if(it.kin=='up')y-=(1-e)*5;else if(it.kin=='left')x-=(1-e)*7,r+=(1-e)*.2;else if(it.kin=='right')x+=(1-e)*7,r-=(1-e)*.2;
    else if(it.kin=='fold'){const b=1-e+(k<1?0:.09*Math.exp(-(s-it.in-it.d)*9)*Math.cos((s-it.in-it.d)*26));if(it.pivot=='left')ry=-1.5*b;else rx=1.5*b}
    if(g>0){if(it.kout=='L')x-=9*g,r+=.25*g;if(it.kout=='R')x+=9*g,r-=.25*g;if(it.kout=='U')y+=9*g,rx=-.5*g;if(it.kout=='D')y-=6*g;if(it.kout=='fly')x-=4.5*g,y+=1.1*g,z+=1.6*g,r+=1.4*g*(it.id%2?1:-.6)}
    if(it.rattle&&s>it.rattle[0]&&s<it.rattle[1]){x+=(w%2?.05:-.05);r+=(w%2?.03:-.03)}
    if(it.twist&&s>it.twist[0]&&s<it.twist[1])r+=.045*Math.sin((s-it.twist[0])*22);
    if(it.snore)sc=1+.012*Math.sin(s*3),r+=.012*Math.sin(s*3);
    if(it.look)r+=.02*Math.sin(s*2.2+it.id);
    m.position.set(x,y,z);m.rotation.set(rx,ry,r);let fx=it.flip?-1:1;if(it.turn)fx*=Math.cos(Math.PI*io(seg(s,it.turn,it.turn+.24)))||.01;if(it.look)fx*=(Math.sin(s*1.7+it.id)>.55?-1:1);m.scale.set(sc*fx,sc,sc)}
  // crowd
  crowd.forEach(c=>{const late=c.id%3==1,up=late?41.85+h(c.id+70)*.75:40.45+h(c.id+70)*.3;const d=s<20?inn(seg(s,4.5+h(c.id+70)*.14+(2-c.ri)*.04,4.88+h(c.id+70)*.14)):1-out(seg(s,up,up+.36));
    let hop=0;if(s>46.5){const q=s-46.5-h(c.id+90)*.5;if(q>0&&q<.4)hop=.13*Math.sin(q/.4*Math.PI)}
    let see=0,ln=0;if(s>42.4&&s<46.6){const q=(s-42.4-h(c.id+95)*1.7)%1.75;if(q>0&&q<.62)see=(c.n=='P'?.24:.15)*Math.sin(q/.62*Math.PI);ln=.055*Math.sin(s*2.1+c.id*1.9)}hop+=see;c.m.position.x=c.x+ln*1.6;
    c.m.position.y=c.y+(h(c.id+w*13)-.5)*.022-d*5+hop;c.m.rotation.z=(h(c.id*3+w*7)-.5)*.03+(h(c.id+31)-.5)*.1+d*(h(c.id)-.5)*.9+ln;c.m.rotation.x=-d*.5;c.m.visible=d<1&&(s<20||s>40)});
  strollers.forEach(c=>{const k=(s-c.t0)/1.35;c.m.visible=k>0&&k<1;c.m.position.x=c.dir*mix(-7,7,k);c.m.position.y=-1.15+.09*Math.abs(Math.sin(s*9+c.i));c.m.rotation.z=.05*Math.sin(s*9+c.i)});
  shower.forEach(c=>{const a=s-c.t0,y=-2.75+c.v*a-3.7*a*a;c.m.visible=a>0&&(a<1||y>-3);c.m.position.set(c.x+c.sd*.3*a,y,1.3+.05*c.i);c.m.rotation.set(.7*Math.sin(a*3+c.i),0,c.sd*(c.i%3-1.4)*1.7*a)});
  late.forEach(c=>{const k=(s-c.t0)/2.3;c.m.visible=k>0&&k<1;c.m.position.x=c.dir*mix(-6.5,6.5,k);c.m.position.y=-2.35+.07*Math.abs(Math.sin(s*9+c.i));c.m.rotation.z=.05*Math.sin(s*9+c.i)});
  // she
  piece.visible=false;piece.position.set(0,0,0);piece.rotation.set(0,0,0);piece.scale.set(1,1,1);hand.visible=false;
  const back=seg(s,4.84,5.13);
  if(s<5.13){uF.value=-99;if(back>0){piece.visible=true;const e=inn(back);curl(99,.4,2,0);piece.position.set(mix(-1.6,0,e),mix(1.2,0,e),mix(5.2,.02,e));piece.rotation.set(mix(.7,0,e),mix(-.6,0,e),mix(-.5,0,e))}}
  else if(s<7.1){const f=kf(s,TF);uF.value=s<5.36?99:f;const fly=seg(s,6.28,7.03),op=io(clamp(fly*1.9)),e=fly*fly*fly,r=mix(.24,.75,op),tm=mix(2.25,.42,op);
    if(s>=5.36){piece.visible=true;curl(f,r,tm,w*1.3);piece.position.set(-.2*op-5.4*e,.35*op+1.6*e,1.5*op+2.2*e);piece.rotation.set(-.15*op,.3*op-.5*e,-.12*op+.8*e)}
    const hi=out(seg(s,5.14,5.34)),ho=inn(seg(s,6.3,6.62));const g=s<5.36?[.28,1.02,.06]:cpt(.28,1.02,f,r,tm,w*1.3);hand.visible=ho<1&&hi>0;hand.position.set(g[0]-(1-hi)*3.4-ho*4,g[1]-(1-hi)*3.6-ho*3.4,g[2]+.10+ho);hand.rotation.set(0,0,.10+(s>5.36&&w%2?.03:0))}
  else if(s<40.7)uF.value=-99;
  else{uF.value=-99;const k=seg(s,40.72,41.07),e=k*k;piece.visible=k>0;curl(99,.4,2,0);const st=s>41.07?0:1;piece.position.set(mix(1.8,0,e),mix(3.4,0,e),mix(4.6,.012,e));piece.rotation.set(mix(-.5,0,e),mix(.5,0,e),mix(.5,0,e))}
  bits.forEach((m,i)=>{const b=5.42+h(i+400)*.9,a=s-b;m.visible=a>0&&a<1.6;if(!m.visible)return;const f=kf(b,TF),c=(h(i+410)-.5)*1.7,x0=f*G.x-c*G.y,y0=f*G.y+c*G.x;m.position.set(x0+(h(i+420)-.45)*1.8*a,y0+(h(i+430)*1.5)*a-2.3*a*a,.25+(h(i+440))*1.9*a);m.rotation.set(a*9*h(i+450),a*8*h(i+460),a*5)});
  rb.position.y=s<12?-9*inn(seg(s,7.2,7.55)):0;
  // glass case clicks shut
  {const k=out(seg(s,8.95,9.15));glass.visible=k>0;glass.position.set(1.75+(1-k)*4,-.05,.5+(1-k)*.8);glass.rotation.z=.05}
  // panels turn into the door behind them; the door gives way
  const so=io(seg(s,14.0,14.42));if(so>0)stair.m.rotation.y=-1.75*so;door.m.rotation.y=1.72*io(seg(s,18.18,18.7))+(s>14.95&&s<15.5?(w%2?.012:0):0);
  // Picasso builds himself
  cub.forEach(c=>{const e=out(seg(s,c.t0,c.t0+.22)),fl=io(seg(s,27.3,27.42)),g=inn(seg(s,28.15+.02*c.i,28.6)),a=c.i*2.4;c.m.visible=s>=c.t0&&g<1;c.m.position.set(c.x*(1+.07*(1-fl))+(1-e)*Math.cos(a)*5+(c.x<0?-9:9)*g,c.y*(1+.07*(1-fl))+(1-e)*Math.sin(a)*4,2.6+(1-fl)*(.15+.55*h(c.i+5))+c.i*.012+(1-e)*2);c.m.rotation.set((1-fl)*(h(c.i+2)-.5)*.35,(1-fl)*(h(c.i+3)-.5)*.5,(1-e)*2*(c.i%2?1:-1)+(1-fl)*(h(c.i)-.5)*.3+(c.i%2?-.6:.6)*g)});
  // the search: over to the trunk, a good long look, nothing
  {const wk=(a,b)=>s>a&&s<b?.07*Math.abs(Math.sin(s*13)):0,tn=(a,f0,f1)=>{const k=io(seg(s,a,a+.2));return k<.5?f0*Math.cos(k*Math.PI)||.01:-f1*Math.cos(k*Math.PI)||.01};
   const w1x=mix(-2.5,-.95,io(seg(s,29.5,30.25)))+mix(0,-1.35,io(seg(s,31.3,31.95))),ln=io(seg(s,30.3,30.5))*(1-io(seg(s,31.05,31.25)));
   if(s<35.6){s1.m.position.x=w1x+.22*ln;s1.m.position.y=-.95+wk(29.5,30.25)+wk(31.3,31.95);s1.m.rotation.z=-.17*ln+.03*Math.sin(s*13)*(wk(29.5,30.25)||wk(31.3,31.95)?1:0);s1.m.scale.x=s<31.2?1:tn(31.2,1,-1)}
   if(s<35.7){s2.m.position.x=mix(3.35,2.75,io(seg(s,29.0,29.5)))+mix(0,.65,io(seg(s,31.0,31.6)));s2.m.position.y=-.95+wk(29,29.5)+wk(31.0,31.6);s2.m.rotation.z=.12*io(seg(s,29.6,29.8))*(1-io(seg(s,30.7,30.9)));s2.m.scale.x=s<30.85?-1:tn(30.85,-1,1)}
   if(s>30.35&&s<31.2){tf.m.position.x+=(w%2?.035:-.035);tf.m.rotation.z+=(w%2?.03:-.03)}
   toss.forEach(c=>{const a=s-c.t0;c.m.visible=a>0&&a<1.2;c.m.position.set(c.x+(h(c.i+610)-.5)*1.5*a,-1.3+4.6*a-4.7*a*a,1.65+.5*a);c.m.rotation.set(a*2.2,a*1.6*(c.i%2?1:-1),a*2.6*(c.i%2?-1:1))})}
  // the trunk gives her away
  const tk=trunk.m;cav.visible=tk.visible;cav.position.y=tk.position.y-.783;const fo=seg(s,32.3,32.62);flap.rotation.x=fo<=0?0:(1.72*inn(fo)+(fo>=1?-.16*Math.exp(-(s-32.62)*7)*Math.abs(Math.cos((s-32.62)*18)):0));
  {const j=seg(s,38.28,39.34),e=j*j;glowM.visible=j<1;glowM.position.set(-e*.75,-.01+e*2.3,.05+e*7.6);glowM.rotation.z=Math.PI/2*(1-out(j));const q=1+e*1.3;glowM.scale.set(q,q,q);if(s>38.05&&s<38.32)tk.rotation.z=(w%2?.03:-.03)}
  {const k=seg(s,39.4,39.72);ring.visible=k>0&&s<40.62;ring.geometry.setDrawRange(0,Math.floor(140*k)*6);ring.position.y=.12+9*inn(seg(s,40.34,40.76))}
  hatsUp(s);lights(t)
  lamp.intensity=38*io(seg(t,29.1,29.4))*(1-io(seg(t,31.7,32.1)));lamp.position.set(-.4,-.6,5.5);lamp.target.position.set(kf(t,[[29.1,-3.6],[29.8,-2.2],[30.3,2.9],[30.8,.9],[31.3,.6],[31.9,-3]]),kf(t,[[29.1,.6],[29.8,-.9],[30.3,.5],[30.8,-.7],[31.3,-.5],[31.9,.8]]),.5)}
// ================= one camera, start to finish.  t, x,y,z, lookX,lookY, focus distance
const K=[[0,.75,-.55,11.2,0,-.12,11.2],[4.5,.15,-.25,9.7,0,-.05,9.7],[5.13,-.2,.05,7.7,0,0,7.7,out],[6.3,.7,.28,7.3,.05,0,7.3],[6.98,.75,.08,7.0,.9,-.03,7],[7.3,.55,-.05,6.8,.6,-.1,6.8],[8.25,0,-.35,-1.0,.15,-.2,9.5],
 [8.95,.35,0,-3.9,.4,0,7.1,out],[9.65,.5,.03,-4.5,.6,0,6.5],[10.5,4.4,0,-4.5,4.5,0,6.5],[11.1,4.55,.03,-4.8,4.6,0,6.2],[11.95,7.7,.05,-4.7,7.8,0,6.4],[12.25,7.85,.02,-4.9,7.85,0,6.2],[13.0,11.05,0,-4.8,11.15,0,6.3],[13.1,11.15,0,-4.85,11.2,0,6.2],[13.8,X2-.1,0,-4.6,X2,0,6.4],[14.06,X2,0,-5.2,X2,0,5.8],[14.75,X2,0,-13.9,X2-.1,0,9.1],
 [16.2,X2-.45,.02,-14.5,X2-.35,0,8.5],[18.1,X2+.35,-.04,-15.1,X2+.3,0,7.9],[18.45,X2+.1,-.05,-15.3,X2,0,7.7],[19.25,X2,-.05,-25.6,X2,0,9.2],[19.8,X2-.25,0,-27.2,X2,0,7.8,out],[23.8,X2+.1,.05,-27.75,X2+.05,0,7.25],[24.75,X2+.1,.05,-27.8,X2+.05,0,7.2],
 [26.3,X2-1.5,.2,-28.1,X2-.1,0,4.6],[27.95,X2+1.5,.05,-28.5,X2+.05,0,4.0],[28.75,X2,.12,-26.9,X2,0,7.8],[31.75,X2+.25,-.4,-27.3,X2+.2,-.45,6.6],[32.6,X2+TKX,TKY-.55,-29.2,X2+TKX,TKY-.6,4.0],[35.25,X2+TKX,TKY-.65,-29.65,X2+TKX,TKY-.68,3.5,lin],[36.0,X2+.1,-.6,-26.3,X2+.05,-.65,6.8],[38.3,X2+.15,-.6,-26.7,X2+.1,-.65,6.4],
 [38.95,X2,-.1,-26.2,X2,-.1,5.3],[40.2,X2+.1,-.12,-25.8,X2,-.12,5.7],[40.85,X2+.1,-.35,-25.2,X2,-.06,9.8],[46.4,X2,-.14,-26.3,X2,-.02,8.7],[49.4,X2,-.08,-26.65,X2,.02,8.35]];
const hits=[[5.13,.07],[7.0,.03],[25.0,.04],[27.36,.05],[32.62,.02],[39.0,.06],[39.55,.03],[41.07,.03]];
const cL=new T.Vector3();
function camAt(t,o){let q=(t>5.36&&t<6.36)?.012:0;for(const[a,b]of hits)if(t>=a)q+=b*Math.exp(-(t-a)*10);for(const it of items)if(it.kin=='slap'&&it.hh<1.3){const d=t-it.in-it.d;if(d>=0&&d<.5)q+=.012*Math.exp(-d*16)}
  o.set(kf(t,K,1)+q*Math.sin(t*91),kf(t,K,2)+q*Math.sin(t*117+1),kf(t,K,3));const d=kf(t,K,6);cL.set(kf(t,K,4),kf(t,K,5),o.z-d);return d}
// ---- accumulate many lens + light + shutter samples: real depth of field, soft shadows, motion blur, AA
const mk=ty=>new T.WebGLRenderTarget(W,H,{type:ty,samples:0,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
const one=mk(T.HalfFloatType),acc=mk(T.FloatType);acc.depthBuffer=false;
const q=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.Camera();qs.add(q);
const add=new T.ShaderMaterial({uniforms:{t:{value:one.texture},k:{value:1/N}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*k,1.);}',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,toneMapped:false});
const fin=new T.ShaderMaterial({uniforms:{t:{value:acc.texture},s:{value:0},fl:{value:0}},vertexShader:add.vertexShader,fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float s;uniform float fl;
 float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec3 c=texture2D(t,u).rgb;c=c*1.02;c=mix(c,smoothstep(0.,1.,c),.25);vec2 d=(u-.5)*vec2(1.,.8);c*=1.-dot(d,d)*.95;c=mix(c,vec3(1.,.98,.93),fl*.62);c=pow(max(c,0.),vec3(1./2.2));c+=(r(u*1000.+s)-.5)*.028;gl_FragColor=vec4(c,1.);}`,depthTest:false,toneMapped:false});
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
window.renderAt=t=>{pose(t);R.setRenderTarget(acc);R.setClearColor(0,0);R.clear();R.autoClear=true;
  const pos=new T.Vector3(),rt=new T.Vector3(),up=new T.Vector3(),bk=new T.Vector3();
  for(let i=0;i<N;i++){const ts=t+((i+.5)/N-.5)*((t>9.6&&t<13.85)?.16:.5)/(window.FPS||30),fd=camAt(ts,pos);cam.position.copy(pos);cam.up.set(0,1,0);cam.lookAt(cL);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorld.extractBasis(rt,up,bk);
    const a=halton(i+1,2)*6.2832,ra=Math.sqrt(halton(i+1,3))*.055*Math.min(1,fd/7),dx=Math.cos(a)*ra,dy=Math.sin(a)*ra,D=fd;cam.position.addScaledVector(rt,dx).addScaledVector(up,dy);const e=cam.projectionMatrix.elements;
    e[8]+=-e[0]*dx/D*1+(halton(i+1,5)-.5)*2/W;e[9]+=-e[5]*dy/D+(halton(i+1,7)-.5)*2/H;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld();
    const la=halton(i+1,3)*6.2832,lr=Math.sqrt(halton(i+1,2))*.55;const tz=pos.z-fd;sun.target.position.set(pos.x,0,tz);sun.position.set(pos.x+sunX+Math.cos(la)*lr,5.2+Math.sin(la)*lr,tz+9.5);
    R.setRenderTarget(one);R.setClearColor('#1a0606',1);R.clear();R.render(S,cam);
    R.autoClear=false;q.material=add;R.setRenderTarget(acc);R.render(qs,qc);R.autoClear=true}
  fin.uniforms.fl.value=flash;fin.uniforms.s.value=Math.floor(t*15);q.material=fin;R.setRenderTarget(null);R.render(qs,qc)};
Promise.all(P).then(()=>{later.forEach(f=>f());window.renderAt(0);window.ready=true}).catch(e=>console.log('INIT '+e.stack));

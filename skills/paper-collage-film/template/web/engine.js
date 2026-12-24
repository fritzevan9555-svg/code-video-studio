// Paper-collage engine. Every frame is a pure function of time: window.renderAt(seconds).
// Real 3D paper: lens blur, soft shadows and motion blur come from averaging N jittered renders.
import * as T from './three.module.js';
export {T};
const qp=new URLSearchParams(location.search),W=+(qp.get('w')||1920),H=+(qp.get('h')||1080),N=+(qp.get('n')||16),FPS=+(qp.get('fps')||30);
export const ASPECT=W/H;
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
R.setSize(W,H);R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputColorSpace=T.SRGBColorSpace;document.body.appendChild(R.domElement);
export const S=new T.Scene();S.background=new T.Color('#1a0606');
const cam=new T.PerspectiveCamera(32,W/H,.1,80);
const L=new T.TextureLoader(),P=[],later=[],TX={};
// ---------- maths
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,b)=>clamp((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
export const io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,3),inn=x=>x*x*x,lin=x=>x;
export const h=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // repeatable random 0..1
// keyframes [[t,v,...,ease?],...]; j picks the column
export const kf=(t,ks,j=1)=>{if(t<=ks[0][0])return ks[0][j];for(let i=1;i<ks.length;i++)if(t<ks[i][0]){const a=ks[i-1],b=ks[i],e=typeof b.at(-1)=='function'?b.at(-1):io;return mix(a[j],b[j],e(seg(t,a[0],b[0])))}return ks.at(-1)[j]};
export const on2=t=>Math.floor(t*15+1e-4)/15,boil=t=>Math.floor(t*7.5+1e-4);                    // stop-motion clocks
// ---------- textures: tx() caches, whenReady() runs once every picture has loaded
export const tx=(f,srgb=true)=>{if(TX[f])return TX[f];const t=TX[f]=L.load('tex/'+f,()=>0,undefined,()=>console.log('MISSING tex/'+f));P.push(new Promise(r=>{const i=setInterval(()=>{if(t.image&&t.image.complete){clearInterval(i);r()}},20)}));if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
export const whenReady=f=>later.push(f);
export const json=f=>{const o={};P.push(fetch('tex/'+f).then(r=>r.json()).then(j=>Object.assign(o,j)));return o};
const bump=tx('bump.png',false);bump.wrapS=bump.wrapT=T.RepeatWrapping;
// ---------- paper
export function paper(t,w,hh,{side=T.DoubleSide,geo,bend=0,rough=.95,bs=.9,patch=m=>m}={}){
  const g=geo||new T.PlaneGeometry(w,hh,bend?14:1,bend?14:1);
  if(bend&&!geo){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/w*2,y=p.getY(i)/hh*2;p.setZ(i,bend*(x*x*.6+y*y*.5-.35*x*y))}g.computeVertexNormals()}
  const m=new T.Mesh(g,patch(new T.MeshStandardMaterial({map:t,alphaTest:.5,roughness:rough,side,bumpMap:bump,bumpScale:bs})));
  m.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.5,side:T.DoubleSide}));
  m.castShadow=m.receiveShadow=true;return m}
export const card3=(color,w,hh)=>{const m=new T.Mesh(new T.PlaneGeometry(w,hh),new T.MeshStandardMaterial({color,roughness:1,bumpMap:bump,bumpScale:1.2,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;return m};  // plain coloured card
export const put=(par,m,x,y,z,r=0)=>{m.position.set(x,y,z);m.rotation.z=r;par.add(m);return m};
export const set=(x=0,y=0,z=0,from=-9,to=999)=>{const g=new T.Group();g.position.set(x,y,z);g.userData={from,to};S.add(g);sets.push(g);return g};const sets=[];   // a place the camera visits; hidden outside from..to
export const scrap=(par,f,w,x,y,z,r=0,bend=.06)=>{tx(f);later.push(()=>{const t=tx(f);put(par,paper(t,w,w*t.image.height/t.image.width,{bend}),x,y,z,r)})};
export const wallWithHole=(par,color,x,y,z,w,hh,hx,hy,hw,hhh)=>{ // four cards round an opening the camera can fly through
  const l=x-w/2,rr=x+w/2,b=y-hh/2,tp=y+hh/2,a=hx-hw/2,c=hx+hw/2,d=hy-hhh/2,e=hy+hhh/2;for(const[x0,x1,y0,y1]of[[l,a,b,tp],[c,rr,b,tp],[a,c,e,tp],[a,c,b,d]])put(par,card3(color,x1-x0,y1-y0),(x0+x1)/2,(y0+y1)/2,z)};
// ---------- cards: each piece knows how it arrives (kin) and leaves (kout)
const items=[];
export function card(par,f,hh,x,y,z,r=0,o={}){const it={t:tx(f),hh,x,y,z,r,b:.05,kin:'slap',in:-9,out:999,kout:'D',id:items.length+1,d:.17,...o};
  later.push(()=>{const w=hh*it.t.image.width/it.t.image.height,g=new T.PlaneGeometry(w,hh,14,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/w*2,b=p.getY(i)/hh*2;p.setZ(i,it.b*(a*a*.6+b*b*.4-.35*a*b))}
    if(it.pivot=='bottom')g.translate(0,hh/2,0);if(it.pivot=='left')g.translate(w/2,0,0);g.computeVertexNormals();it.w=w;
    it.m=put(par,paper(it.t,w,hh,{geo:g}),x,y,z,r)});items.push(it);return it}
// ransom-note word from letter files pre0.png, pre1.png ...
export const word=(par,pre,n,hh,x,y,z,step,t0,o={})=>[...Array(n).keys()].map(i=>card(par,pre+(i+(o.from||0))+'.png',hh,x+i*step,y+(h(i+40)-.5)*.14,z+i*.05,(h(i+50)-.5)*.24,{in:t0+i*(o.st||.07),...o}));
function poseCards(s,w){for(const it of items){const m=it.m,k=seg(s,it.in,it.in+it.d),o=seg(s,it.out,it.out+(it.od||.42)),e=out(k),g=inn(o);m.visible=(it.kin=='none'||k>0)&&o<1;if(!m.visible)continue;
  let x=it.x,y=it.y,z=it.z,r=it.r+(h(it.id*5+w*11)-.5)*.012,rx=0,ry=0,sc=1;
  if(it.kin=='slap'){z+=(1-e)*3;sc=mix(1.45,1,e);r+=(1-e)*(it.id%2?.6:-.6);rx=(1-e)*.5}else if(it.kin=='up')y-=(1-e)*5;else if(it.kin=='left')x-=(1-e)*7,r+=(1-e)*.2;else if(it.kin=='right')x+=(1-e)*7,r-=(1-e)*.2;
  else if(it.kin=='fold'){const b=1-e+(k<1?0:.09*Math.exp(-(s-it.in-it.d)*9)*Math.cos((s-it.in-it.d)*26));if(it.pivot=='left')ry=-1.5*b;else rx=1.5*b}
  if(g>0){if(it.kout=='L')x-=9*g,r+=.25*g;if(it.kout=='R')x+=9*g,r-=.25*g;if(it.kout=='U')y+=9*g,rx=-.5*g;if(it.kout=='D')y-=6*g;if(it.kout=='fly')x-=4.5*g,y+=1.1*g,z+=1.6*g,r+=1.4*g*(it.id%2?1:-.6)}
  let fx=it.flip?-1:1;if(it.turn)fx*=Math.cos(Math.PI*io(seg(s,it.turn,it.turn+.24)))||.01;       // turn: paper-flip to face the other way
  m.position.set(x,y,z);m.rotation.set(rx,ry,r);m.scale.set(sc*fx,sc,sc);if(it.live)it.live(m,s,w)}} // live: extra motion on top
// ---------- crowd seen from behind. rows:[{z,y,h,n:'HIJK..',dx}], opts.leave / opts.enter = time
const crowds=[];
export function crowd(par,rows,{enter=-9,leave=999,hats=null}={}){const HT=hats!=null?json('hats.json'):{},c={list:[],enter,leave,hats};
  for(const r of rows)for(const n of r.n){tx(n+'.png');if(hats!=null&&'HJKLMO'.includes(n)){tx('hat'+n+'.png');tx('bare'+n+'.png')}}
  later.push(()=>rows.forEach((r,ri)=>[...r.n].forEach((n,i)=>{const t=tx(n+'.png'),im=t.image,id=ri*20+i,nw=n>'G',hh=r.h*(nw?im.height/1500*1.62:im.height/1040)*(.96+.08*h(id)),w=hh*im.width/im.height;
    const bow=(ht)=>{const g=new T.PlaneGeometry(w,ht,10,1);const p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,-.10*Math.pow(p.getX(k)/w*2,2));g.computeVertexNormals();return g};
    const g=bow(hh);g.translate(0,-hh/2,0);const m=paper(t,0,0,{geo:g});m.scale.x=h(id+9)>.5?1:-1;const x=(i-(r.n.length-1)/2)*r.dx+(h(id+3)-.5)*.3;
    put(par,m,x,r.y+(h(id+5)-.5)*.26+({K:-.42,P:.3,R:.12,J:.12}[n]||0),r.z+(h(id+7)-.5)*.45);const q={m,x,y:m.position.y,id,ri,n};c.list.push(q);
    if(HT[n]){q.bare=put(par,paper(tx('bare'+n+'.png'),0,0,{geo:g}),0,0,0);q.ph=hh*HT[n];q.hat=put(par,paper(tx('hat'+n+'.png'),0,0,{geo:bow(q.ph)}),0,0,0);q.bare.scale.x=q.hat.scale.x=m.scale.x}})));
  crowds.push(c);return c}
function poseCrowds(s,w){for(const C of crowds)for(const c of C.list){const up=C.enter+h(c.id+70)*.5;const d=s>=C.leave?inn(seg(s,C.leave+h(c.id+70)*.14+(2-c.ri)*.04,C.leave+.38+h(c.id+70)*.14)):1-out(seg(s,up,up+.36));
  const q=(s+h(c.id+95)*9)%2.6,see=q<.62?.1*Math.sin(q/.62*Math.PI):0,ln=.04*Math.sin(s*2.1+c.id*1.9);           // tiptoe and lean to see
  c.m.position.set(c.x+ln*1.6,c.y+(h(c.id+w*13)-.5)*.022-d*5+see,c.m.position.z);c.m.rotation.set(-d*.5,0,(h(c.id*3+w*7)-.5)*.03+(h(c.id+31)-.5)*.1+d*(h(c.id)-.5)*.9+ln);c.m.visible=d<1;
  if(c.hat){const a=s-(C.hats+h(c.id+500)*.42),up=a>0&&d<1;c.bare.visible=c.hat.visible=up;if(up){c.m.visible=false;c.bare.position.copy(c.m.position);c.bare.rotation.copy(c.m.rotation);const v=5.6+h(c.id+510),sg=c.x>0?1:-1;
    c.hat.position.set(c.m.position.x+sg*(.9+.5*h(c.id+530))*a,c.m.position.y-c.ph/2+v*a-3.7*a*a,c.m.position.z-.04-.5*Math.min(a,1.2));c.hat.rotation.set(.8*Math.sin(a*3),0,sg*a*(2.6+2.4*h(c.id+540)))}}}}
// ---------- the tear. Files from collage.tear_set(): <pre>full, hole, piece, back (.png)
// at = tug start; keys follow the front from top right to bottom left. fly = where the freed piece goes.
export function tear(par,pre,w,hh,x,y,z,{at,hand=null,grip=[.13,.32],handH=2.35,tip=[.035,.306],bits=46,startTorn=false}={}){
  const G=new T.Vector2(.5,.866).normalize(),uF={value:-99},uHole={value:tx(pre+'hole.png')},g0=new T.Group();g0.position.set(x,y,z);par.add(g0);
  const patch=mode=>m=>{m.onBeforeCompile=s=>{s.uniforms.uF=uF;s.uniforms.uHole=uHole;s.fragmentShader='uniform float uF;uniform sampler2D uHole;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float sA=dot((vMapUv-.5)*vec2(${w.toFixed(4)},${hh.toFixed(4)}),vec2(${G.x},${G.y}));
    ${mode==1?'if(sA>uF){vec4 hc=texture2D(uHole,vMapUv);diffuseColor=vec4(hc.rgb,hc.a);}':'if(sA<uF-.004)discard;'}`)};m.customProgramCacheKey=()=>`t${mode}_${w}_${hh}`;return m};
  const geo=new T.PlaneGeometry(w,hh,130,190),base=geo.attributes.position.array.slice(),piece=new T.Group(),k=hh/3.2;   // k: size against the 3.2-tall sheet the numbers were tuned on
  tx(pre+'full.png');tx(pre+'piece.png');tx(pre+'back.png');if(hand)tx(hand);const bs=[],o={group:g0,piece,uF};
  later.push(()=>{put(g0,paper(tx(pre+'full.png'),w,hh,{patch:patch(1)}),0,0,0);piece.add(paper(tx(pre+'piece.png'),0,0,{geo,side:T.FrontSide,patch:patch(2)}),paper(tx(pre+'back.png'),0,0,{geo,side:T.BackSide,bs:1.6,patch:patch(2)}));g0.add(piece);
    if(hand){const t=tx(hand),H_=handH*k,w_=H_*t.image.width/t.image.height,g=new T.PlaneGeometry(w_,H_,8,8);g.translate(w_/2-tip[0]*w_,-H_/2+tip[1]*H_,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.12*p.getX(i));g.computeVertexNormals();o.hand=put(g0,paper(t,0,0,{geo:g}),0,0,0);o.hand.scale.x=-1}
    const bm=new T.MeshStandardMaterial({color:'#f1eadb',side:T.DoubleSide,roughness:1});for(let i=0;i<bits;i++){const g=new T.BufferGeometry(),a=.018+.05*h(i+200)**2,v=[];for(let q=0;q<5;q++){const u=q/5*6.283,r=a*(.5+h(i*7+q));v.push(Math.cos(u)*r,Math.sin(u)*r*.6,0)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex([0,1,2,0,2,3,0,3,4]);g.computeVertexNormals();const m=new T.Mesh(g,bm);m.castShadow=true;g0.add(m);bs.push(m)}});
  const pt=(X,Y,f,r,tm,wob)=>{const s=X*G.x+Y*G.y,c=-X*G.y+Y*G.x,rr=r*(1+.22*c+.12*Math.sin(c*3+wob)),q=s-f-.10*Math.sin(c*2.1+wob*.7);let s2=s,zz=0;if(q>0){const a=q/rr;if(a<tm){s2=s-q+rr*Math.sin(a);zz=rr*(1-Math.cos(a))}else{const e=q-tm*rr;s2=s-q+rr*Math.sin(tm)+e*Math.cos(tm);zz=rr*(1-Math.cos(tm))+e*Math.sin(tm)}zz+=.035*Math.sin(s*7+wob)*clamp(q)}return[s2*G.x-c*G.y,s2*G.y+c*G.x,zz+.004]};
  const curl=(f,r,tm,wob)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...pt(base[i*3],base[i*3+1],f,r,tm,wob));p.needsUpdate=true;geo.computeVertexNormals()};
  const TF=[[0,1.75*k],[.14,.74*k,out],[.30,.68*k],[.44,.05*k,out],[.54,0],[.72,-.9*k,out],[.78,-.95*k],[1.0,-2.25*k,inn]].map(q=>[q[0]+at,...q.slice(1)]);
  o.pose=(s,wb)=>{piece.visible=false;piece.position.set(0,0,0);piece.rotation.set(0,0,0);if(o.hand)o.hand.visible=false;
    if(s<at-.22)uF.value=startTorn?-99:99;else{const f=kf(s,TF);uF.value=s<at?99:s>at+1?-99:f;const fly=seg(s,at+.92,at+1.67),op=io(clamp(fly*1.9)),e=fly**3,r=mix(.24,.75,op)*k,tm=mix(2.25,.42,op);
      if(s>=at&&fly<1){piece.visible=true;curl(f,r,tm,wb*1.3);piece.position.set(-.2*op-5.4*e,.35*op+1.6*e,1.5*op+2.2*e);piece.rotation.set(-.15*op,.3*op-.5*e,-.12*op+.8*e)}
      if(o.hand){const hi=out(seg(s,at-.22,at-.02)),ho=inn(seg(s,at+.94,at+1.26)),gx=grip[0]*w,gy=grip[1]*hh,g=s<at?[gx,gy,.03]:pt(gx,gy,f,r,tm,wb*1.3);o.hand.visible=ho<1&&hi>0;o.hand.position.set(g[0]-(1-hi)*3.4-ho*4,g[1]-(1-hi)*3.6-ho*3.4,g[2]+.10+ho);o.hand.rotation.z=.10+(s>at&&wb%2?.03:0)}}
    bs.forEach((m,i)=>{const b=at+.06+h(i+400)*.9,a=s-b;m.visible=a>0&&a<1.6;if(!m.visible)return;const f=kf(b,TF),c=(h(i+410)-.5)*1.7*k,x0=f*G.x-c*G.y,y0=f*G.y+c*G.x;m.position.set(x0+(h(i+420)-.45)*1.8*a,y0+h(i+430)*1.5*a-2.3*a*a,.25+h(i+440)*1.9*a);m.rotation.set(a*9*h(i+450),a*8*h(i+460),a*5)})};
  // whole sheet flying back into its hole and landing at t1 (use after the tear)
o.back=(s,t0,t1)=>{const kk=seg(s,t0,t1),e=kk*kk;if(kk<=0)return;uF.value=-99;piece.visible=true;curl(99,.4,2,0);piece.position.set(mix(1.8,0,e),mix(3.4,0,e),mix(4.6,.012,e));piece.rotation.set(mix(-.5,0,e),mix(.5,0,e),mix(.5,0,e))};
  tears.push(o);return o}
const tears=[];
// ---------- light
const hemi=new T.HemisphereLight('#fff6e6','#6a5a50',1.05);S.add(hemi);const sun=new T.DirectionalLight('#fff0d8',3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7.5,right:7.5,top:7.5,bottom:-7.5,near:1,far:30});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;S.add(sun,sun.target);
export const light={sun:3,fill:1.05,x:-4.2,flash:0,color:'#fff0d8'};   // set inside film.light(t); flash 0..1 whitens the frame
// ---------- samples -> one frame
const mk=ty=>new T.WebGLRenderTarget(W,H,{type:ty,samples:0,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),one=mk(T.HalfFloatType),acc=mk(T.FloatType);acc.depthBuffer=false;
const q=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.Camera();qs.add(q);
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const add=new T.ShaderMaterial({uniforms:{t:{value:one.texture},k:{value:1/N}},vertexShader:VS,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*k,1.);}',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,toneMapped:false});
const fin=new T.ShaderMaterial({uniforms:{t:{value:acc.texture},s:{value:0},fl:{value:0}},vertexShader:VS,fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float s;uniform float fl;
 float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec3 c=texture2D(t,u).rgb;c=c*1.02;c=mix(c,smoothstep(0.,1.,c),.25);vec2 d=(u-.5)*vec2(1.,.8);c*=1.-dot(d,d)*.95;c=mix(c,vec3(1.,.98,.93),fl*.62);c=pow(max(c,0.),vec3(1./2.2));c+=(r(u*1000.+s)-.5)*.028;gl_FragColor=vec4(c,1.);}`,depthTest:false,toneMapped:false});
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
// film({camera:[[t,x,y,z,lookX,lookY,focusDistance,ease?],...], hits:[[t,size]], pose(s,w,t), light(t), sharp:[[from,to]]})
export function film({camera:K,hits=[],pose=()=>0,light:lf=()=>0,sharp=[]}){const cL=new T.Vector3();
  const at=(t,o)=>{let k=0;for(const[a,b]of hits)if(t>=a)k+=b*Math.exp(-(t-a)*10);for(const it of items)if(it.kin=='slap'&&it.hh<1.3){const d=t-it.in-it.d;if(d>=0&&d<.5)k+=.012*Math.exp(-d*16)}
    o.set(kf(t,K,1)+k*Math.sin(t*91),kf(t,K,2)+k*Math.sin(t*117+1),kf(t,K,3));const d=kf(t,K,6);cL.set(kf(t,K,4),kf(t,K,5),o.z-d);return d};
  window.renderAt=t=>{const s=on2(t),w=boil(t);for(const g of sets)g.visible=s>=g.userData.from&&s<g.userData.to;poseCards(s,w);poseCrowds(s,w);for(const x of tears)x.pose(s,w);pose(s,w,t);
    Object.assign(light,{sun:3,fill:1.05,x:-4.2+Math.sin(t*.2)*.6,flash:0,color:'#fff0d8'});lf(t);sun.intensity=light.sun;hemi.intensity=light.fill;sun.color.set(light.color);
    R.setRenderTarget(acc);R.setClearColor(0,0);R.clear();const pos=new T.Vector3(),rt=new T.Vector3(),up=new T.Vector3(),bk=new T.Vector3(),sh=sharp.some(([a,b])=>t>a&&t<b)?.16:.5;
    for(let i=0;i<N;i++){const fd=at(t+((i+.5)/N-.5)*sh/FPS,pos);cam.position.copy(pos);cam.lookAt(cL);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorld.extractBasis(rt,up,bk);
      const a=halton(i+1,2)*6.2832,ra=Math.sqrt(halton(i+1,3))*.055*Math.min(1,fd/7),dx=Math.cos(a)*ra,dy=Math.sin(a)*ra;cam.position.addScaledVector(rt,dx).addScaledVector(up,dy);const e=cam.projectionMatrix.elements;
      e[8]+=-e[0]*dx/fd+(halton(i+1,5)-.5)*2/W;e[9]+=-e[5]*dy/fd+(halton(i+1,7)-.5)*2/H;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld();
      const la=halton(i+1,3)*6.2832,lr=Math.sqrt(halton(i+1,2))*.55,tz=pos.z-fd;sun.target.position.set(pos.x,0,tz);sun.position.set(pos.x+light.x+Math.cos(la)*lr,5.2+Math.sin(la)*lr,tz+9.5);
      R.setRenderTarget(one);R.setClearColor('#1a0606',1);R.clear();R.render(S,cam);R.autoClear=false;q.material=add;R.setRenderTarget(acc);R.render(qs,qc);R.autoClear=true}
    fin.uniforms.fl.value=light.flash;fin.uniforms.s.value=Math.floor(t*15);q.material=fin;R.setRenderTarget(null);R.render(qs,qc)};
  const go=async()=>{let n=-1;while(n!=P.length){n=P.length;await Promise.all(P)}later.forEach(f=>f());window.renderAt(0);window.ready=true};go().catch(e=>console.log('INIT '+e.stack))}

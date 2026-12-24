// STARTER: a crowd at a wall, the hero gets ripped out, the camera dives through the hole.
// Replace the sets, keep the shape: sets -> cards -> camera keys -> film().
import {T,ASPECT,set,put,paper,card3,scrap,card,word,crowd,tear,film,light,whenReady,tx,kf,seg,io,out,inn,mix,h,wallWithHole} from './engine.js';
const HERO_W=2.148,HERO_H=3.2;                      // width printed by collage.tear_set()
// --- set A: the wall (z = 0, camera in front)
const A=set(0,0,0,-9,6.6);
whenReady(()=>put(A,paper(tx('redbg.jpg'),9,9),0,0,-.55));
wallWithHole(A,'#1b1817',0,0,-.05,26,14,0,0,HERO_W*.96,HERO_H*.97);
scrap(A,'red.png',3.4,-3.3,1.5,.07,-.08);scrap(A,'cream.png',2.8,3.4,1.2,.09,.07);scrap(A,'red.png',3,3.2,-1.6,.12,.1);scrap(A,'cream.png',2.6,-3.4,-1.2,.1,.05);
crowd(A,[{z:1.7,y:-.62,h:2.5,n:'RMBIDLCQFNJAO',dx:.88},{z:2.8,y:-1.1,h:2.6,n:'SHPEOKBGIM',dx:1}],{leave:2.6});
word(A,'y',4,.86,-3.0,1.35,.42,.6,.4,{out:5.1,kout:'fly'});
const hero=tear(A,'',HERO_W,HERO_H,0,0,.03,{at:3.4,hand:'hand.png'});
word(A,'w',4,.9,1.32,-.3,.5,.68,4.75);
// --- set B: what is behind the hole
const B=set(0,0,-11,5.3,99);
whenReady(()=>put(B,card3('#1b1817',40,16),0,0,-1.6));
scrap(B,'red.png',6,1,-1.4,-1.2,.08);scrap(B,'cream.png',5,-2.5,1.2,-1,-.05);
card(B,'hero_panel.png',3.4,0,-1.7,.2,-.03,{in:6.1,kin:'fold',pivot:'bottom',d:.32});
film({
  camera:[[0,.6,-.4,11,0,-.1,11],[2.9,0,-.1,8.2,0,0,8.2],[3.4,-.2,.05,7.7,0,0,7.7],[4.4,.6,.2,7.3,.2,0,7.3],[5.3,.6,0,6.9,.6,0,6.9],[6.4,0,0,-1.5,0,0,9.5],[7.0,0,0,-3.6,0,0,7.4,out],[9,.3,.05,-4.2,0,0,6.8]],
  hits:[[3.4,.03],[5.0,.03]],
  pose:(s)=>{A.children.length&&(A.userData.red??=A.children.find(m=>m.material?.map===tx('redbg.jpg')))&&(A.userData.red.position.y=-9*inn(seg(s,5.35,5.7)))},   // the red backing drops away before the dive
});

// the stunt bike with its rider: wheels spin, bars steer, chassis pitches about the wheel on the ground
import * as T from 'three';import{fuse,vmat}from'./fuse.js';import{Rider}from'./rider.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);const RF=.293,RR=.306,ZF=.677,ZR=-.68;const top=V(0,.985,.362),axis=V(0,RF,ZF).sub(top).normalize().negate();
export const palette=k=>({rubber:['#0c0c0f',.86,0],rubber2:['#0b0b0e',.75,0],steel:['#aab0ba',.26,1],alu:['#7d828c',.36,.95],black:['#0f0f14',.46,.35],plastic:['#131318',.6,0],gloss:['#08080c',.2,.1,1],engine:['#2b2d34',.42,.85],fins:['#4a4d55',.5,.8],pipe:['#a88468',.24,1],silencer:['#22232a',.34,.85,.2],disc:['#b4b8c0',.2,1],chain:['#6e6a5e',.4,.95],swing:['#8d929b',.34,.95],fork:['#17181d',.22,.9,.4],seat:['#101015',.88,0],mirror:['#dfe6ff',.03,1],screen:['#ff7a28',.3,0,0,1],lens:['#0a0c16',.04,.6,1],amber:['#ff8a10',.3,0,.5,.6],drl:['#eaf2ff',.3,0,0,7],led:['#cfe0ff',.2,0,0,2.4],tail:['#ff1408',.3,0,0,7],white:[k.white||'#f3efe9',.35,.05,.7],paint:[k.paint,.26,.12,1],frame:[k.frame||k.paint,.36,.25,.5],rim:[k.rim||k.paint,.34,.3,.5],tank:[k.tank||'#15161b',.22,.3,1],spring:[k.spring||'#f2f2f2',.4,.2,.3],sub:[k.sub||'#131418',.4,.5,.2]});
export const RIDERS=[{name:'नारंगी',paint:'#ff4d00',accent:'#ff4d00',helmet:'#ff4d00',jacket:'#14151d'},{name:'नीला',paint:'#0a6cff',accent:'#19a0ff',helmet:'#e8eef8',jacket:'#101c3a',tank:'#e6e9f0',rim:'#0a6cff'},{name:'गुलाबी',paint:'#ff1460',accent:'#ff1f6e',helmet:'#ff1f6e',jacket:'#22101f',rim:'#ff1460',tank:'#f0eef0'}];
const K=(a,b)=>a.clone().lerp(b,0);
const G=(s)=>V(s*.330,1.066,.270);
// stunt poses, chassis frame, metres
const base=()=>({pitch:0,hip:V(0,.900,-.260),neck:V(0,1.375,-.020),bend:.050,head:V(0,1,.05),hL:V(0,0,0),hR:V(0,0,0),freeR:0,fL:V(-.225,.468,-.205),fR:V(.225,.468,-.205),stand:0});
export const POSE={ride:()=>base(),
 tuck:()=>({...base(),neck:V(0,1.270,.085),hip:V(0,.900,-.330),bend:.07}),
 wheelie:()=>({...base(),pitch:.80,hip:V(0,.905,-.330),neck:V(0,1.400,-.200),bend:.035,head:V(0,.8,.62)}),
 onehand:()=>({...base(),pitch:.86,hip:V(0,.905,-.345),neck:V(0,1.405,-.230),bend:.02,head:V(0,.8,.62),freeR:1}),
 stand:()=>({...base(),pitch:.66,hip:V(0,1.330,-.415),neck:V(0,1.640,-.015),bend:.05,head:V(0,.95,.42),fL:V(-.105,.925,-.200),fR:V(.105,.950,-.470),stand:1}),
 stoppie:()=>({...base(),pitch:-.70,hip:V(0,1.080,-.440),neck:V(0,1.370,-.030),bend:.05,head:V(0,1,-.55)})};
const mix=(a,b,t)=>{const o={};for(const k in a)o[k]=a[k].isVector3?a[k].clone().lerp(b[k],t):a[k]+(b[k]-a[k])*t;return o};
export class Duke{constructor(i,data){const c=RIDERS[i];this.c=c;const P=palette(c),g=fuse(data,P);const m=vmat();this.root=new T.Group();this.tilt=new T.Group();this.ch=new T.Group();this.root.add(this.tilt);this.tilt.add(this.ch);const mk=(n,p,q)=>{const G=new T.Group();G.position.copy(q);p.add(G);const o=new T.Mesh(g[n],m);o.castShadow=o.receiveShadow=true;const I=new T.Group();G.add(I);o.position.copy(q).negate();I.add(o);G.I=I;return G};
  mk('body',this.ch,V(0,0,0));this.st=mk('steer',this.ch,top);this.wr=mk('wr',this.ch,V(0,RR,ZR));this.wf=new T.Group();this.st.I.add(this.wf);this.wf.position.copy(V(0,RF,ZF).sub(top));const w=new T.Mesh(g.wf,m);w.castShadow=true;w.position.set(0,-RF,-ZF);const wi=new T.Group();wi.add(w);this.wf.add(wi);this.wf.I=wi;
  this.r=new Rider(c);this.ch.add(this.r.root);this.cur=base();this.from=base();this.to=base();this.k=1;this.name='ride';this.t=0;this.spin=0;this.lean=0;this.set(0)}
 go(n,now){if(n==this.name)return;this.name=n;this.from=mix(this.cur,this.cur,0);this.to=POSE[n]();this.k=now?1:0;if(now)this.cur=POSE[n]()}
 set(dt,{v=0,steer=0,lean=0}={}){this.t+=dt;this.k=Math.min(1,this.k+dt/.75);const e=this.k*this.k*(3-2*this.k);const c=this.cur=mix(this.from,this.to,e);const wob=Math.sin(this.t*3.1)*.018+Math.sin(this.t*7.7)*.007;const up=Math.min(1,Math.abs(c.pitch)*2);const p=c.pitch+wob*up*1.6;
  // pitch pivot: contact wheel axle
  const z=p>=0?ZR:ZF,y=p>=0?RR:RF;this.ch.rotation.x=-p;const s=Math.sin(-p),k=Math.cos(-p);this.ch.position.set(0,y-(y*k-z*s),z-(y*s+z*k));this.tilt.rotation.z=lean+wob*.5;
  this.st.I.quaternion.setFromAxisAngle(axis,steer);this.spin+=v*dt/RR;this.wr.I.rotation.x=this.spin;this.wf.I.rotation.x=p>.1?this.spin*.3:this.spin;
  const P={hip:c.hip.clone(),neck:c.neck.clone().add(V(wob*.4,Math.abs(Math.sin(this.t*9))*.003,0)),bend:c.bend,head:c.head,twist:0};P.neck.x-=lean*.12;
  for(const[q,s]of[['L',-1],['R',1]]){let h=G(s).sub(top).applyAxisAngle(axis,steer).add(top);const back=V(-s*.55,.30,-.78).normalize();let H=h.clone().addScaledVector(V(-s*.06,.12,-.80).normalize(),.052);
   if(s>0&&c.freeR>0){const W=V(.46,1.93+Math.sin(this.t*6)*.03,-.02+Math.sin(this.t*4.2)*.05);const a=H.clone().lerp(W,c.freeR);a.x+=Math.sin(c.freeR*Math.PI)*.18;H=a;P.elbowR=V(.9,-.2+c.freeR*.1,-.35)}
   P['hand'+q]=H;P['elbow'+q]??=V(s*.95,-.25,-.25);
   // palms rest on the bar: fingers forward-down, knuckles out along the grip
   if(!(s>0&&c.freeR>.35)){const d=h.clone().sub(P['hand'+q]).normalize();P['hq'+q]=handQ(s,d)}
   const f=q=='L'?c.fL:c.fR;P['foot'+q]=f;P['knee'+q]=c.stand>.5?V(s*.35,.5,1):V(s*.42,.35,1);const fp=V(0,c.stand>.5?-.05:-.18,1);P['fq'+q]=new T.Quaternion().setFromUnitVectors(V(0,0,1),fp.normalize())}
  this.r.pose(P)}}
const RA=s=>V(s*.7071,-.7071,0);
function handQ(s,d){// rest hand: forearm axis RA, finger-row axis +z. target: forearm axis d, finger row along the bar (x)
 const f=(a,z)=>{const y=a.clone().normalize(),x=new T.Vector3().crossVectors(y,z).normalize(),zz=new T.Vector3().crossVectors(x,y);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,zz))};return f(d,V(-s,0,0)).multiply(f(RA(s),V(0,0,1)).invert())}

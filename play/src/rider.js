import * as T from 'three';import{geo}from'./assets.js';import{fuse,vmat}from'./fuse.js';import gear from'./data/gear.js';import{bones,joints,skin}from'./data/rider.js';
const v=a=>new T.Vector3(...a);const BI=Object.fromEntries(bones.map((b,i)=>[b[0],i]));
// a frame whose Y runs along the bone and whose Z leans toward the pole
const X=new T.Vector3(),Yv=new T.Vector3(),Zv=new T.Vector3(),M=new T.Matrix4();
function frame(a,b,pole,q){Yv.copy(b).sub(a).normalize();X.crossVectors(Yv,pole).normalize();Zv.crossVectors(X,Yv);M.makeBasis(X,Yv,Zv);return q.setFromRotationMatrix(M)}
const F=new T.Vector3(0,0,1);
const REST=bones.map(([n,a,b])=>({n,a:v(a),b:v(b),L:v(a).distanceTo(v(b)),q:frame(v(a),v(b),F,new T.Quaternion())}));
let skinGeo;const cls=Uint8Array.from(atob(skin.cls),c=>c.charCodeAt(0));
function clothed(c){skinGeo??=geo(skin);const g=skinGeo.clone(),n=cls.length,pal=[c.jacket,c.pants||'#1b1d29',c.accent,'#efe9e2','#0c0c11'].map(q=>new T.Color(q)),C=new Float32Array(n*3),R=new Float32Array(n*4);for(let i=0;i<n;i++){const q=pal[cls[i]];C.set([q.r,q.g,q.b],i*3);R.set([cls[i]==1?.92:.74,0,0,0],i*4)}g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('rm',new T.BufferAttribute(R,4));return g}
export class Rider{constructor(c){this.root=new T.Group();this.B=REST.map(r=>{const o=new T.Bone();this.root.add(o);o.position.copy(r.a);o.quaternion.copy(r.q);return o});this.root.updateMatrixWorld(true);
  const m=this.mesh=new T.SkinnedMesh(clothed(c),vmat());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.root.add(m);m.bind(new T.Skeleton(this.B),new T.Matrix4());
  const col={helmet:[c.helmet,.22,.1,1],accent:[c.accent,.35,.1,.6],white:['#f3efe9',.35,0,.6],black:['#0d0d12',.5,.1],visor:['#0b0d1c',.04,.85,1],glove:['#15151b',.6,0],boot:['#121217',.5,.05,.2],pad:[c.pad||'#17171d',.42,.1,.2]};
  const parts=fuse(gear,col);this.att={};for(const[g,geom]of Object.entries(parts)){const o=new T.Mesh(geom,vmat());o.castShadow=o.receiveShadow=true;const k=g.startsWith('ha')?'wr'+g[2]:g.startsWith('fo')?'an'+g[2]:null;const h=new T.Group();if(k){this.root.add(h);o.position.copy(v(joints[k])).negate();h.add(o);this.att[g]=h}else{const r=REST[BI[g]];h.matrixAutoUpdate=false;h.matrix.compose(r.a,r.q,new T.Vector3(1,1,1)).invert();h.add(o);this.B[BI[g]].add(h)}}
  this.t={}}
 bone(n,a,b,pole){const o=this.B[BI[n]];o.position.copy(a);frame(a,b,pole,o.quaternion);return o}
 // p: hip, chest-top (neck), head direction, hands, feet, poles — all in the rider's local frame
 pose(p){const up=p.neck.clone().sub(p.hip),L=up.length(),fw=p.fw||F;const bend=p.bend??.03;const back=new T.Vector3().crossVectors(new T.Vector3(1,0,0),up).normalize().multiplyScalar(-bend);
  const spineL=REST[0].L+REST[1].L+REST[2].L,k=spineL;up.multiplyScalar(k/L);const at=t=>p.hip.clone().addScaledVector(up,t).addScaledVector(back,Math.sin(t*Math.PI)*-1);
  const f0=REST[0].L/k,f1=(REST[0].L+REST[1].L)/k;const A=p.hip,B=at(f0),C=at(f1),N=at(1);const pole=new T.Vector3().crossVectors(new T.Vector3(1,0,0),up).normalize();const tw=p.twist||0;const pc=pole.clone().applyAxisAngle(up.clone().normalize(),tw);
  this.bone('pelvis',A,B,pole);this.bone('spine',B,C,pole.clone().lerp(pc,.5));this.bone('chest',C,N,pc);const hd=(p.head||new T.Vector3(0,1,.12)).clone().normalize();this.bone('head',N,N.clone().add(hd),p.look||F);
  const cq=this.B[BI.chest].quaternion.clone().multiply(REST[2].q.clone().invert()),pq=this.B[BI.pelvis].quaternion.clone().multiply(REST[0].q.clone().invert());
  for(const[k,s]of[['L',-1],['R',1]]){const S=v(joints['sh'+k]).sub(REST[2].a).applyQuaternion(cq).add(C),H=v(joints['hp'+k]).sub(REST[0].a).applyQuaternion(pq).add(A);
   this.limb('ua'+k,'fa'+k,S,p['hand'+k],p['elbow'+k]||new T.Vector3(s*.8,-.45,-.35),'ha'+k,p['hq'+k]);this.limb('th'+k,'sn'+k,H,p['foot'+k],p['knee'+k]||new T.Vector3(s*.35,.25,1),'fo'+k,p['fq'+k])}}
 limb(a,b,S,E,pole,att,q){const l1=REST[BI[a]].L,l2=REST[BI[b]].L;const d=E.clone().sub(S),D=Math.min(d.length(),(l1+l2)*.998);d.normalize();const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));const n=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();const mid=S.clone().addScaledVector(d,x).addScaledVector(n,h),end=S.clone().addScaledVector(d,D);
  // knees bend toward the pole, elbows away from the chest: keep the rest twist by using the bend plane
  const arm=a[0]=='u';const f=arm?n.clone().negate():n;this.bone(a,S,mid,f);const o=this.bone(b,mid,end,f);const t=this.att[att];t.position.copy(end);if(q)t.quaternion.copy(q);else t.quaternion.copy(o.quaternion).multiply(REST[BI[b]].q.clone().invert())}}

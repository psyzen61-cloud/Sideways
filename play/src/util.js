import * as T from 'three';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const std=(c,r=.7,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
export const glow=(c,k=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)});
export function mesh(g,m,x=0,y=0,z=0,p){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p&&p.add(o);return o}
export const box=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
export function limb(a,b,r1,r2,m,p){const d=b.clone().sub(a),l=d.length();const g=new T.CylinderGeometry(r2,r1,l,14);const o=mesh(g,m,0,0,0,p);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
 for(const [q,r] of [[a,r1],[b,r2]])mesh(new T.SphereGeometry(r,14,10),m,q.x,q.y,q.z,p);return o}
export function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function textTex(s,{w=512,h=128,bg='#0a0820',fg='#fff',font='600 90px Teko',border}={}){return canvasTex(w,h,(x)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}if(border){x.strokeStyle=border;x.lineWidth=h*.06;x.strokeRect(h*.06,h*.06,w-h*.12,h-h*.12)}x.fillStyle=fg;x.font=font;x.textAlign='center';x.textBaseline='middle';x.fillText(s,w/2,h*.56,w*.92)})}
// loft through superellipse rings. st: [z,halfW,yBottom,yTop,exponent,topPinch]
export function loft(st,seg=48,steps=60,sel){const curves=[1,2,3,4,5].map(k=>{return t=>{const n=st.length-1,z=T.MathUtils.lerp(st[0][0],st[n][0],t);let i=0;while(i<n-1&&(st[n][0]>st[0][0]?z>st[i+1][0]:z<st[i+1][0]))i++;const u=(z-st[i][0])/(st[i+1][0]-st[i][0]);const g=j=>st[Math.max(0,Math.min(n,j))][k];
  const m=(a,b,c,za,zb,zc)=>{const h1=zb-za,h2=zc-zb;if(!h1||!h2)return 0;const s1=(b-a)/h1,s2=(c-b)/h2;return s1*s2<=0?0:2*s1*s2/(s1+s2)};const Z=j=>st[Math.max(0,Math.min(n,j))][0];
  const h=Z(i+1)-Z(i),m0=i?m(g(i-1),g(i),g(i+1),Z(i-1),Z(i),Z(i+1)):(g(1)-g(0))/h,m1=i<n-1?m(g(i),g(i+1),g(i+2),Z(i),Z(i+1),Z(i+2)):(g(n)-g(n-1))/h;
  const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*g(i)+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*g(i+1)+(u3-u2)*h*m1}});
 const pos=[],uv=[],idx=[];const n=st.length-1;
 for(let j=0;j<=steps;j++){const t=j/steps,z=T.MathUtils.lerp(st[0][0],st[n][0],t),[w,y0,y1,e,pin]=curves.map(c=>c(t));const cy=(y0+y1)/2,hh=(y1-y0)/2;
  for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2-Math.PI/2,c=Math.cos(a),s=Math.sin(a);const X=Math.sign(c)*Math.abs(c)**(2/e),Y=Math.sign(s)*Math.abs(s)**(2/e);const taper=1-pin*(Y+1)/2;pos.push(X*w*taper,cy+Y*hh,z);uv.push(i/seg,t)}}
 const dir=st[n][0]>st[0][0];
 for(let j=0;j<steps;j++)for(let i=0;i<seg;i++){if(sel&&!sel((i+.5)/seg,(j+.5)/steps))continue;const a=j*(seg+1)+i,b=a+1,c=a+seg+1,d=c+1;dir?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d)}
 const cap=(j,f)=>{const o=j*(seg+1),z=pos[o*3+2];let cy=0;for(let i=0;i<seg;i++)cy+=pos[(o+i)*3+1];const k=pos.length/3;pos.push(0,cy/seg,z);uv.push(.5,j/steps);for(let i=0;i<seg;i++)f?idx.push(k,o+i+1,o+i):idx.push(k,o+i,o+i+1)};if(!sel){cap(0,dir);cap(steps,!dir)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
export const catenary=(a,b,sag,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n;const p=a.clone().lerp(b,t);p.y-=sag*4*t*(1-t);return p});
const sph=new T.OctahedronGeometry(1,1);
export function dots(pts,r,mat,p){const m=new T.InstancedMesh(sph,mat,pts.length),M=new T.Matrix4();pts.forEach((q,i)=>m.setMatrixAt(i,M.makeScale(r,r,r).setPosition(q)));p.add(m);m.frustumCulled=false;return m}

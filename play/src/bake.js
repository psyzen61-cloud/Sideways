// turns thousands of static props into a few culled batches and bakes every street lamp into them
import * as T from 'three';import{V}from'./util.js';
export const HY={t:{value:0},h:{value:0}};
// scenery already carries its lamp light, so it gets a small shader of its own: baked light, sky, moon, headlight, one moving glow
export const LIT={sky:{value:new T.Color()},gnd:{value:new T.Color()},kd:{value:new T.Vector3(0,1,0)},kc:{value:new T.Color()},hp:{value:new T.Vector3()},hd:{value:new T.Vector3(0,0,1)},fp:{value:new T.Vector4()},fc:{value:new T.Color()},fog:{value:new T.Color()},fd:{value:0}};
const mat=(inst,{noise,tx},leaf=0)=>new T.ShaderMaterial({side:T.DoubleSide,alphaToCoverage:!!leaf,defines:{LEAF:leaf},uniforms:{...LIT,nz:{value:noise},pl:{value:tx.wall},map:{value:null},hyT:HY.t,hyH:HY.h},vertexShader:`attribute vec3 color,bk;attribute vec4 rm;varying vec3 cl,vBK,wq,wn;varying vec4 vRM;uniform float hyT,hyH;
#if LEAF
varying vec2 vu;
#endif
#ifdef USE_INSTANCING
attribute vec3 icol;
#endif
void main(){vec3 p=position,n=normal;cl=color;
#ifdef USE_INSTANCING
cl*=icol;if(rm.z>.5){vec4 o=instanceMatrix[3];float ph=fract(sin(o.x*12.9+o.z*78.2)*4375.5),am=mix(.025,.34,hyH*step(.12,ph));p.y+=abs(sin(hyT*(4.+ph*2.6)+ph*6.3))*am;p.x+=sin(hyT*2.+ph*9.)*.03*p.y;}
vec4 q=instanceMatrix*vec4(p,1.);n=mat3(instanceMatrix)*n;
#if LEAF
{float ph=q.x*.35+q.z*.27;q.x+=sin(hyT*1.3+ph)*.035*p.y*.3;q.z+=sin(hyT*1.7+ph*1.3)*.02*p.y*.3;}
#endif
#else
vec4 q=vec4(p,1.);
#endif
#if LEAF
vu=uv;
#endif
q=modelMatrix*q;if(cameraPosition.y<0.)q.y=max(q.y,0.);wq=q.xyz;wn=n;vRM=rm;vBK=bk;gl_Position=projectionMatrix*viewMatrix*q;}`,fragmentShader:`varying vec3 cl,vBK,wq,wn;varying vec4 vRM;uniform sampler2D nz,pl,map;uniform vec3 sky,gnd,kd,kc,hp,hd,fc,fog;uniform vec4 fp;uniform float fd;
#if LEAF
varying vec2 vu;
#endif
void main(){vec3 A=cl,n=normalize(wn)*(gl_FrontFacing?1.:-1.);float al=1.;
#if LEAF
vec4 t=texture2D(map,vu);al=clamp((t.a-.42)/max(fwidth(t.a),.0001)+.5,0.,1.);if(al<.05)discard;A*=t.rgb;n=normalize(wn);
#else
vec3 an=abs(wn),aU,aV;vec2 u;if(an.y>max(an.x,an.z)){u=wq.xz;aU=vec3(1.,0.,0.);aV=vec3(0.,0.,1.);}else if(an.x>an.z){u=vec2(wq.z,-wq.y);aU=vec3(0.,0.,1.);aV=vec3(0.,-1.,0.);}else{u=vec2(wq.x,-wq.y);aU=vec3(1.,0.,0.);aV=vec3(0.,-1.,0.);}
vec3 w=texture2D(pl,u*.19).rgb;float g=texture2D(nz,u*vec2(.21,.045)+.3).g;A*=.16+1.10*(w.b*.95+g*.36);vec2 q=(w.rg-.5)*(vRM.z>.5?.4:1.5);n=normalize(n-aU*q.x-aV*q.y);
#endif
A*=mix(.50,1.,smoothstep(0.,1.5,wq.y));
float kl=dot(n,kd);vec3 L=mix(gnd,sky,n.y*.5+.5)+kc*max(kl,0.);
#if LEAF
L+=kc*max(-kl,0.)*vec3(.45,.6,.2);
#endif
vec3 v=wq-hp;float d=length(v);v/=d;float co=smoothstep(.896,.965,dot(v,hd));L+=vec3(.81,.87,1.)*co*max(dot(n,-v)*.85+.15,0.)*95./pow(max(d,1.),1.45)*smoothstep(46.,24.,d);
vec3 f=fp.xyz-wq;float e=dot(f,f);if(e<fp.w)L+=fc*max(dot(n,f)/sqrt(e+.01),0.)*(1.-e/fp.w)/(1.+e);
vec3 c=A*(L+vBK+vRM.w);
#if !LEAF
vec3 V=normalize(cameraPosition-wq);c+=kc*pow(max(dot(n,normalize(kd+V)),0.),mix(90.,8.,vRM.x))*(1.-vRM.x)*.5*mix(vec3(1.),A,vRM.y);c*=1.-.35*vRM.y;
#endif
float z=distance(wq,cameraPosition)*fd;c=mix(fog,c,exp(-z*z));gl_FragColor=vec4(c,al);}`});
export function bake(group,scene,E,{cell=48,sc=cell,ext,lmN=256,offs=[[0,0]],mapGain=1}={}){group.updateMatrixWorld(true);const lights=[],items=[];group.traverse(o=>{if(o.isPointLight){const p=o.getWorldPosition(V());lights.push({p,c:o.color.clone().multiplyScalar(o.intensity/Math.PI),d:o.distance||30,k:o.decay})}else if(o.isMesh)items.push(o)});
 let near=lights;const pick=(x,y,z,r)=>{near=lights.filter(l=>{const a=l.p.x-x,b=l.p.y-y,c=l.p.z-z,d=l.d+r;return a*a+b*b+c*c<d*d})};const lit=(x,y,z,nx,ny,nz,out)=>{out[0]=out[1]=out[2]=0;for(const l of near){const dx=l.p.x-x,dy=l.p.y-y,dz=l.p.z-z,q=dx*dx+dy*dy+dz*dz;if(q>l.d*l.d)continue;const r=Math.sqrt(q)+.001;const c=Math.max(0,(dx*nx+dy*ny+dz*nz)/r*.8+.2);const w=Math.max(0,1-(r/l.d)**4);const e=c*w*w/Math.max(.6,r**l.k);out[0]+=l.c.r*e;out[1]+=l.c.g*e;out[2]+=l.c.b*e}for(let i=0;i<3;i++)out[i]=out[i]/(1+out[i]*.12)};
 const lib=new Map(),insts=new Map(),tex=new Map(),sm=mat(0,E),im=mat(1,E),fm=mat(1,E,1),gm=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),gi=new T.MeshBasicMaterial({});
 const ck=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);const bin=(m,k)=>{let b=m.get(k);if(!b)m.set(k,b={p:[],n:[],c:[],r:[],b:[],u:[],i:[],N:0,items:[]});return b};const v=V(),n=V(),out=[0,0,0],nm=new T.Matrix3();
 const kind=m=>m.userData.leaf?'f':m.isMeshBasicMaterial?(m.map?'t':'g'):(m.map||m.emissiveMap?'t':'s');
 const add=(g,M,m,keyx)=>{if(g.type=='BoxGeometry'&&kind(m)=='s'){const q=g.parameters;if(Math.max(q.width,q.height,q.depth)>3){const f=x=>Math.max(1,Math.ceil(x/(window.LITE?2.8:1.7)));g=new T.BoxGeometry(q.width,q.height,q.depth,f(q.width),f(q.height),f(q.depth))}}const k=kind(m);v.setFromMatrixPosition(M);const b=bin(k=='t'?tex:lib,(k=='t'?m.uuid:k)+'|'+ck(v.x,v.z));b.k=k;b.m=m;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;nm.getNormalMatrix(M);if(k=='s'){g.boundingSphere||g.computeBoundingSphere();n.copy(g.boundingSphere.center).applyMatrix4(M);pick(n.x,n.y,n.z,g.boundingSphere.radius*M.getMaxScaleOnAxis())}const c=m.color,e=k=='s'?(m.emissiveIntensity*(m.emissive.r+m.emissive.g+m.emissive.b>0?1:0)):0;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);b.p.push(v.x,v.y,v.z);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.n.push(n.x,n.y,n.z);b.c.push(c.r,c.g,c.b);if(k=='s'){b.r.push(m.roughness,m.metalness,0,e);lit(v.x,v.y,v.z,n.x,n.y,n.z,out);b.b.push(...out)}if(k=='t')b.u.push(U.getX(i),U.getY(i))}if(g.index)for(let i=0;i<g.index.count;i++)b.i.push(g.index.getX(i)+b.N);else for(let i=0;i<P.count;i++)b.i.push(i+b.N);b.N+=P.count};
 for(const o of items){const m=o.material;if(o.isInstancedMesh){const k=kind(m);const gk=(o.geometry.parameters&&o.geometry.type!='ShapeGeometry'&&o.geometry.type!='ExtrudeGeometry'?o.geometry.type+JSON.stringify(o.geometry.parameters):o.geometry.uuid);const M=new T.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);v.setFromMatrixPosition(M);o.geometry.boundingSphere||o.geometry.computeBoundingSphere();const sml=k=='s'&&(o.userData.fan||o.geometry.boundingSphere.radius<.6);const q=gk+'|'+(k=='t'?m.uuid:k)+(o.userData.fan?'f':'')+'|'+(sml?Math.floor(v.x/sc)+','+Math.floor(v.z/sc):ck(v.x,v.z));const b=bin(insts,q);b.g=o.geometry;b.k=k;b.m=m;b.o=o;b.items.push([M.clone(),m])}}else add(o.geometry,o.matrixWorld,m)}
 const stat=[],res=new T.Group();const F=(a,k)=>new T.BufferAttribute(new Float32Array(a),k);
 for(const b of[...lib.values(),...tex.values()]){const g=new T.BufferGeometry();g.setAttribute('position',F(b.p,3));g.setAttribute('normal',F(b.n,3));if(b.k!='t')g.setAttribute('color',F(b.c,3));if(b.k=='s'){g.setAttribute('rm',F(b.r,4));g.setAttribute('bk',F(b.b,3))}if(b.k=='t')g.setAttribute('uv',F(b.u,2));g.setIndex(b.i);const o=new T.Mesh(g,b.k=='s'?sm:b.k=='g'?gm:b.m);o.receiveShadow=b.k=='s';res.add(o)}
 for(const b of insts.values()){const L=b.items,g=new T.BufferGeometry();for(const a of['position','normal','uv'])b.g.attributes[a]&&g.setAttribute(a,b.g.attributes[a]);b.g.index&&g.setIndex(b.g.index);b.g.computeBoundingSphere();const c=new Float32Array(L.length*3),r=new Float32Array(L.length*4),k=new Float32Array(L.length*3);const o=new T.InstancedMesh(g,b.k=='s'?im:b.k=='f'?(fm.uniforms.map.value=b.m.userData.leaf,fm):b.k=='g'?gi:b.m,L.length);L.forEach(([M,m],i)=>{o.setMatrixAt(i,M);if(b.k!='t')c.set([m.color.r,m.color.g,m.color.b],i*3);if(b.k=='s'||b.k=='f'){r.set([m.roughness,m.metalness,b.o.userData.fan?1:0,m.emissiveIntensity*(m.emissive.getHex()?1:0)],i*4);v.copy(b.g.boundingSphere.center).applyMatrix4(M);n.set(M.elements[8],M.elements[9],M.elements[10]).normalize();lit(v.x,v.y,v.z,n.x,n.y+.2,n.z,out);k.set(out,i*3)}});if(b.k=='s'||b.k=='f'){g.setAttribute('icol',new T.InstancedBufferAttribute(c,3));g.setAttribute('color',b.g.attributes.color||new T.BufferAttribute(new Float32Array(b.g.attributes.position.count*3).fill(1),3));g.setAttribute('rm',new T.InstancedBufferAttribute(r,4));g.setAttribute('bk',new T.InstancedBufferAttribute(k,3))}if(b.k=='g')o.instanceColor=new T.InstancedBufferAttribute(c,3);near=lights;const small=b.g.boundingSphere.radius<.6&&b.k=='s';if(small||b.o.userData.fan)o.layers.set(2);o.computeBoundingSphere();o.receiveShadow=false;res.add(o)}
 for(const[x,z]of offs){const h=x||z?res.clone():res;h.position.set(x,0,z);scene.add(h);h.updateMatrixWorld(true);h.traverse(o=>{o.matrixAutoUpdate=false;if(!o.isMesh)return;const B=o.isInstancedMesh?o.boundingSphere:(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere);stat.push({o,x:B.center.x+x,z:B.center.z+z,r:B.radius})})}
 // lamp light on the ground, as a small float texture
 const[x0,z0,w,d]=ext,data=new Float32Array(lmN*lmN*4);const T8=16;for(let bj=0;bj<lmN;bj+=T8)for(let bi=0;bi<lmN;bi+=T8){const sets=offs.map(([ox,oz])=>{pick(x0+(bi+T8/2)/lmN*w-ox,0,z0+(bj+T8/2)/lmN*d-oz,Math.hypot(w,d)/lmN*T8*.75);return near});for(let j=bj;j<Math.min(lmN,bj+T8);j++)for(let i=bi;i<Math.min(lmN,bi+T8);i++){const x=x0+(i+.5)/lmN*w,z=z0+(j+.5)/lmN*d;let s=[0,0,0];for(let q=0;q<offs.length;q++){const[ox,oz]=offs[q];near=sets[q];if(!near.length)continue;lit(x-ox,.02,z-oz,0,1,0,out);s=s.map((q,k)=>q+out[k])}data.set([...s.map(q=>q*mapGain),1],(j*lmN+i)*4)}}const half=new Uint16Array(data.length);for(let i=0;i<data.length;i++)half[i]=T.DataUtils.toHalfFloat(data[i]);const lm=new T.DataTexture(half,lmN,lmN,T.RGBAFormat,T.HalfFloatType);lm.magFilter=lm.minFilter=T.LinearFilter;lm.wrapT=T.RepeatWrapping;lm.needsUpdate=true;return{lm,lms:[x0,z0,w,d],stat}}

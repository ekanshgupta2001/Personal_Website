// The software scene. One bundle of fibres runs through all five projects without a break. The light travels
// along it: gathered into one point between projects, fanned out through each project's real points, gathered again.
// Nothing is ever created or removed on the way. Live WebGL2 with a real lens (focus, aperture) and soft bloom.
window.MIND=(canvas,tags)=>{
const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
const HDR=!!gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');
let sd=7;const rnd=(a=0,b=1)=>{sd=sd*16807%2147483647;return a+(b-a)*(sd-1)/2147483646};
const PALE=0,RED=1,SEA=2,GRN=3,GLD=4,DIM=5,TAU=6.28318;
// ---------- the five networks. t runs 0 to 1 through a network: when the light reaches t, that point fires
const NET=['First Nations volunteering','stemBright','FTC Guide','FTC Master','Frontier'],HUE=[GLD,RED,SEA,GRN,PALE],STEP=66;
const MID=[[0,0,0],[1,4,-5],[2,-3,5],[3,4,-4],[4,-2,4]].map(([i,y,z])=>[i*STEP,y,z]),HALF=15;
const N=[],E=[];let cur=0;
const node=(x,y,z,r,o={})=>N.push({x:MID[cur][0]+x,y:MID[cur][1]+y,z:MID[cur][2]+z,lx:x,r:r*.74,c:o.c??HUE[cur],k:o.k??1,n:o.n||'',net:cur,t:o.t??(x+HALF)/(2*HALF),ph:rnd(0,TAU),g:0})-1;
const edge=(a,b,w=.05,c)=>E.push({a,b,w,c:c??HUE[cur],l:rnd(-.06,.06),s:rnd(),net:cur});
const ends=()=>[node(-HALF,0,0,0),node(HALF,0,0,0)];
const IN=[],OUT=[],WAY=[];   // WAY[net](fibre) = the points that fibre passes through
const pick=a=>a[Math.min(a.length-1,rnd(0,a.length)|0)];
// First Nations volunteering: one person in the middle, fifteen elders around
{cur=0;const [a,b]=ends(),h=node(-6.5,0,0,.95),R=[];for(let i=0;i<15;i++){const q=i/15*TAU;R.push(node(3.2+1.5*Math.cos(q),8.6*Math.cos(q),8.2*Math.sin(q),.56))}
 R.forEach((n,i)=>edge(n,R[(i+1)%15],.022));IN.push(a);OUT.push(b);WAY.push(j=>[h,R[j%15]])}
// stemBright: three subjects, twenty students
{cur=1;const [a,b]=ends(),S=[['Robotics',-5.6,5.2],['FLL',6.4,.2],['Scratch',-4.6,-5.8]].map(([n,y,z])=>node(-6,y,z,.85,{n})),K=[];for(let i=0;i<20;i++){const g=2.39996*i,q=Math.sqrt((i+.5)/20)*9.6;K.push(node(4.6+rnd(-1.6,1.6),q*Math.cos(g),q*Math.sin(g),.42))}
 IN.push(a);OUT.push(b);WAY.push(j=>[S[j%3],K[(j*7)%20]])}
// FTC Guide: eight lessons read in order, each pointing at real files
{cur=2;const [a,b]=ends(),FL=[],L=['OpMode lifecycle','Subsystems','Commands','Pedro paths','Vision','Writing a macro','Control theory','Diagnostics'].map((n,i)=>{const q=-2.2+i*1.12,x=-11+i*3.15;return node(x,7.2*Math.cos(q),6.6*Math.sin(q),.72,{n})});
 L.forEach((l,i)=>{const n=L[i+1];if(n)FL.push([0,1,2,3,4].map(()=>{const q=rnd(0,TAU),r=rnd(1.6,3.6);return node((N[l].lx+N[n].lx)/2+rnd(-.4,.4),(N[l].y+N[n].y)/2-MID[2][1]+r*Math.cos(q),(N[l].z+N[n].z)/2-MID[2][2]+r*Math.sin(q),rnd(.16,.24),{k:0})}))});
 IN.push(a);OUT.push(b);WAY.push(j=>L.flatMap((l,i)=>i<7&&rnd()<.42?[l,pick(FL[i])]:[l]))}
// FTC Master: two alliances' teams, four numbers, one prediction
{cur=3;const [a,b]=ends(),T=[];for(let i=0;i<24;i++){const q=i%6,p=i/6|0;T.push(node(-8.6+rnd(-.5,.5),(p-1.5)*4.6+(p>1?1.3:-1.3),(q-2.5)*2.7,.34,{k:0,c:p>1?SEA:RED}))}
 const I=['Total','Autonomous','Driver-controlled','Endgame'].map((n,i)=>node(1.5,[-3.4,3.4,-3.4,3.4][i],[6.2,2.6,-2.6,-6.2][i],.78,{n})),o=node(9.6,0,0,1.15,{n:'Who wins'});
 IN.push(a);OUT.push(b);WAY.push(j=>[T[j%24],I[(j*5+(j/24|0))%4],o])}
// Frontier: its real map of 35 number theory concepts and the links between them
{cur=4;const DAG=[[0,0.9,-2.4,"Divisibility"],[1,-1.8,-0.7,"Primes"],[2,1.6,2.7,""],[3,-2.1,3.9,""],[4,-1.9,-0.3,"Euclidean algorithm"],[3,5.5,4.5,""],[1,3.3,-0.7,""],[2,4.2,-4.4,""],[5,2.1,0.9,""],[6,-2.0,4.0,""],[7,-1.3,0.1,""],[7,-3.2,0.1,""],[5,0.3,-3.4,""],[6,5.0,-1.7,""],[8,3.8,1.7,""],[9,3.1,6.2,"Chinese remainder theorem"],[8,1.2,0.8,"Fermat’s little theorem"],[6,2.4,5.3,"Euler’s totient"],[9,-0.2,4.2,""],[10,-2.5,-0.2,""],[9,4.5,-2.6,""],[6,4.3,-5.1,""],[8,-0.2,-3.6,""],[9,-3.9,-5.9,""],[11,-5.5,-2.5,""],[11,1.2,1.1,""],[12,-0.7,4.7,""],[11,-0.3,-3.3,""],[7,6.9,4.9,""],[8,8.9,1.6,""],[12,4.4,-1.5,""],[12,3.8,3.5,""],[2,-3.8,-4.5,""],[9,-2.7,4.6,""],[10,-4.9,2.4,"RSA"]],DE=[[0,1],[1,2],[2,3],[3,4],[2,5],[0,6],[6,7],[0,7],[0,8],[4,8],[8,9],[9,10],[6,10],[9,11],[12,11],[4,12],[12,13],[11,14],[13,14],[14,15],[10,16],[11,16],[2,17],[8,17],[17,18],[16,18],[18,19],[16,20],[8,21],[2,22],[10,22],[22,23],[23,24],[19,24],[18,25],[19,25],[25,26],[19,27],[5,28],[17,28],[28,29],[13,30],[25,30],[25,31],[2,31],[1,32],[16,33],[10,33],[18,34],[11,34],[33,34]];const a=node(-HALF,0,0,0),D=DAG.map(([l,y,z,n],i)=>node(i?-12.4+l*2.05:-12.4,y,z,n?.68:.46,{n})),b=node(HALF+1.5,0,0,0,{t:1}),KID=DAG.map((_,i)=>DE.map((e,k)=>[e[1],k]).filter((_,k)=>DE[k][0]===i)),used=DE.map(()=>0);
 IN.push(a);OUT.push(b);WAY.push(()=>{const w=[D[0]];let i=0;while(KID[i].length){const c=KID[i].sort((p,q)=>used[p[1]]-used[q[1]]+rnd(-3,3))[0];used[c[1]]++;i=c[0];w.push(D[i])}return w})}
// ---------- the chip. One copper wire in the rendered silicon carries a blue light. That wire is this bundle: solid
// copper at first, then its strands loosen and it runs on as fibres. sw() turns the chip's own coordinates into this scene's.
const sw=(x,y,z)=>[y-118,-7-x,z+20.75],X0=-70,UP=60;
// ---------- the fibres. tau runs -1 to 0 inside the chip, then 0 to 11: even stretches are the ropes between projects, odd ones the projects
const pt=i=>[N[i].x,N[i].y,N[i].z],M=innerWidth<761||innerHeight>innerWidth?150:260,PU=192,TW=12*PU+1,CH=32;
const ROPE=i=>[i?pt(OUT[i-1]):[X0,-7,4],i<5?pt(IN[i]):[MID[4][0]+90,-2,0]];
const along=(p,q,k)=>{const e=1-k,h=Math.abs(q[0]-p[0])*.36,b=[p[0]+h,p[1],p[2]],c=[q[0]-h,q[1],q[2]];return p.map((v,i)=>e*e*e*v+3*e*e*k*b[i]+3*e*k*k*c[i]+k*k*k*q[i])};
const PD=new Float32Array(M*TW*4),MIDP=[];
{const st=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 for(let j=0;j<M;j++){
  const g=j%5,ra=Math.sqrt(rnd()),th=rnd(0,TAU),ways=WAY.map((w,i)=>{const P=[[0,...pt(IN[i])],...w(j).map(n=>[Math.min(.97,Math.max(.03,N[n].t)),...pt(n)]),[1,...pt(OUT[i])]];
   const m=P.map((p,k)=>k===0||k===P.length-1?[0,26,0,0]:p.map((_,c)=>(P[k+1][c]-P[k-1][c])/(P[k+1][0]-P[k-1][0])));return[P,m]});
  rnd();const cl=j*97%260,cell=[(cl%13-6)*.112,((cl/13|0)-9.5)*.106];   // its place in the solid wire
  for(let k=0;k<TW;k++){const tau=k/PU-1;
   const i=tau<0?0:Math.min(10,tau|0),u=tau-i;let c,A;
   if(tau<0){c=[X0+tau*UP,-7,4];A=1.14}
   else if(i%2===0){c=along(...ROPE(i/2),u);A=.24+.95*Math.sin(Math.PI*u)**1.2+(i?0:.9*Math.max(0,1-u/.4)**2)}
   else{const [P,m]=ways[(i-1)/2];let q=0;while(q<P.length-2&&P[q+1][0]<u)q++;const h=P[q+1][0]-P[q][0],t=(u-P[q][0])/h,v=1-t;c=[1,2,3].map(x=>(1+2*t)*v*v*P[q][x]+t*v*v*h*m[q][x]+t*t*(3-2*t)*P[q+1][x]+t*t*(t-1)*h*m[q+1][x]);A=.20+Math.min(.85,h*3.4)*Math.sin(Math.PI*t)**2*st(0,.1,u)*st(1,.9,u)}
   const s1=g/5*TAU+tau*5.2,s2=th+tau*11,o=[A*(.78*Math.cos(s1)+.42*ra*Math.cos(s2)),A*(.78*Math.sin(s1)+.42*ra*Math.sin(s2))];
   if(tau<1){const e=st(-75,-50,c[0]);o[0]=cell[0]+(o[0]-cell[0])*e;o[1]=cell[1]+(o[1]-cell[1])*e}
   PD.set([c[0],c[1]+o[0],c[2]+o[1],i%2?st(...(i===1?[.26,.48]:[0,.2]),u)*st(1,.8,u):0],(j*TW+k)*4)}}
 for(let k=0;k<TW;k++){const p=[0,0,0];for(let j=0;j<M;j++)for(let c=0;c<3;c++)p[c]+=PD[(j*TW+k)*4+c]/M;MIDP.push(p)}}
const midAt=x=>{x=Math.min(TW-1.001,Math.max(0,(x+1)*PU));const i=x|0,a=x-i;return MIDP[i].map((v,c)=>v+(MIDP[i+1][c]-v)*a)};
// ---------- where the light is at each frame: even part = along braid i, odd part = through network i
const smooth=(F,A)=>{const n=F.length,W=A[0].length,S=A.map((_,j)=>A[0].map((_,c)=>{const a=j?(A[j][c]-A[j-1][c])/(F[j]-F[j-1]):0,b=j<n-1?(A[j+1][c]-A[j][c])/(F[j+1]-F[j]):0;if(!j)return b;if(j===n-1)return a;const p=F[j]-F[j-1],q=F[j+1]-F[j];return(a*q+b*p)/(p+q)}));
 return f=>{f=Math.min(Math.max(f,F[0]),F[n-1]);let i=1;while(i<n-1&&F[i]<f)i++;i--;const h=F[i+1]-F[i],t=(f-F[i])/h,u=1-t,o=[];for(let c=0;c<W;c++)o.push((1+2*t)*u*u*A[i][c]+t*u*u*h*S[i][c]+t*t*(3-2*t)*A[i+1][c]+t*t*(t-1)*h*S[i+1][c]);return o}};
const tauAt=x=>{if(x<X0)return(x-X0)/UP;let a=0,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;along(...ROPE(0),m)[0]<x?a=m:b=m}return a};
const GK=[...[[232,-130],[240,-125],[250,-112.5],[260,-99],[270,-85.5],[280,-72],[290,-59],[300,-47]].map(([f,x])=>[f,tauAt(x)]),[312,.70],[324,.84],[340,1.15],[372,3.15],[404,5.15],[436,7.15],[468,9.15],[486,9.93],[500,10.55],[512,11]],GF=smooth(GK.map(k=>k[0]),GK.map(k=>[k[1]])),light=f=>f>=512?11:GF(f)[0];
// ---------- camera: frame, position, look-at, side shift, focus offset, aperture
// Between projects the camera travels ahead of the light and to one side, looking back at it; then it backs into the
// next project, lets the light arrive around it, and drifts out sideways until the whole shape is in view.
const add=(a,b)=>a.map((v,i)=>v+b[i]),K=[];
const lead=(f,o,l,sh,ap)=>{const h=midAt(light(f));K.push([f,add(h,o),add(h,l),sh,0,ap])};
// Out of the chip: drop in behind the blue light, ride the wire with it, and stay with it as the wire opens into fibres;
// then swing round to its side. Up to f 300 the chip's own render uses this same camera.
const top=(f,p,l,sh,ap)=>K.push([f,sw(...p),sw(...l),sh,0,ap]);
const trail=(f,o,l,sh,ap)=>{const h=midAt(light(f)),p=add(h,o),g=add(h,l);K.push([f,p,g,sh,Math.hypot(...o)-Math.hypot(...p.map((v,i)=>v-g[i])),ap])};
top(232,[0,-6.6,66],[0,-6,0],0,1.0);top(241,[.3,-12,43],[0,-4.6,-10],0,1.0);
trail(250,[-23,-1.6,21],[2.5,0,0],0,.75);trail(259,[-20,-3.4,11],[4,0,0],0,.46);trail(268,[-17.5,-4.6,7],[5.5,.3,.6],0,.34);trail(278,[-16,-5.4,5.6],[6.5,.4,1],0,.27);trail(288,[-14,-8,4.6],[5,.4,.8],.1,.25);trail(298,[-7,-15.5,4.2],[1.6,0,0],.4,.26);
lead(309,[6,-21,5.5],[1.5,0,0],.7,.30);lead(317,[12,-25,6],[-.5,0,0],1.12,.34);lead(328,[15,-15,4],[-4,1,0],.7,.28);
for(let i=0;i<5;i++){const f=340+i*32,m=MID[i],s=i%2?-1:1,e=i===4?6:0;
  K.push([f-5,add(m,[-1,-7,1.6*s]),add(m,[-20,0,0]),.2,0,.24],[f,add(m,[6,-25,4*s]),add(m,[-8,0,0]),.85,0,.42],[f+6+e*.4,add(m,[7,-50,7*s]),add(m,[-.5,0,0]),1.24,0,.62],[f+12+e,add(m,[13,-68,10*s]),add(m,[2.6,0,0]),1.28,0,.62]);
  if(i<4){lead(f+18,[17,-22,4*s],[-4,0,0],.5,.36);lead(f+23,[17,-9,1.8],[-6,0,0],.15,.24)}}
lead(494,[17,-22,5],[-4,0,0],.5,.36);lead(501,[17,-9,2],[-6,0,0],.1,.24);
{const e=ROPE(5)[1];K.push([509,add(e,[4,-9,1.5]),add(e,[-12,0,0]),0,0,.3],[518,add(e,[12,-22,4]),add(e,[-14,0,0]),.4,0,.5])}
K.push([534,[MID[4][0]+66,-84,34],[MID[3][0]+34,0,0],1.4,0,1.1],[544,[MID[4][0]+62,-87,34],[MID[3][0]+31,0,0],1.4,0,1.1],[562,[462,-100,124],[202,0,7],1.4,0,3.0],[572,[456,-103,122],[200,0,7],1.4,0,3.0]);
const cam=smooth(K.map(k=>k[0]),K.map(k=>[...k[1],...k[2],...k.slice(3)]));
const step=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},clamp=(x,a,b)=>x<a?a:x>b?b:x;
// ---------- shaders
const HEAD=`#version 300 es
precision highp float;uniform vec3 P;uniform mat3 R;uniform vec4 L;uniform vec4 V;uniform vec2 F;uniform float X;uniform float t;uniform float G;
float front(float n){return clamp(G-(2.*n+1.),-.25,1.35);}
vec3 view(vec3 p){vec3 q=R*(p-P);return vec3(q.xy,-q.z);}
vec2 scr(vec3 q){return V.zw*.5+X*vec2(L.x*q.x/q.z-L.y,-(L.x*q.y/q.z-L.z));}
float coc(float w){return min(F.y*L.x*X*abs(w-F.x)/(w*F.x),V.w*.09);}
vec4 clip(vec2 s,float w){return vec4(vec2(s.x/V.z*2.-1.,1.-s.y/V.w*2.)*w,w*1.0004-.2,w);}
float fog(float w){return exp(-max(0.,w-F.x*1.15)*.0062);}
vec3 bend(vec3 a,vec3 b,float l,float k){vec3 o=(a+b)*.5+vec3(0,.35,1)*l*length(b-a)*2.;return mix(mix(a,o,k),mix(o,b,k),k);}`;
const sh=(y,s)=>{const o=gl.createShader(y);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f,head=HEAD)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,head+v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;\n'+f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}};
const COL=`const vec3 C[6]=vec3[6](vec3(.80,.90,1.),vec3(1.,.055,.13),vec3(.03,.42,1.),vec3(.03,.78,.36),vec3(1.,.55,.14),vec3(.16,.36,.60));`;
const FIB=`uniform highp sampler2D W;uniform int B0;uniform int Q;uniform int J;
const int M=${M},PU=${PU},TW=${TW};
float hs(float n){return fract(sin(n*12.9898)*43758.5453);}
vec4 raw(int j,int k){return texelFetch(W,ivec2(clamp(k,0,TW-1),j),0);}
vec3 sway(vec3 p,float a,float u,float w){float k=(1.-w)*.16*smoothstep(0.,.3,u);return p+k*vec3(0.,sin(u*7.+t*.55+a*6.28),cos(u*6.1+t*.47+a*11.));}
float late(float a,float w){return (a*a-.3)*(G<.3?mix(.16,.085,smoothstep(-.35,.3,G)):mix(.085,.15,w));}   // each fibre's light runs a touch early or late, so the front is never a flat edge
float room(float u){if(u<0.)return 1.;int n=int(u)/2;return float(int(u)&1)*(n==0?.72:n==2?.34:n==4?.55:1.)+float(1-(int(u)&1));}
vec3 tint(int j,float u){if(u<0.)return vec3(.30,.56,1.);int g=j%5;float own=smoothstep(2.*float(g)+1.45,2.*float(g)+1.95,u);const int H[5]=int[5](4,1,2,3,0);vec3 c=mix(vec3(.30,.56,1.),C[H[g]],own);int n=int(u)/2;float in_=float(int(u)&1)*smoothstep(0.,.3,fract(u))*smoothstep(1.,.72,fract(u));return mix(c,C[H[min(n,4)]],in_*(n==4?.18:.72));}`;
// a fibre: glassy and nearly dark ahead of the light, lit from inside behind it
const fibre=prog(COL+FIB+`out vec3 c;out vec2 q;out vec4 s;out vec4 e;
void main(){int j=gl_InstanceID%J,b=B0+gl_InstanceID/J,k=b*${CH}+(gl_VertexID/2)*Q;float d=float(gl_VertexID%2)*2.-1.,a=hs(float(j)+1.),u=float(k)/float(PU)-1.;
 vec4 w=raw(j,k),w1=raw(j,k-3),w2=raw(j,k+3);vec3 v=view(sway(w.xyz,a,u,w.w)),v1=view(sway(w1.xyz,a,u-3./float(PU),w1.w)),v2=view(sway(w2.xyz,a,u+3./float(PU),w2.w));
 if(v.z<.5||v1.z<.5||v2.z<.5){gl_Position=vec4(2,2,2,1);c=vec3(0);q=vec2(0);s=vec4(0);e=vec4(0);return;}
 vec2 p=scr(v),g=scr(v2)-scr(v1);float gl=length(g);g=(g+1e-5)/(gl+1e-5);float r0=mix(.026,.034,w.w)*(.7+.6*a)*L.x*X/v.z,r=max(r0,V.x*.55),z=coc(v.z),h=r+z+1.;p+=vec2(-g.y,g.x)*d*h;gl_Position=clip(p,v.z);
 c=tint(j,u);q=vec2(d*h,u);s=vec4(r,z,fog(v.z)*smoothstep(1.,6.,v.z)*min(1.,r0/r+.12)*smoothstep(0.,1.,gl/(z*1.1+1.)),w.w);e=vec4(a,G-late(a,w.w)-u,hs(float(j)+77.),smoothstep(11.,10.8,u)*smoothstep(-1.,-.3,u)*mix(1.,room(u),w.w)*float(M)/float(J));}`,
`in vec3 c;in vec2 q;in vec4 s;in vec4 e;uniform float t;uniform float pre;out vec4 o;
float pulse(float u,float sp,float ph,float f){float x=fract(u*f-t*sp+ph);return pow(x,14.)*smoothstep(1.,.985,x);}
void main(){float x=abs(q.x),r=s.x,z=s.y,f=1.-smoothstep(max(0.,r-z-.6),r+z+.6,x),amp=r/(r+z*.85);float n=clamp(q.x/(r+z*.4),-1.,1.),rd=.45+.55*sqrt(1.-n*n);
 float w=e.y,lit=smoothstep(-.004,.012,w),near=exp(-max(w,0.)*7.),hot=exp(-w*w*2600.);
 float fl=(pulse(q.y,.16+.05*e.z,e.x*7.,1.35)+.6*pulse(q.y,.11+.05*e.x,e.z*5.,2.3))*smoothstep(0.,.22,w);
 float g=mix(.15,.62,s.w);vec3 wh=mix(c,vec3(1.),.30);
 vec3 k=c*(.045+.16*pre)*g+lit*g*(c*(.20+.45*near)+wh*fl*1.25)+wh*(lit*near*near*near*1.0*g+hot*mix(.10,1.3,s.w));o=vec4(k*rd*f*amp*s.z*e.w,0.);}`);
// the light on each fibre: together they are the single light, apart they are what crosses the project
const tip=prog(COL+FIB+`out vec3 c;out vec2 q;out vec4 s;
void main(){int j=gl_InstanceID;float a=hs(float(j)+1.);vec4 w0=raw(j,int((G+1.)*float(PU)));float u=clamp(G-late(a,w0.w),-1.,10.999),x=(u+1.)*float(PU);int k=int(x);vec4 w=mix(raw(j,k),raw(j,k+1),fract(x));vec3 v=view(sway(w.xyz,a,u,w.w));
 if(v.z<.6){gl_Position=vec4(2,2,2,1);c=vec3(0);q=vec2(0);s=vec4(0);return;}float r=mix(.10,.085,w.w)*L.x*X/v.z,z=coc(v.z),h=(max(r,V.x)+z)*5.;vec2 d=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;gl_Position=clip(scr(v)+d*h,v.z);
 c=tint(j,u);q=d*5.;s=vec4(fog(v.z)*smoothstep(1.,5.,v.z),r/(r+z*.9),mix(4./float(J),1.05*room(u)*sqrt(float(M)/float(J)),w.w),z/(r+z));}`,
`in vec3 c;in vec2 q;in vec4 s;out vec4 o;void main(){float d=length(q);float a=mix(exp(-d*d*1.8)*3.2+exp(-d*1.7)*.35,1.4*(1.-smoothstep(.85,1.1,d)),s.w*s.w);a*=smoothstep(5.,3.4,d);o=vec4(mix(c,vec3(1.),.62*exp(-d*d))*a*s.x*s.y*s.y*s.z,0.);}`);
// the gathered light, brightest between projects; it thins out as the fibres part and returns as they close
const orb=prog('uniform vec3 H;uniform float S;uniform float N;out vec2 q;out vec2 s;void main(){vec3 v=view(H);if(v.z<.6||S<=0.){gl_Position=vec4(2,2,2,1);return;}float r=.30*L.x*X/v.z,z=coc(v.z),h=(r+z)*12.;vec2 d=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;gl_Position=clip(scr(v)+d*h,v.z);gl_Position.z=v.z*1.0004-.2*v.z/max(v.z-N,.1);q=d*12.;s=vec2(fog(v.z)*S*S*smoothstep(1.,5.,v.z),r/(r+z*.8));}',
`in vec2 q;in vec2 s;uniform vec3 U;out vec4 o;void main(){float d=length(q);float a=exp(-d*d*1.1)*4.6+exp(-d*1.15)*1.0+exp(-d*.5)*.16;a*=smoothstep(12.,6.,d);o=vec4(mix(U,vec3(1.),exp(-d*d*.6)*.85)*a*s.x*s.y,0.);}`);
// thin links that belong to a project but carry no fibre
const link=prog(COL+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec3 m;layout(location=3)in vec3 n;out vec3 c;out vec2 q;out vec4 s;flat out vec3 T;
void main(){float k=float(gl_VertexID/2)/20.,d=float(gl_VertexID%2)*2.-1.;vec3 v=view(bend(a.xyz,b.xyz,a.w,k)),v2=view(bend(a.xyz,b.xyz,a.w,min(k+.03,1.))),v1=view(bend(a.xyz,b.xyz,a.w,max(k-.03,0.)));
 if(v.z<.6||v1.z<.6||v2.z<.6){gl_Position=vec4(2,2,2,1);return;}
 vec2 p=scr(v),g=scr(v2)-scr(v1);g=normalize(g+1e-5);float r0=b.w*L.x*X/v.z,r=max(r0,V.x*.5),z=coc(v.z),h=r+z+1.;p+=vec2(-g.y,g.x)*d*h;gl_Position=clip(p,v.z);
 c=C[int(m.x)];q=vec2(d*h,k);s=vec4(r,z,fog(v.z)*smoothstep(1.,7.,v.z)*min(1.,r0/r+.25),0.);T=vec3(n.xy,front(n.z));}`,
`in vec3 c;in vec2 q;in vec4 s;flat in vec3 T;out vec4 o;
void main(){float e=abs(q.x),r=s.x,z=s.y,f=1.-smoothstep(max(0.,r-z-.6),r+z+.6,e),amp=r/(r+z*.8);float w=T.z-mix(T.x,T.y,q.y),lit=smoothstep(-.02,.08,w);o=vec4(c*mix(.03,.42,lit)*f*amp*s.z,0.);}`);
// points: a small bead of dark glass that holds the light once it has passed
const ball=prog(COL+`layout(location=0)in vec4 a;layout(location=1)in vec4 m;out vec3 c;out vec2 q;out vec4 s;flat out float K;
void main(){vec3 v=view(a.xyz);if(v.z<.8){gl_Position=vec4(2,2,2,1);return;}float r=max(a.w*L.x*X/v.z,V.x*.7),z=coc(v.z),h=(r+z)*1.0+2.;vec2 d=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;gl_Position=clip(scr(v)+d*h,v.z);
 c=C[int(m.x)];q=d*h;s=vec4(r,z,fog(v.z)*smoothstep(1.2,6.,v.z),m.y);K=m.z;}`,
`in vec3 c;in vec2 q;in vec4 s;flat in float K;uniform float t;uniform float D;out vec4 o;
void main(){float d=length(q),r=s.x,z=s.y;float a=1.-smoothstep(max(r-z-.8,0.),r+z+.8,d);if(D>.5){if(d>r*.96||z>r)discard;o=vec4(0.);return;}
 if(a<=0.)discard;vec2 n2=q/(r+z*.6);float e=length(n2),h=sqrt(max(0.,1.-e*e));vec3 n=normalize(vec3(n2.x,-n2.y,h+1e-3));float bl=clamp(z/r,0.,1.),act=s.w;
 float fr=pow(max(0.,1.-n.z),3.2);vec3 rf=reflect(vec3(0,0,-1),n);
 // soft light from above left, a cool edge from the right, the project's own light from inside
 float key=smoothstep(.55,1.,dot(rf,normalize(vec3(-.45,.72,.53)))),edge=smoothstep(.1,.95,dot(n,normalize(vec3(.9,-.15,.1))));
 float core=exp(-e*e*9.),body=exp(-e*e*2.2);
 vec3 x=vec3(.008,.011,.017)+mix(vec3(.40,.55,.78),c,.45)*fr*(.08+.42*act)+vec3(.95,.93,.9)*key*key*.12*(1.-bl)+vec3(.20,.38,.62)*edge*fr*.5;
 x+=mix(c,vec3(1.,.98,.95),.7*core)*(core*(.05+3.0*act)+body*(.012+.50*act));
 a*=mix(.55+.45*fr,1.,bl*.5);a=min(a,1.);float amp=mix(1.,r*r/((r+z)*(r+z)),.85);o=vec4(x*a*amp*s.z*(1.+bl),a*mix(1.,amp*.6,bl)*min(1.,s.z*1.2));}`);
// fine motes, all the same pale colour, only there to give the space some depth
const dust=prog(`layout(location=0)in vec4 a;out vec2 q;out vec3 s;void main(){vec3 p=a.xyz+vec3(sin(t*.07+a.w*9.),cos(t*.06+a.w*7.),sin(t*.05+a.w*5.))*1.2;vec3 v=view(p);if(v.z<1.){gl_Position=vec4(2,2,2,1);return;}float r=max(.022*L.x*X/v.z,V.x*.45),z=coc(v.z),h=r+z+1.5;vec2 d=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;gl_Position=clip(scr(v)+d*h,v.z);q=d*h;s=vec3(r,z,fog(v.z)*smoothstep(1.,9.,v.z)*(.4+a.w)*mix(.35,1.,smoothstep(200.,70.,v.z)));}`,
`in vec2 q;in vec3 s;out vec4 o;void main(){float d=length(q),w=s.x+s.y;float a=1.-smoothstep(w*.7-1.,w+1.,d);o=vec4(vec3(.30,.40,.55)*a*s.z*min(1.,s.x*s.x/(w*w)*3.),0.);}`);
const QH='#version 300 es\nprecision highp float;out vec2 u;void main(){u=vec2(gl_VertexID%2,gl_VertexID/2)*2.;gl_Position=vec4(u*2.-1.,0,1);}';
// bloom: a chain of half-size copies, blurred on the way down and again on the way up
const down=prog('',`in vec2 u;uniform sampler2D T;uniform vec2 d;uniform float K;out vec4 o;vec3 g(float x,float y){vec3 c=texture(T,u+d*vec2(x,y)).rgb;if(!(c.r+c.g+c.b<1e5))c=vec3(0.);return K>0.?min(c,vec3(9.))/(1.+K*max(c.r,max(c.g,c.b))):c;}
void main(){vec3 a=g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.),b=g(-2.,0.)+g(2.,0.)+g(0.,-2.)+g(0.,2.),e=g(-2.,-2.)+g(2.,-2.)+g(-2.,2.)+g(2.,2.);o=vec4(a*.125+b*.0625+e*.03125+g(0.,0.)*.125,1.);}`,QH);
const up=prog('',`in vec2 u;uniform sampler2D T;uniform vec2 d;uniform float K;out vec4 o;void main(){vec3 s=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(T,u+d*vec2(x,y)).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(s/16.*K,0.);}`,QH);
const post=prog('',`in vec2 u;uniform sampler2D T;uniform sampler2D B;uniform vec4 V;uniform float A;uniform float Z;uniform float t;out vec4 o;
void main(){vec2 p=u-.5;p.x*=V.z/V.w;vec3 bg=vec3(.0028,.0040,.0068)+vec3(.0015,.0075,.016)*exp(-dot(p-vec2(.25,.1),p-vec2(.25,.1))*2.6);
 vec3 x=bg*Z+texture(T,u).rgb+texture(B,u).rgb*.20;x*=1.-.30*dot(p,p);x*=1.12;float m=max(x.r,max(x.g,x.b));x=mix(x,vec3(m),.32*smoothstep(1.,7.,m));x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=pow(clamp(x,0.,1.),vec3(1./2.2));
 float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);x+=(n-.5)/200.;o=vec4(x*A,A);}`,QH);
// ---------- buffers
const vb=(d,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u);return b};
const vao=(b,sz,st)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);let o=0;sz.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,o*4);gl.vertexAttribDivisor(i,1);o+=n});return v};
const LV=vao(vb(new Float32Array(E.flatMap(e=>{const a=N[e.a],b=N[e.b];return[a.x,a.y,a.z,e.l,b.x,b.y,b.z,e.w,e.c,0,e.s,a.t,Math.max(b.t,a.t+.03),e.net]}))),[4,4,3,3],14);
const PT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,PT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,TW,M,0,gl.RGBA,gl.FLOAT,PD);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
// each stretch of the bundle, as a sphere, so only what the lens can see is drawn
const SPH=[];for(let b=0;b<(TW-1)/CH;b++){const c=midAt((b+.5)*CH/PU-1);let r=0;for(let j=0;j<M;j++)for(let k=b*CH;k<=(b+1)*CH;k+=8){const i=(j*TW+k)*4;r=Math.max(r,Math.hypot(PD[i]-c[0],PD[i+1]-c[1],PD[i+2]-c[2]))}SPH.push([...c,r+.3])}
const BD=new Float32Array(N.length*8),BB=vb(BD,gl.DYNAMIC_DRAW),BV=vao(BB,[4,4],8);
const DD=[];for(let i=0;i<900;i++)DD.push(rnd(-110,370),rnd(-60,50),rnd(-34,36),rnd());const DV=vao(vb(new Float32Array(DD)),[4],4),NV=gl.createVertexArray();
let FB=null,w=0,h=0;
const target=(W,H,depth)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,HDR?gl.RGBA16F:gl.RGBA8,W,H,0,gl.RGBA,HDR?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);let r=null;if(depth){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}return{f,x,r,W,H}};
const drop=o=>{gl.deleteTexture(o.x);gl.deleteFramebuffer(o.f);if(o.r)gl.deleteRenderbuffer(o.r)};
let J=M;function size(W,H,q=1){J=Math.max(40,Math.round(M*q/5)*5);if(W===w&&H===h&&FB)return;w=W;h=H;canvas.width=W;canvas.height=H;if(FB)FB.forEach(drop);FB=[target(W,H,true)];for(let i=1;i<8&&Math.min(W,H)>>i>5;i++)FB.push(target(W>>i,H>>i))}
// ---------- names beside the points
const mk=(txt,cls)=>{const e=document.createElement('span');e.textContent=txt;e.className=cls;tags.append(e);return e};
const named=[...N.filter(n=>n.n).map(n=>({n,e:mk(n.n,'skill'),o:-1,wd:0})),...NET.map((s,i)=>({n:{x:MID[i][0],y:MID[i][1],z:MID[i][2]-12.5,r:0,net:i,t:.5},big:true,e:mk(s,'goal c'+HUE[i]),o:-1,wd:0}))];
const RGB=[[.8,.9,1],[1,.16,.24],[.12,.5,1],[.1,.85,.45],[1,.62,.22]];
let px=0,py=0,mx=0,my=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
function draw(f,time,tall,alpha,panel,calm,open=1,C0=null){
  const W=w,H=h,dpr=W/canvas.clientWidth,k=C0||cam(f),G=light(f),loose=step(299,322,f);px+=(mx-px)*.05;py+=(my-py)*.05;
  let p=k.slice(0,3),g=k.slice(3,6),sx=-.158*k[6],sy=0;const wide=f>526;
  if(tall){const s=wide?1.12:1+loose*(.16+.40*Math.min(1,k[6]/1.28)**2),q=wide?0:loose*(3.6-1.4*Math.min(1,k[6]/1.28));p[0]+=q;g[0]+=q;p=p.map((v,i)=>g[i]+(v-g[i])*s);sx=0;sy=-.2*loose*Math.min(1,k[6]*1.2)}
  const basis=()=>{let d=g.map((v,i)=>v-p[i]);const D=Math.hypot(...d);d=d.map(v=>v/D);let r=[d[1],-d[0],0];const l=Math.hypot(...r);r=r.map(v=>v/l);return[D,d,r,[r[1]*d[2]-r[2]*d[1],r[2]*d[0]-r[0]*d[2],r[0]*d[1]-r[1]*d[0]]]};
  let [D,d,r,u]=basis();if(k[9]){const c=Math.cos(k[9]),e=Math.sin(k[9]),a=r;r=r.map((v,i)=>v*c+u[i]*e);u=u.map((v,i)=>v*c-a[i]*e)}if(!calm){const m=D*.045,a=(wide?.3:1)*loose,e=Math.sin(time*.23)*.011*D*a,c=Math.sin(time*.17+1)*.009*D*a;p=p.map((v,i)=>v+r[i]*((tall?0:px*m*loose)+e)-u[i]*((tall?0:py*m*loose)+c));[D,d,r,u]=basis()}
  const fill=tall?Math.max(H,W*16/9):Math.max(W,H*16/9),own=tall?H:Math.max(W,H*1.45),X=own+(fill-own)*(1-loose),pre=step(1.0,.55,G),ln=60/36,fd=Math.max(2,D+k[7]),ap=k[8]*(1+1.6*(1-open));
  const fr=i=>clamp(G-(2*i+1),-.25,1.35);
  for(const n of N){const q=fr(n.net)-n.t,lit=step(-.015,.03,q);n.g=.05+(n.net?0:.16*pre)+lit*(n.k?.34:.26)*(calm?1:1+.10*Math.sin(time*1.3+n.ph))+Math.exp(-q*q*(q>0?60:400))*(n.k?.8:.5)}
  const Z=N.map((n,i)=>[(n.x-p[0])*d[0]+(n.y-p[1])*d[1]+(n.z-p[2])*d[2],i]).sort((a,b)=>b[0]-a[0]);
  Z.forEach(([,i],j)=>{const n=N[i];BD.set([n.x,n.y,n.z,n.r,n.c,n.g,n.k,0],j*8)});gl.bindBuffer(gl.ARRAY_BUFFER,BB);gl.bufferSubData(gl.ARRAY_BUFFER,0,BD);
  const RM=new Float32Array([r[0],u[0],-d[0],r[1],u[1],-d[1],r[2],u[2],-d[2]]);
  const use=q=>{gl.useProgram(q.p);const a=q.u;gl.uniform3f(a.P,...p);gl.uniformMatrix3fv(a.R,false,RM);gl.uniform4f(a.L,ln,sx,sy,0);gl.uniform4f(a.V,dpr,0,W,H);gl.uniform2f(a.F,fd,ap);gl.uniform1f(a.X,X);if(a.t)gl.uniform1f(a.t,time);if(a.G)gl.uniform1f(a.G,G);if(a.pre)gl.uniform1f(a.pre,pre)};
  gl.bindFramebuffer(gl.FRAMEBUFFER,FB[0].f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
  if(draw.solid){draw.solid(use,{gl,prog});gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.depthFunc(gl.LEQUAL)}
  use(dust);gl.bindVertexArray(DV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,900);
  use(ball);gl.uniform1f(ball.u.D,0);gl.bindVertexArray(BV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,N.length);
  gl.depthMask(false);
  use(link);gl.bindVertexArray(LV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,42,E.length);
  // the fibres, then the light on them
  let b0=1e9,b1=-1;const far=D>120?4:J<M*.7?2:1;SPH.forEach((c,b)=>{const v=[c[0]-p[0],c[1]-p[1],c[2]-p[2]],z=v[0]*d[0]+v[1]*d[1]+v[2]*d[2];if(z<-c[3])return;const zz=Math.max(z,.5),x=ln*(v[0]*r[0]+v[1]*r[1]+v[2]*r[2])/zz-sx,y=ln*(v[0]*u[0]+v[1]*u[1]+v[2]*u[2])/zz-sy,m=ln*c[3]/zz*1.3+.06;if(z>c[3]&&(Math.abs(x)-m>W/X/2||Math.abs(y)-m>H/X/2))return;b0=Math.min(b0,b);b1=Math.max(b1,b)});
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,PT);gl.bindVertexArray(NV);
  if(b1>=b0){use(fibre);gl.uniform1i(fibre.u.W,0);gl.uniform1i(fibre.u.B0,b0);gl.uniform1i(fibre.u.Q,far);gl.uniform1i(fibre.u.J,J);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(CH/far+1)*2,J*(b1-b0+1))}
  use(tip);gl.uniform1i(tip.u.W,0);gl.uniform1i(tip.u.J,J);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,J);
  {const q=Math.min(10.999,G+.015),v=q%1,near=q<0?.45+.55*step(-.5,-.02,q):(q|0)%2?1-step(...(q<2?[.26,.48]:[0,.22]),v)*step(1,.78,v):1;if(near>0){use(orb);gl.uniform3f(orb.u.H,...midAt(q));gl.uniform1f(orb.u.S,near);gl.uniform1f(orb.u.N,draw.solid?12:0);const n=Math.max(0,q)>>1,m=[.45,.68,1],a=(q|0)%2?1-near:0;gl.uniform3f(orb.u.U,...m.map((x,i)=>x+(RGB[HUE[n%5]][i]-x)*a));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);const pass=(q,src,dst,K)=>{gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.W,dst.H);gl.bindTexture(gl.TEXTURE_2D,src.x);gl.uniform1i(q.u.T,0);gl.uniform2f(q.u.d,1/src.W,1/src.H);gl.uniform1f(q.u.K,K);gl.drawArrays(gl.TRIANGLES,0,3)};
  for(let i=1;i<FB.length;i++)pass(down,FB[i-1],FB[i],i===1?.18:0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=FB.length-1;i>1;i--)pass(up,FB[i],FB[i-1],.82);gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(post.p);[FB[0],FB[1]].forEach((q,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,q.x)});gl.uniform1i(post.u.T,0);gl.uniform1i(post.u.B,1);gl.uniform4f(post.u.V,dpr,0,W,H);gl.uniform1f(post.u.A,alpha);gl.uniform1f(post.u.Z,step(268,288,f));gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);
  // names
  const cw=W/dpr,ch=H/dpr;
  for(const q of named){const n=q.n,v=[n.x-p[0],n.y-p[1],n.z-p[2]],z=v[0]*d[0]+v[1]*d[1]+v[2]*d[2];let o=0,x=0,y=0;const near=1-Math.min(1,Math.abs(f-(346+n.net*32+(n.net===4?3:0)))/15);
    if(z>2){x=cw/2+X/dpr*(ln*(v[0]*r[0]+v[1]*r[1]+v[2]*r[2])/z-sx);y=ch/2-X/dpr*(ln*(v[0]*u[0]+v[1]*u[1]+v[2]*u[2])/z-sy);const R=n.r*ln*X/dpr/z;
      if(q.big)o=wide?step(302,310,f)*(f>526?1:step(240,120,z)*.9+.1):0;else o=step(.15,.5,near)*step(-.01,.05,fr(n.net)-n.t)*(tall&&(n.net===2||n.net===4)?0:1);
      o*=alpha*step(.9,1,open);if(!tall&&panel)o*=step(cw*.375,cw*.41,x-(q.wd||60)/2);if(tall)o*=1-step(ch*.46,ch*.52,y);
      y+=q.big?0:R+7;const hw=(q.wd||80)/2+8;if(x>-20&&x<cw+20)x=clamp(x,hw,cw-hw);else o=0}
    o=Math.round(o*50)/50;if(o!==q.o){q.o=o;q.e.style.opacity=o}if(o>0){if(!q.wd)q.wd=q.e.offsetWidth;q.e.style.transform=`translate(${(x-q.wd/2).toFixed(1)}px,${y.toFixed(1)}px)`}}
  return G;
}
return{draw,size,light,cam,midAt,sw,N,E,PD,M,TW};
};

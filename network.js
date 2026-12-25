// A real digit-reading network (weights in net.js, trained by train.py) and its 3D view.
// Colour is the sign of each link's contribution: blue raises the next neuron, red lowers it.
{
const $=i=>document.getElementById(i),NET=window.NET,L=NET.sizes,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bytes=s=>new Float32Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),W=NET.W.map(bytes),B=NET.B.map(bytes);
let acts=L.map(n=>new Float32Array(n));
function forward(x){
  const a=[Float32Array.from(x)];
  for(let l=0;l<3;l++){
    const n=L[l],m=L[l+1],z=Float32Array.from(B[l]);
    for(let i=0;i<n;i++){const v=a[l][i];if(v)for(let j=0;j<m;j++)z[j]+=v*W[l][i*m+j]}
    if(l<2)for(let j=0;j<m;j++)z[j]=Math.max(0,z[j]);
    else{const top=Math.max(...z);let s=0;for(let j=0;j<m;j++)s+=z[j]=Math.exp(z[j]-top);for(let j=0;j<m;j++)z[j]/=s}
    a.push(z);
  }
  return a;
}
// ---- drawing pad
const pad=$('pad'),px=pad.getContext('2d',{willReadFrequently:true});
const wipe=()=>{px.fillStyle='#0b0a0c';px.fillRect(0,0,280,280)};
px.lineWidth=23;px.lineCap=px.lineJoin='round';px.strokeStyle='#fff';
let pen=null,inked=false;
const at=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)*280/r.width,(e.clientY-r.top)*280/r.height]};
pad.addEventListener('pointerdown',e=>{pad.setPointerCapture(e.pointerId);if(!inked||fresh){wipe();fresh=false}inked=true;pen=at(e);dab(pen,pen);look()});
pad.addEventListener('pointermove',e=>{if(!pen)return;for(const q of e.getCoalescedEvents?.()??[e]){const p=at(q);dab(pen,p);pen=p}look()});
for(const n of['pointerup','pointercancel'])pad.addEventListener(n,()=>{if(pen){pen=null;look(true)}});
function dab(a,b){px.beginPath();px.moveTo(...a);px.lineTo(b[0]+.01,b[1]);px.stroke()}
// centre and scale the ink the way the training digits were, then average down to 14 by 14
const small=document.createElement('canvas');small.width=small.height=28;const sx=small.getContext('2d',{willReadFrequently:true});
function pixels(){
  const d=px.getImageData(0,0,280,280).data;let x0=280,y0=280,x1=-1,y1=-1,mx=0,my=0,m=0;
  for(let y=0;y<280;y+=2)for(let x=0;x<280;x+=2){const v=d[(y*280+x)*4];if(v>60){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);mx+=x*v;my+=y*v;m+=v}}
  const out=new Float32Array(196);if(x1<0)return out;
  const s=20/Math.max(x1-x0,y1-y0,60);sx.fillStyle='#000';sx.fillRect(0,0,28,28);sx.imageSmoothingQuality='high';
  sx.drawImage(pad,14-mx/m*s,14-my/m*s,280*s,280*s);
  const q=sx.getImageData(0,0,28,28).data;
  for(let y=0;y<28;y++)for(let x=0;x<28;x++)out[(y>>1)*14+(x>>1)]+=Math.max(0,q[(y*28+x)*4]-12)/243/4;
  return out;
}
let fresh=true,wave=0;
function show(x,burst){
  acts=forward(x);const o=acts[3];let k=0;for(let i=1;i<10;i++)if(o[i]>o[k])k=i;
  const sure=Math.round(o[k]*100),r=$('read');r.textContent='';
  if(!x.some(v=>v>.05)){r.textContent='Waiting for a digit.';acts=L.map(n=>new Float32Array(n))}
  else if(o[k]<.6){const j=[...o].map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]);r.append('Not sure. It could be ',Object.assign(document.createElement('b'),{textContent:j[0][1]}),' or ',Object.assign(document.createElement('b'),{textContent:j[1][1]}))}
  else r.append('It reads a ',Object.assign(document.createElement('b'),{textContent:k}),` and is ${sure>99?'over 99':sure}% sure`);
  if(burst)wave=0;links();
}
const look=b=>show(pixels(),b);
function sample(k){
  const s=NET.samples[k];sx.clearRect(0,0,28,28);const im=sx.createImageData(14,14);s.forEach((v,i)=>{im.data.set([v,v,v,255],i*4)});
  const t=document.createElement('canvas');t.width=t.height=14;t.getContext('2d').putImageData(im,0,0);wipe();px.imageSmoothingQuality='high';px.drawImage(t,0,0,280,280);
  inked=fresh=true;show(s.map(v=>v/255),true);
}
for(const k of[3,5,7,8]){const b=document.createElement('button');b.type='button';b.textContent=k;b.ariaLabel='Load an example '+k;b.onclick=()=>sample(k);$('picks').append(b)}
{const b=document.createElement('button');b.type='button';b.textContent='Clear';b.onclick=()=>{wipe();inked=false;show(new Float32Array(196))};$('picks').append(b)}
$('spec').textContent=`${NET.parameters.toLocaleString('en-CA')} parameters. It reads ${(NET.accuracy*100).toFixed(1)}% of 10,000 handwritten test digits that it never saw in training. The training code uses no machine learning library: just matrix math, backpropagation and the MNIST digits.`;

// ---- 3D view
let links=()=>{};
const cv=$('brain'),box=$('view');let ren;
try{ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){box.style.display='none'}
if(ren){
  ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;
  // add light without touching the canvas alpha, so unlit links stay invisible over the page
  const ADD={blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,100),rig=new THREE.Group();sc.add(rig);
  // small studio for reflections
  const st=new THREE.Scene(),card=(c,i,p,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...s),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(...p);st.add(m)};
  card('#dfeaf5',5,[0,6,2],[6,.2,3]);card('#9fd0ff',5,[-7,1,2],[.2,5,4]);card('#9fc0e8',2,[6,-2,4],[.2,3,3]);
  sc.environment=new THREE.PMREMGenerator(ren).fromScene(st,.03).texture;
  const key=new THREE.DirectionalLight('#cfe0f5',.9);key.position.set(-2,6,5);sc.add(key);
  // positions: pixels, two hidden layers, ten answers
  const pos=[[],[],[],[]];
  for(let i=0;i<196;i++)pos[0].push(new THREE.Vector3(-5.1,(6.5-(i/14|0))*.42,(i%14-6.5)*-.36));
  for(let i=0;i<24;i++)pos[1].push(new THREE.Vector3(-1.5,(2.5-(i/4|0))*1.06,(i%4-1.5)*-.92));
  for(let i=0;i<16;i++)pos[2].push(new THREE.Vector3(1.75,(1.5-(i/4|0))*1.4,(i%4-1.5)*-.98));
  for(let i=0;i<10;i++)pos[3].push(new THREE.Vector3(4.7,(4.5-i)*.66,0));
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Color(),Z=new THREE.Vector3(0,0,1);
  const metal=o=>new THREE.MeshStandardMaterial({color:'#fff',metalness:0,roughness:.5,envMapIntensity:.35,...o});
  const geo=[new THREE.BoxGeometry(.2,.36,.305),new THREE.SphereGeometry(.105,32,24),new THREE.SphereGeometry(.12,32,24),new THREE.SphereGeometry(.12,32,24)];
  const cells=pos.map((p,l)=>{const m=new THREE.InstancedMesh(geo[l],metal({}),p.length);p.forEach((v,i)=>{M.makeTranslation(v.x,v.y,v.z);m.setMatrixAt(i,M);m.setColorAt(i,C.set('#444'))});rig.add(m);return m});
  const dot=document.createElement('canvas');dot.width=dot.height=64;{const g=dot.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.25,'rgba(255,255,255,.28)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}
  const tex=new THREE.CanvasTexture(dot),glow=(n,size)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));const p=new THREE.Points(g,new THREE.PointsMaterial({size,map:tex,vertexColors:true,transparent:true,depthWrite:false,...ADD,toneMapped:false}));p.frustumCulled=false;rig.add(p);return p};
  const all=[...pos[1],...pos[2],...pos[3]],halo=glow(all.length,1.15);all.forEach((v,i)=>halo.geometry.attributes.position.setXYZ(i,v.x,v.y,v.z));
  // links: only the strongest contributions, so what you see is what decided the answer
  const TOP=[190,110,46],N=346,SEA=new THREE.Color('#0f8fe0'),ROSE=new THREE.Color('#e3163f'),LEAF=new THREE.Color('#1fb573'),PALE=new THREE.Color('#e9f1f6');
  // each link is a soft fibre that leaves and arrives level, with light running along it
  const fg=new THREE.InstancedBufferGeometry(),SEG=28;{const p=[],ix=[];for(let i=0;i<=SEG;i++)p.push(i/SEG,-1,0,i/SEG,1,0);for(let i=0;i<SEG;i++)ix.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);fg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));fg.setIndex(ix)}
  const at3=n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*n),n);return a},A0=at3(3),A1=at3(3),AC=at3(3),AW=at3(3);fg.setAttribute('a0',A0);fg.setAttribute('a1',A1);fg.setAttribute('col',AC);fg.setAttribute('ww',AW);fg.instanceCount=N;
  const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,...ADD,toneMapped:false,uniforms:{t:{value:0},px:{value:1}},vertexShader:`attribute vec3 a0,a1,col,ww;varying vec3 c;varying vec3 q;varying vec2 w;uniform float px;
    vec3 at(float k){float e=1.-k,h=(a1.x-a0.x)*.45;return e*e*e*a0+3.*e*e*k*(a0+vec3(h,0.,0.))+3.*e*k*k*(a1-vec3(h,0.,0.))+k*k*k*a1;}
    void main(){vec4 v=modelViewMatrix*vec4(at(position.x),1.),v1=modelViewMatrix*vec4(at(position.x-.02),1.),v2=modelViewMatrix*vec4(at(position.x+.02),1.);vec2 d=normalize(v2.xy/v2.z-v1.xy/v1.z+1e-6);float r=max(ww.x,-v.z*px*.7),h=r*4.;v.xy+=vec2(-d.y,d.x)*position.y*h;gl_Position=projectionMatrix*v;c=col*min(1.,ww.x/r+.15);q=vec3(position.x,position.y*4.,ww.y);w=ww.yz;}`,
    fragmentShader:`varying vec3 c;varying vec3 q;varying vec2 w;uniform float t;void main(){float e=exp(-q.y*q.y*1.6)+.16*exp(-abs(q.y)*1.1)*(1.-q.y*q.y/16.);float x=fract(q.x*.9-t*.42+w.x);float p=pow(x,10.)*smoothstep(1.,.97,x);vec3 k=c*(.55+2.6*p)+vec3(1.)*max(c.r,max(c.g,c.b))*p*.7;gl_FragColor=vec4(k*e,1.);}`});
  const tube=new THREE.Mesh(fg,fm);tube.frustumCulled=false;rig.add(tube);
  let E=[];
  links=()=>{
    E=[];
    for(let l=0;l<3;l++){
      const m=L[l+1],c=[];
      for(let i=0;i<L[l];i++)if(acts[l][i]>.04)for(let j=0;j<m;j++){if(l<2&&acts[l+1][j]<=0)continue;const v=acts[l][i]*W[l][i*m+j];c.push([Math.abs(v),i,j,v>0])}
      c.sort((a,b)=>b[0]-a[0]);const big=c[0]?.[0]||1;
      for(const [v,i,j,up] of c.slice(0,TOP[l]))E.push({l,a:pos[l][i],b:pos[l+1][j],s:(v/big)**.8,up,o:(i*7+j*13)%17/17});
    }
    for(let i=0;i<N;i++){const e=E[i];if(!e){AW.setXYZ(i,0,0,0);continue}A0.setXYZ(i,e.a.x,e.a.y,e.a.z);A1.setXYZ(i,e.b.x,e.b.y,e.b.z);AW.setXYZ(i,.007+.017*e.s,e.o,0)}
    A0.needsUpdate=A1.needsUpdate=AW.needsUpdate=true;kick();
  };
  // digit labels
  for(let i=0;i<10;i++){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#f1eeea';g.font='600 46px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i,32,35);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false,toneMapped:false}));s.scale.set(.52,.52,1);s.position.set(5.3,pos[3][i].y,0);rig.add(s)}
  const now=L.map(n=>new Float32Array(n));let turn=0,tilt=0,aim=0,lean=0,seen=false,going=false,last=0,clock=0;
  function size(){const w=box.clientWidth,h=box.clientHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(w,h,false);cam.aspect=w/h;const need=Math.max(12.3/cam.aspect,7.6);cam.position.set(0,1.1,need/2/Math.tan(Math.PI/12)+1.2);cam.lookAt(0,0,0);cam.updateProjectionMatrix();fm.uniforms.px.value=2*Math.tan(Math.PI/12)/(h*ren.getPixelRatio());kick()}
  function frame(t){
    going=false;const dt=Math.min(.05,(t-last)/1000||.016);last=t;clock+=dt;wave=still?9:wave+dt*2.1;
    const ease=still?1:1-Math.exp(-dt*9);
    turn+=(aim-turn)*.08;tilt+=(lean-tilt)*.08;rig.rotation.y=-.5+turn+(still?0:Math.sin(clock*.25)*.1);rig.rotation.x=.06+tilt;
    let best=0;for(let i=1;i<10;i++)if(acts[3][i]>acts[3][best])best=i;
    let h=0;const hc=halo.geometry.attributes.color;
    for(let l=0;l<4;l++){
      const top=l===1||l===2?Math.max(1e-6,...acts[l]):1,gate=Math.min(1,Math.max(0,wave-l*.8+.4));
      for(let i=0;i<L[l];i++){
        now[l][i]+=(acts[l][i]/top*gate-now[l][i])*ease;const v=now[l][i];
        if(l===0)C.setScalar(.03).lerp(PALE,Math.min(1,v)).multiplyScalar(1+v*1.6);
        else if(l===3)C.set('#1b2634').lerp(i===best?LEAF:SEA,Math.min(1,v)).multiplyScalar(1+v*4);
        else C.set('#1b2634').lerp(SEA,Math.min(1,v*1.15)).multiplyScalar(1+v*5);
        cells[l].setColorAt(i,C);
        if(l){const g=l===3?1.7:1.35;C.copy(l===3&&i===best?LEAF:SEA).multiplyScalar(v*v*g);hc.setXYZ(h++,C.r,C.g,C.b)}
      }
      cells[l].instanceColor.needsUpdate=true;
    }
    hc.needsUpdate=true;
    for(let i=0;i<N;i++){const e=E[i];if(!e){AC.setXYZ(i,0,0,0);continue}C.copy(e.up?SEA:ROSE).multiplyScalar(Math.min(1,Math.max(0,wave-e.l*.8))*(.10+.85*e.s));AC.setXYZ(i,C.r,C.g,C.b)}
    AC.needsUpdate=true;fm.uniforms.t.value=still?.35:clock;
    ren.render(sc,cam);if(seen&&!still)kick();
  }
  function kick(){if(!going&&seen){going=true;requestAnimationFrame(frame)}}
  box.addEventListener('pointermove',e=>{const r=box.getBoundingClientRect();aim=((e.clientX-r.left)/r.width-.5)*.9;lean=((e.clientY-r.top)/r.height-.5)*.35;kick()});
  box.addEventListener('pointerleave',()=>{aim=lean=0});
  const vo=new IntersectionObserver(q=>{const v=q[0].isIntersecting;if(v&&!seen)wave=0;seen=v;kick()},{threshold:.12});vo.observe(box);
  const bo=new ResizeObserver(size);bo.observe(box);size();
  // build the shaders in the background and draw one frame off screen, ahead of time
  ren.compileAsync(sc,cam).then(()=>{if(!seen)ren.render(sc,cam)}).catch(()=>{});
}
wipe();sample(7);
}

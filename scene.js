// One scroll, three worlds: a laptop, the board and chip inside it, then the software (mind.js).
// The first two are rendered pictures, stored as two videos per shape (wide, tall): the desk, then the chip.
// They are decoded a few frames ahead of the reader.
// Frames up to 300 are pictures; past 300 the live network takes over on the same scroll.
{
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)');
const SHAPE='(max-aspect-ratio:1/1),(max-width:760px)',shape=()=>matchMedia(SHAPE).matches?'tall':'wide';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

// ---------- pictures
const pic=$('c'),cx=pic.getContext('2d',{alpha:false});
let seq=null,run=0,shown=-1,want=0,at=0,speed=0,kind='';
const bare=()=>{$('poster').style.visibility='hidden'};
class Player{
  // d: n frames, f = scene position of each, gop, fps, parts:[{at, n, w, h, codec, desc, off, size, url}]
  constructor(d){Object.assign(this,d);this.parts=d.parts.map(p=>({...p,got:0,buf:null}));this.cache=new Map();this.busy=false;this.dir=1;this.cost=.004;this.jump=.008;this.made=[];this.on=null;this.start()}
  part(n){return n<this.parts[1].at?this.parts[0]:this.parts[1]}
  async start(){
    if(!('VideoDecoder'in window))this.plain=true;
    else try{for(const p of this.parts)if(!(await VideoDecoder.isConfigSupported(this.conf(p))).supported)this.plain=true}catch{this.plain=true}
    if(this.dead)return;if(!this.plain)this.open();
    // the part the reader is in first, then the other
    const first=this.part(at);for(const p of[first,...this.parts.filter(q=>q!==first)]){await this.fetch(p);this.still()}
  }
  async fetch(p){
    try{
      const r=await fetch(p.url);if(!r.ok)throw 0;p.buf=new Uint8Array(p.off.at(-1)+p.size.at(-1)+65536);const rd=r.body.getReader();
      for(;;){const {done,value}=await rd.read();if(done||this.dead)break;if(p.got+value.length>p.buf.length){const n=new Uint8Array(p.got+value.length+1e6);n.set(p.buf);p.buf=n}p.buf.set(value,p.got);p.got+=value.length;if(p.move===undefined)this.find(p);this.pump()}
      if(this.plain&&!this.dead)this.video(p,URL.createObjectURL(new Blob([p.buf.subarray(0,p.got)],{type:'video/mp4'})));
    }catch{if(!this.dead)this.video(p,p.url)}
  }
  // Copying a video can add a block of metadata at its front. Walk the file's boxes to where the pictures really start.
  find(p){const v=new DataView(p.buf.buffer,0,p.got);for(let i=0;i+8<=p.got;){const n=v.getUint32(i);if(v.getUint32(i+4)===0x6d646174){p.move=i+8-p.off[0];return}if(n<8){p.move=0;return}i+=n}}
  conf(p){return{codec:p.codec,description:bytes(p.desc),codedWidth:p.w,codedHeight:p.h,optimizeForLatency:true}}
  open(){
    this.dec=new VideoDecoder({output:f=>{this.made.push((async()=>{const n=Math.round(f.timestamp/1e4);try{if(!this.cache.has(n)){
      // no point holding more pixels than this screen can show
      const box=pic.clientWidth,need=Math.max(box,pic.clientHeight*f.codedWidth/f.codedHeight)*Math.min(devicePixelRatio||1,2),small=need&&f.displayWidth>need*1.3,b=await(small?createImageBitmap(f,{resizeWidth:Math.round(need),resizeHeight:Math.round(need*f.displayHeight/f.displayWidth),resizeQuality:'medium'}):createImageBitmap(f));this.dead?b.close():this.cache.set(n,b)}}finally{f.close()}wake()})())},
      error:()=>{this.dec=null;if(!this.plain){this.plain=true;this.parts.forEach(p=>this.video(p,p.url))}}});
  }
  has(g){for(let n=g*this.gop;n<Math.min(this.n,(g+1)*this.gop);n++)if(!this.cache.has(n))return false;return true}
  ready(g){const n=Math.min(this.n,(g+1)*this.gop)-1,p=this.part(n),i=n-p.at;return p.move!==undefined&&p.off[i]+p.size[i]+p.move<=p.got}
  // Decode the group on screen, then the ones the reader is heading for. `cost` is the measured time per
  // frame: when the scroll outruns it, fetch only each group's first frame so motion stays even, then fill in.
  async pump(){
    if(this.busy||!this.dec||this.dec.state==='closed')return;this.busy=true;
    const last=(this.n-1)/this.gop|0,group=v=>clamp(Math.round(v),0,this.n-1)/this.gop|0;
    for(let k=0;k<400&&!this.dead;k++){
      const past=at>this.n+30,rush=!past&&Math.abs(speed)*this.cost>.7,g=group(rush?at+speed*this.jump*1.3:at),h=group(want);if(h!==g&&!rush)this.dir=h>g?1:-1;if(rush)this.dir=speed>0?1:-1;const s=this.dir;
      const need=q=>rush?!this.cache.has(q*this.gop):!this.has(q);
      const next=(rush?[g,g+s,g+2*s,g+3*s,g+4*s]:this.part(at).w>2000?[g,g+s,g+2*s,g-s]:[g,g+s,g+2*s,g-s,g+3*s]).find(q=>q>=0&&q<=last&&this.ready(q)&&need(q));
      if(next===undefined)break;
      for(const [n,b] of this.cache)if(Math.abs((n/this.gop|0)-g)>(rush||this.part(at).w<2000?5:2)){b.close();this.cache.delete(n)}
      const a=next*this.gop,z=rush?a+1:Math.min(this.n,a+this.gop),t=performance.now(),p=this.part(a);
      if(this.on!==p){this.dec.configure(this.conf(p));this.on=p}
      for(let n=a;n<z;n++){const i=n-p.at;this.dec.decode(new EncodedVideoChunk({type:n%this.gop?'delta':'key',timestamp:n*1e4,data:p.buf.subarray(p.off[i]+p.move,p.off[i]+p.move+p.size[i])}))}
      try{await this.dec.flush();await Promise.all(this.made);this.made=[]}catch{break}
      const sec=(performance.now()-t)/1000;if(rush){this.jump+=(sec-this.jump)*.3;this.cost*=.985}else this.cost+=(sec/(z-a)-this.cost)*.3;
    }
    this.busy=false;
  }
  // browsers without WebCodecs: seek an ordinary video
  video(p,src){const v=p.v=document.createElement('video');this.plain=true;v.muted=v.playsInline=true;v.preload='auto';v.src=src;v.onseeked=()=>{p.wait=false;if(this.part(p.aim)===this.part(Math.round(clamp(at,0,this.n-1)))){this.paint(v,p.w,p.h);shown=p.aim;bare()}this.seek(at)};v.onloadeddata=()=>{p.wait=false;this.seek(at);wake()};p.wait=true;v.load()}
  seek(n){n=clamp(Math.round(n),0,this.n-1);const p=this.part(n);if(!p.v||p.wait||n===shown)return;p.wait=true;p.aim=n;p.v.currentTime=(n-p.at+.5)/this.fps}
  paint(b,w,h){if(pic.width!==w||pic.height!==h){pic.width=w;pic.height=h}cx.drawImage(b,0,0,w,h)}
  // at the very top, where the page rests, show a sharper still of the first frame
  still(){if(kind!=='wide'||this.hero!==undefined||pic.clientWidth*Math.min(devicePixelRatio||1,2)<1500)return;this.hero=null;const im=new Image();im.src='hero-wide.webp';im.decode().then(()=>{this.hero=im;shown=-1;wake()}).catch(()=>{})}
  draw(n){
    if(this.plain){this.seek(n);return}
    n=Math.round(n);if(n===0&&this.hero){if(shown!==0||!this.crisp){this.paint(this.hero,this.hero.naturalWidth,this.hero.naturalHeight);shown=0;this.crisp=true;bare()}this.pump();return}this.crisp=false;let b=this.cache.get(n),m=n;
    for(let d=1;!b&&d<this.gop*5;d++){if(b=this.cache.get(n-d))m=n-d;else if(b=this.cache.get(n+d))m=n+d}
    if(b&&m!==shown&&(m===n||shown<0||(m-shown)*(n-shown)>0)){this.paint(b,b.width,b.height);shown=m;bare()}
    this.pump();
  }
  end(){this.dead=true;try{this.dec?.close()}catch{}for(const b of this.cache.values())b.close();this.cache.clear();for(const p of this.parts)if(p.v)p.v.src=''}
}
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
async function load(){
  kind=shape();const id=++run,k=kind;seq?.end();seq=null;shown=-1;
  if(!window.SEQ?.[k])await script(k+'.js');if(id!==run)return;
  const d=window.SEQ[k];
  seq=new Player(d);measure();at=want=still.matches?want:nAt(scrollY);wake();
}

// ---------- scroll position to frame, with no sudden changes of speed
const parts=[...document.querySelectorAll('[data-f]')];let keys=[],slope=[],zones=[];
const PER=8,nOf=f=>{const F=seq.f;if(f>=300)return seq.n-1+(f-300)*PER;let a=0,b=F.length-1;while(b-a>1){const m=a+b>>1;F[m]<=f?a=m:b=m}return a+clamp((f-F[a])/(F[b]-F[a]||1),0,1)};
const fOf=n=>{const F=seq.f;if(n>=seq.n-1)return 300+(n-seq.n+1)/PER;const i=clamp(n|0,0,F.length-2);return F[i]+(F[i+1]-F[i])*(n-i)};
// How far the view has travelled by each picture (in screen widths), measured from the pictures themselves. Scroll is mapped
// to distance travelled, not to picture number, so the same scroll always moves the view by about the same amount.
const mOf=n=>{const P=seq.pace,x=clamp(n/8,0,P.length-1.001),i=x|0;return P[i]+(P[i+1]-P[i])*(x-i)};
const nOfM=m=>{const P=seq.pace;if(m<=0)return 0;let a=0,b=P.length-1;if(m>=P[b])return b*8;while(b-a>1){const c=a+b>>1;P[c]<=m?a=c:b=c}return(a+(m-P[a])/(P[b]-P[a]||1))*8};
function measure(){
  if(!seq)return;const vh=innerHeight,y0=scrollY,k=[];zones=[];
  for(const p of parts){
    const r=p.getBoundingClientRect(),t=r.top+y0,[a,z]=p.dataset.f.split(' ').map(Number),first=p===parts[0];
    const s=first?0:t-vh*(kind==='tall'?.45:.12),e=Math.max(s+1,t+r.height-vh*(first?1:'late'in p.dataset?(kind==='tall'?.42:.38):.9));k.push([s,mOf(nOf(a))],[e,mOf(nOf(z))]);
    zones.push({t,b:t+r.height,on:'shade'in p.dataset?'s'+p.dataset.shade:'dusk'in p.dataset?'d'+p.dataset.dusk:'',key:+p.dataset.key,clear:'clear'in p.dataset});
  }
  k[k.length-1][0]=Math.max(k[k.length-2][0]+1,document.documentElement.scrollHeight-vh);
  for(let i=1;i<k.length;i++)k[i][0]=Math.max(k[i][0],k[i-1][0]+1);
  // monotone cubic through the keys
  const d=k.slice(1).map((q,i)=>(q[1]-k[i][1])/(q[0]-k[i][0]));
  slope=k.map((q,i)=>i===0?d[0]:i===k.length-1?d[i-1]:d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]));keys=k;
}
function nAt(y){
  const k=keys;if(!k.length)return 0;if(y<=k[0][0])return nOfM(k[0][1]);if(y>=k.at(-1)[0])return nOfM(k.at(-1)[1]);
  let i=1;while(y>=k[i][0])i++;const [a,p]=k[i-1],[b,q]=k[i],h=b-a,t=(y-a)/h,u=1-t;
  return nOfM((1+2*t)*u*u*p+t*u*u*h*slope[i-1]+t*t*(3-2*t)*q+t*t*(t-1)*h*slope[i]);
}
// ---------- the buffer. Wheel and trackpad movement goes into a target, and the page glides to it: it eases off, eases to a
// stop, and a hard flick is held to a comfortable speed. Touch, keys, the scrollbar and links stay the browser's own.
const glide={on:false,y:0,to:0,v:0,set:0};
// follow a target like a weight on a damped spring: no overshoot, no sudden start
const spring=(x,v,to,w,dt)=>{const d=x-to,c=(v+w*d)*dt,e=Math.exp(-w*dt);return[to+(d+c)*e,(v-w*c)*e]};
addEventListener('wheel',e=>{
  if(still.matches||e.ctrlKey||e.shiftKey||e.defaultPrevented||!e.cancelable||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  const vh=innerHeight,end=document.documentElement.scrollHeight-vh,g=glide,d=clamp(e.deltaY*(e.deltaMode===1?34:e.deltaMode===2?vh:1),-.4*vh,.4*vh);
  if(!g.on){g.y=g.to=g.set=scrollY;g.v=0}
  if(d>0?g.to>=end&&g.y>=end-1:g.to<=0&&g.y<=1)return;
  e.preventDefault();if((g.to-g.y)*d<0)g.to=g.y;                    // turning back answers at once
  g.to=clamp(g.to+d,Math.max(0,g.y-.8*vh),Math.min(end,g.y+.8*vh));g.on=true;wake();
},{passive:false});
function drift(dt){
  const g=glide;if(!g.on)return;if(Math.abs(scrollY-g.set)>2){g.on=false;return}      // something else moved the page: let it
  const vh=innerHeight,was=g.y;[g.y,g.v]=spring(g.y,g.v,g.to,8,dt);const m=1.9*vh*dt;if(Math.abs(g.y-was)>m){g.y=was+Math.sign(g.y-was)*m;g.v=Math.sign(g.v)*1.9*vh}
  if(Math.abs(g.to-g.y)<.4&&Math.abs(g.v)<8){g.y=g.to;g.on=false}
  scrollTo({top:g.y,behavior:'instant'});g.set=scrollY;
}
// ---------- the panels behind the text
let mode='';
function mood(){
  const y=scrollY,vh=innerHeight;let on='',key=zones[0]?.key??0;
  for(const z of zones){const t=z.t-y,b=z.b-y;if(t<vh*(z.clear?.55:.8)&&b>vh*.3){on=z.on;key=z.key}}
  if(still.matches&&seq)want=nOf(key);
  if(on!==mode){mode=on;since=performance.now();const s=$('shade'),d=$('dusk');if(on[0]==='s')s.className='on '+on.slice(1);else s.classList.remove('on');if(on[0]==='d')d.className='on '+on.slice(1);else d.classList.remove('on')}
}

// ---------- the software scene
const net=$('net');let G=null;try{G=window.MIND?.(net,$('tags'))}catch(e){console.warn(e)}
let res=1,slow=0,pace=16,tries=0,from=0,full=1,steady=false;
function fit(){const b=$('stage').getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2,Math.sqrt(3.6e6/(b.width*b.height||1)))*res;G?.size(Math.round(b.width*d),Math.round(b.height*d),res>.9?1:res>.6?.65:res>.4?.4:.25)}

// ---------- one loop: follow the scroll, draw the picture, draw the network on that same picture
let push=0,busy=false,then=0,since=0,clock=0,hid=false,dive=false;
function tick(t){
  busy=false;clearTimeout(guard);guard=0;const raw=Math.max(1,t-then),dt=Math.min(.1,raw/1000);then=t;
  if(seq){
    if(!still.matches){drift(dt);want=nAt(scrollY)}
    const gap=want-at,was=at;
    if(still.matches||Math.abs(gap)>700){at=want;push=0}
    else{const a=mOf(at),b=mOf(want);let c;[c,push]=spring(a,push,b,13,dt);const top=2.2+1.6*Math.abs(b-a),m=top*dt;if(Math.abs(c-a)>m){c=a+Math.sign(c-a)*m;push=Math.sign(push)*top}at=nOfM(c);if(Math.abs(want-at)<.02&&Math.abs(push)<.02){at=want;push=0}}
    speed+=((at-was)/dt-speed)*.3;
    const end=seq.n-1,f=fOf(at),live=ease(293,299,f);   // the last chip frames were drawn with this very network in them, so the two can simply cross over
    if(at<end+60)seq.draw(Math.min(at,end));
    if(!still.matches)clock+=dt;
    // the network fades up out of the last silicon frames; under the digit demo it rests
    hid=!G||live<=0;const rest=mode==='dfull'&&t-since>700;net.style.visibility=hid?'hidden':'';$('tags').style.visibility=hid||rest?'hidden':'';
    if(!hid&&!rest){const t0=performance.now();G.draw(f,clock,kind==='tall',live,mode[0]==='d',still.matches,1);
      // if a device can't keep up, draw the network a little smaller rather than drop frames. Some browsers simply
      // run at 30 a second, so if two steps down change nothing, size was never the problem: go back and leave it.
      if(raw<600&&!still.matches&&!steady){pace+=(raw-pace)*.08;if(raw>26){if((slow+=raw>50?5:1)>40&&res>.22){if(!tries++){from=pace;full=res}
        else if(tries>2){if(pace>from*.85&&pace<45){res=full;steady=true}else tries=0}
        if(!steady)res*=raw>50?.62:.8;slow=0;fit()}}else slow=Math.max(0,slow-1)}}
    const gone=!hid&&live>=1;if(gone!==dive){dive=gone;pic.style.visibility=gone?'hidden':''}
  }
  if(!document.hidden&&(!still.matches||at!==want))wake();
}
// Some browsers cut a still page to one update a second. While something is still moving, a timer stands in for a late frame.
let guard=0,frame=0;
function wake(){if(!busy){busy=true;frame=requestAnimationFrame(tick)}if(!guard&&!document.hidden&&!still.matches&&(glide.on||at!==want))guard=setTimeout(()=>{guard=0;cancelAnimationFrame(frame);tick(performance.now())},45)}
addEventListener('scroll',()=>{mood();if(seq&&keys.length&&!still.matches)want=nAt(scrollY);wake()},{passive:true});
document.addEventListener('visibilitychange',wake);
let tall0=shape(),tm=0;const relay=()=>{fit();if(shape()!==tall0){tall0=shape();load()}measure();mood();wake()};
addEventListener('resize',relay);const ro=new ResizeObserver(()=>{clearTimeout(tm);tm=setTimeout(relay,60)});ro.observe(document.querySelector('main'));
fit();if(G)G.draw(312,0,shape()==='tall',0,false,false);
load().then(()=>{measure();mood()});
window.__scene={nAt,nOf,get at(){return at},get shown(){return shown},get want(){return want},get seq(){return seq}};
}

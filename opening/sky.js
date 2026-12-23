// Album sky. Bake each cloud at pixel-art resolution once, then move the layers.
function albumSky(w, h, surface, light) {
  const phone = w <= 640;
  const colors = light
    ? ['#b5a4a6','#c7b6b1','#d9c6b9','#edd8bf','#fff4dc','#fffef2']
    : ['#172441','#233356','#324773','#475e90','#8196c6','#f2c7b5'];
  const clamp = n => Math.max(0, Math.min(1, n));
  function cloud(seed, peaks) {
    const img = surface(112,36), g = img.getContext('2d');
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const bar = (x,y,n,k) => {
      g.fillStyle = colors[k];
      g.fillRect(x,y,n,1);
    };
    // Paint overlapping ridges back to front. Quantize the silhouettes in short runs.
    for (const [cx,base,r,height] of peaks) {
      let bump = 0;
      for (let x=-r; x<=r; x++) {
        if ((x+r)%4===0) bump = rand()-.5;
        const arc = Math.sqrt(1-(x/r)**2);
        const top = base-Math.round(height*arc+bump);
        const bottom = base+Math.round(arc*height*.26);
        for(let y=top; y<=bottom; y++) {
          const d = y-top;
          let tone = y>base-1 ? 0 : d<height*.28 ? 3 : d<height*.64 ? 2 : 1;
          if(d===0 && x>-r*.64) tone = x>r*.15 && rand()<.46 ? 5 : 4;
          if(d===1 && x>0 && x<r*.8) tone=4;
          bar(cx+x,y,1,tone);
        }
      }
    }
    // Thin, broken shelves of mist underneath the cumulus.
    for(let j=0;j<28;j++) {
      const y=24+Math.floor(rand()*10), len=4+Math.floor(rand()*29);
      const x=Math.floor(rand()*(112-len));
      if(y<30) bar(x,y,len,y<26?2:1);
      else if(j%2) bar(x,y,len,2);
    }
    for (const [x,y,n] of [[3,24,13],[11,23,8],[74,26,19],[89,25,7],[32,29,12],[54,27,4],[100,28,8]]) bar(x,y,n,3);
    return img;
  }
  const a=cloud(42,[[29,23,20,8],[50,21,19,16],[69,22,15,10],[84,24,13,6],[39,23,14,9],[55,24,12,6],[20,25,10,4]]);
  const b=cloud(94,[[28,24,18,6],[43,23,14,11],[64,22,18,19],[81,23,14,10],[52,24,17,9],[71,25,13,6],[14,25,9,3]]);
  const c=cloud(15,[[36,24,24,7],[59,24,18,11],[74,25,16,6],[48,25,17,5]]);
  // Centers, width in pixels, opacity, drift period. Leave the title area clear.
  const unit = phone ? Math.min(208,w*.52) : Math.min(440,w*.28,h*.54);
  const banks = phone ? [
    [a,.08,.125,1,.62,42],[c,.89,.235,.72,.43,68],
    [b,.96,.71,1.05,.42,53],[c,.08,.805,.85,.36,65]
  ] : [
    [c,.30,.072,.56,.32,72],[a,.105,.21,1,.69,51],
    [b,.89,.28,.9,.59,63],[c,.765,.115,.5,.37,84],
    [c,.03,.67,.91,.38,57],[a,.96,.78,1.13,.43,49],
    [b,.14,.94,1.14,.31,61]
  ];
  const glow=surface(64,64), gc=glow.getContext('2d');
  const halo=gc.createRadialGradient(32,32,0,32,32,32);
  halo.addColorStop(0,'#fffaff');halo.addColorStop(.16,'#b9e0ffad');
  halo.addColorStop(.46,'#6da9ff44');halo.addColorStop(1,'#538cff00');
  gc.fillStyle=halo;gc.fillRect(0,0,64,64);
  function meteor(g,age,x,y,len,slope,scale) {
    const u=age/(1.16*scale);
    if(u<=0 || u>=1.32) return false;
    const dx=Math.min(len*w,h*.85), dy=dx*slope;
    const s=Math.min(1,u*.82+.18*u*u);
    const opacity=clamp(u*6)*clamp((1.09-u)*4);
    const tail=Math.min(s,.42*clamp((1.22-u)*3.5));
    const px=x*w-dx*s, py=y*h+dy*s;
    g.save();
    g.translate(px,py);
    g.rotate(-Math.atan(slope));
    const L=tail*Math.hypot(dx,dy);
    if(L>0){
      const streak=g.createLinearGradient(0,0,L,0);
      streak.addColorStop(0,'#fff8e7');streak.addColorStop(.25,'#bce3ffde');
      streak.addColorStop(.67,'#789ff378');streak.addColorStop(1,'#9378ed00');
      g.fillStyle=streak;
      for(const [width,alpha] of [[9,.06],[4,.21],[1.8,.97]]){
        g.globalAlpha=opacity*alpha*scale;
        g.beginPath();g.moveTo(0,-width/2);g.lineTo(L,0);g.lineTo(0,width/2);g.fill();
      }
    }
    g.restore();
    // Each spark is left at a fixed point along the flight, then falls and fades.
    for(let i=1;i<=26;i++){
      const birth=i/28, life=(u-birth)/(.19+.13*(i%3));
      if(life<0 || life>=1) continue;
      const lag=s-birth*(.82+.18*birth);
      g.globalAlpha=.88*(1-life)*clamp((1.3-u)*3);
      g.fillStyle=i%3?'#90c7ff':'#ffdeb1';
      const size=i%4?1:2;
      g.fillRect(Math.round(px+dx*lag),Math.round(py-dy*lag+Math.sin(i*17)*life*10+life*life*8),size,size);
    }
    g.globalAlpha=opacity;
    const r=(phone?13:18)*scale;
    g.drawImage(glow,px-r,py-r,2*r,2*r);
    g.fillStyle='#fff9eb';
    const flare=Math.round((2+4*Math.sin(Math.PI*s)**8)*scale);
    const X=Math.round(px),Y=Math.round(py);
    g.fillRect(X-flare,Y,2*flare+1,1);g.fillRect(X,Y-flare,1,2*flare+1);
    g.fillRect(X-1,Y-1,3,3);
    return true;
  }
  const tracks=phone ? [
    [.55,.89,.025,.64,.52,1],[5.2,.51,.08,.5,.71,.83],
    [10.1,.96,.56,.48,.68,1],[10.46,.95,.53,.31,.68,.64],[16.7,.78,.02,.61,.36,.88]
  ] : [
    [.55,.85,.022,.34,.42,1],[5.2,.38,.055,.32,.61,.85],
    [10.1,.99,.29,.26,.53,1],[10.46,.96,.26,.18,.53,.66],[16.7,.64,.016,.37,.36,.84]
  ];
  return (g,t,moving=true) => {
    g.clearRect(0,0,w,h);
    g.imageSmoothingEnabled=true;
    let active=false;
    if(moving) for(const [at,...track] of tracks) {
      if(meteor(g,t%22-at,...track)) active=true;
    }
    g.imageSmoothingEnabled=false;
    for(const [img,x,y,size,alpha,period] of banks){
      const width=Math.round(unit*size), height=Math.round(width*36/112);
      const drift=unit*.105*Math.sin(t*2*Math.PI/period+x*9);
      g.globalAlpha=alpha;
      g.drawImage(img,Math.round(x*w-width/2+drift),Math.round(y*h-height/2),width,height);
    }
    g.globalAlpha=1;
    return active;
  };
}

(function mountSky(){
  const sky=document.getElementById('albumSky');
  if(!sky) return;
  const g=sky.getContext('2d');
  if(!g) return;
  const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let draw, frame, timer, start, elapsed=0, light, width, height;
  function tick(now){
    const t=elapsed+(now-start)/1000;
    if(draw(g,t)) frame=requestAnimationFrame(tick);
    else timer=setTimeout(()=>{frame=requestAnimationFrame(tick)},100);
  }
  function sync(){
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if(start!=null) elapsed+=(performance.now()-start)/1000;
    start=null;
    const classes=document.body.classList;
    if(document.hidden || classes.contains('effects-off')) return;
    const w=sky.clientWidth,h=sky.clientHeight;
    if(!w||!h) return;
    const day=classes.contains('light');
    if(!draw || width!==w || height!==h || day!==light){
      width=w;height=h;light=day;
      const scale=Math.min(1,Math.sqrt(2100000/(w*h)));
      sky.width=Math.round(w*scale);sky.height=Math.round(h*scale);
      g.setTransform(sky.width/w,0,0,sky.height/h,0,0);
      draw=albumSky(w,h,surface,light);
    }
    draw(g,elapsed,false);
    if(reduced.matches || classes.contains('opening-active')) return;
    start=performance.now();
    frame=requestAnimationFrame(tick);
  }
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  window.addEventListener('resize',sync);
  sync();
})();

/* Indigo split curtain. The embroidery and the folds are painted once.
   Horizontal sections gather at different speeds around the two tie points. */
playOpening(function noren({root, ctx, w, h, dpr, surface, random, smooth}) {
  const half = Math.ceil(w / 2) + 1;
  const mark = root.querySelector('.noren-mark');
  const unit = Math.min(w / 1320, h / 810);
  const air = Math.min(half / 470, h / 610);
  const tau = Math.PI * 2;

  function weave(right) {
    const c = surface(half*dpr, h*dpr);
    const g = c.getContext('2d');
    const rnd = random(right ? 391 : 1289);
    g.scale(c.width / half, c.height / h);
    const wash = g.createLinearGradient(0, 0, 0, h);
    for (const [p, color] of [[0,'#0c132d'],[.3,'#1c3055'],[.64,'#172b4d'],[1,'#0b1634']])
      wash.addColorStop(p, color);
    g.fillStyle = wash;
    g.fillRect(0, 0, half, h);

    // Seigaiha, successive rows of overlapping concentric embroidered arcs.
    const r = Math.max(15, 30 * air);
    const waves = surface(2*r, 2*r);
    const v = waves.getContext('2d');
    v.strokeStyle = '#e0ae70';
    v.lineWidth = Math.max(.7, r*.032);
    for (let y = 0; y <= 6; y++) {
      for (let x = -2; x <= 4; x+=2) {
        for (let j = 1; j <= 5; j++) {
          const cx = (x + y%2)*r, cy = y*r/2;
          const radius = r*(1.22 - .21*(j-1));
          v.beginPath(); v.arc(cx, cy, radius, Math.PI, tau);
          v.fillStyle = '#000';
          v.globalCompositeOperation = 'destination-out'; v.fill();
          v.globalCompositeOperation = 'source-over'; v.stroke();
        }
      }
    }
    g.fillStyle = g.createPattern(waves, 'repeat');
    g.globalAlpha = .055;
    g.fillRect(0, 0, half, h);
    g.save();
    // A flowing gold shoreline along the lower hem.
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      const y = h * (right ? .725 : .79) + i*6*air;
      g.moveTo(-2,y);
      g.bezierCurveTo(half*.34,y-22*air,half*.35,h*.96+i*6*air,half+3,h*.895+i*6*air);
      g.strokeStyle = '#ffda8b';
      g.lineWidth = i===1 ? 1.7*air : .8;
      g.globalAlpha = [.67,.4,.48][i]; g.stroke();
    }
    g.lineTo(half+3,h); g.lineTo(-2,h); g.closePath(); g.clip();
    g.globalAlpha=.41;
    g.fillRect(0,0,half,h);
    g.restore();

    // Silk-thread cherry sprigs. Petals have a cleft, edge, and stamens.
    function blossom(x, y, radius, angle, tint) {
      g.save(); g.translate(x,y); g.rotate(angle); g.scale(radius,radius);
      g.lineWidth=.034;
      for (let j=0; j<5; j++) {
        g.rotate(tau/5);
        g.beginPath(); g.moveTo(0,0);
        g.bezierCurveTo(-.1,-.04,-.72,-.74,-.18,-1);
        g.lineTo(0,-.83); g.lineTo(.18,-1);
        g.bezierCurveTo(.72,-.74,.1,-.04,0,0);
        g.fillStyle=tint; g.fill(); g.strokeStyle='#f5ce92'; g.stroke();
        g.beginPath(); g.moveTo(0,0); g.lineTo(-.09,-.44); g.stroke();
        g.beginPath(); g.arc(-.09,-.44,.053,0,tau); g.fillStyle='#ffe0a6'; g.fill();
      }
      g.fillStyle='#fdda98'; g.fillRect(-.07,-.07,.14,.14);
      g.restore();
    }
    const inks = ['#b46068','#ecc0a1','#993949','#b8856a','#273451'];
    function twig(x,y,length,angle,depth) {
      const ex=x+Math.cos(angle)*length, ey=y+Math.sin(angle)*length;
      const k=length*.12;
      g.lineWidth=(depth*.85+.45)*air;
      g.lineCap='round'; g.strokeStyle='#dfb375';
      g.beginPath(); g.moveTo(x,y);
      g.quadraticCurveTo((x+ex)/2+k*Math.sin(angle),(y+ey)/2-k*Math.cos(angle),ex,ey);g.stroke();
      if (depth>0) {
        twig(ex,ey,length*(.61+.22*rnd()),angle+rnd()*.72-.42,depth-1);
        twig(ex-.16*(ex-x),ey-.16*(ey-y),length*(.4+.29*rnd()),angle+(depth%2 ? -1 : 1)*(.54+.5*rnd()),depth-1);
      }
      if (depth < 3) {
        const radius = (6+12*rnd())*air;
        blossom(ex,ey,radius,angle,inks[Math.floor(rnd()*inks.length)]);
        if (rnd()>.37) blossom(ex+radius*1.17,ey+radius*.7,radius*.62,rnd()*tau,inks[Math.floor(rnd()*inks.length)]);
      }
    }
    g.globalAlpha=.9;
    if (right) {
      twig(-8,h*.82,half*.243,-.61,4);
      twig(-6,h*.78,half*.16,-1.04,3);
      twig(-16,h*.11,half*.16,.38,3);
    } else {
      twig(-8,h*.12,half*.245,.4,4);
      twig(-8,h*.17,half*.19,.89,3);
      twig(-6,h*.81,half*.16,-.38,3);
    }
    for(let i=0;i<35;i++) {
      const x=rnd()*half, y=h*(.035+.91*rnd());
      if (x>half*.42 && Math.abs(y/h-.5)<.255) continue;
      g.globalAlpha=.32+rnd()*.51;
      if (i%8===0) blossom(x,y,(6+rnd()*9)*air,tau*rnd(),'#253152');
      else {
        g.beginPath(); g.ellipse(x,y,2.2*air,(3+5*rnd())*air,tau*rnd(),0,tau);
        g.fillStyle=i%3?'#eec88c':'#ffb7b4'; g.fill();
      }
    }
    // Close vertical weave, light catching the uneven ridges of each fold.
    for (let x=0;x<half;x+=2) {
      g.fillStyle=rnd()<.5?'#96a7de':'#000719';
      g.globalAlpha=.013+rnd()*.043; g.fillRect(x,0,1,h);
    }
    g.globalAlpha=1;
    const span = half/(w<660 ? 3.7 : 5.6);
    for(let x=-span*.45;x<half;) {
      const len=span*(.79+rnd()*.38);
      const fold = g.createLinearGradient(x,0,x+len,0);
      for (const [stop, color] of [[0,'#00041500'],[.14,'#00051b66'],[.28,'#000315b5'],
           [.38,'#02071ba0'],[.55,'#050e2926'],[.66,'#93b5ff16'],[.8,'#758fde08'],[1,'#00041500']])
        fold.addColorStop(stop,color);
      g.fillStyle=fold; g.fillRect(x,0,len+.4,h); x+=len;
    }
    const shade=g.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#0103168c'); shade.addColorStop(.17,'#02082100');
    shade.addColorStop(.85,'#01021900'); shade.addColorStop(1,'#01041073');
    g.fillStyle=shade; g.fillRect(0,0,half,h);
    // Woven red selvage and paired gold threads on the inside edge.
    const hem=Math.max(6,11*unit);
    g.fillStyle='#190e24';g.fillRect(half-hem,0,hem,h);
    g.fillStyle='#883439';g.fillRect(half-hem+.5,0,hem*.48,h);
    const gold=g.createLinearGradient(0,0,0,h);
    for (const [k,alpha] of [[0,.5],[.22,.84],[.42,.2],[.61,.2],[.84,.9],[1,.5]])
      gold.addColorStop(k,'rgba(255,211,134,'+alpha+')');
    g.fillStyle=gold; g.fillRect(half-hem,0,1.4,h);g.fillRect(half-hem*1.65,0,1,h);
    g.fillRect(half-hem*2,0,.6,h);
    return c;
  }

  const panels = [weave(false), weave(true)];
  // Reuse both textures rather than copying a whole canvas for every slice.
  const texture = panels.map(panel => ctx.createPattern(panel,'no-repeat'));
  root.classList.add('show-cloth');
  const shade = ctx.createRadialGradient(w/2,h*.5,0,w/2,h*.5,Math.min(half,h*.61));
  shade.addColorStop(0, '#060c20d9');shade.addColorStop(.4,'#08112b8c');shade.addColorStop(1,'#0a142500');
  let still=false;
  return t => {
    const reveal=smooth(.02,.56,t)*(1-smooth(.96,1.39,t));
    mark.style.opacity = reveal;
    mark.style.transform = 'scale(' + (.97+.03*smooth(0,1.42,t)) + ')';
    if (still && t<1.12) return;
    still=true;
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    const W=ctx.canvas.width, H=ctx.canvas.height;
    ctx.clearRect(0,0,W,H);
    // Draw in device-pixel scanlines to avoid seams between adjacent strips.
    const step=Math.max(1,Math.round(H/420));
    for(let side=0;side<2;side++) {
      const fabric=panels[side];
      if (t < 1.12) {
        if(side){ctx.translate(W,0);ctx.scale(-1,1)}
        ctx.drawImage(fabric,0,0,W/2+1,H);
        continue;
      }
      ctx.fillStyle=texture[side];
      for(let y=0;y<H;y+=step) {
        const z=y/H;
        const lag=Math.pow(Math.abs(z-.56)*1.8,1.62)*.32;
        const pull=smooth(1.12+lag+side*.036,2.32+lag+side*.036,t);
        const billow=Math.sin(pull*Math.PI);
        const ripple=billow*(.016*Math.sin(9*z-7*t+side)+.041*(z-.48));
        const edge=(W/2+1)*(1-pull+ripple);
        if(edge<=0) continue;
        const length=(W/2+1)*(1-pull*.64);
        const sx=length/fabric.width, sy=H/fabric.height;
        ctx.setTransform(side ? -sx : sx,0,0,sy,side ? W-edge+length : edge-length,0);
        ctx.fillRect(0,y/sy,fabric.width,step/sy);
      }
    }
    ctx.restore();
    ctx.globalAlpha=1-smooth(.91,1.35,t);
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    ctx.globalAlpha=1;
  };
}, 2.76, .19);

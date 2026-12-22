/* Hakurei at night. Art is drawn in whole pixels on a small logical stage.
   Only the lanterns, shrine maiden and wind-blown petals change each frame. */
playOpening(function shrine({root, ctx, w, h, surface, random, smooth, clamp}) {
  const name=root.querySelector('.area-name');
  const date=root.querySelector('.area-date');
  const rule=root.querySelector('.area-rule');
  const W=Math.max(242,Math.round(316*w/h)), H=Math.round(W*h/w);
  const cx=Math.floor(W/2), floor=H-Math.max(10, Math.round((H-316)*.17));
  const y0=floor-139;
  const rnd=random(202612);
  const int=n=>Math.floor(rnd()*n);
  const tau=Math.PI*2;
  const sky=surface(W,H), ground=surface(W,H), live=surface(W,H);
  let g=sky.getContext('2d');
  const rect=(x,y,a,b,c)=>{
    g.fillStyle=c; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
  };
  const band=(r,y,b,c)=>rect(-r,y,2*r+1,b,c);
  const both=paint=>{paint(1);paint(-1)};
  function line(x1,y1,x2,y2,c,size=1) {
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))));
    for(let i=0;i<=steps;i++) rect(x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps,size,size,c);
  }
  function oval(x,y,rx,ry,c) {
    for (let j=-ry;j<=ry;j++) {
      const m=Math.round(rx*Math.sqrt(1-j*j/((ry+.25)*(ry+.25))));
      rect(x-m,y+j,m*2+1,1,c);
    }
  }
  function halo(x,y,r,color) {
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,grad);
  }
  function gradient(y1,y2,stops) {
    const color=g.createLinearGradient(0,y1,0,y2);
    stops.forEach(([u,c])=>color.addColorStop(u,c)); return color;
  }

  // Sky, an irregular moon, high mist, and distant mountain ridges.
  const skyEnd=y0+101;
  rect(0,0,W,H,gradient(0,skyEnd,[
    [0,'#04071a'],[.29,'#101b3e'],[.51,'#172752'],[.72,'#364877'],
    [.88,'#776089'],[1,'#de8692']]));
  for(let i=0;i<W*H/735;i++){
    const x=int(W),y=int(skyEnd);
    g.globalAlpha=.14+rnd()*.65;
    if(i%13===1) {
      halo(x,y,6,'#a6caff56');
      rect(x-1,y,3,1,'#adbbdc');rect(x,y-1,1,3,'#b3caec');
    }
    rect(x,y,1,1,'#fff2da');
  }
  g.globalAlpha=1;
  const mx=Math.round(W*(W<350?.267:.242)),my=Math.round(H*.172);
  const mr=Math.min(18,Math.round(W*.054));
  halo(mx,my,mr*5,'#9aaeef4f');halo(mx,my,mr*2,'#fff6da59');
  oval(mx,my,mr,mr,'#ffefcb');
  oval(mx-1,my-1,mr-1,mr-1,'#fff6dc');
  for(let i=0;i<28;i++) {
    const a=rnd()*tau,dist=(.35+.47*rnd())*mr;
    rect(mx+Math.cos(a)*dist-1,my+Math.sin(a)*dist,2+int(3),1,'#e7bc9459');
  }
  function cloud(x,y,length,opacity) {
    g.globalAlpha=opacity;
    for(let j=0;j<9;j++) {
      const a=x+rnd()*length*.83,b=y+int(9)-5;
      const len=(.13+.31*rnd())*length;
      rect(a,b,len,1+int(3),'#6877ab');
      rect(a-4,b+2,len*.72,1,'#ad9eb9');
    }
    g.globalAlpha=1;
  }
  for(let i=0;i<16;i++){
    const x=int(W)-40, y=int(H*.55)+H*.035;
    if(Math.abs(x+26-cx)<W*.225 && y>H*.22)continue;
    cloud(x,y,30+int(70),.09+rnd()*.12);
  }
  cloud(mx-mr*2.8,my+mr*.68,mr*4,.46);
  cloud(mx-mr*.21,my+mr*.94,mr*2.1,.38);
  for (let k=0;k<3;k++) {
    const tone=['#42477a','#29345f','#151f43'][k];
    let drift=0;
    for (let x=0;x<W;x++) {
      const r=Math.abs(x-cx)/cx;
      drift=drift*.92+rnd()*2.8-1.35;
      const ridge=18*Math.sin(x*.021+3.4*k)+6*Math.sin(x*.06-k)+drift;
      const y=y0+39+27*k-r*(40+.1*(H-316))+ridge;
      rect(x,y,1,H,tone);
      if (k && int(4)===1) {
        const size=3+int(10+k*5);
        for(let i=0;i<size;i+=2) {
          const b=Math.floor(i*.21*rnd()+i*.1);
          rect(x-b,y-size+i,2*b+1,3,tone);
        }
      }
    }
    if(k<2)rect(0,y0-45,W,140,gradient(y0-45,y0+95,[[0,'#bd99de00'],[1,'#dca0d94a']]));
  }

  g=ground.getContext('2d');
  g.translate(cx,y0);
  const base=H-y0,reach=cx+1;
  rect(-reach,92,2*reach,base,gradient(92,base,[[0,'#142040'],[.42,'#0e142e'],[1,'#070c1b']]));
  // Cherry trees frame the approach. Clumps are shaded from the sky and
  // picked out one pixel at a time by moonlight and the lanterns below.
  function blossomCloud(x,y,r,palette) {
    oval(x,y,r,Math.floor(r*.61),palette[0]);
    for(let j=0;j<28;j++) {
      const a=rnd()*tau,d=(.3+rnd()*.72)*r;
      const xx=x+Math.cos(a)*d, yy=y+Math.sin(a)*d*.6;
      const m=2+int(r*.31);
      const i=yy<y-1?2:1;
      oval(xx,yy,m,Math.ceil(m*.66),palette[i-1]);
      rect(xx-m*.68,yy-m*.45,m+1,2,palette[i]);
      for(let n=0;n<m+1;n++){
        rect(xx-m+int(2*m+1),yy-int(m*.9),1+int(2),1,palette[i+int(2)]);
      }
    }
  }
  const far=['#131632','#312347','#553658','#79456c'];
  const near=['#211935','#552746','#984368','#d2768e'];
  const bloom=['#392144','#82395e','#c25577','#ff9eac'];
  both(side=>{
    const x=side*(Math.min(reach*.89,154));
    for(let i=0;i<13;i++) {
      const a=side*(72+rnd()*reach);
      blossomCloud(a,53+int(46),17+int(23),far);
    }
    line(x-4,124,x+side*6,38,'#090e21',9);
    line(x-4,106,x-side*17,56,'#0c1129',6);
    for(let k=0;k<8;k++) {
      const a=(int(144)-72), b=33+int(41);
      line(x,65,x+a,b,'#121027',3); line(x+a,b,x+a*1.12,b-12,'#17162d',2);
    }
    for(let i=0;i<20;i++){
      const span=int(142)-62, a=x+side*span,b=10+int(54)+Math.abs(span)*.23;
      blossomCloud(a,b,13+int(17),i<12?far:near);
    }
    for(let n=0;n<9;n++){
      const a=x-side*(int(64)-17);
      blossomCloud(a,29+int(44),7+int(10),bloom);
    }
    // In wide formats a closer silhouette reaches in over the upper corners.
    const lip=W<335 ? 38 : Math.min(99, W*.19);
    const edge=reach*side;
    const top=-y0;
    line(edge,top+80,edge-side*lip*.42,top+26,'#080c1e',5);
    line(edge,top+58,edge-side*lip,top+7,'#101024',3);
    for(let i=0;i<19;i++) {
      const d=rnd()*lip;
      blossomCloud(edge-side*d,top+int(45)*(1-d/lip)-4,6+int(16),i%3 ? far:near);
    }
    for(let i=0;i<32;i++) {
      const a=side*(50+int(reach)),b=90+int(42);
      oval(a,b,9+int(18),6+int(9),b>111?'#0c1224':'#171e36');
      rect(a,b-10,12,1,'#344264');
    }
  });

  // Flagstones and lantern reflections along the path.
  for(let row=0;row<base-123;row++) {
    const len=56+row*1.1;
    band(Math.round(len),123+row,1,row%9===0?'#15182a':'#30334a');
    const step=Math.round(len/2);
    for(let x=-3;x<=3;x++) rect((x+.5*(Math.floor(row/9)%2))*step,123+row,1,1,'#15182a');
    for(let i=0;i<9;i++)rect(int(len*2)-len,123+row,int(5)+1,1,'#22283f');
  }
  for(let i=0;i<400;i++){
    const x=int(W)-cx,y=105+int(base-105);
    rect(x,y,1+int(3),1,['#ac5971','#5a395a','#e58892','#63364d'][int(4)]);
  }
  halo(0,92,102,'#fa754539');

  // Hall and backlit shoji panels. The 139px datum is the bottom tread.
  band(76,62,44,'#211425');band(70,67,35,'#74302c');
  band(65,69,30,'#381d2a');
  both(side=>{
    for (const d of [23,42]) {
      const x=side*d-8;
      rect(x-1,70,19,25,'#cb6940');
      rect(x,71,17,22,gradient(71,93,[[0,'#d87240'],[.38,'#ffbd69'],[1,'#fff1ad']]));
      for(let i=1;i<=3;i++)rect(x+i*4,71,1,22,'#643026');
      for(let i=0;i<4;i++)rect(x,72+i*6,17,1,'#843523');
      halo(x+8,86,21,'#fd7a3233');
    }
    for(const d of [12,34,54,65]){
      const x=side*d;
      rect(x-2,64,5,39,'#471829');rect(x-1,65,3,38,'#a02b25');
      rect(x-1,68,1,34,'#fc6b38');rect(x-3,95,7,3,'#ca7e46');
      rect(x-3,99,7,5,'#231c26');
    }
  });
  band(10,65,38,'#54252a');
  for(let i=-8;i<=8;i+=3)rect(i,68,1,31,'#904030');
  band(74,62,4,'#411524');band(72,65,2,'#d34328');band(70,67,1,'#ffa649');
  band(75,101,5,'#542333');band(78,102,2,'#a4432c');band(79,101,1,'#f98844');

  // Tiled roof, sweeping eaves, copper ridge caps and central karahafu.
  for(let x=-86;x<=86;x++) {
    const a=Math.abs(x),e=a/86;
    const top=31+Math.max(0,a-48)*.52, bottom=62-10*Math.pow(e,4);
    rect(x,top,1,bottom-top+1,'#171932');
    for(let y=Math.ceil(top);y<bottom-2;y++) {
      const row=Math.round(y+10*Math.pow(e,4));
      const col=Math.floor(a/(1+(y-32)*.012));
      const c=['#394368','#232945','#2f3759','#252c4e'][col%4];
      rect(x,y,1,1,row%6 ? c:'#454976');
    }
    rect(x,bottom-3,1,3,'#111026');
    rect(x,bottom-4,1,1,'#817099');
    rect(x,bottom,1,3,'#591828');rect(x,bottom,1,1,'#ef6340');
    rect(x,bottom+2,1,1,'#f6a760');
    if(a%5===1) rect(x,bottom+3,2,3,'#8c302b');
    if(a%5===1) rect(x,bottom+3,2,1,'#ffc171');
  }
  band(51,30,4,'#16152a');band(50,30,1,'#9684a7');band(51,32,1,'#514774');
  both(s=>{
    rect(s*50-2,28,5,6,'#2b233e');rect(s*50-2,28,5,1,'#ed9d55');
    rect(s*50,27,1,4,'#ffc171');rect(s*84-2,49,5,4,'#b96035');
    rect(s*84-2,49,5,1,'#f6c664');
  });
  for(let x=-34;x<=34;x++) {
    const a=Math.abs(x);
    const y=40+Math.round(20*(1-Math.cos(a/34*Math.PI))*.5);
    rect(x,y,1,65-y,'#511c29');rect(x,y,1,6,'#111329');
    rect(x,y,1,1,'#9b89ac');rect(x,y+3,1,1,'#54516e');
    rect(x,y+5,1,2,'#d9843d');rect(x,y+5,1,1,'#ffe39b');
    rect(x,y+7,1,2,'#7c282a');
    if(a%5===0 && a<20)rect(x,y+9,1,64-y-9,'#e66733');
  }
  band(2,38,6,'#f3ab51');band(1,36,4,'#ffe598');
  band(6,52,11,'#351725');band(5,53,9,'#d59749');band(4,54,7,'#482438');
  band(1,55,5,'#ffe9a8');band(2,56,1,'#ffe9a8');
  // Bell rope, offering chest and balustrades.
  for(let i=68;i<95;i+=3)band(1,i,3,i%2?'#ffd586':'#ae4a27');
  band(3,91,4,'#ac3920');band(4,94,2,'#ef9c3e');
  band(16,96,9,'#311728');band(17,96,2,'#f19858');band(14,99,4,'#984428');
  both(side=>{
    for(let i=0;i<5;i++)rect(side*(36+i*9)-1,92,3,13,'#c63722');
    rect(side===1?31:-78,91,48,3,'#85202a');rect(side===1?31:-78,91,48,1,'#ff813f');
    rect(side===1?31:-78,97,48,1,'#d13720');
  });
  for(let i=0;i<7;i++){
    const a=33+4*i, b=105+i*5;
    band(a,b,5,'#141525');band(a,b,2,'#585069');band(a-1,b+2,1,'#2c2a41');
    band(27-i,b,1,i<4?'#df8656':'#966364');
    both(side=>{rect(side*a-2,b-1,5,6,'#242139');rect(side*a-2,b-1,5,2,'#78708a')});
  }

  // The vermilion gate is a separate, nearer plane.
  both(s=>{
    const x=s*73;
    rect(x-6,19,13,114,'#291227');rect(x-5,17,10,106,'#8d1e26');
    rect(x-3,16,6,106,'#dd3925');rect(x-3,17,2,105,'#f95c30');
    rect(x-s*4,26,1,95,'#ff9855');
    rect(x-7,119,15,14,'#111124');rect(x-6,120,13,2,'#715061');
    rect(x-9,131,19,5,'#232336');rect(x-9,131,19,1,'#686383');
    rect(x-8,13,16,7,'#741929');rect(x-8,17,16,1,'#fd783b');
  });
  for(let x=-101;x<=101;x++) {
    const y=9-Math.round(7*Math.pow(Math.abs(x)/101,5));
    rect(x,y-2,1,6,'#12132e');rect(x,y-2,1,1,'#9b85a3');rect(x,y+1,1,1,'#423551');
    if(Math.abs(x)<99){
      rect(x,y+3,1,5,'#a12727');rect(x,y+3,1,2,'#ee4526');rect(x,y+3,1,1,'#ff8150');
      rect(x,y+7,1,1,'#611326');
    }
  }
  band(85,21,5,'#7c1623');band(86,21,3,'#d63c22');band(86,21,1,'#fc8251');
  band(7,11,17,'#311321');band(6,11,15,'#f7ba62');band(5,12,13,'#19172b');
  // Tiny yin-yang seal.
  oval(0,18,4,4,'#fae7bf');
  for(let i=-3;i<=3;i++)rect(-Math.floor(Math.sqrt(16-i*i)),18+i,Math.floor(Math.sqrt(16-i*i))+1,1,'#a12425');
  oval(0,16,2,2,'#fce8b9');oval(0,20,2,2,'#991f29');
  rect(0,16,1,1,'#97182b');rect(0,20,1,1,'#ffeabf');
  for(let x=-69;x<=69;x++){
    const y=26+Math.round((1-x*x/4761)*7);
    rect(x,y,1,2,x%3?'#ebae60':'#a15a2e');
  }
  for(const x of [-52,-32,-12,12,32,52]){
    const y=28+Math.round((1-x*x/4761)*7);
    for(let i=0;i<4;i++)rect(x+(i%2)*2,y+i*2,3,2,i%2?'#ebba97':'#fff6d6');
  }
  // The same four-character sign as on the original approach.
  rect(-62,75,4,57,'#301627');rect(-69,71,18,48,'#421728');
  rect(-68,72,16,46,'#cf7543');rect(-67,73,14,44,'#ffdfa0');
  rect(-70,70,20,2,'#352137');rect(-70,70,20,1,'#be7250');
  // Hand-pixelled 博麗神社 avoids missing or blurred type at 10px.
  const sign=[
    ['010001010','010111111','010001000','111111110','010101010','010111110','010000100','010111111','010010100','010000100'],
    ['111101111','100101001','110101101','000010000','011111111','010101000','011111110','010101010','011101001','110101111'],
    ['010000100','001000100','111011111','001010101','010011111','011010101','110011111','010000100','010000100'],
    ['010000100','001000100','111000100','001011111','010000100','011000100','110000100','010000100','010111111']
  ];
  sign.forEach((ch,i)=>ch.forEach((row,y)=>[...row].forEach((bit,x)=>{
    if(bit==='1')rect(-64+x,74+i*11+y,1,1,'#7d2623');
  })));
  function stoneLamp(x,y) {
    oval(x,y,17,3,'#050b1c');
    rect(x-11,y-3,23,5,'#15172d');rect(x-11,y-3,23,1,'#635a70');
    rect(x-7,y-6,15,3,'#30304a');rect(x-7,y-6,15,1,'#826b77');
    rect(x-4,y-24,9,18,'#22213a');rect(x-3,y-24,4,18,'#46405a');
    rect(x-9,y-26,19,4,'#17192b');rect(x-10,y-26,21,2,'#94655e');
    rect(x-8,y-38,17,12,'#292132');rect(x-6,y-37,13,11,'#ffaa48');
    rect(x-5,y-36,11,9,'#fff2a0');rect(x-1,y-37,2,12,'#784334');
    for(let i=0;i<8;i++)rect(x-5-i,y-45+i,11+2*i,1,i===6?'#8c6e70':'#24233e');
    rect(x-12,y-39,25,1,'#6c5977');rect(x-2,y-49,5,4,'#37354d');rect(x-1,y-50,3,2,'#b79b87');
    halo(x,y-30,27,'#ff843370');halo(x,y-31,12,'#ffcb5b67');
  }
  both(s=>{
    stoneLamp(s*93,137);
    for(let n=0;n<5;n++){
      const x=s*(121+26*n),y=109-n*4;
      rect(x-1,y,3,10,'#161528');rect(x-3,y-5,7,5,'#f66d34');
      rect(x-2,y-4,5,3,'#ffe890');rect(x-4,y-7,9,2,'#161228');
      halo(x,y-2,14,'#fa813964');
    }
  });

  // A red-and-white block figure adapted from the supplied broom sprite.
  // Pale upper faces, darker right faces and stepped edges keep the cubes legible.
  function maiden(t) {
    const skin='#ffd3aa', hair='#201427',light='#ffedcf',red='#df2532';
    oval(1,0,20,3,'#0d0b1dce');
    function cube(x,y,a,b,d,front,side,top) {
      for(let i=0;i<d;i++){
        rect(x+i,y-i,a,1,top);
        rect(x+a+i,y-i,1,b,side);
      }
      rect(x,y,a,b,front);
    }
    // Block shoes, socks, skirt and white hem.
    for(const x of [-7,1]) {
      cube(x,-8,5,6,2,light,'#ac8584','#dad0c4');
      cube(x-1,-3,6,3,2,'#37192c','#171328','#794141');
      rect(x,-3,4,1,'#c4755e');
    }
    cube(-10,-16,18,10,4,'#a8132c','#610e22','#f84438');
    rect(-8,-16,5,8,red);rect(-1,-16,5,8,'#ef3541');rect(6,-16,2,8,'#e32b2e');
    rect(-10,-9,18,2,light);line(8,-9,10,-11,'#ce9899',2);
    cube(-7,-26,13,11,3,red,'#860c29','#ff7362');
    rect(-7,-17,13,2,light);rect(-5,-25,10,2,light);
    rect(-2,-24,3,5,'#ffbc25');rect(-3,-21,5,2,'#ffdb51');
    // Detached sleeves with two red bands.
    for(const x of [-16,9]) {
      cube(x+1,-24,5,4,2,skin,'#be645a','#ffe2aa');
      cube(x,-21,7,10,3,'#fff4db','#a97887','#ffe7cc');
      rect(x,-20,7,1,'#d2242c');rect(x,-14,7,2,'#d2242c');
      line(x+7,-20,x+9,-22,'#901636');line(x+7,-14,x+9,-16,'#901636');
      rect(x+1,-11,4,2,skin);
    }
    // Broom handle and bound straw.
    const sweep=Math.round(3*(smooth(.38,1.36,t)-smooth(2.37,3.32,t)));
    const tip=-23+sweep;
    line(tip,-7,-10-sweep,-31,'#633037',2);line(tip-1,-7,-11-sweep,-31,'#edab4d');
    cube(-18,-17,5,4,2,skin,'#ba6356','#ffe4be');
    for(let i=0;i<8;i++)line(tip-1+i*.5,-8,tip-9+i*1.55,-1,'#a55b29',2);
    for(let i=0;i<7;i++)line(tip-2+i*.67,-7,tip-9+i*1.6,-2,i%2?'#ffe18a':'#e89d49');
    rect(tip-3,-8,7,2,'#bb2929');
    g.save();
    g.translate(0,t>1.55 && t<2.34 ? -1 : 0);
    // Ribbon tails, side locks, dark bangs and eyes.
    cube(-12,-41,21,17,6,hair,'#100c1d','#633443');
    rect(11,-42,3,20,'#321b2e');
    rect(14,-44,1,19,'#572439');
    rect(11,-38,4,1,'#552039');
    rect(-9,-35,16,10,skin);rect(-9,-35,16,2,'#e59576');
    rect(-11,-40,20,6,hair);rect(-10,-40,17,1,'#54283c');
    rect(-10,-37,4,1,'#8e4746');rect(-5,-37,3,1,'#653244');rect(4,-37,3,1,'#6a3842');
    rect(-9,-35,2,3,hair);rect(-5,-35,3,2,hair);rect(0,-35,2,3,hair);rect(5,-35,2,3,hair);
    const wink=t>2.08 && t<2.23;
    for(const x of [-6,2]){
      if(wink) rect(x,-29,3,1,hair);
      else{
        rect(x,-31,3,4,'#50202b');rect(x,-31,3,2,'#24142a');
        rect(x,-31,1,1,'#fff9ee');rect(x+1,-28,2,1,'#bc453a');
      }
    }
    rect(-9,-28,2,1,'#fb8e82');rect(5,-28,2,1,'#fb8e82');
    rect(-2,-27,2,1,'#a64944');
    for (const x of [-12,7]) {
      rect(x,-33,4,14,hair);rect(x-1,-27,6,6,red);
      rect(x-1,-27,6,1,light);rect(x-1,-23,6,1,light);rect(x,-20,4,1,'#683040');
    }
    // A large folded bow sits proud of the square head.
    for(const side of [-1,1]){
      const x=side===1?3:-15;
      cube(x,-49,11,9,3,'#bb132c','#780e29','#ff6057');
      rect(x+1,-48,9,6,'#f02a35');rect(x+1,-48,9,1,light);
      rect(x+(side<0?1:9),-48,1,7,light);
      line(side*11,-46,side*3,-43,'#99142b',2);
      rect(side<0?-15:14,-40,3,6,red);
      rect(side<0?-15:14,-36,3,1,light);
    }
    cube(-4,-46,7,6,2,'#f42e30','#a91123','#ff7960');
    rect(-3,-45,4,1,'#ffa486');
    g.restore();
  }
  function lantern(x,y,t) {
    const swing=Math.round(Math.sin(t*3+x)*1.3);
    line(x,y,x+swing,y+6,'#310e20');
    x+=swing;
    rect(x-4,y+6,9,2,'#211628');oval(x,y+14,6,7,'#87142c');
    oval(x,y+14,5,6,'#ed3924');oval(x-1,y+14,3,6,'#ff9b3e');
    for(let i=9;i<=19;i+=3)rect(x-4,y+i,9,1,'#b01d20');
    rect(x-3,y+20,7,2,'#381329');rect(x-1,y+22,3,4,'#f8502a');
    halo(x,y+14,22,'#ff792754');halo(x,y+14,11,'#ff8d3d67');
  }

  // A gust travels across the courtyard. Each petal has its own depth,
  // oscillation, time of release and roll; the far layer passes behind the roof.
  const breeze=random(Math.floor(Math.random()*4294967296));
  const petals=Array.from({length:Math.round(Math.min(84,32+w/42))},(_,i)=>{
    const z=i%4===0 ? .8+breeze()*.2 : breeze()*.8;
    const delay=breeze()*4.5;
    return {x:breeze()*1.4-.25, y:breeze()*1.4-.26, z, delay,
      phase:breeze()*tau, roll:2+breeze()*3.4, drift:.55+breeze()*.72};
  });
  function scatter(t,front) {
    const q=Math.min(w,h);
    for (const p of petals) {
      if ((p.z>.54)!==front) continue;
      const a=p.phase, k=t+p.delay, z=p.z;
      const gust=smooth(.52+p.x*.9,2.52+p.x*.6,t);
      const flutter=k*(2.4+1.5*z)+a;
      let x=p.x*w+q*(.03*t+.26*gust+.035*Math.sin(flutter))*p.drift*(.45+z);
      let y=p.y*h+q*((.05+.11*z)*t-.109*gust+.03*Math.cos(flutter*.78+a)) * p.drift;
      x=((x+.08*w)%(w*1.16)+w*1.16)%(w*1.16)-.08*w;
      y=((y+.08*h)%(h*1.16)+h*1.16)%(h*1.16)-.08*h;
      const distance=Math.hypot((x/w-.5)*2.9,(y/h-.375)*6);
      const clearTitle=.12+.88*smooth(.6,1.23,distance);
      const clearFace=.18+.82*smooth(.06,.15,Math.hypot(x-w*.5,y-h*(floor-32)/H)/q);
      const size=(.0024+.009*z*z)*Math.min(1050,q*1.28);
      const angle=a+k*p.roll, flip=Math.sin(angle);
      ctx.save();
      ctx.globalAlpha=(.38+.58*z)*clearTitle*clearFace;
      ctx.translate(x,y);
      ctx.rotate(.84*Math.sin(flutter)+k*.83+a);
      ctx.scale(size*(.2+.8*Math.abs(flip)),size);
      ctx.fillStyle=flip>0?'#ffc2cf':'#dc7599';
      ctx.beginPath();
      ctx.moveTo(0,1);ctx.bezierCurveTo(-.46,.53,-1,-.66,-.22,-1);
      ctx.lineTo(.04,-.69);ctx.lineTo(.26,-1);
      ctx.bezierCurveTo(.94,-.68,.57,.57,0,1);ctx.fill();
      ctx.fillStyle=flip>0?'#ffebda':'#fcacc3';
      ctx.beginPath();ctx.moveTo(.26,-1);ctx.quadraticCurveTo(.95,-.4,0,1);
      ctx.lineTo(.04,-.69);ctx.fill();
      ctx.restore();
    }
  }
  const stage=live.getContext('2d');
  const scale=w/W;
  ctx.imageSmoothingEnabled=false;
  function lettering(t) {
    const show=smooth(.4,1.52,t), second=smooth(.76,1.73,t);
    const out=smooth(3.28,4.03,t);
    const spread=1-Math.pow(1-clamp((t-.32)/1.16),3);
    rule.style.transform='scaleX('+spread+')';
    rule.style.opacity=(1-.75*out)*(1-smooth(3.82,4.14,t));
    rule.style.setProperty('--flare',.1+.89*Math.sin(Math.PI*smooth(.31,1.85,t)));
    name.style.opacity=show*(1-out);
    name.style.filter=show<1?'blur('+((1-show)*4)+'px)':'none';
    name.style.transform='scale('+(1.12-.12*show+.018*out)+')';
    date.style.opacity=second*(1-smooth(3.14,3.94,t));
    date.style.filter=second<1?'blur('+((1-second)*3)+'px)':'none';
    date.style.transform='scale('+(1.15-.15*second)+')';
  }
  return t=>{
    const rise=1-Math.pow(1-clamp(t/1.47),4);
    const lift=Math.round((1-rise)*32);
    ctx.drawImage(sky,0,0,w,h);
    scatter(t,false);
    const shift=lift*scale;
    ctx.globalAlpha=smooth(0,.81,t);
    ctx.drawImage(ground,0,shift,w,h);
    g=stage;
    g.clearRect(0,0,W,H);
    g.save(); g.translate(cx,y0);
    both(s=>lantern(s*47,63,t));
    g.translate(0,138); maiden(t); g.restore();
    ctx.drawImage(live,0,shift,w,h);
    ctx.globalAlpha=1;
    scatter(t,true);
    const dusk=1-smooth(0,.67,t);
    if(dusk>0){
      ctx.fillStyle='rgba(3,6,18,'+dusk+')';ctx.fillRect(0,0,w,h);
    }
    lettering(t);
  };
}, 4.58, .7);

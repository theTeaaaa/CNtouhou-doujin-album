// Static cover art. Draw in logical pixels, independently of the moving starfield.
function moonGate(g) {
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const band=(r,y,h,c)=>box(80-r,y,2*r+1,h,c);
  function glow(x,y,r,color){
    const p=g.createRadialGradient(x,y,0,x,y,r);
    p.addColorStop(0,color);p.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,r*2,r*2,p);
  }
  glow(80,38,38,'#ffe6b9a8');
  for(let y=-29;y<=29;y++){
    const half=Math.round(Math.sqrt(29.4**2-y*y));
    band(half,38+y,1,y>17?'#ffdaa0':y>9?'#ffe5b2':'#fff1ca');
  }
  for(const [x,y,w] of [[71,15,4],[68,18,4],[90,20,5],[93,22,5],[98,24,3],[61,29,6],[59,31,4],[83,52,8]])
    box(x,y,w,2,'#f4d29680');
  for(const [x,y,w] of [[13,34,30],[27,32,24],[40,35,19],[101,21,26],[119,19,17],[128,22,18],[4,39,26],[127,49,23],[115,51,21]]){
    box(x,y,w,1,'#95a2c29c');box(x+5,y+1,w-7,1,'#626d9677');
  }
  const ink='#21192b',red='#cf4636',lit='#ff9962',shade='#7a2830';
  for(const sign of [-1,1]){
    const side=(x,y,w,h,c)=>box(sign===1?80+x:81-x-w,y,w,h,c);
    side(25,34,7,41,shade);side(25,34,4,41,red);side(25,34,1,35,lit);
    side(24,69,9,7,ink);side(24,69,9,1,'#b68050');
    side(23,75,11,2,'#46506c');side(22,77,13,2,ink);
    side(24,34,9,3,ink);side(23,34,11,1,lit);
    for(let i=0;i<25;i++)side(i,51-Math.floor(4*(i/25)**2),1,1,'#c69857');
    for(const x of [8,18]){
      const y=x===8?51:49;
      side(x,y,2,3,'#fff3cb');side(x+1,y+3,2,2,'#fff3cb');
    }
    // Lanterns under the projecting beam.
    side(37,46,1,6,ink);
    glow(80+sign*37,57,15,'#ff8725ab');
    side(34,52,7,10,'#db5836');side(33,54,9,6,'#fa8a39');
    side(35,53,5,8,'#ffca65');side(36,54,3,6,'#fff5b8');
    for(const y of [51,62])side(34,y,7,1,ink);
    side(37,63,1,4,red);
  }
  band(40,42,5,shade);band(40,42,3,red);band(40,42,1,lit);
  band(4,33,10,'#af6635');band(3,34,8,ink);band(0,36,4,'#f9ce81');
  for(let x=-50;x<=50;x++){
    const y=28-Math.floor(5*(Math.abs(x)/50)**6);
    box(80+x,y,1,4,ink);box(80+x,y,1,1,'#a89683');
    if(Math.abs(x)<47){box(80+x,y+4,1,3,shade);box(80+x,y+4,1,2,red);box(80+x,y+4,1,1,lit)}
  }
  for(const [r,y,c] of [[39,79,'#a59aa3'],[41,80,'#505273'],[44,81,'#2f3856'],[48,82,'#546082'],[53,83,'#202c49']])band(r,y,1,c);
  box(12,83,20,1,'#434d70');box(134,81,10,1,'#434d70');
}

function mountainLake(g,w,h){
  let seed=126;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const box=(x,y,b,d,c)=>{g.fillStyle=c;g.fillRect(x,y,b,d)};
  const shore=Math.floor(h*.72);
  const sky=g.createLinearGradient(0,0,0,h);
  [[0,'#34448800'],[.32,'#34448846'],[.57,'#68578596'],[.72,'#c68182'],[.721,'#4a476d'],[1,'#0a1128']].forEach(([p,c])=>sky.addColorStop(p,c));
  box(0,0,w,h,sky);
  g.save();
  g.translate(w/2,shore);
  g.scale(w*.32,h*.64);
  const light=g.createRadialGradient(0,0,0,0,0,1);
  light.addColorStop(0,'#ffc894a6');light.addColorStop(1,'#ee8f8c00');
  g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore();
  for(let i=0;i<70;i++)box(Math.floor(rand()*w),Math.floor((.46+rand()*.23)*h),Math.floor(3+rand()*w*.12),1,'#ffbd9626');
  function pine(x,y,n,color){
    box(x,y-n,1,n,color);
    for(let i=1;i<n;i++){
      const r=Math.floor((.18+.14*rand())*i);
      box(x-r,y-n+i,2*r+1,1,color);
    }
  }
  // Offset valleys, reflected ridges and a few warm windows on either shore.
  const layers=['#726182','#474970','#292f56','#171f40','#0c142e'];
  layers.forEach((col,k)=>{
    let noise=0;
    for(let x=0;x<w;x++){
      const t=x/w, edge=Math.abs(t*2-1);
      noise=noise*.89+rand()*1.55-.76;
      const peak=.115+.094*Math.sin(t*19+4*k)+.045*Math.sin(t*46+k)+.027*Math.cos(t*103-k);
      const high=(peak+.43*edge**1.6-.117*k)*Math.min(1,.52+w/h*.16);
      const y=Math.round(shore-h*high+noise);
      if(y>=shore)continue;
      box(x,y,1,shore-y,col);
      if(k>1 && rand()<.48)pine(x,y+1,Math.floor(2+rand()*(k-1)*2),col);
      if(k>1)box(x,shore,1,Math.floor((shore-y)*.44),col+'80');
    }
  });
  for(let i=0;i<w*.9;i++){
    const t=rand(),x=rand()*w;
    const bright=Math.abs(x-w*.5)<w*(.03+t*.13)*rand();
    box(Math.floor(x),shore+Math.floor(t*(h-shore)),1+Math.floor(rand()*8),1,bright?'#ffd49255':'#97a4d027');
  }
  for(const sign of [-1,1]){
    const at=x=>sign<0?x:w-1-x;
    for(let j=0;j<12;j++){
      const x=at(Math.floor(w*(.22+rand()*.12))), y=shore-2-Math.floor(rand()*3);
      box(x-1,y,4,shore-y,'#19203b');box(x-2,y-1,6,1,'#161931');
      box(x,y,1,1,'#fcb476');box(x,shore+2,1,2,'#e8a76d66');
    }
    for(let x=0;x<w*.39;x++){
      const f=1-x/(w*.39);
      const y=Math.floor(h*(1.01-.31*f-.02*Math.cos(x*.17)));
      box(at(x),y,1,h-y,'#080f23');
      if(rand()<.28)pine(at(x),y+2,Math.floor(3+h*f*f*(.08+.25*rand())),'#080f23');
    }
  }
  const shade=g.createLinearGradient(0,h*.78,0,h);
  shade.addColorStop(0,'#0a112800');shade.addColorStop(1,'#0a1128');
  box(0,0,w,h,shade);
}

(function(){
  const gate=document.getElementById('moonGate'),lake=document.getElementById('mountainLake');
  moonGate(gate.getContext('2d'));
  function renderLake(){
    const w=lake.clientWidth,h=lake.clientHeight;
    if(!w || !h)return;
    const unit=Math.max(2,w/640);
    lake.width=Math.round(w/unit);lake.height=Math.round(h/unit);
    mountainLake(lake.getContext('2d'),lake.width,lake.height);
  }
  renderLake();
  new ResizeObserver(renderLake).observe(lake);
})();

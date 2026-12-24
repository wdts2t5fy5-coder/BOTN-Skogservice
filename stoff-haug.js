/* Haugen med støff. Brukes på Støff-siden (hele åpningen) og på Støff-halvdelen av forsiden (data-forside: bare mus kan dra, så mobilen kan bla). */
(() => {
const LOGO_L='M 495.21,0.07 369.41,85.31 337.49,107.70 337.49,170.66 339.07,172.01 391.91,142.92 392.54,142.12 392.97,131.36 436.66,103.34 442.52,99.85 443.41,100.74 443.02,286.92 439.48,285.34 392.91,254.83 392.54,238.76 347.66,214.53 340.91,211.14 338.14,210.92 337.43,211.78 337.50,281.84 415.91,335.95 472.29,373.96 496.28,389.18 497.66,388.81 498.37,386.84 498.41,0.98 497.41,0.00Z', LOGO_R='M 553.80,0.14 552.81,1.09 552.83,385.80 553.15,387.98 555.61,388.97 629.72,339.72 713.72,281.39 713.72,211.67 712.48,210.67 707.22,212.47 658.31,238.79 657.34,255.16 616.97,281.91 607.32,287.76 606.59,287.16 606.72,100.24 607.28,99.68 618.47,106.54 657.59,131.71 657.60,141.84 658.22,143.04 697.72,165.14 712.22,172.25 713.72,170.69 713.72,107.47 641.08,57.22 556.11,0.24Z';
const lerret = document.getElementById('haug'), topp = lerret.parentElement, forside = 'forside' in lerret.dataset, mer = document.getElementById('mer'), skilt = document.getElementById('skilt') || {};
const g0 = lerret.getContext('2d'), rolig = matchMedia('(prefers-reduced-motion: reduce)');
const GUL='#FFC629', ORANSJE='#FF6A2B', ROSA='#FF6FA8', GRONN='#35CE7C', BLA='#3E9BF2', LILLA='#9A7BFF', BEIN='#E4DDCD', ISBLA='#96B5C7', SVART='#16171C';

/* ---------- tegning: alt er flat plast med tynne laglinjer, som noe som er printet ---------- */
const boks=(x,y,b,h,r=0)=>{const p=new Path2D();p.roundRect(x,y,b,h,r);return p};
const rund=(x,y,r,r2=r)=>{const p=new Path2D();p.ellipse(x,y,r,r2,0,0,7);return p};
const form=(...q)=>{const p=new Path2D();q.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
const plast=(g,p,farge)=>{ g.fillStyle=farge;g.strokeStyle=farge;g.lineWidth=3;g.lineJoin='round';g.fill(p,'evenodd');g.stroke(p);
  g.save();g.clip(p,'evenodd');const s=g.createLinearGradient(-50,-60,40,70);s.addColorStop(0,'rgba(255,255,255,.26)');s.addColorStop(.45,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(0,0,0,.24)');
  g.fillStyle=s;g.fillRect(-140,-140,280,280);g.beginPath();for(let y=-120;y<120;y+=3.4){g.moveTo(-140,y);g.lineTo(140,y)}g.strokeStyle='rgba(0,0,0,.13)';g.lineWidth=.9;g.stroke();g.restore() };
const hull=(n,r,r2=r,x=0,y=0)=>Array.from({length:n},(_,i)=>{const v=(i+.5)/n*Math.PI*2;return[x+Math.cos(v)*r,y+Math.sin(v)*r2]});
const rek=(x,y,b,h)=>[[x,y],[x+b,y],[x+b,y+h],[x,y+h]];

const TING = {
  dorstopper:{farger:[ORANSJE,GRONN,ROSA],tekst:["Stopper dører. Og samtaler, hvis du kaster hardt nok.", "Har stoppet flere dører enn du har åpnet.", "Legg den fra deg før noen snubler."],deler:[[[-72,30],[-72,-30],[72,18],[72,30]]],
    tegn(g,f){plast(g,form([-72,30],[-72,-30],[72,18],[72,30]),f);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=5;g.lineCap='round';g.beginPath();for(let x=-52;x<50;x+=15){const y=-30+(x+72)/3;g.moveTo(x,y+7);g.lineTo(x+7,y+9.3)}g.stroke()}},
  and:{farger:[GUL,GUL,ROSA],tekst:["Slutt å klem. Den er på jobb.", "Den dømmer deg. Stille.", "Kvakk. Fornøyd nå?"],deler:[[[-52,2],[-34,-8],[30,-8],[46,6],[40,28],[22,38],[-26,38],[-44,26]],hull(8,25,25,24,-28)],
    tegn(g,f){const p=new Path2D('M-56,-8 C-44,4 -26,-6 -6,-8 L34,-8 C54,2 48,38 14,38 L-22,38 C-50,38 -58,16 -56,-8Z');plast(g,p,f);plast(g,rund(24,-28,24),f);
      plast(g,new Path2D('M44,-32 C58,-34 64,-26 60,-22 C54,-17 46,-19 43,-20Z'),ORANSJE);g.fillStyle=SVART;g.fill(rund(32,-34,4.2));g.fillStyle='#fff';g.fill(rund(33.4,-35.4,1.4));
      g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=4;g.lineCap='round';g.stroke(new Path2D('M-30,10 C-24,26 -2,26 8,10'))}},
  skrue:{farger:[BLA,LILLA,BEIN],tekst:["Det ble én til overs. Ikke spør hvor den skulle sittet.", "Der løsnet det noe et annet sted.", "Det er ikke skruen som er løs her."],deler:[[[-62,-24],[-42,-15],[-42,15],[-62,24]],[[-42,-13],[46,-13],[70,0],[46,13],[-42,13]]],
    tegn(g,f){plast(g,form([-42,-12],[46,-12],[70,0],[46,12],[-42,12]),f);plast(g,form([-62,-25],[-54,-25],[-40,-13],[-40,13],[-54,25],[-62,25]),f);g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=4.5;g.lineCap='round';g.beginPath();for(let x=-28;x<50;x+=11){g.moveTo(x,-13);g.lineTo(x+7,13)}g.stroke()}},
  tastatur:{farger:[BEIN,LILLA],tekst:["Fem taster. Resten er for folk som ikke kan bestemme seg.", "Forsiktig. Nå slettet du noe.", "Skriv en klage, da. Lykke til med de tastene."],deler:[rek(-86,-31,172,62)],
    tegn(g,f){plast(g,boks(-86,-31,172,62,9),f);const t=(x,y,b,s,c)=>{g.fillStyle='rgba(0,0,0,.35)';g.fill(boks(x,y+3,b,20,4));g.fillStyle=c;g.fill(boks(x,y,b,20,4));if(s){g.fillStyle=SVART;g.font='800 14px Montserrat,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x+b/2,y+11)}};
      'STØFF'.split('').forEach((b,i)=>t(-75+i*31,-22,26,b,[GUL,ROSA,GRONN,BLA,ORANSJE][i]));t(-75,4,41,'',SVART);t(-29,4,70,'',SVART);t(46,4,29,'',ROSA)}},
  kopp:{farger:[ROSA,BEIN,BLA],tekst:["Tom. Vi vet hvem det var.", "Nei, du får ikke. Kok din egen.", "Rist så mye du vil. Den er fortsatt tom."],deler:[[[-38,-37],[30,-37],[26,37],[-34,37]],rek(28,-20,22,38)],
    tegn(g,f){g.strokeStyle=f;g.lineWidth=11;g.stroke(new Path2D('M26,-19 C54,-24 54,20 24,17'));g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=3;g.stroke(new Path2D('M30,-13 C46,-14 46,12 28,12'));
      plast(g,new Path2D('M-38,-30 L30,-30 L25,30 Q24,37 17,37 L-25,37 Q-32,37 -33,30Z'),f);plast(g,rund(-4,-31,34,7),f);g.fillStyle='rgba(0,0,0,.55)';g.fill(rund(-4,-31,28,4.4))}},
  logo:{farger:[BEIN],tekst:["Ey. Ikke rør logoen vår.", "Hva sa vi akkurat?", "Den der kommer på regningen.", "Advokaten vår er varslet. Så snart vi får en."],deler:[[[-55,-29],[-9,-57],[9,-57],[55,-29],[55,25],[9,57],[-9,57],[-55,25]]],
    tegn(g){const m=new DOMMatrix().scale(.292).translate(-525.6,-194.6);for(const[d,f]of[[LOGO_L,BEIN],[LOGO_R,ISBLA]]){const p=new Path2D();p.addPath(new Path2D(d),m);plast(g,p,f)}}},
  sapeholder:{farger:[GRONN,LILLA,GUL],tekst:["Såpen sluttet på dagen. Vi snakker ikke om det.", "Har du vasket hendene, eller?", "Nå må vi vaske såpeholderen. Takk for den."],deler:[[[-62,-12],[62,-12],[50,26],[-50,26]]],
    tegn(g,f){plast(g,new Path2D('M-62,-14 L-50,-14 L-44,6 L44,6 L50,-14 L62,-14 L52,20 Q50,26 43,26 L-43,26 Q-50,26 -52,20Z'),f);g.fillStyle='rgba(0,0,0,.42)';for(let x=-34;x<=28;x+=12.4)g.fill(boks(x,12,6,8,3))}},
  rull:{farger:[ROSA,GRONN,ORANSJE,BLA],tekst:["Ett drag i feil ende, og helga er ødelagt.", "Der floket du den. Bra jobba.", "Du nøster. Ikke vi."],deler:[hull(12,51)],
    tegn(g,f){const ring=(r1,r2)=>{const p=new Path2D();p.arc(0,0,r1,0,7);p.closePath();p.moveTo(r2,0);p.arc(0,0,r2,0,7);return p};plast(g,ring(49,12),'#33363F');g.lineWidth=2;for(let r=25;r<43;r+=2.7){g.strokeStyle=f;g.stroke(rund(0,0,r))}
      g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.arc(0,0,35,3.5,4.5);g.stroke();for(let i=0;i<3;i++){const v=i*2.094+.4;g.fillStyle='#33363F';g.save();g.rotate(v);g.fill(boks(10,-6,36,12,2));g.restore()}
      g.fillStyle=SVART;g.fill(rund(0,0,11))}},
  tannhjul:{farger:[LILLA,GUL,BLA],tekst:["Driver ingenting. Litt som mellomlederen din.", "Går i ring og kaller det framgang.", "Den er viktigere enn deg. Det sier den selv."],deler:[hull(12,43)],
    tegn(g,f){const p=new Path2D(),n=10;for(let i=0;i<n;i++){const v=i/n*Math.PI*2;[[35,-.3],[45,-.17],[45,.17],[35,.3]].forEach(([r,d],j)=>p[i||j?'lineTo':'moveTo'](Math.cos(v+d)*r,Math.sin(v+d)*r))}p.closePath();p.moveTo(13,0);p.arc(0,0,13,0,7);plast(g,p,f);g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=3;g.stroke(rund(0,0,24))}},
  mus:{farger:[BEIN,GUL],tekst:["Slutt å klikke på musa.", "Klikk en gang til, så ringer vi mora di.", "Den har også følelser. Nei, det har den ikke."],deler:[hull(10,29,44)],
    tegn(g,f){plast(g,rund(0,0,28,43),f);g.strokeStyle='rgba(0,0,0,.38)';g.lineWidth=2.5;g.stroke(new Path2D('M0,-42 L0,-6 M-27,-7 Q0,0 27,-7'));g.fillStyle=ORANSJE;g.fill(boks(-4.5,-31,9,17,4.5))}},
  spagetti:{farger:[GUL,ROSA,GRONN],tekst:["Det der var meningen. Neste spørsmål.", "Kunst. Du skjønner det bare ikke.", "Le, du. Hva har du laget i dag?"],deler:[hull(9,45,32)],
    tegn(g,f){let q=7;const r=()=>(q=(q*16807)%2147483647)/2147483647;g.lineCap='round';for(let l=0;l<3;l++){const p=new Path2D();for(let i=0;i<13;i++){const s=()=>{const v=r()*6.28,d=Math.sqrt(r());return[Math.cos(v)*d*40,Math.sin(v)*d*27]};const[a,b]=s(),[c,d]=s(),[e,h]=s();if(!i)p.moveTo(a,b);p.bezierCurveTo(a*1.15,b*1.15,c*1.15,d*1.15,e,h)}
      g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=6.6;g.stroke(p);g.strokeStyle=f;g.lineWidth=4.4;g.stroke(p)}}},
  brunost:{farger:['#B9763F'],tekst:["Rører du brunosten, blir det bråk.", "Legg den tilbake. Nå.", "Du er sikkert en sånn som lager skibakke i osten."],deler:[rek(-48,-28,96,56)],
    tegn(g){plast(g,boks(-48,-28,96,56,4),'#B9763F');g.fillStyle='#E5B27C';g.fill(form([-48,-28],[48,-28],[48,-20],[-6,-14],[-48,-19]));g.fillStyle='#D8232F';g.fill(boks(-49,2,98,22,2));g.fillStyle='#fff';g.font='800 13px Montserrat,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('BRUNOST',0,13.5)}},
  stativ:{farger:[BLA,GRONN],tekst:["En trapp for folk uten ambisjoner.", "Tre trinn. Ta en pause ved behov.", "Står bedre enn du gjør på en lørdag."],deler:[rek(-58,18,116,24),rek(-58,-14,82,32),rek(-58,-44,44,30)],
    tegn(g,f){plast(g,form([-58,-44],[-14,-44],[-14,-14],[24,-14],[24,16],[58,16],[58,42],[-58,42]),f);g.fillStyle='rgba(0,0,0,.28)';[[-20,-44,30],[18,-14,30],[52,16,26]].forEach(([x,y,h])=>g.fill(boks(x,y,6,h,1)))}},
};

/* ferdigtegnede bilder av hver ting, så lerretet bare skal flytte dem */
const lager={};let malt=1;
const bildeAv=(type,farge,skala)=>{const n=type+farge+skala.toFixed(3);if(lager[n])return lager[n];const c=document.createElement('canvas'),s=skala;c.width=c.height=Math.ceil(200*s);const g=c.getContext('2d');g.setTransform(s,0,0,s,100*s,100*s);TING[type].tegn(g,farge);return lager[n]=c};

/* ---------- fysikk: stive figurer satt sammen av konvekse deler (skilleakser, klipping, gjentatte impulser) ---------- */
const kr=(ax,ay,bx,by)=>ax*by-ay*bx;
let B=0,H=0,S=1,ting=[],faste=[],minne=new Map(),grep=null,ro=0;
const areal=d=>{let a=0,x=0,y=0;d.forEach((p,i)=>{const q=d[(i+1)%d.length],c=kr(p[0],p[1],q[0],q[1]);a+=c;x+=(p[0]+q[0])*c;y+=(p[1]+q[1])*c});return[a/2,x/(3*a),y/(3*a)]};
const nyKropp=(deler,x,y,v,masse)=>{const k={x,y,v,vx:0,vy:0,w:0,id:nyKropp.n=(nyKropp.n||0)+1,ox:0,oy:0};let A=0,mx=0,my=0;for(const d of deler){const[a,p,q]=areal(d);A+=a;mx+=a*p;my+=a*q}
  k.ox=mx/A;k.oy=my/A;k.deler=deler.map(d=>d.map(p=>[p[0]-k.ox,p[1]-k.oy]));if(masse){let I=0;for(const d of k.deler){const[a,p,q]=areal(d);let r=0;d.forEach(t=>r=Math.max(r,Math.hypot(t[0]-p,t[1]-q)));I+=a*(r*r*.42+p*p+q*q)}k.im=1/A;k.ii=1/I}else k.im=k.ii=0;verden(k);return k};
function verden(k){const c=Math.cos(k.v),s=Math.sin(k.v);let a=1e9,b=1e9,d=-1e9,e=-1e9;k.p=k.deler.map(q=>q.map(([x,y])=>{const X=k.x+x*c-y*s,Y=k.y+x*s+y*c;if(X<a)a=X;if(X>d)d=X;if(Y<b)b=Y;if(Y>e)e=Y;return[X,Y]}));k.r=[a,b,d,e]}
const skille=(P,Q)=>{let best=-1e9,bi=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,ny=(a[0]-b[0])/l;let m=1e9;for(const q of Q){const t=(q[0]-a[0])*nx+(q[1]-a[1])*ny;if(t<m)m=t}if(m>best){best=m;bi=i;if(m>0)return[m,i]}}return[best,bi]};
const klipp=(s,nx,ny,o)=>{const u=[],a=s[0][0]*nx+s[0][1]*ny-o,b=s[1][0]*nx+s[1][1]*ny-o;if(a<=0)u.push(s[0]);if(b<=0)u.push(s[1]);if(a*b<0){const t=a/(a-b);u.push([s[0][0]+(s[1][0]-s[0][0])*t,s[0][1]+(s[1][1]-s[0][1])*t])}return u};
function motes(P,Q){const[a,i]=skille(P,Q);if(a>0)return;const[b,j]=skille(Q,P);if(b>0)return;const snu=b>a+.4,F=snu?Q:P,G=snu?P:Q,f=snu?j:i,u=F[f],w=F[(f+1)%F.length],l=Math.hypot(w[0]-u[0],w[1]-u[1]),tx=(w[0]-u[0])/l,ty=(w[1]-u[1])/l,nx=ty,ny=-tx;
  let m=1e9,mi=0;for(let k=0;k<G.length;k++){const p=G[k],q=G[(k+1)%G.length],h=Math.hypot(q[0]-p[0],q[1]-p[1]),d=((q[1]-p[1])*nx+(p[0]-q[0])*ny)/h;if(d<m){m=d;mi=k}}
  let s=[G[mi],G[(mi+1)%G.length]];s=klipp(s,-tx,-ty,-(u[0]*tx+u[1]*ty));if(s.length<2)return;s=klipp(s,tx,ty,w[0]*tx+w[1]*ty);if(s.length<2)return;
  return{nx:snu?-nx:nx,ny:snu?-ny:ny,k:s.map(p=>[p[0],p[1],(p[0]-u[0])*nx+(p[1]-u[1])*ny]).filter(p=>p[2]<=0)}}
let tyngde=2100,apen=false; // apen: gulvet er borte, og det som faller ut, er borte for godt
function steg(dt){
  if(apen)ting=ting.filter(k=>k.y<H+160);
  for(const k of ting){k.vy+=tyngde*dt;k.vx*=.9992;k.vy*=.9992;k.w*=.997}
  const K=[],nytt=new Map(),alle=ting.concat(faste);
  for(let i=0;i<ting.length;i++)for(let j=i+1;j<alle.length;j++){const a=ting[i],b=alle[j];if(a.r[0]>b.r[2]||b.r[0]>a.r[2]||a.r[1]>b.r[3]||b.r[1]>a.r[3])continue;
    for(let p=0;p<a.p.length;p++)for(let q=0;q<b.p.length;q++){const m=motes(a.p[p],b.p[q]);if(!m||!m.k.length)continue;const n=a.id+','+b.id+','+p+','+q,g=minne.get(n),L=[];
      for(const[x,y,d]of m.k){const c={a,b,nx:m.nx,ny:m.ny,ax:x-a.x,ay:y-a.y,bx:x-b.x,by:y-b.y,x,y,N:0,T:0};if(g)for(const o of g)if((o.x-x)**2+(o.y-y)**2<30){c.N=o.N;c.T=o.T;break}
        const{nx,ny}=c,im=a.im+b.im;c.mn=1/(im+a.ii*kr(c.ax,c.ay,nx,ny)**2+b.ii*kr(c.bx,c.by,nx,ny)**2);c.mt=1/(im+a.ii*kr(c.ax,c.ay,-ny,nx)**2+b.ii*kr(c.bx,c.by,-ny,nx)**2);
        const v=(b.vx-b.w*c.by-a.vx+a.w*c.ay)*nx+(b.vy+b.w*c.bx-a.vy-a.w*c.ax)*ny;c.mal=Math.min(260,Math.max(0,-d-.6)*.18/dt)+(v<-190?-v*.22:0);L.push(c);K.push(c)}nytt.set(n,L)}}
  minne=nytt;const dytt=(c,x,y)=>{const{a,b}=c;a.vx-=x*a.im;a.vy-=y*a.im;a.w-=kr(c.ax,c.ay,x,y)*a.ii;b.vx+=x*b.im;b.vy+=y*b.im;b.w+=kr(c.bx,c.by,x,y)*b.ii};
  for(const c of K)dytt(c,c.nx*c.N-c.ny*c.T,c.ny*c.N+c.nx*c.T);
  for(let r=0;r<10;r++){
    if(grep){const k=grep.k,c=Math.cos(k.v),s=Math.sin(k.v),x=grep.lx*c-grep.ly*s,y=grep.lx*s+grep.ly*c,m=k.im,i=k.ii;const mal=v=>Math.max(-2600,Math.min(2600,v*16));
      const dx=mal(grep.x-k.x-x)-(k.vx-k.w*y),dy=mal(grep.y-k.y-y)-(k.vy+k.w*x),a=m+i*y*y,b=-i*x*y,d=m+i*x*x,D=a*d-b*b,X=(d*dx-b*dy)/D*.5,Y=(a*dy-b*dx)/D*.5;k.vx+=X*m;k.vy+=Y*m;k.w+=kr(x,y,X,Y)*i}
    for(const c of K){const{a,b,nx,ny}=c;let vx=b.vx-b.w*c.by-a.vx+a.w*c.ay,vy=b.vy+b.w*c.bx-a.vy-a.w*c.ax;let T=c.T-(vy*nx-vx*ny)*c.mt;const g=.5*c.N;T=Math.max(-g,Math.min(g,T));let d=T-c.T;c.T=T;dytt(c,-ny*d,nx*d);
      vx=b.vx-b.w*c.by-a.vx+a.w*c.ay;vy=b.vy+b.w*c.bx-a.vy-a.w*c.ax;const N=Math.max(0,c.N+(c.mal-(vx*nx+vy*ny))*c.mn);d=N-c.N;c.N=N;dytt(c,nx*d,ny*d)}}
  let fart=0;for(const k of ting){k.x+=k.vx*dt;k.y+=k.vy*dt;k.v+=k.w*dt;if(!(Math.abs(k.x)<1e5&&k.y<H+400)){k.x=B/2;k.y=-150;k.vx=k.vy=k.w=0}verden(k);fart=Math.max(fart,Math.hypot(k.vx,k.vy)+Math.abs(k.w)*40)}
  ro=fart<16&&!grep?ro+dt:0}

/* ---------- haugen ---------- */
const typer=Object.keys(TING);let sekk=[];const tilf=(a,b)=>a+Math.random()*(b-a);
const trekk=()=>{if(!sekk.length)sekk=typer.map(t=>[Math.random(),t]).sort().map(t=>t[1]);return sekk.pop()};
function slipp(x,y,type=trekk()){const T=TING[type],s=S*tilf(.94,1.1),k=nyKropp(T.deler.map(d=>d.map(p=>[p[0]*s,p[1]*s])),x,y,tilf(-1.2,1.2),1);k.type=type;k.s=s;k.farge=T.farger[Math.random()*T.farger.length|0];k.w=tilf(-3,3);k.vx=tilf(-60,60);ting.push(k);vekk();return k}
function mal_(){B=topp.clientWidth;H=topp.clientHeight;S=forside?Math.max(.56,Math.min(1.2,.42+B/1500)):Math.max(.7,Math.min(1.25,.42+B/1750));malt=Math.min(2,devicePixelRatio||1);lerret.width=B*malt;lerret.height=H*malt;
  faste=[nyKropp([rek(-500,0,B+1000,400)],B/2,0,0,0),nyKropp([rek(-400,0,400,H+4000)],0,0,0,0),nyKropp([rek(0,0,400,H+4000)],0,0,0,0)];
  if(apen)faste[0].p=[],faste[0].r=[1e9,1e9,1e9,1e9];
  const sett=(k,x,y)=>{k.x=x;k.y=y;verden(k)};if(!apen)sett(faste[0],B/2,H+200);sett(faste[1],-200,H/2-1000);sett(faste[2],B+200,H/2-1000);for(const k of ting)k.x=Math.min(B-20,Math.max(20,k.x))}
function tegn(){g0.setTransform(malt,0,0,malt,0,0);g0.clearRect(0,0,B,H);for(const k of ting){const b=bildeAv(k.type,k.farge,Math.ceil(k.s*malt*10)/10),d=200*k.s;g0.save();g0.translate(k.x,k.y);g0.rotate(k.v);g0.translate(-k.ox,-k.oy);g0.drawImage(b,-d/2,-d/2,d,d);g0.restore()}}
let gar=false,for_=0,synlig=true,rest=0;
function vekk(){ro=0;if(!gar&&synlig){gar=true;for_=performance.now();requestAnimationFrame(ramme)}}
function ramme(t){rest+=Math.min(.04,(t-for_)/1000);for_=t;while(rest>1/120){steg(1/120);rest-=1/120}tegn();if(ro<.8&&synlig)requestAnimationFrame(ramme);else gar=false}

mal_();
const antall=forside?Math.round(Math.max(12,Math.min(42,B*H*.3/(8200*S*S)))):Math.round(Math.max(B<700?20:16,Math.min(31,B/46)));
const fyll=()=>{if(rolig.matches){for(let i=0;i<antall;i++)slipp(tilf(Math.min(60,B*.3),B-Math.min(60,B*.3)),H-120-i*95*S);gar=true;for(let i=0;i<900&&ro<.5;i++)steg(1/120);gar=false;for(const k of ting)k.vx=k.vy=k.w=0;tegn()}
else for(let i=0;i<antall;i++)slipp(tilf(Math.min(60,B*.3),B-Math.min(60,B*.3)),-90-i*62);};
fyll();
document.fonts&&document.fonts.ready.then(()=>{for(const n in lager)delete lager[n];tegn()});
let br=B,bh=H;addEventListener('resize',()=>{if(topp.clientWidth===br&&topp.clientHeight===bh)return;br=topp.clientWidth;bh=topp.clientHeight;mal_();vekk()});
new IntersectionObserver(e=>{synlig=e[0].isIntersecting;if(synlig)vekk()}).observe(lerret);

/* ---------- dra, kast, og et lite skilt til hver ting ---------- */
const sted=e=>{const r=lerret.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const treff=(x,y)=>{for(let i=ting.length-1;i>=0;i--)for(const d of ting[i].p)if(d.every((a,j)=>{const b=d[(j+1)%d.length];return kr(b[0]-a[0],b[1]-a[1],x-a[0],y-a[1])>=-3*Math.hypot(b[0]-a[0],b[1]-a[1])}))return ting[i]};
if(!forside)topp.addEventListener('touchstart',e=>{if(e.target===lerret&&treff(...sted(e.touches[0])))e.preventDefault()},{passive:false});
/* hver ting har flere replikker, og blir mer irritert for hver gang */
const sagt={},si=t=>{const l=TING[t].tekst,n=sagt[t]||0;skilt.textContent=l[n%l.length];sagt[t]=n+1};
lerret.addEventListener('pointerdown',e=>{if(forside&&e.pointerType!=='mouse')return;const[x,y]=sted(e),k=treff(x,y);if(!k)return;const c=Math.cos(-k.v),s=Math.sin(-k.v),dx=x-k.x,dy=y-k.y;grep={k,x,y,lx:dx*c-dy*s,ly:dx*s+dy*c};lerret.setPointerCapture(e.pointerId);lerret.style.cursor='grabbing';si(k.type);vekk()});
lerret.addEventListener('pointermove',e=>{const[x,y]=sted(e);if(grep){grep.x=Math.max(0,Math.min(B,x));grep.y=Math.min(H,y);vekk()}else if(e.pointerType==='mouse')lerret.style.cursor=treff(x,y)?'grab':''});
const los=()=>{grep=null;lerret.style.cursor='';vekk()};lerret.addEventListener('pointerup',los);lerret.addEventListener('pointercancel',los);lerret.addEventListener('lostpointercapture',los);
const MEST=Math.round(antall*1.35);
/* Mer støff: når det er fullt, mister siden tålmodigheten litt etter litt, helt til gulvet ryker og man må be om unnskyldning */
const alle=f=>{if(!rolig.matches)ting.forEach(f);vekk()};
const hopp=(a,b)=>()=>alle(k=>{k.vy-=tilf(a,b);k.w+=tilf(-5,5)}), dytt_=v=>()=>alle(k=>{k.vx+=v*tilf(.6,1.2);k.vy-=tilf(100,400)});
const tomt=()=>{grep=null;apen=true;tyngde=2100;mal_();if(rolig.matches){ting=[];tegn()}else alle(k=>{k.vy-=tilf(100,350)})};
const FASER=[
  ['Nå får du gi deg.','Mer støff',hopp(200,450)],
  ['Hallo? Det er fullt.','Mer støff',hopp(500,900)],
  ['Du hører dårlig, du.','Nei',dytt_(1500)],
  ['Det står «Nei» på knappen. Les den høyt.','NEI',dytt_(-1900)],
  ['Greit. Da snur vi på hele greia.','Slutt',()=>{if(rolig.matches)return;tyngde=-1500;alle(k=>{k.w+=tilf(-4,4)});setTimeout(()=>{tyngde=2100;vekk()},1000)}],
  ['På Osterøy har folk blitt kastet ut for mindre.','Ikke gjør det',hopp(900,1500)],
  ['Sånn. Nå får ingen støff.','Si unnskyld',tomt],
];
// etter unnskyldningen er lunta kort: én advarsel, og så er det STØPP for godt (til siden lastes på nytt). Bare anda får bli
const SISTE=[
  ['Tjommi. Vi har vært gjennom dette.','Våg deg',hopp(500,900)],
  ['Nå er det støpp. Skjønte du den?','STØPP',()=>{stengt=1;mer.classList.add('stopp');mer.setAttribute('aria-disabled','true');tomt();
    setTimeout(()=>{ting=[];apen=false;mal_();slipp(B*.55,rolig.matches?H-60:-90,'and');skilt.textContent='Anda får bli. Den er fra Osterøy.'},3600)}],
];
const STENGT=['Støpp betyr støpp.','Knappen er død. Du drepte den.','Ring og klag, da. Nummeret står øverst.'];
let fase=0,runde=0,las=0,stengt=0,bryter=0;
if(mer)mer.addEventListener('click',()=>{const na=performance.now();if(na<las)return;
  if(stengt){if(!apen)skilt.textContent=STENGT[(stengt++-1)%STENGT.length];return}
  // bryteren: unnskyldningen godtas, men før det blir mer lek, sendes man ned til det siden faktisk handler om. Haugen er tilbake når man kommer opp igjen
  if(apen&&!bryter){bryter=1;mer.textContent='Downtown';skilt.textContent='Null stress, tjommi. Kom, så viser vi deg Osterøy.';las=na+500;return}
  if(apen){const mal=document.getElementById('nettsider');las=na+1600;mal.tabIndex=-1;mal.focus({preventScroll:true});mal.scrollIntoView();
    setTimeout(()=>{apen=false;bryter=0;fase=0;runde++;ting=[];mal_();fyll();mer.textContent='Mer støff';skilt.textContent='Hallaien! Savnet du oss?'},1300);return}
  if(!fase&&ting.length<(runde?antall+2:MEST)){const k=slipp(tilf(B*.25,B*.85),-80);si(k.type);return}
  const[t,knapp,gjor]=(runde?SISTE:FASER)[fase++];skilt.textContent=t;mer.textContent=knapp;gjor();las=na+(apen?1500:tyngde<0?2000:450)});

})();


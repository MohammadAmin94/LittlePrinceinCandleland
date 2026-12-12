import {makeModels} from './models.js';
import {delta,radius,circumference} from './game.js';
const {sin,cos,PI}=Math, TAU=2*PI;
export const clamp=(a,b,c)=>Math.min(c,Math.max(a,b));
const smooth=t=>t*t*(3-2*t);
function random(seed=98){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function circle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function gradient(c,x,y,r,list){
 const g=c.createRadialGradient(x,y,0,x,y,r);for(const [v,col]of list)g.addColorStop(v,col);
 circle(c,x,y,r,g);
}
function star(c,x,y,s,col){
 c.save();c.translate(x,y);c.scale(s,s);
 c.fillStyle=col;c.beginPath();c.moveTo(0,-1);
 for(let i=0;i<4;i++){c.quadraticCurveTo(.075,-.09,.77,0);c.rotate(PI/2)}
 c.closePath();c.fill();c.restore();
}
function poly(c,points,color,line=0){
 c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.fill();
 if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke()}
}
const point=(a,r)=>[r*sin(a),-r*cos(a)];
function ground(){
 const b=document.createElement('canvas'),s=3072,rand=random();b.width=b.height=s;
 const c=b.getContext('2d');c.translate(s/2,s/2);c.scale(s/52,s/52);
 const pick=l=>l[Math.floor(rand()*l.length)];
 const shades=[
 ['#071c39','#0a2142','#081d3b','#0a2345','#082945'],
 ['#072b46','#0c3049','#062643','#092440','#0b2947'],
 ['#05374a','#04344b','#063148','#05304b','#07304c'],
 ['#02444c','#064753','#063c4f','#08524f','#053848'],
 ['#086751','#00725c','#036458','#065b59','#045352'],
 ['#178f57','#169853','#1c804f','#299849','#078562'],
 ['#48af38','#73c539','#a1d739','#98d83c','#5ec142'],
 ['#d3ed4b','#b8e63d','#9be841','#eff887','#aed744']];
 let prev=Array.from({length:160},()=>[0,0]);
 [7,14,18.3,21.7,23.1,24.13,24.71,24.96].forEach((r,layer)=>{
   const step=TAU/160;
   const ring=prev.map((_,i)=>point((i+(layer%2?.54:0)+rand()*.45)*step,r+(rand()-.5)*[2.2,2,1.51,1.14,.68,.45,.26,.12][layer]));
   for(let i=0;i<ring.length;i++){
     const j=(i+1)%ring.length, a=ring[i],d=ring[j],p=prev[i],q=prev[j];
     poly(c,[p,a,layer%2?q:d],pick(shades[layer]),.024);
     poly(c,[q,d,layer%2?a:p],pick(shades[layer]),.024);
   }
   prev=ring;
 });
 function blade(l,w,color){
   const b=(rand()-.5)*l*1.5;
   c.beginPath();c.moveTo(-w*.5,0);c.quadraticCurveTo(-w,-l*.5,b,-l);
   c.quadraticCurveTo(w,-l*.43,w*.55,0);c.closePath();c.fillStyle=color;c.fill();
 }
 for(let i=0;i<1420;i++){
   c.save();c.rotate(rand()*TAU);const r=rand();c.translate(0,-24.99+1.64*r*r);
   for(let j=0;j<4;j++)blade(.07+rand()*.23,.03+rand()*.117,pick(r<.46?shades[7]:r<.79?shades[6]:shades[5]));
   c.restore();
 }
 for(let i=0;i<156;i++){
   c.save();c.rotate(rand()*TAU);c.translate(0,-24.44+rand()*2.58);c.scale(.28+rand()*.68,.4+rand()*.52);
   if(i%4===0){
     poly(c,[[-.83,.21],[-.35,-.38],[.35,-.34],[.79,.15],[0,.44]],'#004a42');
     poly(c,[[-.65,.02],[-.36,-.58],[.18,-.71],[.57,-.16],[.09,.21]],'#21536a');
     poly(c,[[-.65,.02],[-.36,-.58],[.06,-.34],[.09,.21]],'#103452');
     poly(c,[[-.36,-.58],[.18,-.71],[.06,-.34]],'#71bd9b');
     poly(c,[[.06,-.34],[.18,-.71],[.57,-.16]],'#477895');
   }
   for(let j=0;j<8;j++){
    c.rotate((rand()-.5)*.49);blade(.26+rand()*.7,.104+rand()*.16,pick(['#008a58','#006759','#82c63e','#2f993b','#33ae61']));
   }
   c.restore();
 }
 for(let i=0;i<230;i++){
  c.save();c.rotate(rand()*TAU);c.translate(0,-24.83+rand()*1.75);let size=.6+rand()*.86;c.scale(size,size);
  c.fillStyle='#19944b';c.fillRect(-.013,-.27,.028,.28);c.translate(0,-.268);
  const col=pick(['#fff9b8','#ffce21','#ffaf15','#ffec41']);
  for(let j=0;j<5;j++){circle(c,0,-.062,.046,col);c.rotate(TAU/5)}
  circle(c,0,0,.045,'#ff912a');c.restore();
 }
 return b;
}
// A faceted hemisphere underneath the outer band of grass becomes visible on pullback.
function hemisphere(){
 const b=document.createElement('canvas'),s=1024,rand=random(97531);b.width=b.height=s;
 const c=b.getContext('2d');c.translate(s/2,s/2);c.scale(500,500);
 const n=33,nodes=[];
 for(let i=0;i<n;i++){
   let row=[];for(let j=0;j<n;j++)row.push([(i-16+(rand()-.5)*.81)/14,(j-16+(rand()-.5)*.81)/14]);nodes.push(row);
 }
 const col=(base,lum)=>'rgb('+base.map(k=>Math.floor(k*lum)).join(',')+')';
 function face(a,b,d){
   let x=(a[0]+b[0]+d[0])/3,y=(a[1]+b[1]+d[1])/3;
   const z=Math.sqrt(Math.max(0,1-x*x-y*y)),l=clamp(.27+.77*(.84*z-.46*y-.37*x)+.13*rand(),.22,1.26);
   const p=x+.1*sin(19*y+3*z)+.045*sin(31*x-13*y),q=y+.08*sin(25*x)+.036*cos(33*y+7*x);
   const land=sin(p*7+q*2+z)+.65*cos(q*9+z)+.7*sin(q*4-p*5.7)-.38*cos(p*17+q*8);
   const shallow=land>-.13 && land<.28;
   const base=land>1.3?[57,159,83]:land>.8?[35,165,104]:land>.28?[45,183,128]:shallow?[46,183,182]:land>-.45?[21,150,180]:land>-.86?[15,125,172]:[20,107,161];
   poly(c,[a,b,d],col(base,l),.003);
 }
 for(let i=0;i<n-1;i++)for(let j=0;j<n-1;j++){
   let a=nodes[i][j],b=nodes[i][j+1],d=nodes[i+1][j+1],e=nodes[i+1][j];
   if(rand()>.5){face(a,b,d);face(a,d,e)}else{face(b,d,e);face(b,e,a)}
 }
 const dark=c.createLinearGradient(-.62,-.85,.56,.89);
 dark.addColorStop(0,'#7effce57');dark.addColorStop(.55,'#0529641c');dark.addColorStop(1,'#02113bb4');
 c.fillStyle=dark;c.fillRect(-1,-1,2,2);
 for(let i=0;i<30;i++){
   let x=rand()*1.7-.85,y=rand()*1.82-.91;
   if(x*x+y*y>.87)continue;
   c.save();c.translate(x,y);c.rotate(-.25+x*y*.68);c.scale(.66+rand(),.7+rand()*.63);
   let count=3+rand()*6;
   for(let j=0;j<count;j++){
     let u=.047*j-.12,v=rand()*.069;
     poly(c,[[u-.064,v],[u-.039,v-.031],[u+.028,v-.037],[u+.086,v-.009],[u+.046,v+.015],[u-.02,v+.019]],y>.32?'#e4faff26':'#e9fff943');
   }
   c.restore()
 }
 const film=c.createRadialGradient(0,0,.68,0,0,1);
 film.addColorStop(0,'#000');film.addColorStop(.84,'#000');film.addColorStop(1,'#0000');
 c.globalCompositeOperation='destination-in';c.fillStyle=film;c.fillRect(-1.1,-1.1,2.2,2.2);
 return b;
}

function candle(c,time){
 c.save();c.translate(0,-1.23+sin(time*2.35)*.095);
 gradient(c,0,0,1.59,[[0,'#fffebbd4'],[.35,'#ffd74973'],[.7,'#ffe1612a'],[1,'#ffd17100']]);
 c.fillStyle='#fff7d1';c.fillRect(-.029,-.94,.058,1.88);
 c.fillStyle='#fffef5';c.fillRect(-.213,-.51,.425,1.027);
 poly(c,[[-.213,-.51],[.078,-.467],[.078,.555],[-.213,.498]],'#fffbe9');
 poly(c,[[.078,-.467],[.213,-.51],[.213,.499],[.078,.555]],'#ffebb9');
 poly(c,[[-.213,-.51],[-.089,-.551],[.213,-.51],[.078,-.467]],'white');
 poly(c,[[-.213,.11],[.078,-.3],[.078,.55],[-.213,.49]],'#fff4cf');
 for(let i=0;i<9;i++){
   let f=(time*.48+.367*i)%1;
   c.globalAlpha=sin(f*PI);star(c,cos(i*13.4)*.68,.78-1.6*f,i%3===0?.077:.039,'#fffed2');
 }
 c.restore()
}
function shadow(c,x,w){
 c.save();c.translate(x,-.01);c.scale(w,.125);
 gradient(c,0,0,1,[[0,'#122923cc'],[1,'#14352900']]);c.restore()
}
export class Stage{
 constructor(canvas,sky){
    this.canvas=canvas;this.c=canvas.getContext('2d');this.sky=sky;
    this.rand=random();this.clock=0;this.pop=[];this.endAt=-10;this.growth=new Map();
    this.stars=Array.from({length:125},(_,i)=>[this.rand(),this.rand(),this.rand(),i%11===0]);
    this.resize();
 }
 init(){
   if(!this.model){this.globe=ground();this.model=makeModels()}
   this.pop=[];this.endAt=-10;this.growth.clear();
 }
 resize(){
    this.w=this.canvas.clientWidth;this.h=this.canvas.clientHeight;
    this.dpr=Math.min(window.devicePixelRatio||1.25,2,2400/Math.max(1,this.w));
    this.canvas.width=this.w*this.dpr;this.canvas.height=this.h*this.dpr;
    this.c.setTransform(this.dpr,0,0,this.dpr,0,0);
 }
 notify(type,g){
   if(type==='start')this.init();
   if(type==='result'){
     this.growth.set(g.focus.id,this.clock);
     this.pop.push({p:g.focus.p,t:this.clock,n:g.result.points});
   }
   if(type==='bite')this.pop.push({p:g.pos,t:this.clock,n:-1});
   if(type==='end')this.endAt=this.clock;
 }
 frame(g,dt){
   const w=this.w,h=this.h,ctx=this.c,t=this.clock+=dt;
   if(!this.model || !w || !h)return;
   ctx.clearRect(0,0,w,h);
   const portrait=w/h<.9;
   const middle=portrait?(h<670?.222:.252):.5;
   const goodbye=g.mode==='end'?Math.max(0,t-this.endAt):-1;
   let end=goodbye>=0?smooth(clamp((goodbye-1.88)/1.2,0,1)):0;
   let scale=Math.min(h*.087,w*.132),cx=w*.5,cy=h*(portrait?.654:.696);
   const finalR=portrait?Math.min(w*.365,h*(h<670?.15:.17)):Math.min(w*.197,h*.352);
   // Keep the wave large for a moment before pulling back to the full planet.
   if(goodbye>=0){
     const close=smooth(clamp(goodbye/.53,0,1));
     scale*=1+close*(portrait?.38:.31);
     cy+=h*.035*close;
   }
   cx+=(w*(portrait?.5:.737)-cx)*end;
   cy+=(middle*h-finalR-cy)*end;
   scale+=(finalR/radius-scale)*end;
   this.effects(ctx,t,w,h,cy);
   this.paintPlanet(ctx,g,cx,cy,scale,t,end,goodbye);
   if(goodbye<0)this.radar(ctx,g,w,h);
 }
 effects(c,t,w,h,y){
   c.save();
   for(const [x,a,k,cross]of this.stars){
     c.globalAlpha=.54+.39*sin(t*(1+k)+6*x);
     if(cross)star(c,x*w,a*h*.61,(3+4*k),'#ffdf84');
     else circle(c,x*w,a*h*.63,.5+k,'#fffae5')
   }
   const f=t%8;
   if(f<1.6){c.globalAlpha=sin(f/1.6*PI);let x=w*(.86-.35*f),z=h*(.12+.19*f);let grad=c.createLinearGradient(x,z,x+w*.14,z-h*.076);grad.addColorStop(0,'#ffe5a7');grad.addColorStop(1,'#ffb74700');poly(c,[[x-3,z+2],[x+w*.14,z-h*.076],[x,z-2]],grad);star(c,x,z,4,'#ffdd8a')}
   for(const [x,a,k]of this.stars.slice(0,43)){
     c.globalAlpha=.42+.39*sin(t*(2+k)+a*47);
     let xx=x*w+sin(t+k*4)*10,yy=y+h*(.12-.33*((a+t*.08)%1));
     circle(c,xx,yy,1+k*1.14,'#fff7aa');
   }
   c.restore();
 }
 paintPlanet(c,g,cx,cy,scale,t,end=0,goodbye=-1){
   const r=radius,zoom=1+end*1.14;
   c.save();c.translate(cx,cy+r*scale);c.scale(scale,scale);
   const glow=c.createRadialGradient(0,0,r*.98,0,0,r+3.1);
   glow.addColorStop(0,'#fff59282');glow.addColorStop(.33,'#ffe7723a');glow.addColorStop(1,'#f8ff4600');
   circle(c,0,0,r+3.1,glow);
   c.save();c.rotate(-g.pos/r);
   c.drawImage(this.globe,-26,-26,52,52);
   if(end>0){
     this.ball??=hemisphere();
     c.globalAlpha=end;c.drawImage(this.ball,-24.94,-24.94,49.88,49.88);
   }
   c.restore();
   for(const item of g.items){
      const a=delta(item.p,g.pos)/r;
      if(!end && Math.abs(a)>1.4)continue;
      c.save();c.rotate(a);c.translate(0,-r);c.scale(zoom,zoom);
      shadow(c,0,item.kind==='white'?.54:.83);
      if(item.kind==='white')candle(c,t+item.phase);
      else {
        const good=item.kind==='green', u=clamp((t-(this.growth.get(item.id)??-10))/.86,0,1);
        const growth=1-(1-u)**3*cos(6.6*u);
        if(u<.61){
          c.save();c.globalAlpha=1-u/.61;candle(c,t+item.phase);c.globalCompositeOperation='source-atop';c.fillStyle=good?'#29f373a1':'#ff2037a1';c.fillRect(-.22,-1.87,.44,1.24);c.restore();
        }
        let attack=!good&&g.clock-item.bit<.38;
        c.save();c.scale(.001+growth,.001+growth);
        if(!good&&a<0)c.scale(-1,1);
        if(attack)c.rotate(-.43);
        gradient(c,0,-1.42,1.6,[[0,good?'#acff718f':'#ff512977'],[1,'#ffcf5000']]);
        this.model(c,item.kind,t+item.phase,0,false,attack);
        c.restore();
        if(good&&u===1)star(c,.55,-1.73+.1*sin(t*3),.06+.04*cos(t*4),'#edffad');
      }
      c.restore()
   }
   c.save();c.translate(0,-r);c.scale(zoom,zoom);shadow(c,-.09,.9);
   if(goodbye<0&&g.immune>0&&cos(t*20)<0)c.globalAlpha=.62;
   c.scale(g.facing,1);this.model(c,'prince',t,g.walk,Math.abs(g.speed)>.18,false,goodbye);
   c.restore();
   this.pop=this.pop.filter(p=>t-p.t<1.51);
   if(!end)for(const p of this.pop){
      const u=(t-p.t)/1.51;
      c.save();c.rotate(delta(p.p,g.pos)/r);c.translate(0,-r);c.globalAlpha=1-u*u;
      for(let j=0;j<15;j++){
        const a=j*2.4,rnd=1.2+(j*.435)%1;
        star(c,rnd*cos(a)*u,-1.4+(sin(a)*2.8-2.1)*u+1.4*u*u,.094+.06*sin(j),p.n>0?'#fff39b':'#ff9383')
      }
      c.fillStyle=p.n>0?'#ffed79':'#ffb0ac';c.strokeStyle='#051e46';c.lineWidth=.09;
      c.font='900 .57px Vazir';c.textAlign='center';c.direction='ltr';
      let s=(p.n>0?'+':'−')+Math.abs(p.n).toLocaleString('fa');
      c.strokeText(s,0,-2.36-u);c.fillText(s,0,-2.36-u);c.restore();
   }
   c.restore()
 }
 radar(c,g,w,h){
    const l=Math.min(w*.44,355);
    c.save();c.translate(w/2,h-Math.max(49,Math.min(83,h*.079)));
    c.lineCap='round';c.lineWidth=2;c.strokeStyle='#e2f1ff66';c.beginPath();c.moveTo(-l/2,0);c.lineTo(l/2,0);c.stroke();
    for(let item of g.items){
      const x=delta(item.p,g.pos)*l/circumference;
      c.fillStyle=item.kind==='white'?'#fffee6':item.kind==='green'?'#74ff79':'#ff655f';
      c.fillRect(x-1.7,-4,3.4,8)
    }
    star(c,0,-5,10,'#ffc635');circle(c,0,-5,2.4,'#fffa84');
    c.restore()
 }
 card(g,high){
    let el=document.createElement('canvas');el.width=1080;el.height=1350;
    let c=el.getContext('2d');
    c.fillStyle='#071634';c.fillRect(0,0,1080,1350);
    if(this.sky.naturalWidth)c.drawImage(this.sky,-65,0,1200,938);
    const shade=c.createLinearGradient(0,490,0,935);
    shade.addColorStop(0,'#07163400');shade.addColorStop(1,'#071634');c.fillStyle=shade;c.fillRect(0,490,1080,650);
    this.effects(c,this.clock,1080,920,480);
    this.paintPlanet(c,g,540,303,272/radius,this.clock,1,1.33);
    const fa=i=>i.toLocaleString('fa-IR');
    const line=(y,str,size,color='#fff4d1',headline=false,x=540)=>{
      c.font=headline?size+'px Lalezar':'800 '+size+'px Vazir';c.direction='rtl';c.textAlign='center';c.fillStyle=color;c.fillText(str,x,y)
    };
    line(98,'شازده کوچولو در سرزمین کندل‌ها',57,'#ffdc7f',true);
    line(957,g.rank,g.rank.length>24?58:75,'#ffdb68',true);
    line(1056,fa(g.coins)+' سکه',63,'#ffffff');
    line(1152,'گیاه اهلی  '+fa(g.good),35,'#90ffb2',false,861);
    line(1152,'گیاه وحشی  '+fa(g.bad),35,'#ffafa1',false,540);
    line(1152,'دقت  '+fa(g.accuracy)+'٪',35,'#ffffff',false,203);
    line(1265,'بهترین رکورد من  '+fa(high)+' سکه',38,'#ffdb68');
    return el;
 }
}

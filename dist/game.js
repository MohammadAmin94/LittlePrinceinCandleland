import {bank} from './questions.js';
export const circumference = 156;
export const radius = circumference/(2*Math.PI);
export const wrap = p=> ((p%circumference)+circumference)%circumference;
export const delta = (a,b)=>wrap(a-b+circumference/2)-circumference/2;
export const distance = (a,b)=>Math.abs(delta(a,b));
export const rules = Object.freeze({initial:10,seconds:60,speed:4.9,question:10,positive:3,wrong:-2,missed:-1,bite:-1,white:10});
function shuffle(a,rng){
  const b=a.slice();
  for(let i=b.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[b[j],b[i]]=[b[i],b[j]]}
  return b;
}
export class Game {
  constructor(rng=Math.random,notify=()=>{}){
    this.rng=rng;this.emit=notify;this.mode='home';this.items=[];this.pos=0;this.speed=0;this.facing=1;this.walk=0;
  }
  start(){
    Object.assign(this,{mode:'play',coins:rules.initial,time:rules.seconds,clock:0,walk:0,speed:0,facing:1,
      pos:0,deck:[],q:null,qtime:0,result:null,good:0,bad:0,bites:0,immune:0,items:[],focus:null,rest:0,reason:null});
    for(const dir of [-1,1]){
      this.plantWhite(dir*(2.81+this.rng()*.49));
      for(let j=1;j<5;j++)this.plantWhite(dir*((j+.5)*circumference/10+(this.rng()-.5)*8));
    }
    this.emit('start');
  }
  plantWhite(x){
    this.items.push({p:wrap(x),kind:'white',id:this.items.length,phase:this.rng()*6.28,armed:false,born:-10,bit:-10});
  }
  respawn(){
    // Prefer gaps in sparse stretches, at a distance from the player. Planted angles never change.
    const all=this.items.map(i=>i.p).sort((a,b)=>a-b);
    const open=this.items.filter(i=>i.kind==='white');
    let best=-Infinity, candidate;
    for(let i=0;i<all.length;i++){
      const lo=all[i],hi=all[i+1]??all[0]+circumference,space=hi-lo;
      const p=wrap((lo+hi)/2+(this.rng()-.5)*.24*Math.max(0,space-5.8));
      const nearest=Math.min(...open.map(c=>distance(c.p,p)));
      const value= Math.min(distance(lo,p),distance(hi,p))<2.6 ? space-300 :
          Math.min(nearest,20)+this.rng()*9+Math.min(space,14)*.3;
      const score=value-(distance(this.pos,p)<13?1000:0);
      if(score>best){best=score;candidate=p}
    }
    this.plantWhite(candidate);
  }
  draw(){
    if(!this.deck.length){
      this.deck=shuffle(bank,this.rng);
      if(this.deck.at(-1)===this.last)[this.deck[0],this.deck[20]]=[this.deck[20],this.deck[0]];
    }
    const row=this.last=this.deck.pop();
    return {...row,options:shuffle(row.options,this.rng)};
  }
  ask(item){
    this.focus=item;this.q=this.draw();this.qtime=rules.question;
    this.mode='quiz';this.speed=0;this.emit('question');
  }
  answer(index){
    if(this.mode!=='quiz'||(![0,1,2,null].includes(index)))return;
    const correct=this.q.options[index]===this.q.answer;
    const points=correct?rules.positive:index===null?rules.missed:rules.wrong;
    this.coins+=points;
    if(correct)this.good++;else this.bad++;
    Object.assign(this.focus,{kind:correct?'green':'red',born:this.clock,armed:false});
    this.result={correct,timeout:index===null,points,index};
    this.respawn();
    this.mode='feedback';this.rest=3.8;
    this.emit('result');
    if(this.coins<0)this.finish('empty');
  }
  resumeWalk(){
    if(this.mode!=='feedback')return;
    this.mode='play';this.focus=null;this.emit('walk');
  }
  finish(reason){
    this.mode='end';this.speed=0;this.reason=reason;this.emit('end');
  }
  tick(dt,dir){
    if(this.mode==='quiz'){
      this.qtime=Math.max(0,this.qtime-dt);
      if(this.qtime<=1e-8)this.answer(null);
      return;
    }
    if(this.mode==='feedback'){
      this.rest-=dt;if(this.rest<=0)this.resumeWalk();
      return;
    }
    if(this.mode!=='play')return;
    // Substeps keep contact detection independent of the screen refresh rate.
    while(dt>1e-9 && this.mode==='play'){
      const h=Math.min(.0125,dt,this.time);dt-=h;
      this.time=Math.max(0,this.time-h);this.clock+=h;
      if(this.time<1e-8){this.time=0;this.finish('time');break}
      this.speed+=(dir*rules.speed-this.speed)*(1-Math.exp(-h*(dir?32:48)));
      if(Math.abs(this.speed)<.002)this.speed=0;
      if(dir)this.facing=Math.sign(dir);
      this.pos=wrap(this.pos+this.speed*h);
      this.walk+=Math.abs(this.speed)*h*3.25;
      this.immune=Math.max(0,this.immune-h);
      for(const item of this.items){
        const d=distance(item.p,this.pos);
        if(item.kind==='red'){
          if(d>2.25)item.armed=true;
          if(item.armed && d<=1.28){
            item.armed=false;
            if(this.immune>0)continue;
            this.coins+=rules.bite;this.immune=2.5;item.bit=this.clock;this.bites++;
            this.emit('bite');
            if(this.coins<0){this.finish('empty');break}
          }
        }else if(item.kind==='white' && d<=1.34){this.ask(item);break}
      }
    }
  }
  get accuracy(){return Math.round(this.good*100/Math.max(1,this.good+this.bad))}
  get rank(){
    return this.coins>=64?'فرمانروای سیارهٔ سبز':this.coins>=50?'رام‌کنندهٔ خرس‌ها':this.coins>=35?'باغبان بازار':
      this.coins>=22?'کندل‌هاتو اهلی کن تا بیشتر سود کنی!':this.coins>=13?'شاگرد بازار':'مسافر تازه‌کار';
  }
}

import assert from 'node:assert/strict';
import {bank} from './dist/questions.js';
import {Game,rules,delta,circumference,distance} from './dist/game.js';
const counts=Object.groupBy(bank,b=>b.sector);
assert.equal(Object.keys(counts).length,7);
Object.values(counts).forEach(s=>assert.equal(s.length,3));
for(const q of bank)assert.equal(new Set(q.options).size,3);
const x=new Game();x.start();
assert.equal(x.coins,10);assert.equal(x.time,60);
assert.equal(rules.speed,2*2.45);
const trial=new Game(()=>.5);trial.start();
trial.tick(.29,1);assert.ok(Math.abs(trial.speed-4.9)<.001);assert.equal(trial.mode,'play');
trial.tick(.1,1);assert.equal(trial.mode,'quiz');
for(const n of [22,26,34]){trial.coins=n;assert.equal(trial.rank,'کندل‌هاتو اهلی کن تا بیشتر سود کنی!')}
const white=()=>x.items.filter(i=>i.kind==='white');
assert.equal(white().length,10);
x.tick(3,1);assert.equal(x.mode,'quiz');
const t=x.time,p=x.focus.p;
x.tick(9.999,0);assert.equal(x.mode,'quiz');assert.equal(x.time,t);
x.tick(.001,0);assert.equal(x.mode,'feedback');assert.equal(x.time,t);assert.equal(x.coins,9);
assert.equal(x.focus.kind,'red');assert.equal(x.focus.armed,false);
x.resumeWalk();x.tick(.735,1);assert.equal(x.coins,9);
assert.equal(x.items.find(i=>i.p===p).armed,false);
x.tick(.295,1);assert.equal(x.coins,9);
x.tick(.9,-1);assert.equal(x.coins,8);assert.equal(x.bites,1);
x.tick(.5,0);assert.equal(x.coins,8);
x.start();x.tick(58,0);assert.equal(x.mode,'play');x.tick(2,0);assert.equal(x.mode,'end');assert.equal(x.reason,'time');
x.start();const seen=new Set(), planted=[],right=()=>x.q.options.indexOf(x.q.answer);
for(let i=0;i<22;i++){
  const plant=white()[0];x.ask(plant);if(i<21)seen.add(x.q.text);
  x.answer(right());assert.equal(x.coins,10+3*(i+1));assert.equal(white().length,10);
  assert.equal(plant.kind,'green');planted.push([plant,plant.p]);x.resumeWalk()
}
assert.equal(seen.size,21);
planted.forEach(([a,p])=>assert.equal(a.p,p));
x.start();
for(let i=0;i<6;i++){
  assert.equal(x.mode,'play');x.ask(white()[0]);x.answer((right()+1)%3);x.resumeWalk();assert.equal(x.coins,10-2*(i+1))
}
assert.equal(x.mode,'end');assert.equal(x.reason,'empty');
assert(Math.abs(delta(.1,circumference-.1)-.2)<.00001);
let min=Infinity, played=[];
for(let seed=1;seed<201;seed++){
  let s=seed;
  const g=new Game(()=>((s=s*16807%2147483647)/2147483647));
  g.start();
  for(let i=0;i<2000&&g.mode!=='end';i++){
    g.tick(.1,(seed%2)*2-1);
    if(g.mode==='quiz'){
      g.answer(g.q.options.indexOf(g.q.answer));g.resumeWalk();
      assert.equal(g.items.filter(i=>i.kind==='white').length,10);
    }
  }
  assert.equal(g.reason,'time');
  played.push(g.good);
  for(const a of g.items)for(const b of g.items)if(a!==b)min=Math.min(min,distance(a.p,b.p))
}
console.log('Rules OK. 200 runs, continual movement, answered:',Math.min(...played),Math.max(...played),'min separation',min);
import {readFileSync,existsSync} from "node:fs";
const markup=readFileSync('dist/index.html','utf8'),js=readFileSync('dist/app.js','utf8');
const ids=Array.from(markup.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for (const [,file] of markup.matchAll(/(?:srcset|href|src)="([^"]+)"/g)){
  assert(file.startsWith('#')?ids.includes(file.slice(1)):existsSync('dist/'+file),file);
}
for (const [,id] of js.matchAll(/(?:\$|set|show|icon)\('([a-zA-Z]+)'/g))assert(ids.includes(id),id);
console.log('Verified unique controls, icons and all links.');

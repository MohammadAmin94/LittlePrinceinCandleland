import {Game} from './game.js';
import {Stage,clamp} from './scene.js';
const $=id=>document.getElementById(id);
const show=(id,on=true)=>$(id).hidden=!on;
const set=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
const icon=(id,name)=>$(id).querySelector('use').setAttribute('href','#'+name);
const fa=(num)=>String(num).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]);
const pad=n=>fa(String(n).padStart(2,'0'));
const title=document.title;
function read(key){try{return localStorage.getItem('candleland-'+key)}catch{return null}}
function save(key,v){try{localStorage.setItem('candleland-'+key,v)}catch{}}
let best=Number(read('best'))||0;
set('best',fa(best));
let messageTimeout;
function toast(message){
 set('toast',message);show('toast');
 clearTimeout(messageTimeout);messageTimeout=setTimeout(()=>show('toast',false),3000);
}
const scene=new Stage($('world'),$('sky'));
let sound=read('audio')!=='0',audio,main,loop,noteNo=0;
function tone(freq,delay,len,level=.075,wave='sine'){
 if(!sound||!audio)return;
 const t=audio.currentTime+delay,voice=audio.createOscillator(),gain=audio.createGain();
 voice.type=wave;voice.frequency.setValueAtTime(freq,t);gain.gain.setValueAtTime(.0001,t);
 gain.gain.exponentialRampToValueAtTime(level,t+.018);
 gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 voice.connect(gain);gain.connect(main);voice.start(t);voice.stop(t+len+.01);
}
function notes(...list){list.forEach((v,i)=>tone(v,i*.111,.62))}
function music(){
 if(!sound||document.hidden||!$('menu').hidden||!$('manual').hidden||game.mode==='home')return;
 const arp=[[293.66,440,587.33,659.26,880,739.99,659.26,440],[246.94,369.99,493.88,587.33,739.99,587.33,493.88,369.99],[196,293.66,392,440,587.33,493.88,440,293.66],[220,329.63,440,493.88,659.26,587.33,493.88,329.63]];
 let n=noteNo++%32,bar=arp[n>>3];
 if(n%8===0)tone(bar[0]*.5,0,4,.038);
 if(n%8!==7)tone(bar[n%8],0,1.9,game.mode==='quiz'?.017:.031);
}
function unlock(){
 if(!sound)return;
 try{
 if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   main=audio.createGain();main.gain.value=.6;main.connect(audio.destination);
   loop=setInterval(music,620);
 }else if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{sound=false;speaker()}
}
function speaker(){
 icon('sound',sound?'speaker':'muted');$('sound').setAttribute('aria-pressed',String(sound));
 $('sound').title=sound?'قطع صدا':'پخش صدا';
 if(main)main.gain.setTargetAtTime(sound?.6:0,audio.currentTime,.015)
}
speaker();
$('sound').onclick=()=>{
 sound=!sound;save('audio',sound?'1':'0');unlock();speaker();if(sound)notes(523,783);
}
const allowFS=document.fullscreenEnabled||document.webkitFullscreenEnabled;
show('fullscreen',!!allowFS);
$('fullscreen').onclick=async()=>{
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{let el=document.documentElement;await(el.requestFullscreen||el.webkitRequestFullscreen).call(el)}
 }catch{toast('این مرورگر اجازهٔ نمایش تمام‌صفحه نمی‌دهد.')}
};
document.addEventListener('fullscreenchange',()=>icon('fullscreen',document.fullscreenElement?'shrink':'expand'));
const particleBox=$('stars');
for(let i=0;i<99;i++){
 const star=document.createElement('i'),dust=i>=68;
 star.className=dust?'dust':i%9?'':'cross';
 const size=(dust?1.9:i%9?1:6)+Math.random()*(i%9?1.6:5);
 star.style.cssText='width:'+size+'px;height:'+size+'px;left:'+Math.random()*100+'%;top:'+(dust?68+Math.random()*16:Math.random()*60)+'%;animation-delay:-'+Math.random()*5+'s;animation-duration:'+(Math.random()*2.2+2.6)+'s';
 particleBox.append(star);
}
const game=new Game(Math.random,handle);
let currentKeys=new Set(),moveTouch=0,axis=0,drag=null,stopped=false,help=false,shownHint=false;
let last=performance.now(),questionAt=0;
const leftCodes=['ArrowLeft','KeyA'],rightCodes=['ArrowRight','KeyD'];
function clearMove(){
 currentKeys.clear();moveTouch=axis=0;drag=null;show('joystick',false);highlight(0)
}
function highlight(d){
 $('left').classList.toggle('on',d<0);$('right').classList.toggle('on',d>0)
}
function direction(){
 const left=leftCodes.some(key=>currentKeys.has(key)),right=rightCodes.some(key=>currentKeys.has(key));
 return moveTouch||axis||(Number(right)-Number(left));
}
function sync(){
 const home=game.mode==='home',play=game.mode==='play',quiz=game.mode==='quiz',end=game.mode==='end',feedback=game.mode==='feedback';
 show('record',home);show('cover',home);show('hud',!home&&!end);
 show('leftTools',!end);show('pauseBtn',!home&&!end);
 show('fullscreen',home&&!!allowFS);
 show('controls',play);show('hint',play&&!shownHint);
 show('quizPanel',quiz);show('response',feedback);
 show('finish',end&&scene.clock-scene.endAt>=2.64);show('menu',stopped&&!help);show('manual',help);
 $('timer').classList.toggle('held',!play);icon('timer',play?'clock':'pause');
 $('cover').inert=help;$('leftTools').inert=help||stopped;
 $('quizPanel').inert=stopped;$('response').inert=stopped;
 $('hud').inert=stopped;
 if(!home)updateHud()
}
function updateHud(){
 const s=Math.ceil(game.time);
 set('time',pad(Math.floor(s/60))+':'+pad(s%60));
 $('timer').classList.toggle('low',s<=15);
 set('coins',fa(game.coins));
 if(game.mode==='quiz'){
   let n=Math.max(0,game.qtime);
   $('progress').style.transform='scaleX('+(n/10)+')';
   $('progress').style.background=n<=3?'#ff785f':'#ffd25c';
   set('qnum',fa(Math.ceil(n))+' ثانیه');
 }
}
function handle(event){
 scene.notify(event,game);
 switch(event){
 case 'start':notes(392,493.88,587,784);break;
 case 'question':
   clearMove();notes(659,987);
   set('category',game.q.sector);set('question',game.q.text);
   $('answers').replaceChildren();questionAt=performance.now();
   game.q.options.forEach((a,i)=>{
      const option=document.createElement('button');option.className='choice';
      const n=document.createElement('b'),label=document.createElement('span');
      n.textContent=fa(i+1);label.textContent=a;option.append(n,label);
      option.onclick=()=>respond(i);$('answers').append(option);
   });
   break;
 case 'result':{
   const {correct,timeout,points}=game.result;
   if(correct)notes(523,659,784,1046);else notes(293,220,146);
   $('response').classList.toggle('bad',!correct);
   set('verdict',correct?'گیاه اهلی شکفت!':timeout?'فرصت تمام شد':'گیاه وحشی رویید!');
   set('score',(points>0?'+':'−')+fa(Math.abs(points))+' سکه');
   set('explain',(correct?'':'پاسخ درست «'+game.q.answer+'» است. ')+game.q.detail);
   pulse('wallet');break;
 }
 case 'bite':
   tone(144,0,.24,.125,'triangle');tone(87,.105,.32,.13,'triangle');
   $('alarm').animate([{opacity:1},{opacity:0}],{duration:570});pulse('wallet');break;
 case 'end':{
   clearMove();
   const isBest=game.coins>best;
   best=Math.max(best,game.coins);save('best',best);set('best',fa(best));
   if(game.reason==='empty')notes(329,293,220,164);else notes(523,659,784,1046,1174,1318);
   set('why',game.reason==='empty'?'موجودی به زیر صفر رسید':'یک دقیقه تمام شد');
   set('rank',game.rank);$('rank').classList.toggle('long',game.rank.length>24);set('total',fa(game.coins));set('roses',fa(game.good));set('reds',fa(game.bad));
   set('accuracy',fa(game.accuracy)+'٪');set('high',(isBest?'رکورد تازه‌ات':'بهترین رکوردت')+'  '+fa(best)+' سکه');
   break;
 }
 }
 sync()
}
function pulse(id){$(id).animate?.([{scale:1},{scale:1.16},{scale:1}],{duration:440})}
function begin(){
 resetCard();unlock();clearMove();help=stopped=false;shownHint=false;show('toast',false);
 game.start();last=performance.now();scene.frame(game,0)
}
function home(){
 resetCard();clearMove();help=stopped=false;game.mode='home';show('toast',false);sync()
}
function pause(){
 if(stopped||game.mode==='home'||game.mode==='end'||help)return;
 stopped=true;clearMove();sync();
}
function resume(){
 stopped=false;help=false;last=performance.now();sync();
}
function guide(){help=true;clearMove();sync();$('manual').querySelector('.panel').scrollTop=0}
function closeGuide(){help=false;sync()}
function respond(i){
 if(stopped||game.mode!=='quiz'||performance.now()-questionAt<115)return;
 advance(performance.now());
 if(game.mode==='quiz')game.answer(i)
}
function walk(){if(!stopped)game.resumeWalk()}
for(const [id,fn] of Object.entries({start:begin,how:guide,closeGuide,understood:closeGuide,pauseBtn:pause,resume,review:guide,restart:begin,quit:home,go:walk,home,again:begin})){
 $(id).onclick=()=>{$(id).blur();fn()}
}
$('manual').addEventListener('click',e=>{if(e.target===$('manual'))closeGuide()});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;
 if(!$('cardPanel').hidden){
   if(k==='Escape')closeCard();
   return;
 }
 if(e.target.closest('a'))return;
 if(k==='Escape'||k==='KeyP'){
   if(e.repeat)return;
   if(help)closeGuide();else if(stopped)resume();else pause();return
 }
 if((k==='Space'||k==='Enter')&&e.target.tagName!=='BUTTON'){
   e.preventDefault();if(e.repeat)return;
   if(help)closeGuide();else if(stopped)resume();else if(game.mode==='home')begin();else if(game.mode==='feedback')walk();
 }
 if(help||stopped)return;
 if(game.mode==='quiz'&&!e.repeat){
   const key=/^(?:Digit|Numpad)([123])$/.exec(k);if(key)respond(Number(key[1])-1);
 }
 if(leftCodes.includes(k)||rightCodes.includes(k)){
   e.preventDefault();
   if(game.mode==='feedback'&&!e.repeat&&game.rest<3)walk();
   if(game.mode==='play')currentKeys.add(k);
 }
});
window.addEventListener('keyup',e=>currentKeys.delete(e.code));
for(const [id,val] of [['left',-1],['right',1]]){
 let btn=$(id);
 btn.onpointerdown=e=>{
   if(game.mode!=='play'||stopped)return;
   e.preventDefault();btn.setPointerCapture(e.pointerId);moveTouch=val
 };
 btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=()=>{if(moveTouch===val)moveTouch=0};
 btn.onclick=e=>{if(e.detail===0){moveTouch=val;setTimeout(()=>{if(moveTouch===val)moveTouch=0},320)}};
}
$('world').onpointerdown=e=>{
 if(game.mode!=='play'||stopped)return;
 drag={id:e.pointerId,x:e.clientX};
 $('world').setPointerCapture(e.pointerId);
 Object.assign($('joystick').style,{left:e.clientX+'px',top:e.clientY+'px'});
 $('joystick').firstElementChild.style.transform='none';show('joystick')
}
$('world').onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let v=clamp(e.clientX-drag.x,-27,27);
 $('joystick').firstElementChild.style.transform='translateX('+v+'px)';
 axis=Math.abs(v)>4?Math.sign(v):0
};
$('world').onlostpointercapture=$('world').onpointerup=$('world').onpointercancel=()=>{drag=null;axis=0;show('joystick',false)};
window.addEventListener('resize',()=>scene.resize());
window.addEventListener('blur',()=>{clearMove();if(game.mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){pause();audio?.suspend().catch(()=>{})}
 else{last=performance.now();if(sound)audio?.resume().catch(()=>{})}
});
// Render once while the camera pulls back. Browser sharing and download calls
// must be made from the user's click, without waiting on fonts or image encoding.
let record=null, previousButton=null;
const canShare=()=>typeof navigator.share==='function';
function resetCard(){
 if(record?.url?.startsWith('blob:')){
    const old=record.url;
    setTimeout(()=>URL.revokeObjectURL(old),30000);
 }
 record=null;previousButton=null;
 $('preview').removeAttribute('src');$('preview').hidden=false;
 $('pic').querySelector('canvas')?.remove();
 for(const id of ['save','getPng'])$(id).removeAttribute('href');
 $('caption').value='';show('cardPanel',false);$('finish').inert=false;
}
function prepareCard(){
 const name='Candleland-'+game.coins+'.png';
 const caption='در بازی «'+title+'» در یک دقیقه '+fa(game.coins)+' سکه گرفتم و '+fa(game.good)+' کندل رو اهلی کردم. تو چند تا می‌تونی اهلی کنی؟';
 const entry=record={name,caption,file:null,blob:null,url:null};
 $('caption').value=caption;
 try{
    const art=scene.card(game,best);
    entry.art=art;
    const url=art.toDataURL('image/png');
    if(!url.startsWith('data:image/png'))throw Error('PNG unavailable');
    entry.url=url;
    for(const id of ['save','getPng']){
      $(id).href=url;$(id).download=name;
    }
    $('preview').src=url;
    // Keep an encoded file ready for native share sheets and clipboard actions.
    const binary=atob(url.slice(url.indexOf(',')+1));
    const bytes=new Uint8Array(binary.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
    entry.blob=new Blob([bytes],{type:'image/png'});
    if(typeof File==='function')entry.file=new File([entry.blob],name,{type:'image/png'});
    if(URL.createObjectURL){
       entry.url=URL.createObjectURL(entry.blob);
       $('save').href=$('getPng').href=entry.url;
    }
 }catch{
    if(!entry.url)useCanvasPreview();
 }
}
function useCanvasPreview(){
 if(!record?.art)return;
 show('preview',false);
 $('pic').replaceChildren($('preview'),record.art);
}
$('preview').onerror=()=>{
 if(!record)return;
 if(record.url?.startsWith('blob:')&&$('preview').src!==record.url)$('preview').src=record.url;
 else useCanvasPreview();
};
const advice='اگر دانلود شروع نشد، روی تصویر راست‌کلیک کن یا در موبایل انگشتت را روی آن نگه دار و ذخیرهٔ تصویر را بزن.';
function openCard(mode,note){
 if(!record)return;
 previousButton=mode==='save'?'save':'share';
 const sharing=mode==='share'||!record.url;
 set('cardTitle',sharing?'اشتراک‌گذاری رکورد':'کارت رکورد');
 set('cardNote',note||(sharing?'تصویر یا متن رکوردت رو کپی کن و برای دوستانت بفرست.':advice));
 show('caption',sharing);show('copyText',sharing);
 show('native',canShare()&&!!record.file);
 show('copyPic',!!(record.blob&&window.ClipboardItem&&navigator.clipboard?.write));
 show('getPng',!!record.url);
 show('cardPanel');$('finish').inert=true;
 $('cardPanel').querySelector('.panel').scrollTop=0;
 $('closeCard').focus({preventScroll:true});
}
function closeCard(){
 $('finish').inert=false;show('cardPanel',false);
 if(previousButton)$(previousButton).focus({preventScroll:true})
}
$('closeCard').onclick=closeCard;
$('cardPanel').onclick=e=>{if(e.target===$('cardPanel'))closeCard()};
$('save').onclick=e=>{
 if(!record?.url)e.preventDefault();
 // Leave the native anchor action intact even in browsers that ignore synthetic clicks.
 setTimeout(()=>{if(record)openCard('save',record.url?advice:'تصویر آماده نیست. می‌تونی متن رکورد رو کپی کنی.')},0);
};
$('getPng').onclick=()=>set('cardNote',advice);
$('caption').onclick=()=> $('caption').select();
$('copyText').onclick=async()=>{
 if(!record)return;
 try{
   await navigator.clipboard.writeText(record.caption);
   set('cardNote','متن رکورد کپی شد.');
 }catch{
   $('caption').focus();$('caption').select();
   let copied=false;
   try{copied=document.execCommand('copy')}catch{}
   set('cardNote',copied?'متن رکورد کپی شد.':'متن آمادهٔ کپی است. گزینهٔ کپی یا کلیدهای Ctrl و C را بزن.');
 }
};
$('copyPic').onclick=async()=>{
 try{
   await navigator.clipboard.write([new ClipboardItem({'image/png':record.blob})]);
   set('cardNote','تصویر کارت کپی شد. حالا می‌تونی اون رو در پیام بچسبانی.');
 }catch{
   set('cardNote','برای کپی تصویر، روی کارت راست‌کلیک کن یا انگشتت را روی آن نگه دار.');
 }
};
function nativeShare(){
 if(!record)return;
 if(!canShare())return openCard('share');
 const files=record.file?[record.file]:[];
 const data={title,text:record.caption};
 try{
   if(files.length&&(!navigator.canShare||navigator.canShare({files})))data.files=files;
   else if(record.url&&$('cardPanel').hidden)return openCard('share');
   navigator.share(data).catch(e=>{
     if(e.name!=='AbortError'&&record)openCard('share','امکان ارسال مستقیم نیست. تصویر کارت یا متن رکورد را کپی کن.');
   });
 }catch{openCard('share')}
}
$('share').onclick=nativeShare;
$('native').onclick=nativeShare;

function advance(now){
 let dt=Math.max(0,(now-last)/1000);last=now;
 if(stopped||help||document.hidden||game.mode==='home')return;
 const dir=direction();
 if(!shownHint&&(dir||game.clock>=6)){show('hint',false);shownHint=true}
 highlight(dir);game.tick(dt,dir);
 if(game.mode!=='end')updateHud();
 scene.frame(game,Math.min(dt,game.mode==='end'?.32:.1));
 if(game.mode==='end'){
   const age=scene.clock-scene.endAt;
   if(age>1.16&&!record)prepareCard();
   if(age>=2.64&&$('finish').hidden)show('finish');
 }
}
function loopFrame(now){advance(Math.max(now,last));requestAnimationFrame(loopFrame)}
sync();requestAnimationFrame(loopFrame);


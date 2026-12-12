import * as T from './assets/three.js';
const {sin,cos,PI}=Math, tau=2*PI;
const mats=new Map(), primitive={};
const vec=(...a)=>new T.Vector3(...a);
function mat(hex){
  if(!mats.has(hex))mats.set(hex,new T.MeshStandardMaterial({color:hex,roughness:.84,flatShading:true,side:T.DoubleSide}));
  return mats.get(hex);
}
function add(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
function group(p,x=0,y=0,z=0){return add(p,new T.Group(),x,y,z)}
function mesh(p,geo,c,x=0,y=0,z=0){return add(p,new T.Mesh(geo,mat(c)),x,y,z)}
function oval(p,c,x,y,z,w,h,d,level=1){
  const obj=mesh(p,primitive[level]??=new T.IcosahedronGeometry(1,level),c,x,y,z);
  obj.scale.set(w,h,d);return obj;
}
function rod(p,c,a,b,r1,r2=r1,n=9){
  const A=vec(...a),B=vec(...b),v=B.clone().sub(A),mid=A.lerp(B,.5);
  const m=mesh(p,new T.CylinderGeometry(r2,r1,v.length(),n),c,...mid.toArray());
  m.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());return m;
}
function arc(p,c,points,r){
  const curve=new T.CatmullRomCurve3(points.map(pt=>vec(...pt)));
  return mesh(p,new T.TubeGeometry(curve,Math.max(9,points.length*3),r,6),c)
}
function lock(p,c,x,y,z,angle,size,wide,drift){
  const g=group(p,x,y,z);g.rotation.z=angle;
  const vertices=[],idx=[];
  for(let i=0;i<5;i++){
    let f=i/4,r=[.77,1,.77,.44,.01][i]*wide;
    for(let k=0;k<8;k++){
      const a=k*PI/4;
      vertices.push(r*cos(a)+drift*f*f,f*size,r*sin(a)*.95);
      if(i<4){let j=i*8+k,b=i*8+(k+1)%8;idx.push(j,j+8,b,b,j+8,b+8)}
    }
  }
  const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();return mesh(g,geo,c);
}
function prince(){
 const root=new T.Group(), body=group(root,0,1.08,0), chest=group(body);
 const limbs=[], arms=[], boots=0x5b2a1c,skin=0xffb270;
 for(let side of [-1,1]){
   const hip=group(body,0,-.01,side*.116);
   rod(hip,0x243259,[0,.09,0],[0,-.355,0],.18,.136);
   rod(hip,0x182338,[0,-.3,0],[0,-.363,0],.143,.144);
   const knee=group(hip,0,-.355,0);
   rod(knee,0xe5dcc4,[0,.03,0],[0,-.56,0],.084,.062);
   const foot=group(knee,0,-.54,0);
   rod(foot,boots,[0,.2,0],[0,-.08,0],.115,.113);
   rod(foot,0x9c4a24,[0,.17,0],[0,.24,0],.128,.134);
   oval(foot,boots,.072,-.05,0,.24,.122,.14);
   oval(foot,0x331d26,.072,-.132,0,.25,.057,.145);
   limbs.push({hip,knee,foot,side});
 }
 rod(chest,0xadbaf0,[0,-.095,0],[0,.73,0],.347,.227,12);
 rod(chest,0x8396d0,[0,-.11,0],[0,-.06,0],.36,.346,12);
 rod(chest,0x653535,[0,.035,0],[0,.12,0],.334,.321,12);
 for(let i=0;i<3;i++)oval(chest,0xffcb58,.305-.018*i,.21+.16*i,.06,.044,.044,.043);
 for(let side of [-1,1]){
   let shoulder=group(chest,0,.605,side*.241);
   oval(shoulder,0x899ede,0,-.018,0,.145,.16,.126);
   rod(shoulder,0xaabbee,[0,0,0],[0,-.485,0],.12,.154);
   const elbow=group(shoulder,0,-.45,0);
   rod(elbow,0xbecbff,[0,.035,0],[0,-.198,0],.153,.125);
   rod(elbow,0x536ab0,[0,-.155,0],[0,-.23,0],.13,.123);
   const hand=group(elbow,0,-.224,0);
   oval(hand,skin,.01,-.082,0,.091,.129,.101);
   oval(hand,skin,.079,-.067,.046,.054,.072,.054);
   const fingers=group(hand,0,-.119,0);
   for(let j=0;j<4;j++){
     const span=j-1.5;
     const finger=oval(fingers,skin,0,-.068,span*.064,.04,.122-.015*Math.abs(span),.033);
     finger.rotation.x=-span*.2;
   }
   oval(fingers,skin,.016,.005,.126,.046,.089,.045).rotation.x=.74;
   arms.push({shoulder,elbow,side,hand,fingers});
 }
 rod(chest,skin,[0,.69,0],[0,.96,0],.136);
 const collar=group(chest,0,.77,0);
 oval(collar,0xab0c24,-.04,0,0,.342,.137,.36,2).rotation.z=.15;
 oval(collar,0xf72835,.015,.069,0,.33,.111,.356,2).rotation.z=-.143;
 oval(collar,0xe40d25,-.27,.065,0,.172,.143,.143);
 const head=group(chest,0,.89,0);
 oval(head,skin,.054,.494,0,.594,.584,.55,4);
 oval(head,0xffad6b,.615,.456,0,.095,.075,.093,2);
 for(const side of [-1,1]){
   oval(head,0xfb9159,-.055,.42,.49*side,.108,.13,.076);
   oval(head,0xe37746,-.053,.413,.556*side,.063,.071,.025);
 }
 const smile=arc(head,0x904131,[[.592,.321,-.107],[.596,.295,-.055],[.595,.288,0],[.596,.295,.055],[.592,.321,.107]],.014);
 const eyes=[];
 for(let s of [-1,1]){
   eyes.push(oval(head,0x301c24,.555,.585,s*.296,.049,.073,.049,2));
   oval(head,0xff9168,.449,.404,s*.371,.078,.04,.055);
 }
 oval(head,0xf07a0d,-.132,.737,-.013,.692,.642,.652,2);
 const golds=[0xff970b,0xffb211,0xf88108,0xffaf14,0xffc72b];
 for(let i=0;i<11;i++){
   let a=(i/10)*3.95-1.09;
   let m=lock(head,golds[i%5],-.115-.41*sin(a),.73+.405*cos(a),.04,a,.48+.17*(i%3===0),.224,-.15);
   m.parent.rotation.x=.14*cos(i);
 }
 for(let i=0;i<8;i++){
   let a=i/7*2.9-.76;
   lock(head,golds[(i+1)%5],-.12-.32*sin(a),.727+.332*cos(a),.36,a+.54,.41+.075*(i%2),.198,.135);
 }
 lock(head,0xffaa16,.24,1.061,.355,-1.13,.417,.168,.192);
 lock(head,0xff8a0d,.308,.983,.33,-2.61,.383,.169,.103);
 lock(head,0xfba50d,.102,.946,.452,2.95,.408,.168,.128);
 lock(head,0xff9201,-.277,.859,.47,2.81,.404,.205,.168);
 // The far side of the crown comes into view as he turns.
 const tuft=group(head,0,.76,0);
 tuft.rotation.y=1.42;
 lock(tuft,0xffa515,.31,.16,.17,-.87,.55,.192,-.068);
 lock(tuft,0xf98710,.42,.016,.112,-1.47,.422,.175,-.06);
 lock(tuft,0xffbf22,.086,.291,.156,-.32,.483,.199,-.06);
 lock(tuft,0xff920a,.172,.264,.378,-1.96,.382,.15,-.065);
 const ribbons=[];
 for(const second of [false,true]){
   const geo=new T.BufferGeometry(),idx=[],v=new Float32Array(25*3*3);
   for(let i=0;i<24;i++)for(let j=0;j<2;j++){let a=i*3+j;idx.push(a,a+1,a+3,a+1,a+4,a+3)}
   geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setIndex(idx);
   let ribbon=mesh(collar,geo,second?0xb20a22:0xef1128);ribbon.frustumCulled=false;ribbons.push({geo,second});
 }
 return {root,pose(t,w,moving,turn=0,wave=0){
   const lift=Math.max(0,Math.min(1,(turn-.12)/.88));
   root.rotation.y=-.315-(PI/2-.315)*turn;
   head.rotation.x=turn*(.064+.035*sin(wave));
   smile.visible=turn>.46;
   const tilt=moving?-.11:0;
   chest.rotation.z=tilt+.015*sin(t*2.62);head.rotation.z=(moving?.03:.105)+.028*sin(t*2.23)-.125*turn;
   head.position.y=.89+.022*sin(t*2.48);body.position.y=1.08+(moving? .022-.05*cos(2*w) : .014*sin(t*2.48));
   eyes.forEach(e=>e.scale.y=((t+.2)%4.7<.095)?.01:.073);
   for(const {hip,knee,foot,side} of limbs){
     const u=w+(side===1?0:PI), back=Math.max(0,-sin(u));
     hip.rotation.x=-side*turn*.101;
     hip.rotation.z=moving?.54*cos(u)+.14:-.109*side;
     knee.rotation.z=moving?-.18-.62*back:-.03;
     foot.rotation.z=moving?-.32*cos(u):.1*side;
   }
   for(const {shoulder,elbow,side,hand,fingers} of arms){
     const salute=side===-1?lift:0, swing=sin(wave);
     // Lift the upper arm, then swing the forearm and open hand at the wrist.
     shoulder.rotation.z=(moving?-.59*cos(w)*side-.19:-.13+.045*sin(t*2.5))*(1-salute);
     shoulder.rotation.x=side<0?salute*(1.97+.058*swing):-.15*lift;
     shoulder.position.z=side*(.241+.065*salute);
     elbow.rotation.z=moving?.45:.11*(1-salute);
     elbow.rotation.x=salute*(.88+.34*swing);
     hand.rotation.x=salute*(.14+.34*sin(wave-.62));
     hand.scale.setScalar(1+.2*salute);
     fingers.scale.setScalar(Math.max(.001,salute));

   }
   for(const {geo,second} of ribbons){
     const v=geo.attributes.position;
     for(let i=0;i<=24;i++)for(let j=0;j<3;j++){
       const f=i/24,flap=sin(f*8-t*4.15),length=second?(moving?1.46:.75):(moving?2.54:2.08);
       let width=.073+.108*sin(f*2.5);
       const y=second?-f*1.04+f*.08*flap:f*(moving?.07:.15)+(.055+.163*f)*flap;
       v.setXYZ(i*3+j,-.24-length*f-(j===0?.12*f:0),.062+y+(j-1)*width*(1-.36*f**7),-.104+.154*f*cos(8*f-t*3.1)+.09*(j===1)+turn*f*length*.95);
     }
     v.needsUpdate=true;geo.computeVertexNormals();
   }
 }};
}
function foliage(p){
 arc(p,0x379b41,[[0,0,0],[-.05,.51,0],[.02,.92,0],[0,1.42,0]],.057);
 for(let s of [-1,1]){
  const h=s>0?.51:.32;
  arc(p,0x479d25,[[0,h-.19,0],[.22*s,h,0],[.5*s,h+.13,0]],.037);
  oval(p,0x76ce35,.365*s,h+.105,0,.344,.109,.175).rotation.z=s*.48;
  oval(p,0x2fb749,.174*s,.12,.012,.289,.091,.14).rotation.z=s*.33;
 }
}
function rose(){
 const root=new T.Group();foliage(root);
 const flower=group(root,0,1.38,0);flower.rotation.x=1.02;
 for(let i=0;i<5;i++){
   const n=[9,7,6,5,4][i];
   for(let j=0;j<n;j++){
     const g=group(flower);g.rotation.y=j*tau/n+i*2.4;
     const r=[.52,.411,.296,.176,.085][i];
     let petal=oval(g,[0x31c545,0x87ed36,0xbafb47,0x82e81f,0x44ad13][i],r,-.15+i*.073,0,.101,.382-i*.038,r*.62+.064);
     petal.rotation.z=-.86+i*.154;petal.rotation.x=.23;
   }
 }
 oval(flower,0xe5ff64,0,.257,0,.082,.084,.093);
 return {root,pose(t){flower.rotation.z=.1*sin(t*2.6)}}
}
function beast(){
 const root=new T.Group();foliage(root);const jaws=group(root,0,1.4,0);
 for(let s of [-1,1]){
   let spiral=[];
   for(let k=0;k<15;k++){let a=4.4*k/14;spiral.push([s*(.65+.17*cos(a)),.931+.19*sin(a),-.08])}
   arc(root,0x40b439,[[0,.44,0],[s*.55,.6,0],...spiral],.026);
   oval(jaws,0x44ab2b,.29*s,-.4,-.038,.171,.36,.175).rotation.z=.72*s;
 }
 const jawParts=[];
 for(let s of [-1,1]){
   const g=group(jaws,.039,.037*s,-.19);
   oval(g,0xe41e33,0,.132*s,.172,.692,.263,.566,2);
   oval(g,0x650528,0,-.033*s,.195,.64,.097,.526,2);
   const rim=mesh(g,new T.TorusGeometry(.564,.074,6,24),0xff3541,0,.014*s,.2);
   rim.rotation.x=PI/2;rim.scale.x=1.16;rim.scale.y=.954;
   for(let i=0;i<9;i++){
     let a=PI*i/8+(s<0?.08:0),x=.572*cos(a),z=.198+.452*sin(a);
     rod(g,0xfff0cc,[x,-s*.058,z],[x*.962,-s*(.234+(i%2)*.049),z+.025],.075,.005,7);
   }
   jawParts.push({s,g});
 }
 arc(jaws,0xfa355e,[[0,-.18,.12],[-.22,-.164,.513],[-.49,-.277,.68],[-.61,-.37,.708],[-.702,-.29,.733]],.056);
 return {root,pose(t,bite){
   jaws.position.y=1.47+.042*sin(t*3);jaws.rotation.z=-.126+.076*sin(t*3.41);
   for(const {g,s} of jawParts)g.rotation.x=-s*(bite?.2:.61+.083*sin(t*3.8));
 }};
}
// Orthographic views keep the planted models upright relative to their local surface.
export function makeModels(){
 const canvas=document.createElement('canvas'), gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})||canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true}):null;
 if(renderer){renderer.setSize(480,480,false);renderer.setClearColor(0,0)}
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,80);
 camera.position.z=12;scene.add(new T.HemisphereLight(0xfff3e7,0x9baceb,1.64));
 for(const [x,y,z,c,power] of [[4,7,4,0xffe6bd,2.05],[-4,5,-2,0xffd24b,3.54],[-2,1,6,0xd3eaff,.54]]){
   const l=new T.DirectionalLight(c,power);l.position.set(x,y,z);scene.add(l);
 }
 const objects={prince:prince(),green:rose(),red:beast()};
 for(let [type,m] of Object.entries(objects)){
   scene.add(m.root);m.root.rotation.y=type==='prince'?-.315:type==='red'?-.515:.16;
 }
 const cache=new Map();
 function draw(ctx,type,t,w,moving=false,bite=false,goodbye=-1){
   const hero=type==='prince',sz=hero?4.65:2.56,ox=hero?(goodbye>=0?-.63:-1):0,oy=hero?1.805:1.04;
   const frames=hero?(moving?32:42):14;
   const n=hero&&moving?Math.floor(w/tau*frames)%frames:Math.floor(t*(hero?12:6))%frames;
   const greeting=hero&&goodbye>=0;
   const step=greeting?Math.min(12,Math.floor(goodbye*24)):0;
   const sway=greeting?Math.floor(Math.max(0,goodbye-.5)*24)%24:0;
   const turn=step/12, wave=sway*tau/24;
   const key=greeting?'bye-'+step+'-'+sway:type+Number(moving)+Number(bite)+'-'+n;
   let buffer=cache.get(key);
   if(!buffer){
     for(const m of Object.values(objects))m.root.visible=false;
     const model=objects[type];model.root.visible=true;
     const a=n*tau/frames;
     if(greeting)model.pose((turn*.5+sway/24),0,false,turn*turn*(3-2*turn),wave);
     else model.pose(moving?a*.759:(a*(hero?1.5:1.57)),a,moving||bite);
     buffer=document.createElement('canvas');buffer.width=buffer.height=hero?368:208;
     if(renderer&&!gl.isContextLost()){
       camera.position.set(ox,oy,12);camera.left=-sz/2;camera.right=sz/2;camera.top=sz/2;camera.bottom=-sz/2;camera.updateProjectionMatrix();
       renderer.render(scene,camera);
       buffer.getContext('2d').drawImage(canvas,0,0,buffer.width,buffer.height);
     }else cpuFrame(buffer,model.root,sz,ox,oy);
     cache.set(key,buffer);
   }
   ctx.drawImage(buffer,ox-sz/2,-oy-sz/2,sz,sz);
 }
 return draw;
}
// CPU rasterizer for devices where WebGL is disabled. Share the articulated geometry and camera.
function cpuFrame(canvas,root,sz,ox,oy){
 const ctx=canvas.getContext('2d'),n=canvas.width,scale=n/sz;
 const bitmap=ctx.createImageData(n,n),data=bitmap.data,depth=new Float32Array(n*n).fill(-100);
 const A=vec(),B=vec(),C=vec(),nor=vec(),col=new T.Color(),tmp=vec();
 const project=(v)=>{v.x=(v.x-ox)*scale+n/2;v.y=(oy-v.y)*scale+n/2;return v};
 root.updateMatrixWorld(true);
 root.traverse(obj=>{
  if(!obj.isMesh)return;
  let geo=obj.geometry,pos=geo.attributes.position,idx=geo.index?.array;
  const vert=(v,i)=>v.fromBufferAttribute(pos,idx?idx[i]:i).applyMatrix4(obj.matrixWorld);
  for(let i=0;i<(idx?idx.length:pos.count);i+=3){
    vert(A,i);vert(B,i+1);vert(C,i+2);
    nor.subVectors(B,A).cross(tmp.subVectors(C,A)).normalize();if(nor.z<0)nor.negate();
    const l=Math.max(0,nor.x*.36+nor.y*.73+nor.z*.47),rim=Math.max(0,-.64*nor.x+.7*nor.y-.36*nor.z);
    col.copy(obj.material.color);
    col.r*=.48+.65*l+1.04*rim;col.g*=.46+.58*l+.73*rim;col.b*=.57+.39*l+.19*rim;
    col.convertLinearToSRGB();project(A);project(B);project(C);
    const x0=Math.max(0,Math.floor(Math.min(A.x,B.x,C.x))),x1=Math.min(n-1,Math.ceil(Math.max(A.x,B.x,C.x))),
    y0=Math.max(0,Math.floor(Math.min(A.y,B.y,C.y))),y1=Math.min(n-1,Math.ceil(Math.max(A.y,B.y,C.y)));
    let u=B.x-A.x,v=B.y-A.y,j=C.x-A.x,k=C.y-A.y,den=u*k-v*j;if(Math.abs(den)<.001)continue;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      let m=((x-A.x)*k-(y-A.y)*j)/den,r=((y-A.y)*u-(x-A.x)*v)/den;
      if(m<0||r<0||m+r>1)continue;
      let z=A.z+m*(B.z-A.z)+r*(C.z-A.z),a=y*n+x;if(z<depth[a])continue;
      depth[a]=z;data[a*4]=col.r*255;data[a*4+1]=col.g*255;data[a*4+2]=col.b*255;data[a*4+3]=255;
    }
  }
 });
 ctx.putImageData(bitmap,0,0);
}

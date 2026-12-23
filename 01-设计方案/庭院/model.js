// 单位为米，西北角为原点，x 向东，z 向南
const T=THREE, scene=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,.1,150)
const r=new T.WebGLRenderer({antialias:true,alpha:true})
document.body.prepend(r.domElement)
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFSoftShadowMap
scene.add(new T.HemisphereLight(0xfffdfa,0xe4e4ee,1.85))
const sun=new T.DirectionalLight(0xfff6e5,2.05)
sun.position.set(3,18,15)
sun.target.position.set(9,0,7)
scene.add(sun,sun.target)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15})
sun.shadow.normalBias=.018
const model=new T.Group(), cube=new T.BoxGeometry(), mats={}, labels=[], tags=document.querySelector('#tags')
scene.add(model)
function box(x,z,w,d,h,y,color,glass=false){
 const mat=mats[color]??=new T.MeshStandardMaterial({color,transparent:glass,opacity:glass?.34:1})
 const o=new T.Mesh(cube,mat)
 o.scale.set(w,h,d);o.position.set(x+w/2,y+h/2,z+d/2)
 o.receiveShadow=!glass;o.castShadow=!glass&&h>.12
 model.add(o)
 return o
}
const wall='#fffaf0',frame='#456164',pane='#9cced6',floor='#e2d6c4',hall='#b9d3cc',newHall='#b2c3d7'
let west=true,route=false,full=false,roof=false,show=true,H
function label(name,x,z,style='',y=.16){
 const el=document.createElement('span')
 el.textContent=name;el.className=style;tags.append(el)
 labels.push([el,new T.Vector3(x,y,z)])
}
const foliage=new T.DodecahedronGeometry(1,0)
function garden(){
 // 卫生间东侧，保留原东门到院内的踏步通道
 box(2.36,9.95,4.44,3.78,.065,0,'#a6bd81')
 for(const z of [9.92,13.69])box(2.36,z,4.5,.13,.01,.09,'#d4c8ac')
 for(const [z,d] of [[9.92,.62],[11.48,2.3]])box(6.77,z,.09,d,.13,.01,'#d4c8ac')
 for(let i=0;i<7;i++)box(2.38+i*.63,10.61,.56,.78,.04,.065,'#f3e8d1')
 function leaf(x,y,z,s,c){
  const mat=mats[c]??=new T.MeshStandardMaterial({color:c,flatShading:true})
  const mesh=new T.Mesh(foliage,mat)
  mesh.position.set(x,y,z);mesh.scale.set(s,s*.86,s)
  mesh.rotation.y=x*z;mesh.castShadow=mesh.receiveShadow=true;model.add(mesh)
 }
 const greens=['#517f52','#83a34f','#648e65','#adc661']
 box(5.85,12.59,.14,.14,1.22,.06,'#80634b')
 leaf(5.93,1.58,12.66,.76,greens[0])
 leaf(5.55,1.76,12.55,.6,greens[2])
 leaf(6.08,1.96,12.54,.55,greens[1])
 for(let i=0;i<11;i++){
  const x=2.66+i*.37
  leaf(x,.19,13.37,.23+i%3*.05,greens[i%4])
  leaf(x,.19,10.22,.21,greens[(i+2)%4])
 }
 for(let i=0;i<6;i++)leaf(2.69,.24,11.65+i*.3,.28,greens[i%4])
 for(let i=0;i<38;i++){
  const x=3.12+(i%10)*.23,z=12.68+Math.sin(i*4)*.26+i%3*.1
  leaf(x,.18,z,.17,greens[i%4])
  leaf(x,.34,z,.083,['#f6a28a','#fff4d7','#f7c451'][i%3])
 }
 label('花园',4.34,11.98,'green',.3)
}

// 正房和北廊共用单坡屋面，南檐 3 m，北墙高差暂取 0.52 m
const depth=5.2,rise=.52
const wedge=cube.clone()
const pos=wedge.attributes.position
for(let i=0;i<pos.count;i++)if(pos.getY(i)>0)pos.setY(i,.5-pos.getZ(i)-.5)
pos.needsUpdate=true
wedge.computeVertexNormals()
// 东厢房向西落坡。南端小间沿用同一平面，西侧院门上方保持露天。
const eastWedge=wedge.clone().rotateY(-Math.PI/2)
function eastRoof(){
 if(H<3)return
 const eave=12.15, slope=rise/depth
 const lift=x=>(x-eave)*slope
 function endWall(x,z){
  if(x>eave) box(x,z,18-x,.2,lift(x),3,wall)
  box(x,z,18-x,.2,lift(18)-lift(x),3+lift(x),wall).geometry=eastWedge
 }
 endWall(eave,5.1)
 endWall(eave,11.7)
 endWall(14.4,13.8)
 box(17.8,5.3,.2,8.5,lift(17.9),3,wall)
 box(14.3,5.3,.2,8.5,lift(14.4),3,wall)
 if(!roof)return
 function panel(x,z,d,h,offset,c){
  const o=box(x,z,18.14-x,d,h,3+offset,c)
  o.position.y+=lift(o.position.x)
  o.scale.x*=Math.hypot(1,slope)
  o.rotation.z=Math.atan(slope)
 }
 panel(11.96,5.2,6.72,.15,0,'#697577')
 panel(14.2,11.92,2.22,.15,0,'#697577')
 for(let i=0;i<18;i++){
  const z=5.32+i*.5
  panel(z<11.92?11.96:14.2,z,.04,.035,.15,'#899495')
 }
 box(11.94,5.2,.06,6.72,.14,2.98,'#514b44')
 box(14.18,11.92,.06,2.22,.14,2.98+lift(14.2),'#514b44')
 label('东高 · 约 3.59 m',17.9,8.3,'',3.84)
 label('西低 · 约 3 m',12.1,9.9,'',3.24)
}
function northRoof(){
 if(H<3)return
 for(const x of [0,5.1,12.7,17.8]){
  box(x,0,.2,depth,rise,3,wall).geometry=wedge
 }
 box(.2,0,17.6,.2,rise,3,wall)
 box(.2,3.5,17.6,.2,rise*(1-3.6/depth),3,wall)
 if(!roof)return
 const sheet=(x,w,h,offset,c)=>{
  const o=box(x,-.14,w,5.56,h,3+offset,c)
  o.position.y+=rise*(1-o.position.z/depth)
  o.scale.z*=Math.hypot(1,rise/depth)
  o.rotation.x=Math.atan(rise/depth)
 }
 sheet(-.14,18.28,.15,0,'#697577')
 for(let i=0;i<=36;i++)sheet(i*.5-.02,.04,.035,.15,'#899495')
 box(-.14,5.39,18.28,.06,.14,2.98,'#514b44')
 label('北高 · 约 3.52 m',9,.1,'',3.75)
 label('南低 · 约 3 m',9,5.18,'',3.22)
}
let doorsOpen=false
function addDoor(vertical,at,start,end,single=false,swing=1){
 const h=Math.min(2.25,H),w=end-start
 const group=new T.Group()
 group.position.set(vertical?at:start,0,vertical?start:at)
 if(vertical)group.rotation.y=-Math.PI/2
 model.add(group)
 function piece(parent,x,z,width,d,height,y,color){
  parent.add(box(x,z,width,d,height,y,color))
 }
 for(const x of [0,w-.055])piece(group,x,-.075,.055,.15,h,0,'#54473d')
 if(H===3)piece(group,0,-.075,w,.15,.07,2.18,'#54473d')
 for(const side of (single?[1]:[1,-1])){
  const leaf=new T.Group(),a=single?w-.115:w/2-.06
  group.add(leaf)
  leaf.position.x=side===1?.055:w-.055
  leaf.scale.x=side
  leaf.rotation.y=doorsOpen?swing*side*(vertical?-1:1)*1.28:0
  piece(leaf,0,-.043,a,.086,Math.min(h,2.18)-.08,.08,'#925638')
  for(const face of [-1,1]){
   piece(leaf,.04,face*.05-.009,a-.08,.018,.7,.17,'#c28b62')
   if(h>1.2)piece(leaf,.04,face*.05-.009,a-.08,.018,1.04,1.02,'#bc8054')
   piece(leaf,a-.09,face*.078-.016,.04,.032,.16,.9,'#e5c386')
  }
 }
}
function doors(){
 addDoor(false,13.9,-3.5,-.5)

 if(west)addDoor(true,.1,7.65,8.65,true,-1)
 label('车库大门',-2,14.45,'door')

 if(west)label('侧门',-.37,8.3,'door',Math.min(H,2.25)+.12)
 for(const [a,b] of [[2.7,4.2],[7.3,8.9],[13.8,15.3]])addDoor(false,3.6,a,b)
 addDoor(true,14.4,7.9,9.3)
 addDoor(false,11.8,14.9,16)
 addDoor(false,5.2,.48,1.72,true,-1)
 if(west){
  addDoor(false,9.9,.55,1.55,true,-1)
  addDoor(true,2.25,8,9.25)
  if(!roof)label('两廊单开门',1.45,5.2,'door',Math.min(H,2.25)+.12)
 }else addDoor(true,2.25,10.5,11.5,true)
 addDoor(false,5.2,6.2,8.2)
 addDoor(true,12.15,7.8,9.4)
}
let ventOpen=false
// 从院内看，两侧开启扇镜像布置。下部固定，上部上悬外开。
function corridorWindow(vertical,at,start,end,farEnd){
 const w=end-start,top=Math.min(H,2.68),sill=.38,split=1.02
 const root=new T.Group()
 root.position.set(vertical?at:start,0,vertical?start:at)
 if(vertical)root.rotation.y=-Math.PI/2
 model.add(root)
 const dir=vertical&&at<5?-1:1
 const left=farEnd?w-.78:0,right=left+.78
 function bar(parent,x,y,width,height,color=frame,z=0,d=.085){
  if(height>0)parent.add(box(x,z-d/2,width,d,height,y,color,color===pane))
 }
 const a=farEnd?0:right,b=farEnd?left:w
 const count=Math.ceil((b-a)/1.55)
 bar(root,a,sill,b-a,top-sill,pane,0,.024)
 for(let i=1;i<count;i++)bar(root,a+(b-a)*i/count-.023,sill,.046,top-sill)
 for(const x of [0,w-.05,(farEnd?left:right)-.025])bar(root,x,sill,.05,top-sill)
 for(const y of [sill,top-.055])bar(root,0,y,w,.055)
 if(top>split)bar(root,left,split-.025,.78,.055)
 bar(root,left,sill,.78,Math.min(split,top)-sill,pane,0,.024)
 if(top<=1.2)return
 const sash=new T.Group(),h=top-split-.09
 root.add(sash);sash.position.set(left+.04,top-.05,0)
 sash.rotation.x=ventOpen?-dir*.26:0
 bar(sash,0,-h,.70,h,pane,0,.026)
 for(const x of [0,.655])bar(sash,x,-h,.045,h)
 for(const y of [-h,-.045])bar(sash,0,y,.70,.045)
 bar(sash,.24,-h+.012,.22,.025,'#d59b53',-dir*.06,.045)
}

// 仅用于分区讨论，折线密度、管径和设备占地不代表施工参数。
let site=''
function equipment(){
 const east=site==='east',cx=east?16.3:1.12,cz=east?12.88:11.28
 // 水平占位底座仅表达外机位置，支承形式、排水与检修空间待复核
 const level=east?3.56:3.16
 box(cx-.8,cz-.48,1.6,.96,.085,level,'#586369')
 box(cx-.7,cz-.35,1.4,.7,1.02,level+.085,'#a2b9be')
 for(let i=0;i<11;i++)box(cx-.64+i*.12,cz-.37,.055,.74,.98,level+.13,'#385761')
 label(east?'储物室顶 · 空气能候选':'卫生间顶 · 空气能候选',cx,cz,'heatB',level+1.4)
 if(!roof){
  if(east){
   box(16.87,12.19,.72,.85,.9,.08,'#a66443')
   label('储物室 · 煤炉待评估',16.25,13.57,'heatA',1)
  }else label('西廊 · 不建议放煤炉',1.1,6.45,'heatA',1)
 }
 label('车库',-2,6.1,'yard')
}
const siteBar=document.querySelector('section')
function selectSite(next){
 site=next
 for(const btn of siteBar.children)btn.classList.toggle('on',btn.dataset.site===site)
 if(site){
  roof=false;full=false;route=false;show=true;west=true
  for(const i of [1,2,3])opts[i].classList.remove('on')
  for(const i of [0,4])opts[i].classList.add('on')
  view(1)
 }
 build()
}
for(const btn of siteBar.children)btn.onclick=()=>selectSite(site===btn.dataset.site?'':btn.dataset.site)

let heating=false
const footer=document.querySelector('footer'), normalText=footer.textContent
function heatingPlan(){
 const A='#c05b31',B='#007e80',hot='#dc4524',cold='#2d72af'
 function run(x,z,u,v,c,y=.102,t=.05){
  box(Math.min(x,u)-t/2,Math.min(z,v)-t/2,Math.abs(u-x)+t,Math.abs(v-z)+t,.022,y,c)
 }
 function field(x,z,w,d,c,columns=false){
  const n=Math.max(4,2*Math.round((columns?w:d)/.62))
  const step=(columns?w:d)/(n-1)
  for(let i=0;i<n;i++){
   const a=i*step
   if(columns){
    run(x+a,z,x+a,z+d,c)
    if(i<n-1)run(x+a,z+(i%2?0:d),x+a+step,z+(i%2?0:d),c)
   }else{
    run(x,z+a,x+w,z+a,c)
    if(i<n-1)run(x+(i%2?0:w),z+a,x+(i%2?0:w),z+a+step,c)
   }
  }
 }
 // 每个 field 表示一个区域回路，间距与引管见回路估算页。
 for(const x of [.44,2.75])field(x,.45,2.11,2.83,A)
 for(const x of [5.52,7.92,10.32])field(x,.45,2.16,2.83,A)
 for(const x of [.46,6.23])field(x,4.13,5.54,.76,A)
 field(.46,10.42,1.44,3.08,A,true)
 for(const x of [13.14,15.45])field(x,.45,2.11,2.83,B)
 field(12,4.13,5.54,.76,B)
 for(const z of [5.56,8.61])field(12.5,z,1.55,2.82,B,true)
 for(const z of [5.58,8.63])field(14.8,z,2.82,2.8,B)
 // 只强调穿越不采暖区的两根卫生间引管
 for(const [offset,c] of [[0,hot],[.17,cold]]){
  run(5.17+offset,3.98+offset,.46+offset,3.98+offset,c,.14,.075)
    run(.46+offset,3.98+offset,.46+offset,offset?10.2:10.42,c,.14,.075)
  run(5.17+offset,3.98+offset,5.17+offset,3.86,c,.14,.075)
 }
 run(.63,10.2,1.9,10.2,cold,.14,.075)
 run(1.9,10.2,1.9,10.42,cold,.14,.075)
 function cabinet(x,z,c,name,count){
  box(x-.54,z-.13,1.08,.26,.77,.1,c)
  for(let i=0;i<count;i++)box(x-.42+i*.82/(count-1),z-.15,.05,.3,.05,.87,'#ffdb88')

 }
 cabinet(5.2,3.85,A,'A',8)
 cabinet(15.48,4.96,B,'B',7)
 label('卫生间 · 独立 1 路',1.14,12.65,'heatA')
 label('西廊仅过保温管',1.32,7.75,'cold')
 label('西正房 ×2',2.65,1.83)
 label('中正房 ×3',9,1.83)
 label('东正房 ×2',15.35,1.83)
 label('厨房 ×2',16.2,8.46)
 label('东廊 ×2',13.3,8.46)
 label('北廊 ×3',6.27,5.68)
 if(site==='west')label('储物室',16.25,12.8)
 label('车库 · 不放设备',-2,6.1,'yard')
 // 主管按中心线计量，红蓝线错开仅供识别，分支与共用段不重复计入末端。
 const fromWest=site==='west'
 const tx=10.34,tz=4.405
 function pair(path,level){
  for(const d of [-.072,.072]){
   for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    run(x+d,z+d,u+d,v+d,d<0?'#e22520':'#135ad0',level,.09)
   }
  }
 }
 pair(fromWest?[[1.72,10.9],[1.72,tz],[tx,tz]]:[[16.65,12.3],[16.65,tz],[tx,tz]],.22)
 pair([[tx,tz],[tx,3.85],[5.2,3.85]],.26)
 pair([[tx,tz],[tx,4.96],[15.48,4.96]],.26)
 box(tx-.15,tz-.15,.3,.3,.16,.24,'#43324b')
 label('T · 供回水分支',tx,5.67,'green')
 label('A 西组 · 8 路',5.2,3.36,'heatA')
 label('B 东组 · 7 路',15.48,5.39,'heatB')
 label('A 支管 5.7 m',7.56,3.26)
 label('B 支管 5.7 m',12.88,5.58)
 label(fromWest?'西侧起点 · 假设':'东侧起点 · 假设',fromWest?2.3:16.3,fromWest?10.95:12.11,'green')
 label(fromWest?'共用段约 15.1 m':'共用段约 14.2 m',fromWest?2.65:16.52,7.16,'cold')
 label('红供蓝回 · 标注为单程水平距离',7.6,8.68,'green')

}

function build(){
 model.clear();tags.replaceChildren();labels.length=0
 H=full||roof?3:1.12
 box(-80,-80,160,160,.1,-.5,'#eeeee9')
 // 西侧院位于原西墙外，暂按南北通长，南侧开大门
 const sideWidth=4
 box(-sideWidth-.12,-.12,18.24+sideWidth,14.24,.36,-.4,'#aaa99e')
 box(-sideWidth,0,sideWidth,14,.04,-.04,'#ded6bd')
 for(let i=1;i<sideWidth;i++)box(-i,0,.012,14,.002,0,'#c8bfa6')
 for(let i=1;i<14;i++)box(-sideWidth,i,sideWidth,.012,.002,0,'#c8bfa6')
 const fenceH=Math.min(H,1.9)
 box(-sideWidth,0,.2,14,fenceH,0,wall)
 box(.2-sideWidth,0,sideWidth-.2,.2,fenceH,0,wall)
 if(!site)label('车库',-sideWidth/2,6.1,'yard')
 label('宽约 4 m',-sideWidth/2,7.1)
 box(0,0,18,14,.04,-.04,'#d9d8cc')
 for(let i=1;i<18;i++)box(i,0,.012,14,.002,0,'#bdbfb4')
 for(let i=1;i<14;i++)box(0,i,18,.012,.002,0,'#bdbfb4')
 const slab=(x,z,w,d,c=floor)=>box(x,z,w,d,.08,0,c)
 slab(0,0,18,3.6);slab(0,3.6,18,1.6,hall)
 slab(12.15,5.2,2.25,6.6,hall);slab(14.4,5.2,3.6,8.8)
 slab(0,9.9,2.25,4.1)
 if(west)slab(0,5.2,2.25,4.7,newHall)
 // 开口按起止坐标排列，g 为玻璃窗，空白为门洞
 function line(vertical,pos,start,end,holes=[],height=H){
  function part(a,b,y,h,c,t=.2){
   if(b<=a||h<=0)return
   if(vertical)box(pos-t/2,a,t,b-a,h,y,c,c===pane)
   else box(a,pos-t/2,b-a,t,h,y,c,c===pane)
  }
  let last=start
  for(const [a,b,g] of holes){
   part(last,a,0,height,wall)
   if(g>=3){
    part(a,b,0,.38,wall)
    corridorWindow(vertical,pos,a,b,g===4)
    part(a,b,2.68,height-2.68,wall)
   }else if(g){
    const top=Math.min(height,2.45)
    part(a,b,0,.38,wall);part(a,b,.38,top-.38,g===2?'#a6c9ca':pane,.04)
    for(const p of [a,(a+b)/2,b-.045])part(p,p+.045,.38,top-.38,frame,.08)
    for(const y of [.38,top-.05])part(a,b,y,.05,frame,.1)
    part(a,b,top,height-top,wall)
   }else part(a,b,2.25,height-2.25,wall)
   last=b
  }
  part(last,end,0,height,wall)
 }
 const X=(...a)=>line(false,...a), Z=(...a)=>line(true,...a)
 X(.1,0,18)
 X(13.9,-3.8,0,[[-3.5,-.5]],fenceH)
 Z(.1,0,14,west?[[7.65,8.65]]:[]);Z(17.9,0,14,[[7.4,9.5,1]])
 for(const x of [5.2,12.8])Z(x,0,3.6)
 X(3.6,0,18,[[.6,1.9,1],[2.7,4.2],[5.86,7.05,1],[7.3,8.9],[9.6,12.1,1],[13.8,15.3],[15.7,17.4,1]])
 // 东廊、北廊交界处无门无隔墙
 X(5.2,0,12.15,[[.48,1.72],[2.65,5.8,3],[6.2,8.2],[8.6,11.75,4]])
 X(5.2,14.4,18)
 if(west)Z(2.25,5.2,9.9,[[5.6,7.6,3],[8,9.25]])
 X(9.9,0,2.25,west?[[.55,1.55]]:[])
 Z(2.25,9.9,14,west?[[11.65,13.65,2]]:[[10.5,11.5],[11.65,13.65,2]])
 Z(12.15,5.2,11.8,[[5.6,7.4,3],[7.8,9.4],[9.8,11.4,4]])
 Z(14.4,5.2,14,[[5.8,7.4,1],[7.9,9.3],[9.8,11.2,1],[12.1,13.2,1]])
 X(11.8,12.05,14.4)
 X(11.8,14.4,18,[[14.9,16]])
 X(13.9,0,2.25,[[.65,1.65,1]])
 X(13.9,2.25,14.4,[[11.85,13.85]],Math.min(H,1.9))
 X(13.9,14.4,18,[[15.5,17.2,1]])
 garden()
 northRoof()
 eastRoof()
 doors()
 if(roof){
  const cap=(x,z,w,d,c='#c4c7bf')=>box(x,z,w,d,.16,3,c)


  cap(0,9.9,2.25,4.1);if(west)cap(0,5.2,2.25,4.7,newHall)
 }
 if(route){
  const y=roof?3.75:.09,c='#cb6529'
  box(8,2.4,.13,2.1,.02,y,c);box(1,4.37,7,.13,.02,y,c)
  box(1,4.4,.13,west?6.6:4.25,.02,y,c)
  if(!west){
   box(1,8.52,2.2,.13,.02,y,c);box(3.07,8.6,.13,2.46,.02,y,c)
   box(1,10.93,2.2,.13,.02,y,c)
  }
  for(const [x,z] of [[8.06,2.4],[1.06,11]])box(x-.16,z-.16,.32,.32,.03,y,c)
 }
 for(const [s,x,z] of [['西正房',2.65,1.8],['中正房',9,1.8],['东正房',15.35,1.8],['厨房',16.2,8.4],['储物室',16.2,12.8],['卫生间',1.1,12.2]])label(s,x,z,'',roof?3.2:.18)
 for(const [s,x,z] of [['北廊',6,4.4],['东廊',13.25,8.5],...(west?[['西廊 · 无保温 / 无地暖',1.1,7.4]]:[])])label(s,x,z,x===1.1?'cold':'green',roof?3.2:.18)
 for(const [cx,title] of [[4.225,'窗 3.15 m'],[6,'40 cm'],[7.2,'双门 2 m'],[8.4,'40 cm'],[10.175,'窗 3.15 m']]){
  label(title,cx,5.2,'measure',3.32)
 }
 for(const cx of [3.04,11.36])label('上悬扇',cx,5.2,'measure',1.8)
 label('露天庭院',7.2,9,'yard');label('院门',12.85,14.35)
 if(heating){
  tags.replaceChildren();labels.length=0
  heatingPlan()
 }
 if(site&&!heating){
  const saved=labels.splice(0)
  equipment()
  labels.push(...saved)
 }
 footer.textContent=site&&!heating?(site==='east'?'东侧候选 · 储物室须评估独立改造，坡屋面须复核承重、排水和检修条件':'西侧候选 · 卫生间顶须复核承重和排水，西廊保留通行，不建议放煤炉'):heating?'橙色为 A 组　·　青色为 B 组　·　红蓝粗线为主管，细线为卫生间引管　｜　选址草图，非施工图':normalText
 draw()
}
let yaw,pitch,zoom,x,z,scale,active=0
const views=[...document.querySelectorAll('nav button')],opts=[...document.querySelectorAll('aside button')]
function view(i){
 active=i===5?0:i
 views.forEach((b,j)=>b.classList.toggle('on',j===active))
 ;[yaw,pitch,zoom,x,z]=[[.32,1.01,1,7,7],[0,Math.PI/2,1,7,7],[-.46,.82,1.56,1,7.1],[1.96,.58,2.32,3.6,11.65],[0,.02,1,7.2,5.2]][active]
 draw()
}
function draw(){
 const w=innerWidth,h=innerHeight
 scale=Math.min(w/(active===1?24:active===0?27:24),(h-(w<720?260:190))/(active===1?16:active===0?20:19))*zoom
 if(active===4)scale=Math.min(w/11.5,(h-220)/5.6)*zoom
 cam.near=active===4?49.44:.1
 scale=Math.max(4,scale)
 Object.assign(cam,{left:-w/2/scale,right:w/2/scale,top:h/2/scale,bottom:-h/2/scale})
 cam.position.set(x+50*Math.sin(yaw)*Math.cos(pitch),50*Math.sin(pitch)+.6,z+50*Math.cos(yaw)*Math.cos(pitch))
 cam.up.set(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch))
 if(active===4)cam.position.y+=.9;cam.lookAt(x,active===4?1.5:.6,z);cam.updateProjectionMatrix()
 r.render(scene,cam)
 const used=[]
 for(const [el,p] of labels){
  const q=p.clone().project(cam),a=(1+q.x)*w/2,b=(1-q.y)*h/2
  el.style.left=a+'px';el.style.top=b+'px'
  if(active===4&&w<640&&el.textContent==="40 cm"){el.hidden=true;continue}
  const hide=(active===4)!==el.classList.contains("measure")||!show||b<(w<720?130:70)||b>h-110||used.some(([u,v])=>Math.abs(a-u)<(w<720?45:75)&&Math.abs(b-v)<28)
  el.hidden=hide
  if(!hide)used.push([a,b])
 }
}
views.forEach((b,i)=>b.onclick=()=>{if(i===4&&heating)opts[7].click();if(i===2||i===3||i===4){roof=false;full=true;opts[2].classList.add("on");opts[3].classList.remove("on");build()}view(i)})
opts.forEach((b,i)=>b.onclick=()=>{
 const v=b.classList.toggle('on')
 if(heating&&v&&(i===3||i===1))opts[7].click()
 if(i===0){west=v;if(!v&&site==='west')selectSite('')}
 if(i===1)route=v
 if(i===2){full=v;if(!v){roof=false;opts[3].classList.remove('on')}}
 if(i===3)roof=v
 if(i===4)show=v
 if(i===5)doorsOpen=v
 if(i===7){
  heating=v
  if(v){
   route=full=roof=false;show=true
   for(const j of [1,2,3])opts[j].classList.remove('on')
   opts[4].classList.add('on')
   view(1)
  }
 }
 if(i===6){
  ventOpen=v
  if(v&&!roof){full=true;opts[2].classList.add('on')}
 }
 build()
})
const canvas=r.domElement
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 let a=e.clientX,b=e.clientY
 canvas.onpointermove=m=>{
  const dx=m.clientX-a,dy=m.clientY-b
  a=m.clientX;b=m.clientY
  if(e.button===2||m.shiftKey){
   x-=(dx*Math.cos(yaw)+dy*Math.sin(yaw)/Math.sin(pitch))/scale
   z-=(dy*Math.cos(yaw)/Math.sin(pitch)-dx*Math.sin(yaw))/scale
  }else{
   yaw-=dx*.007;pitch=Math.max(.16,Math.min(Math.PI/2,pitch+dy*.006))
  }
  if(active===4){active=0;zoom=2;pitch=Math.max(.16,pitch)}
  views.forEach(b=>b.classList.remove('on'));draw()
 }
}
canvas.onlostpointercapture=()=>canvas.onpointermove=null
canvas.onwheel=e=>{zoom=Math.min(5,Math.max(.5,zoom*Math.exp(-e.deltaY*.001)));draw()}
window.onresize=()=>{r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(innerWidth,innerHeight);draw()}
view(0);window.onresize();build()



if(location.hash==='#garden')views[3].click()

if(location.hash==='#roof'){opts[3].click();yaw=-.68;pitch=.63;draw()}
if(location.hash==='#west')views[2].click()






if(location.hash==='#entry'){views[2].click();opts[5].click()}


if(location.hash==='#windows'){views[4].click();opts[6].click()}



if(location.hash==='#heat')opts[7].click()


if(['#eastPlant','#westPlant'].includes(location.hash))selectSite(location.hash==='#eastPlant'?'east':'west')
if(location.hash==='#westHeat'){opts[7].click();selectSite('west')}

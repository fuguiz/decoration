// 单位为米，原西北角为原点，北墙向北调整至 northZ，x 向东，z 向南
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

// 正房和北廊共用单坡屋面，南檐 3 m，北墙按卫星图屋面比例向北延伸，坡度仍按 10%
const northZ=-.6,depth=5.2-northZ,rise=depth*.1
const roomZ=(northZ+3.6)/2,lotDepth=14-northZ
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
 box(14.3,5.8,.2,8,lift(14.4),3,wall)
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
// 车库与西廊共用屋面材料，在分隔墙处背向找坡。仅表达空间和开孔，不作结构放样。
const westWedge=eastWedge.clone().rotateY(Math.PI)
function garageRoof(){
 if(H<3)return
 const slope=.07,peak=3+4*slope,steel='#637982',rib='#8ba1a8',trim='#354b52'
 const bays=[1.9,6.7,11.5]
 for(const z of [northZ,13.8])box(-4,z,4,.2,peak-3,3,wall).geometry=eastWedge
 box(0,northZ,.2,lotDepth,peak-3,3,wall)
 if(west){
  const rise=2.25*slope
  for(const z of [5.1,9.8]){
   box(0,z,2.25,.2,peak-3-rise,3,wall)
   box(0,z,2.25,.2,rise,peak-rise,wall).geometry=westWedge
  }
  box(2.15,5.2,.2,4.7,peak-3-rise,3,wall)
 }
 if(!roof)return
 // 屋面局部坐标，切出真实洞口，板肋在窗框及风帽处断开。
 function pitch(dir){
  const root=new T.Group()
  root.position.y=peak;root.rotation.z=Math.atan(dir*slope)
  root.scale.x=Math.hypot(1,slope);model.add(root)
  return (x,z,w,d,h,y,c,glass=false)=>{
   if(w<=0||d<=0)return
   const piece=box(x,z,w,d,h,y,c,glass)
   piece.castShadow=!glass
   root.add(piece)
  }
 }
 const sheet=pitch(1)
 const holes=bays.flatMap(z=>[[-2.95,z-.5,1.2,1],[-.96,z+.58,.36,.36]])
 let last=northZ
 for(const [x,z,w,d] of holes){
  sheet(-4,last,4,z-last,.075,0,steel)
  sheet(-4,z,x+4,d,.075,0,steel)
  sheet(x+w,z,-x-w,d,.075,0,steel)
  last=z+d
  const skylight=w>1,h=skylight?.12:.25
  for(const a of [x-.05,x+w])sheet(a,z-.05,.05,d+.1,h,.075,trim)
  for(const b of [z-.05,z+d])sheet(x,b,w,.05,h,.075,trim)
  if(skylight){
   sheet(x,z,w,d,.025,.17,'#8fddeb',true)
   sheet(x+w/2-.02,z,.04,d,.03,.184,trim)
   for(const b of [z-.07,z+d])sheet(x-.07,b,w+.14,.07,.025,.184,rib)
  }else{
   for(const a of [x-.025,x+w])for(const b of [z-.025,z+d])sheet(a,b,.025,.025,.20,.32,trim)
   for(let i=0;i<4;i++){
    const y=.33+i*.048
    for(const a of [x-.065,x+w])sheet(a,z-.065,.065,d+.13,.022,y,trim)
    for(const b of [z-.065,z+d])sheet(x,b,w,.065,.022,y,trim)
   }
   sheet(x-.135,z-.135,w+.27,d+.27,.06,.52,'#e1e7e3')
  }
 }
 sheet(-4,last,4,14-last,.075,0,steel)
 for(let z=northZ+.15;z<14;z+=.5){
  const hit=holes.find(([,a,,d])=>z>=a-.08&&z<=a+d+.08)
  if(!hit)sheet(-4,z,4,.03,.025,.075,rib)
  else{
   const [x,,w]=hit
   sheet(-4,z,4+x-.05,.03,.025,.075,rib)
   sheet(x+w+.05,z,-x-w-.05,.03,.025,.075,rib)
  }
 }
 sheet(-4,northZ,.16,lotDepth,.105,-.025,trim)
 if(west){
  const hallSheet=pitch(-1)
  hallSheet(0,5.2,2.36,4.7,.075,0,steel)
  for(let z=5.35;z<9.9;z+=.5)hallSheet(0,z,2.36,.03,.025,.075,rib)
  hallSheet(2.34,5.2,.12,4.7,.11,-.025,trim)
  for(const z of [5.2,9.82])hallSheet(0,z,2.36,.08,.12,.075,trim)
 }
 box(-.08,northZ,.25,lotDepth,.06,peak+.095,trim)
 label('车库 · 采光窗 × 3',-2.36,4.2,'green',3.43)
 label('排气口 × 3',-.8,8.7,'cold',3.65)
}
function northRoof(){
 if(H<3)return
 for(const x of [0,westPartition-.1,eastPartition-.1,17.8]){
  box(x,northZ,.2,depth,rise,3,wall).geometry=wedge
 }
 box(.2,northZ,17.6,.2,rise,3,wall)
 box(.2,3.5,17.6,.2,rise*(1-(3.6-northZ)/depth),3,wall)
 if(!roof)return
 const sheet=(x,w,h,offset,c)=>{
  const o=box(x,northZ-.14,w,depth+.36,h,3+offset,c)
  o.position.y+=rise*(1-(o.position.z-northZ)/depth)
  o.scale.z*=Math.hypot(1,rise/depth)
  o.rotation.x=Math.atan(rise/depth)
 }
 sheet(-.14,18.28,.15,0,'#697577')
 for(let i=0;i<=36;i++)sheet(i*.5-.02,.04,.035,.15,'#899495')
 box(-.14,5.39,18.28,.06,.14,2.98,'#514b44')
 label('北高 · 约 '+(3+rise).toFixed(2)+' m',9,northZ+.1,'',3.23+rise)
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
// 北廊门两侧各一柱，西侧长窗中再设一柱。
// 两道门与正房隔墙以主院中线对称，侧廊间的可见立面另取中心。
const axis=18/2,westPartition=5.5,eastPartition=2*axis-westPartition
const westCenter=(.1+westPartition)/2,eastCenter=2*axis-westCenter
const westEdge=2.25,eastEdge=12.15,frontCenter=(westEdge+eastEdge)/2
const postWidth=.24,doorWidth=1.6,centerWindowWidth=2
const entry=[axis-doorWidth/2,axis+doorWidth/2]
// 新柱东边与中正房西窗外沿对齐，保留两米宽的固定窗。
const westGlass=[entry[0]-postWidth-centerWindowWidth,entry[0]-postWidth,1]
const eastGlass=[entry[1]+postWidth,entry[1]+postWidth+centerWindowWidth,1]
const posts=[westGlass[0]-postWidth/2,entry[0]-postWidth/2,entry[1]+postWidth/2]
const leftWindow=[westEdge+.12,westGlass[0]-postWidth,3]
const fixedWindow=[westGlass[0],westGlass[1],5]
const rightWindow=[eastGlass[0],eastGlass[1],4]
const northFront=[[.48,1.72],leftWindow,fixedWindow,entry,rightWindow]
// 西侧门窗关于主院中线镜像到东侧，墙洞和门扇使用同一组坐标。
const westOpenings=[[westCenter-2.2,westCenter-.3,1],[westCenter+.3,westCenter+1.8]]
const northRooms=[...westOpenings,westGlass,entry,eastGlass,
 ...westOpenings.slice().reverse().map(([a,b,g])=>[2*axis-b,2*axis-a,g])]
// 主院南门，门中线与出户检查井同轴。局部 +Z 朝街，两扇绕各自门轴向院内开启。
const gateLeaves=[]
const gateRing=new T.TorusGeometry(.091,.013,12,56)
const gateBoss=new T.CylinderGeometry(1,1,1,48)
const gateCenter=12.85
function swingGate(open){
 for(const [leaf,side] of gateLeaves)leaf.rotation.y=open?side*Math.PI/2:0
}
function mainGate(){
 const tall=H>1.2,iron='#292e30',bronze='#b78346',granite='#595c5b',stone='#c3b9a8'
 gateLeaves.length=0
 for(const side of [1,-1]){
  const hinge=gateCenter-side*.982,cx=gateCenter-side*1.19
  box(cx-.19,13.57,.38,.43,tall?2.69:H,0,stone)
  box(cx-.20,13.55,.40,.46,.29,0,granite)
  box(cx-.20,13.54,.40,.47,.035,.29,iron)
  box(cx-.194,13.55,.388,.455,.018,.325,bronze)
  if(tall){
   for(const y of [.72,1.12,2.18,2.53])box(cx-.19,13.997,.38,.006,.006,y,'#89847a')
   box(cx-.195,13.55,.39,.46,.075,2.57,iron)
   box(cx-.205,13.54,.41,.47,.026,2.645,bronze)
   for(const z of [13.51,14.005]){
    box(cx-.079,z,.158,.065,.72,1.39,iron)
    for(const y of [1.45,2.02])box(cx-.083,z-.005,.166,.075,.024,y,bronze)
   }
  }
  const pivot=new T.Group(),leaf=new T.Group()
  pivot.position.set(hinge,0,13.70)
  leaf.position.z=.085;leaf.scale.x=side
  pivot.add(leaf);model.add(pivot);gateLeaves.push([pivot,side])
  function part(x,z,w,d,h,y,c){
   const o=box(x,z,w,d,h,y,c);leaf.add(o);return o
  }
  const height=tall?2.30:H-.045
  part(0,-.045,.975,.09,height,.045,iron)
  for(const face of [1,-1]){
   const panel=(x,w,y,h,d,c)=>part(x,face>0?.045:-.045-d,w,d,h,y,c)
   for(let j=0;j<8;j++)panel(.068+j*.1055,.101,.186,height-.225,.015,['#78432c','#824931','#73402a','#854c32'][j%4]).name='walnutGate'
   for(const x of [.042,.918])panel(x,.012,.144,height-.14,.023,bronze)
   panel(.041,.89,.144,.012,.026,bronze)
   if(!tall)continue
   panel(.041,.89,2.29,.012,.026,bronze)
   for(const bottom of [true,false])for(const left of [true,false]){
    const y=bottom?.217:2.224,dx=left?1:-1,dy=bottom?1:-1
    const x=left?.091:.885
    for(const [u,v,w,h] of [[0,0,.18,.012],[0,0,.012,.18],[.059,0,.012,.106],[0,.094,.071,.012],[.059,.048,.059,.012],[.106,0,.012,.06]]){
     panel(x+(dx>0?u:-u-w),w,y+(dy>0?v:-v-h),h,.024,bronze)
    }
   }
   for(const [radius,depth,z,c] of [[.136,.022,.073,iron],[.116,.023,.093,bronze],[.098,.023,.105,'#78512d'],[.045,.046,.126,bronze]]){
    const boss=part(0,0,1,1,1,0,c)
    boss.geometry=gateBoss;boss.rotation.x=Math.PI/2;boss.scale.set(radius,depth,radius)
    boss.position.set(.762,1.28,face*z)
   }
   const ring=new T.Mesh(gateRing,mats[bronze])
   ring.position.set(.762,1.199,face*.15);leaf.add(ring)
  }
 }
 swingGate(doorsOpen)
 if(!tall)return
 // 横向叠檐、木色檐底及门楣格栅
 const band=(w,z,d,y,h,c)=>box(gateCenter-w/2,z,w,d,h,y,c)
 band(2.1,13.61,.34,2.36,.33,iron)
 for(let j=-14;j<=14;j++)box(gateCenter+j*.064-.014,13.95,.028,.036,.2,2.425,'#815437')
 for(const y of [2.394,2.633])band(2.01,13.948,.043,y,.017,bronze)
 band(2.83,13.34,.65,2.69,.095,'#53392c')
 band(2.93,13.25,.75,2.785,.092,iron)
 band(3.01,13.19,.81,2.877,.025,bronze)
 band(3.08,13.12,.88,2.902,.12,iron)
 band(3.0,13.16,.81,3.022,.035,granite)
 for(const [x,w] of [[2.25,9.20],[14.25,.15]])box(x,13.77,w,.26,.055,1.9,granite)
}
function doors(){
 mainGate()
 addDoor(false,13.9,-3.5,-.5)

 if(west)addDoor(true,.1,7.65,8.65,true,-1)
 label('车库大门',-2,14.45,'door')

 if(west)label('侧门',-.37,8.3,'door',Math.min(H,2.25)+.12)
 for(const [a,b,g] of northRooms)if(!g)addDoor(false,3.6,a,b)
 addDoor(true,14.4,7.9,9.3)
 addDoor(false,11.8,14.9,16)
 addDoor(false,5.2,.48,1.72,true,-1)
 if(west){
  addDoor(false,9.9,.65,1.65,true,1)
  addDoor(true,2.25,8,9.25)
  if(!roof)label('两廊单开门',1.45,5.2,'door',Math.min(H,2.25)+.12)
 }else addDoor(true,2.25,10.5,11.5,true)
 addDoor(false,5.2,...entry)
 addDoor(true,12.15,7.8,9.4)
}
let ventOpen=false
// 从院内看，两侧开启扇镜像布置。下部固定，上部上悬外开。
const finishedFloor=document.body.dataset.finish ? .092 : .08
const corridorHead=2.68
// 北廊端窗沿廊中线对齐，独立于临街备选窗。
const hallEndWindow=[4.4-.45,4.4+.45,7]
const roomSill=finishedFloor+.8, corridorSill=finishedFloor+.5
function corridorWindow(vertical,at,start,end,farEnd){
 const w=end-start,top=Math.min(H,corridorHead),sill=corridorSill,split=1.02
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
 for(const btn of siteBar.querySelectorAll('[data-site]'))btn.classList.toggle('on',btn.dataset.site===site)
 if(site){
  roof=false;full=false;route=false;show=true;west=true
  for(const i of [1,2,3])opts[i].classList.remove('on')
  for(const i of [0,4])opts[i].classList.add('on')
  view(1)
 }
 build()
}
for(const btn of siteBar.querySelectorAll('[data-site]'))btn.onclick=()=>selectSite(site===btn.dataset.site?'':btn.dataset.site)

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
 function roomFields(start,end,n,color){
  const span=(end-start-.4)/n
  for(let i=0;i<n;i++)field(start+.3+i*span,northZ+.45,span-.2,2.83-northZ,color)
 }
 roomFields(.2,westPartition-.1,2,A)
 roomFields(westPartition+.1,eastPartition-.1,3,A)
 for(const x of [.46,6.23])field(x,4.13,5.54,.76,A)
 field(.46,10.42,1.44,3.08,A,true)
 roomFields(eastPartition+.1,17.8,2,B)
 field(12,4.13,5.54,.76,B)
 for(const z of [5.56,8.61])field(12.5,z,1.55,2.82,B,true)
 for(const z of [6.08,8.88])field(14.8,z,2.82,2.55,B)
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
 cabinet(14.98,5.46,B,'B',7)
 label('卫生间 · 独立 1 路',1.14,12.65,'heatA')
 label('西廊仅过保温管',1.32,7.75,'cold')
 label('西正房 ×2',westCenter,roomZ)
 label('中正房 ×3',9,roomZ)
 label('东正房 ×2',eastCenter,roomZ)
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
 pair([[tx,tz],[tx,5.46],[14.98,5.46]],.26)
 box(tx-.15,tz-.15,.3,.3,.16,.24,'#43324b')
 label('T · 供回水分支',tx,5.67,'green')
 label('A 西组 · 8 路',5.2,3.36,'heatA')
 label('B 东组 · 7 路',14.98,5.94,'heatB')
 label('A 支管 5.7 m',7.56,3.26)
 label('B 支管 5.7 m',12.88,5.58)
 label(fromWest?'西侧起点 · 假设':'东侧起点 · 假设',fromWest?2.3:16.3,fromWest?10.95:12.11,'green')
 label(fromWest?'共用段约 15.1 m':'共用段约 14.2 m',fromWest?2.65:16.52,7.16,'cold')
 label('红供蓝回 · 标注为单程水平距离',7.6,8.68,'green')

}

// 临街默认实墙，备选高窗离地 2.15 m，宽 90 cm、高 45 cm。
const streetHigh=new URLSearchParams(location.search).has('high')
function streetWindows(cx){
 return streetHigh?[[cx-.45,cx+.45,6]]:[]
}
let showBeds=true
const cushion=new T.SphereGeometry(1,24,14)
function bedroom(headWall,direction){
 const start=model.children.length,cx=0,head=0
 // 1.8 × 2 m 床垫，另留床架和床头厚度。
 box(cx-.88,head+.08,1.76,1.94,.21,.1,'#604c3a')
 box(cx-.96,head,1.92,2.1,.16,.27,'#936f50')
 box(cx-.99,head-.08,1.98,.1,.97,.1,'#896449')
 box(cx-.93,head-.025,1.86,.07,.53,.48,'#bcaa92')
 box(cx-.9,head+.045,1.8,2,.18,.43,'#fff9ef')
 box(cx-.93,head+.57,1.86,1.52,.135,.555,'#ede7da')
 box(cx-.935,head+.5,1.87,.22,.11,.615,'#faf6eb')
 box(cx-.94,head+1.54,1.88,.41,.06,.68,'#748b80')
 for(const dir of [-1,1]){
  const pillow=box(0,0,1,1,1,0,'#fffaf3')
  pillow.geometry=cushion
  pillow.position.set(cx+dir*.43,.682,head+.29)
  pillow.scale.set(.39,.1,.223)
  pillow.rotation.x=.16
  const x=cx+dir*1.29
  box(x-.235,head+.025,.47,.42,.39,.1,'#997352')
  box(x-.25,head+.01,.5,.45,.035,.49,'#b48d68')
  box(x-.22,head+.447,.44,.012,.012,.33,'#674a36')
 }
 // 床长沿东西方向，床头距完成墙面留出踢脚线余量。
 const group=new T.Group()
 group.add(...model.children.slice(start))
 group.rotation.y=direction*Math.PI/2
 group.position.set(headWall+direction*.12,0,roomZ)
 model.add(group)
}
// 两处东北角用无外挑床架，床头靠东，南侧留作上下床。
function cornerBed(east,north,sideClearance=0){
 const x=east-2.08,z=north
 box(x+.035,z+.025,2.04,1.93,.22,.095,'#604c3a')
 box(x,z,2.08,2,.18,.26,'#9b7654')
 box(east-.08,z,.08,2,.98,.1,'#855f43')
 box(east-.105,z+.045,.03,1.91,.53,.48,'#ccb59a')
 box(x,z,2,2,.16,.44,'#faf3e6')
 box(x,z,1.49,2,.14,.56,'#ece3d1')
 box(x+1.32,z,.18,2,.05,.69,'#faf6ee')
 box(x+.18,z,.37,2,.045,.7,'#728c83')
 for(const offset of [.53,1.47]){
  const pillow=box(0,0,1,1,1,0,'#fffaf3')
  pillow.geometry=cushion
  pillow.position.set(east-.36,.68,z+offset)
  pillow.scale.set(.21,.1,.405);pillow.rotation.z=.15
 }
 for(const offset of [.03,1.02]){
  if(offset+.95>2.08-sideClearance)continue
  box(x+offset,z+2,.95,.015,.135,.28,'#b58d67')
  box(x+offset+.37,z+2.016,.21,.012,.015,.373,'#564636')
 }
}
// 在局部坐标建模，柜门朝向局部 +Z。
function placeFurniture(x,z,angle,make){
 const group=new T.Group(),start=model.children.length
 make()
 group.add(...model.children.slice(start))
 group.rotation.y=angle;group.position.set(x,0,z)
 model.add(group)
}
function wardrobe(x,z,angle,w,n){
 const h=H<3?1.03:2.6
 placeFurniture(x,z,angle,()=>{
  box(0,0,w,.56,h,.1,'#976f4e')
  const step=(w-.06)/n
  for(let i=0;i<n;i++){
   const a=.03+i*step
   box(a, .56,step-.006,.03,h-.13,.19,'#e2d8c6')
   box(a+(i%2?.045:step-.06),.59,.014,.014,.38,.65,'#695541')
   if(h>2)box(a,.591,step-.006,.004,.008,2.17,'#a8957f')
  }
 })
}
function sofa(x,z,angle,length){
 placeFurniture(x,z,angle,()=>{
  box(0,0,length,.81,.31,.15,'#788876')
  box(0,0,length,.14,.65,.24,'#899883')
  for(const a of [0,length-.12])box(a,0,.12,.82,.5,.18,'#85957e')
  const w=(length-.25)/2
  for(const a of [.125,.125+w]){
   box(a,.13,w-.012,.69,.14,.43,'#b4beab')
   box(a,.12,w-.012,.17,.43,.53,'#a1ad97').rotation.x=.12
  }
 })
}
// 中正房北墙，电视柜东端与床尾之间净宽 2.22 m。
function walnutCabinet(){
 const w=1.8,d=.55,x=(8.1+10.32-w)/2,z=northZ+.25
 const level=finishedFloor
 const walnut='#865334',grain='#995f3c',trim='#643b28',shadow='#422a20',brass='#dcb374'
 // 以正面为基准，面板向外逐层收边。
 function piece(u,y,width,height,depth,front,color){
  const o=box(x+u,z+d+front-depth,width,depth,height,level+y,color)
  if(color===grain||color===walnut)o.name=width>height?'walnutAcross':'walnutUpright'
  return o
 }
 piece(.095,0,w-.19,.095,.41,-.08,shadow)
 piece(.036,.08,w-.072,.052,.51,-.018,trim)
 piece(.04,.132,w-.08,.964,.465,-.055,shadow)
 for(const u of [.035,w-.094]){
  piece(u,.13,.059,.973,.52,-.014,walnut)
  for(let i=0;i<3;i++)piece(u+.011+i*.015,.16,.006,.91,.008,-.009,trim)
 }
 piece(.04,.855,w-.08,.031,.51,-.016,trim)
 piece(.024,1.09,w-.048,.04,.52,-.012,trim)
 piece(.023,1.125,w-.046,.009,.53,-.008,brass)
 piece(0,1.134,w,.066,d,0,walnut)
 const span=w-.2
 for(let i=0;i<3;i++){
  const a=.1+i*span/3,b=span/3-.007,c=a+b/2
  piece(a,.891,b,.194,.047,-.012,grain)
  for(const dx of [-.073,.065])piece(c+dx,.97,.012,.035,.035,.021,brass)
  piece(c-.094,.981,.188,.015,.014,.032,brass)
 }
 for(let i=0;i<4;i++){
  const a=.1+i*span/4,b=span/4-.007
  piece(a,.14,b,.707,.03,-.028,trim)
  piece(a+.047,.187,b-.094,.613,.015,-.019,grain)
  for(const u of [a,a+b-.04])piece(u,.14,.04,.707,.03,-.009,walnut)
  for(const y of [.14,.807])piece(a+.04,y,b-.08,.04,.03,-.009,walnut)
  const c=i%2?a+.025:a+b-.025
  for(const y of [.536,.699])piece(c-.011,y,.022,.026,.032,.02,brass)
  piece(c-.008,.513,.016,.232,.015,.03,brass)
 }
}
function furnishNorth(){
 bedroom(.2,1)
 bedroom(17.8,-1)
 // 北墙衣柜在床尾以外，柜门朝南，东西两间镜像。
 const sideWidth=2.3,westStart=2.68
 for(const start of [westStart,2*axis-westStart-sideWidth]){
  wardrobe(start,northZ+.21,0,sideWidth,4)
 }
 // 正房东墙柜从床南沿起排，靠柜处取消床侧抽屉，南窗前留 30 cm。
 const eastFace=eastPartition-.1,bedNorth=northZ+.2
 cornerBed(eastFace,bedNorth,.62)
 wardrobe(eastFace-.01,bedNorth+2,-Math.PI/2,1.6,4)
 // 北墙电视，西墙与南窗前的两组沙发共用茶几。
 box(6.29,-.31,1.62,.075,.94,.88,'#242726')
 box(6.315,-.233,1.57,.008,.89,.905,'#384447')
 box(6.12,-.32,1.96,.34,.24,.28,'#966d50')
 box(6.1,-.33,2,.36,.035,.52,'#cbad87')
 walnutCabinet()
 box(5.9,.45,2.06,2.44,.012,.095,'#c6bca6')
 sofa(5.62,2.46,Math.PI/2,2.22)
 sofa(7.99,3.39,Math.PI,2.34)
 box(6.94,1.22,.65,.43,.28,.11,'#845f42')
 box(6.8,1.13,.93,.61,.055,.39,'#b6906a')
}
function furnishKitchen(){
 cornerBed(17.8,5.8)
 wardrobe(17.79,7.84,-Math.PI/2,.82,2)
 const counter='#eee8db',base='#957355',metal='#889290',dark='#2e3335'
 // 东侧地柜，南墙从储物室门东侧起排。
 box(17.21,8.69,.58,3,.76,.14,base)
 box(16.07,11.12,1.14,.57,.76,.14,base)
 for(let i=0;i<5;i++){
  const z=8.70+i*.48
  box(17.19,z,.02,.472,.69,.2,'#b38f6e')
  box(17.17,z+.13,.02,.21,.014,.81,dark)
 }
 for(const x of [16.08,16.63]){
  box(x,11.09,.54,.03,.69,.2,'#b38f6e')
  box(x+.17,11.075,.2,.02,.014,.81,dark)
 }
 box(17.16,8.69,.64,3,.054,.9,counter)
 // 水盆开孔，台面分四段绕开盆口。
 box(16.05,11.06,.18,.64,.054,.9,counter)
 box(16.97,11.06,.19,.64,.054,.9,counter)
 for(const z of [11.06,11.53])box(16.23,z,.74,z===11.06?.07:.17,.054,.9,counter)
 box(16.23,11.13,.74,.4,.016,.903,metal)
 box(16.26,11.16,.68,.34,.014,.919,'#586c70')
 box(16.57,11.58,.045,.045,.35,.95,metal)
 box(16.57,11.36,.045,.25,.04,1.28,metal)
 box(16.57,11.36,.045,.045,.1,1.22,metal)
 box(17.235,9.91,.49,.83,.025,.955,dark)
 for(const z of [10.12,10.53]){
  for(const [radius,y,c] of [[.155,.99,metal],[.137,1,dark]]){
   const ring=new T.Mesh(hobDisk,mats[c])
   ring.position.set(17.48,y,z);ring.scale.set(radius,.012,radius);model.add(ring)
  }
 }
 if(H<3)return
 for(let i=0;i<3;i++){
  box(17.44,8.71+i*.38,.35,.375,.94,1.73,'#e2d9c7')
 }
 box(17.48,10.16,.31,.34,.95,1.77,metal)
 box(17.22,9.87,.57,.91,.105,1.75,dark)
 for(let i=0;i<3;i++)box(16.07+i*.56,11.34,.55,.35,.94,1.73,'#e2d9c7')
}
const hobDisk=new T.CylinderGeometry(1,1,1,36)
// 东廊南端净宽 2.05 m，基站向北出入。厨房北墙南退后影音区净深 1.90 m。
const robotDisc=new T.CylinderGeometry(.175,.175,.1,36)
function hallFurniture(){
 const oak='#a9754c',sage='#627c71',linen='#b4c5ad',iron='#364644',ivory='#f7f1e4'
 // 1 区 · 西侧洗漱，东侧基站，上部镜柜及收纳吊柜。
 box(12.51,11.09,1.71,.6,.05,.9,ivory)
 box(12.54,11.13,.96,.55,.68,.22,oak)
 for(const y of [.24,.56]){
  box(12.56,11.108,.92,.025,.298,y,'#c8986a')
  box(12.91,11.085,.22,.025,.014,y+.23,iron)
 }
 box(14.17,11.11,.045,.57,.81,.09,oak)
 box(12.69,11.18,.66,.36,.022,.95,'#d1d4ca')
 box(12.72,11.21,.60,.30,.012,.972,'#b5c8c5')
 box(13,11.59,.04,.04,.22,.95,iron)
 box(13,11.43,.04,.2,.035,1.15,iron)
 box(13.61,11.22,.46,.42,.61,.093,'#faf8f0')
 box(13.63,11.2,.42,.025,.19,.12,iron)
 box(13.72,11.2,.24,.035,.02,.57,'#779790')
 const bot=new T.Mesh(robotDisc,mats[ivory])
 bot.position.set(13.84,.15,11.19);model.add(bot)
 box(13.78,11.16,.12,.024,.009,.2,iron)
 if(H>1.2){
  // 柜体满墙到顶，门扇与侧墙之间用封板收口。
  const west=12.25,east=14.30,width=east-west,top=document.body.dataset.finish?2.94:H
  const side=.045,gap=.006,door=(width-2*side-5*gap)/4
  box(west,11.44,width,.26,top-1.23,1.23,oak)
  for(const x of [west,east-side])box(x,11.415,side,.025,top-1.23,1.23,oak)
  box(west+side,11.415,width-2*side,.025,.04,top-.04,ivory)
  for(let i=0;i<4;i++){
   const a=west+side+gap+i*(door+gap)
   box(a,11.415,door,.026,top-.04-gap-2.13,2.13,ivory)
   box(a,11.415,door,.026,.85,1.255,i<2?'#b9d2d6':'#e4d5bd')
   if(i>=2)box(a+(i===2?door-.05:.036),11.39,.014,.025,.16,1.36,iron)
  }
 }
 // 2 区 · L 形矮沙发，南侧电视，独立可移动窄吧台。
 box(15.13,3.73,2.62,.59,.26,.13,sage)
 box(17.15,4.32,.6,1.09,.26,.13,sage)
 for(let i=0;i<4;i++){
  const a=15.14+i*.65
  box(a,3.81,.638,.52,.14,.37,linen)
  box(a,3.73,.635,.115,.39,.43,sage).rotation.x=-.11
 }
 for(const z of [4.34,4.88]){
  box(17.14,z,.52,.525,.14,.37,linen)
  box(17.64,z,.115,.53,.39,.43,sage)
 }
 for(const [a,b] of [[15.29,3.87],[17.23,4.01]])box(a,b,.29,.15,.31,.49,'#ce9358').rotation.x=-.17
 box(15.69,4.81,1.06,.35,.054,.84,oak)
 for(const a of [15.76,16.64]){
  for(const z of [4.85,5.09])box(a,z,.035,.035,.75,.09,iron)
  box(a,4.83,.04,.32,.035,.1,iron)
 }
 box(15.76,5.09,.9,.03,.038,.315,iron)
 box(15.86,5.499,1.15,.095,.04,.83,oak)
 if(H>1.2){
  box(15.84,5.529,1.15,.06,.655,1.09,'#1c272b')
  box(15.862,5.516,1.106,.014,.61,1.112,'#263942')
  box(16.10,5.516,.62,.047,.05,.993,iron)
 }
}
// 西廊北入户方案。保留东窗洞，厕间前隔断在窗前另设收口。
const bathDoors=[],bathReturns=[]
const bathBowl=new T.CylinderGeometry(1,.78,1,48)
function furnishBath(){
 const f=finishedFloor,white='#faf9f2',teal='#567673',dark='#324e4d',sand='#d8c4a7',wood='#ae784c'
 const tall=H>1.2
 function b(x,z,w,d,h,y,c){
  return box(x,z,w,d,h,f+y,c)
 }
 function ellipse(x,z,w,d,h,y,c){
  const o=b(x-w/2,z-d/2,w,d,h,y,c)
  o.geometry=bathBowl;o.scale.set(w/2,h,d/2)
 }
 // 东墙台盆和镜柜，西墙上开盖洗衣机。坐标与卫生间水电图共用同一方向。
 b(1.745,10.025,.39,.77,.59,.20,wood)
 for(const y of [.22,.51]){
  b(1.727,10.04,.018,.74,.265,y,'#c69870')
  b(1.709,10.29,.018,.24,.015,y+.2,dark)
 }
 b(1.71,10.01,.44,.8,.055,.79,white)
 ellipse(1.90,10.41,.36,.64,.018,.845,'#a1bfbd')
 ellipse(1.90,10.41,.32,.59,.012,.862,'#d8e8e6')
 ellipse(1.90,10.41,.045,.045,.008,.874,dark)
 b(2.09,10.39,.032,.032,.17,.84,dark)
 b(1.95,10.39,.17,.032,.026,1,dark)
 if(tall){
  b(2.07,10.02,.068,.78,.88,1.1,teal)
  b(2.058,10.04,.012,.74,.84,1.12,'#adcdcf')
  b(2.053,10.405,.008,.01,.84,1.12,teal)
  b(.21,10.56,.118,.036,.04,1.08,teal)
  b(.28,10.55,.045,.055,.05,1.115,dark)
 }
 b(.26,10.07,.55,.59,.865,.02,'#e6e9e7')
 b(.255,10.065,.56,.60,.042,.885,white)
 b(.37,10.092,.414,.545,.015,.927,dark)
 b(.4,10.121,.35,.486,.012,.942,'#799799')
 b(.275,10.09,.088,.54,.018,.927,'#50615f')
 for(let i=0;i<4;i++)ellipse(.319,10.16+i*.055,.025,.025,.012,.945,white)
 b(.301,10.46,.036,.12,.01,.945,'#9ecfcc')
 // 三处独立折叠门。门组仅表现收拢、关闭两种状态。
 const high=tall?2.24:.69
 function wallPanel(x,z,w,d,c){
  b(x,z,w,d,high,0,c)
  b(x,z,w,d,.025,high,dark)
 }
 function fold(x,z,len,side,c){
  const set=[]
  const part=(...args)=>set.push(b(...args))
  const piece=(u,v,w,d,h,y,col)=>side?part(x+v,z+u,d,w,h,y,col):part(x+u,z+v,w,d,h,y,col)
  piece(0,0,len,.038,high-.05,.035,c)
  for(const u of [0,len/2-.008,len-.016])piece(u,-.004,.016,.046,high-.035,.025,dark)
  if(tall){
   piece(.07,-.006,len-.14,.05,.045,1.68,'#e5dfca')
   piece(len-.096,side?.04:-.035,.022,.035,.21,.91,dark)
   piece(len-.135,side?.04:-.022,.065,.022,.055,1.19,'#af8551')
  }
  for(const o of set)o.visible=!doorsOpen
  bathDoors.push(...set)
 }
 wallPanel(.2,10.75,.56,.04,'#a3c1bc')
 // 南侧门洞居中，向内折叠，东侧斜边为固定隔断。
 for(const x of [.2,1.04])wallPanel(x,11.69,.14,.04,teal)
 fold(.34,11.69,.70,false,'#8fbab6')
 wallPanel(1.14,11.47,.04,.22,teal)
 const diagonal=Math.hypot(.42,.72)
 placeFurniture(.76,10.75,-Math.atan2(.72,.42),()=>{
  wallPanel(0,0,diagonal,.04,'#a3c1bc')
 })
 const tray=new T.Shape()
 tray.moveTo(.21,-10.79);tray.lineTo(.735,-10.79);tray.lineTo(1.14,-11.49)
 tray.lineTo(1.14,-11.69);tray.lineTo(.21,-11.69);tray.closePath()
 const base=b(0,0,1,1,1,0,'#819e99')
 base.geometry=new T.ShapeGeometry(tray);base.rotation.x=-Math.PI/2;base.position.set(0,f+.016,0)
 b(.245,10.84,.065,.79,.014,.016,dark)
 for(let i=0;i<12;i++)b(.25,10.86+i*.063,.055,.018,.005,.03,'#becbc5')
 b(.246,11.07,.06,.33,.064,.92,dark)
 if(tall){
  b(.254,11.22,.032,.032,1.2,.96,dark)
  b(.254,11.22,.38,.032,.035,2.13,dark)
  ellipse(.63,11.235,.26,.26,.034,2.1,dark)
  b(.238,11.45,.125,.19,.032,1.23,teal)
  for(const z of [11.47,11.55])b(.262,z,.064,.06,.185,1.26,white)
 }
 wallPanel(1.15,12.49,.05,1.31,teal)
 for(const x of [.2,1.2]){
  const start=model.children.length
  wallPanel(x,12.49,.125,.04,teal)
  wallPanel(x+.825,12.49,.125,.04,teal)
  bathReturns.push(...model.children.slice(start))
  fold(x+.125,12.49,.7,false,x<1?sand:'#d3b899')
 }
 // 东窗内侧遮挡视线，分隔收至实板。
 wallPanel(2.12,12.42,.03,1.36,'#ccd9d5')
 b(.475,13.64,.40,.145,.735,.025,white)
 b(.46,13.625,.43,.17,.04,.76,white)
 ellipse(.675,13.7,.065,.065,.009,.80,teal)
 ellipse(.675,13.405,.37,.52,.365,.015,white)
 ellipse(.675,13.4,.39,.535,.045,.38,'#e1e7e5')
 ellipse(.675,13.4,.304,.43,.017,.425,'#789691')
 ellipse(.675,13.4,.258,.38,.012,.442,'#bed5d6')
 b(1.41,12.87,.53,.65,.024,.005,white)
 ellipse(1.675,13.19,.27,.51,.018,.03,'#96aca9')
 ellipse(1.675,13.33,.14,.16,.012,.048,dark)
 for(const x of [1.435,1.824])for(let i=0;i<9;i++)b(x,12.94+i*.059,.09,.019,.009,.029,'#c5d5d0')
 b(1.5,13.712,.35,.065,.23,.78,white)
 b(1.62,13.694,.11,.02,.064,.88,teal)
 b(1.65,13.725,.05,.045,.78,0,teal)
 b(1.65,13.51,.05,.26,.046,.005,teal)
}
function build(){
 model.clear();tags.replaceChildren();labels.length=0;bathDoors.length=0;bathReturns.length=0
 H=full||roof?3:1.12
 box(-80,-80,160,160,.1,-.5,'#eeeee9')
 // 西侧院位于原西墙外，暂按南北通长，南侧开大门
 const sideWidth=4
 box(-sideWidth-.12,northZ-.12,18.24+sideWidth,lotDepth+.24,.36,-.4,'#aaa99e')
 box(-sideWidth,northZ,sideWidth,lotDepth,.04,-.04,'#ded6bd')
 for(let i=1;i<sideWidth;i++)box(-i,northZ,.012,lotDepth,.002,0,'#c8bfa6')
 for(let i=1;i<14;i++)box(-sideWidth,i,sideWidth,.012,.002,0,'#c8bfa6')

 box(-sideWidth,northZ,.2,lotDepth,H,0,wall)
 box(.2-sideWidth,northZ,sideWidth-.2,.2,H,0,wall)
 if(!site&&!roof)label('车库',-sideWidth/2,6.1,'yard')
 if(!roof)label('宽约 4 m',-sideWidth/2,7.1)
 box(0,northZ,18,lotDepth,.04,-.04,'#d9d8cc')
 for(let i=1;i<18;i++)box(i,northZ,.012,lotDepth,.002,0,'#bdbfb4')
 for(let i=1;i<14;i++)box(0,i,18,.012,.002,0,'#bdbfb4')
 const slab=(x,z,w,d,c=floor)=>box(x,z,w,d,.08,0,c)
 slab(0,northZ,18,3.6-northZ);slab(0,3.6,18,1.6,hall)
 slab(12.15,5.2,2.25,6.6,hall);slab(14.4,5.2,3.6,.5,hall);slab(14.4,5.7,3.6,8.3)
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
   if(g===6||g===7){
    const head=g===7?corridorHead:2.6,sill=head-.45,top=Math.min(height,head)
    part(a,b,0,Math.min(height,sill),wall)
    if(top>sill){
     part(a,b,sill,top-sill,g===7?pane:'#a6c9ca',.035)
     for(const p of [a,b-.05])part(p,p+.05,sill,top-sill,frame,.09)
     for(const y of [sill,top-.05])part(a,b,y,.05,frame,.09)
     part(a,b,top,height-top,wall)
    }
   }else if(g===3||g===4){
    part(a,b,0,corridorSill,wall)
    corridorWindow(vertical,pos,a,b,g===4)
    part(a,b,corridorHead,height-corridorHead,wall)
   }else if(g){
    const sill=g===5?corridorSill:roomSill,head=g===5?corridorHead:2.45
    const top=Math.min(height,head)
    part(a,b,0,Math.min(height,sill),wall)
    part(a,b,sill,top-sill,g===2?'#a6c9ca':pane,.04)
    for(const p of [a,(a+b-.045)/2,b-.045])part(p,p+.045,sill,top-sill,frame,.08)
    part(a,b,sill,Math.min(.05,top-sill),frame,.1)
    if(top>=head)part(a,b,head-.05,.05,frame,.1)
    part(a,b,top,height-top,wall)
   }else part(a,b,2.25,height-2.25,wall)
   last=b
  }
  part(last,end,0,height,wall)
 }
 const X=(...a)=>line(false,...a), Z=(...a)=>line(true,...a)
 X(northZ+.1,0,18)
 X(13.9,-3.8,0,[[-3.5,-.5]])
 Z(.1,northZ,14,west?[hallEndWindow,[7.65,8.65]]:[hallEndWindow])
 Z(17.9,northZ,5.7,[hallEndWindow]);Z(17.9,5.7,11.8);Z(17.9,11.8,14)
 for(const x of [westPartition,eastPartition])Z(x,northZ,3.6)
 X(3.6,0,18,northRooms)
 // 东廊、北廊交界处无门无隔墙
 X(5.2,0,eastEdge+.1,northFront)
 for(const cx of posts){
  box(cx-postWidth/2,5.07,postWidth,.27,H,0,'#d3c4ad')
  box(cx-.14,5.05,.28,.31,.2,0,'#82776a')
  if(H===3)box(cx-.14,5.05,.28,.31,.12,2.88,'#ad9275')
 }
 X(5.7,14.3,18)
 const sideStart=model.children.length
 if(west)Z(2.25,5.2,9.9,[[5.6,7.6,3],[8,9.25]])
 X(9.9,0,2.25,west?[[.65,1.65]]:[])
 Z(2.25,9.9,14,west?[[11.65,13.65,2]]:[[10.5,11.5],[11.65,13.65,2]])
 Z(12.15,5.2,11.8,[[5.6,7.4,3],[7.8,9.4],[9.8,11.4,4]])
 for(const obj of model.children.slice(sideStart))obj.layers.set(1)
 Z(14.4,5.7,14,[[6.25,7.45,1],[7.9,9.3],[9.7,11.2,1],[12.1,13.3,1]])
 X(11.8,12.05,14.4)
 X(11.8,14.4,18,[[14.9,16]])
 X(13.9,0,2.25,streetWindows(1.175))
 X(13.9,2.25,14.4,[[11.85,13.85]],Math.min(H,1.9))
 X(13.9,14.4,18,streetWindows(16.15))
 garden()
 northRoof()
 eastRoof()
 garageRoof()
 doors()
 if(showBeds&&!heating){furnishNorth();furnishKitchen();hallFurniture();if(west)furnishBath()}
 if(roof){
  const cap=(x,z,w,d,c='#c4c7bf')=>box(x,z,w,d,.16,3,c)


  cap(0,9.9,2.25,4.1)
 }
 if(route){
  const y=roof?3.75:.09,c='#cb6529'
  box(axis-.065,2.4,.13,2.1,.02,y,c);box(1,4.37,axis-1,.13,.02,y,c)
  box(1,4.4,.13,west?6.6:4.25,.02,y,c)
  if(!west){
   box(1,8.52,2.2,.13,.02,y,c);box(3.07,8.6,.13,2.46,.02,y,c)
   box(1,10.93,2.2,.13,.02,y,c)
  }
  for(const [x,z] of [[axis,2.4],[1.06,11]])box(x-.16,z-.16,.32,.32,.03,y,c)
 }
 for(const [s,x,z] of [['西正房',westCenter,roomZ],['中正房',9,roomZ],['东正房',eastCenter,roomZ],['厨房',16.2,8.4],['储物室',16.2,12.8],['卫生间',1.1,12.2]])label(s,x,showBeds&&!roof&&z===roomZ?2.74:z,'',roof?3.2:.18)
 if(showBeds&&!roof&&!heating){
  label('① 洗漱',13.29,11.39,'green',.99)
  label('② 休闲',16.48,4.58,'green',.88)
  label('客厅',6.78,1.08,'green',1.03)
  label('大床',11.36,.6,'green',.82)
  label('大床',16.76,6.8,'green',.82)
 }
 for(const [s,x,z] of [['北廊',6,4.4],['东廊',13.25,8.5],...(west?[['西廊 · 无地暖',1.1,7.4]]:[])])label(s,x,z,x===1.1?'cold':'green',roof?3.55:.18)
 for(const [a,b,g] of [leftWindow,fixedWindow,entry,rightWindow]){
  label((g?'窗':'双门')+' '+(b-a).toFixed(2)+' m',(a+b)/2,5.2,'measure',3.32)
 }
 for(const cx of [leftWindow[0]+.39,rightWindow[1]-.39])label('上悬扇',cx,5.2,'measure',1.8)
 label('露天庭院',frontCenter,9,'yard');label('院门',12.85,14.35)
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
let innerFacade=false
let yaw,pitch,zoom,x,z,scale,active=0
const views=[...document.querySelectorAll('nav button')],opts=[...document.querySelectorAll('aside button')]
function view(i){
 innerFacade=i===6
 active=innerFacade?4:i===5?0:i
 views.forEach((b,j)=>b.classList.toggle('on',j===(innerFacade?6:active)))
 ;[yaw,pitch,zoom,x,z]=[[.32,1.01,1,7,7],[0,Math.PI/2,.93,7,6.55],[-.46,.82,1.56,1,7.1],[1.96,.58,2.32,3.6,11.65],[0,.02,1,innerFacade?axis:frontCenter,5.2]][active]
 draw()
}
function draw(){
 if(document.body.dataset.finish||document.body.dataset.points)return
 if(!site&&!heating)footer.textContent=roof?'车库与西廊同材分坡 · 岩棉夹芯彩钢板 · 3 扇采光窗 / 3 处排气预留 · 仅为方案示意':active===4&&innerFacade?'中正房 · 门洞 '+doorWidth.toFixed(2)+' m · 两侧窗各 '+centerWindowWidth.toFixed(2)+' m · 窗台 80 cm · 与北廊门共用中线':active===4?
  '北廊 · 西窗间一柱，门两侧各一柱 · 柱宽 '+postWidth*100+' cm · 尺寸暂估':normalText
 const w=innerWidth,h=innerHeight
 scale=Math.min(w/(active===1?24:active===0?27:24),(h-(w<720?260:190))/(active===1?16:active===0?20:19))*zoom
 if(active===4)scale=Math.min(w/11.5,(h-220)/5.6)*zoom
 // 正房立面剖去廊前墙，北廊立面隐藏侧廊的遮挡。
 if(active===4)cam.layers.disable(1)
 else cam.layers.enable(1)
 cam.near=active===4?(innerFacade?51.1:49.44):.1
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
  const hide=(active===4&&innerFacade)||(active===4)!==el.classList.contains("measure")||!show||b<(w<720?130:70)||b>h-110||used.some(([u,v])=>Math.abs(a-u)<(w<720?45:75)&&Math.abs(b-v)<28)
  el.hidden=hide
  if(!hide)used.push([a,b])
 }
}
views.forEach((b,i)=>b.onclick=()=>{if((i===4||i===6)&&heating)opts[7].click();if(i===2||i===3||i===4||i===6){roof=false;full=true;opts[2].classList.add("on");opts[3].classList.remove("on");build()}view(i)})
opts.forEach((b,i)=>b.onclick=()=>{
 const v=b.classList.toggle('on')
 if(heating&&v&&(i===3||i===1))opts[7].click()
 if(i===0){west=v;if(!v&&site==='west')selectSite('')}
 if(i===1)route=v
 if(i===2){full=v;if(!v){roof=false;opts[3].classList.remove('on')}}
 if(i===3)roof=v
 if(i===4)show=v
 if(i===5)doorsOpen=v
 if(i===8)showBeds=v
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
const highButton=document.querySelector('#street')
highButton.classList.toggle('on',streetHigh)
highButton.setAttribute('aria-pressed',String(streetHigh))
highButton.onclick=()=>{
 const url=new URL(location.href)
 if(streetHigh)url.searchParams.delete('high')
 else url.searchParams.set('high','1')
 if(!document.body.dataset.finish&& !streetHigh)url.hash='street'
 if(document.body.dataset.finish&&!['#bath','#store'].includes(url.hash))url.hash='bath'
 location.href=url.href
}
for(const link of document.querySelectorAll('a[data-layout]')){
 if(streetHigh)link.href+='?high=1'
}
if(document.body.dataset.points){
 build()
}else if(document.body.dataset.finish){
 full=roof=true
 build()
}else{
 view(0);window.onresize();build()



if(location.hash==='#street'){opts[2].click();yaw=0;pitch=.36;zoom=1.14;z=10;draw()}
if(location.hash==='#lounge'){view(1);x=15;z=7.8;zoom=1.95;draw()}
if(location.hash==='#plan')views[1].click()
if(location.hash==='#garden')views[3].click()

function showGarage(){
 if(heating)opts[7].click()
 if(site)selectSite('')
 if(!west)opts[0].click()
 if(!roof)opts[3].click()
 view(0);yaw=-1.25;pitch=.95;zoom=1.34;x=-.8;z=6.7;draw()
}
document.querySelector('#garageRoof').onclick=showGarage
if(location.hash==='#garage')showGarage()
if(location.hash==='#roof'){opts[3].click();yaw=-.68;pitch=.63;draw()}
if(location.hash==='#west')views[2].click()






if(location.hash==='#entry'){views[2].click();opts[5].click()}


if(location.hash==='#windows'){views[4].click();opts[6].click()}



if(location.hash==='#heat')opts[7].click()


if(['#eastPlant','#westPlant'].includes(location.hash))selectSite(location.hash==='#eastPlant'?'east':'west')
if(location.hash==='#westHeat'){opts[7].click();selectSite('west')}

if(location.hash==='#northRoom')views[6].click()

}

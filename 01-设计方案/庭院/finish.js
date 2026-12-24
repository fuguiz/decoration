 // 硬装层沿用庭院墙洞和门窗，只在独立预览中加载。
(()=>{
const oak='#a27b57', charcoal='#484941', stone='#85837b', cream='#f2ecdf', white='#fffaf1'
const camera=new T.PerspectiveCamera(68,1,.035,100)
camera.layers.enable(1)
scene.background=new T.Color('#c5dbe4')
sun.position.set(-2,16,16)
sun.shadow.bias=-.00015
sun.shadow.normalBias=.009
const hemi=scene.children.find(o=>o.isHemisphereLight)
hemi.intensity=2.25
for(const [key,tint] of [[wall,cream],[frame,charcoal],[pane,'#adcad0'],['#925638','#754933'],['#c28b62','#98694a'],['#bc8054','#98694a'],['#d3c4ad','#946945'],['#ad9275','#724d34'],['#82776a','#67665e']]){
 if(mats[key])mats[key].color.set(tint)
}
// 门洞处断开踢脚线，厨房和卫生间面层跟随各自的墙段。
const ash='#b5afa4',joint='#d5cdbf'
for(const o of [...model.children]){
 if(o.material!==mats[wall]||o.position.y>1.51||Math.abs(o.position.y-o.scale.y/2)>.001)continue
 const {x,z}=o.position,w=o.scale.x,d=o.scale.z
 const upright=w<d,along=upright?d:w
 const wet=(x>=14.39&&z>=5.2&&z<=11.81)||(x<=2.26&&x>=0&&z>=9.9)
 const exposed=(Math.abs(z-5.2)<.01&&x<12.2)||(upright&&[2.25,12.15].includes(x))||z>13.85
 const plinth=exposed?.28:.095
 box(x-w/2-.009,z-d/2-.009,w+.018,d+.018,plinth,.078,exposed?stone:'#877360')
 if(wet&&along>.25){
  o.material=mats['#e6e0d5']??=new T.MeshStandardMaterial({color:'#e6e0d5'})
  for(let y=.48;y<o.scale.y;y+=.4)box(x-w/2-.002,z-d/2-.002,w+.004,d+.004,.004,y,ash)
 }
}
// 共用可重复的细颗粒石纹，用实际米数控制分缝。
let seed=271
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const maps={}
function surface(color,wood=false){
 if(maps[color])return maps[color]
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d')
 ctx.fillStyle=color;ctx.fillRect(0,0,512,512)
 for(let i=0;i<(wood?4500:55000);i++){
  ctx.fillStyle=rand()>.5?'#ffffff14':'#38291514'
  ctx.fillRect(rand()*512,rand()*512,wood?1:2,wood?rand()*155:2)
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return maps[color]=new T.MeshStandardMaterial({map:tex,roughness:.86})
}
// 门芯用竖向木纹，抽面和台面用横向木纹。
const cabinetMaterials={}
model.traverse(o=>{
 if(!o.name.startsWith('walnut'))return
 const color='#'+o.material.color.getHexString(),key=o.name+color
 if(!cabinetMaterials[key]){
  const mat=surface(color,true).clone()
  mat.map=mat.map.clone()
  mat.map.center.set(.5,.5)
  if(o.name==='walnutAcross')mat.map.rotation=Math.PI/2
  mat.map.needsUpdate=true
  cabinetMaterials[key]=mat
 }
 o.material=cabinetMaterials[key]
})
function paving(x,z,w,d,tw,td,y,palette,gap=.004,wood=false){
 box(x,z,w,d,.006,y,'#a49e91')
 for(let i=0;i<w-.01;i+=tw)for(let j=0;j<d-.01;j+=td){
  const panel=box(x+i,z+j,Math.min(w-i,tw)-gap,Math.min(d-j,td)-gap,.012,y,'#eeeae3')
  panel.material=surface(palette[Math.floor(rand()*palette.length)],wood)
 }
}
const outside=['#ccc6b9','#c7c2b8','#c2beb4','#d0cbc0'],inside=['#ebe2d4','#e8dfd1','#ebe4d9']
paving(2.35,5.31,9.7,4.57,.97,.57,.002,outside,.009)
paving(6.87,9.88,5.18,3.92,.86,.56,.002,outside,.009)
paving(12.05,11.91,2.25,1.89,.75,.63,.002,outside,.009)
for(const x of [7.85,10.09])box(x,5.31,.06,8.48,.008,.015,stone)
for(const x of [7.95,10.02])box(x,5.31,.02,8.48,.008,.015,stone)
box(2.35,5.33,9.7,.12,.012,.016,stone)
box(8.04,5.31,1.92,.38,.064,.015,'#aaa69b')
for(const [a,b,w,d] of [[.2,3.7,17.6,1.4],[.2,5.3,1.95,4.5],[12.25,5.1,2.05,6.6],[14.3,5.1,3.5,.5],[14.5,11.9,3.3,1.9]])paving(a,b,w,d,.88,.7,.08,inside)
paving(5.6,northZ+.2,6.8,3.9,.85,.78,.08,inside)
for(const x of [.2,12.6])paving(x,northZ+.2,5.2,3.9,.2,1.3,.08,['#cfb18c','#dabb99','#c6a17c'],.003,true)
paving(14.5,5.8,3.3,5.9,.66,.8,.08,['#d7cfc1','#d6cdbf'])
paving(.2,10,1.95,3.8,.39,.38,.08,['#aaa79f','#b5b1a7','#b0aca2'])
// 北檐的木色底板和深灰收边，墙裙上口做石材压顶。
box(.02,5.31,12.12,.26,.075,2.92,oak)
box(0,5.54,12.15,.05,.15,2.93,charcoal)
for(const [a,b] of [leftWindow,fixedWindow,rightWindow])box(a,5.07,b-a,.28,.033,corridorSill-.033,stone)
for(const [x,z,w,d] of [[.2,northZ+.2,17.6,5.5],[.2,5.3,1.95,4.5],[.2,10,1.95,3.8],[12.25,5.1,5.55,6.6],[14.5,11.9,3.3,1.9]]){
 box(x,z,w,d,.06,2.94,white)
}
const glow='#fff0ce'
const emitters=[]
let circuit=''
function strip(x,z,w,d,h,y){

 const o=box(x,z,w,d,h,y,glow)
 o.material=o.material.clone()
 o.material.emissive.set('#ffdeb0')
 emitters.push([o,circuit])
}
function tray(x,z,w,d){
 circuit=x<5?'L02':x>12?'L09':'L06'
 for(const a of [x,x+w-.27])box(a,z,.27,d,.12,2.82,white)
 for(const b of [z,z+d-.27])box(x+.27,b,w-.54,.27,.12,2.82,white)
 for(const a of [x+.275,x+w-.305])strip(a,z+.27,.03,d-.54,.045,2.87)
 for(const b of [z+.275,z+d-.305])strip(x+.27,b,w-.54,.03,.045,2.87)
}
for(const [a,b] of [[.2,5.2],[5.6,6.8],[12.6,5.2]])tray(a,northZ+.2,b,3.9)
for(const x of [6.4,8.1,9.9,11.6])for(const z of [.14,2.94]){
 circuit=x<9?'L04':'L05'
 box(x,z,.11,.11,.02,2.92,charcoal);strip(x+.01,z+.01,.09,.09,.02,2.915)
}
for(const [id,x,z] of [['L01',2.8,1.55],['L08',15.2,1.55],['L11',16.15,6.78],['L14',16.15,12.84]]){
 circuit=id
 box(x-.32,z-.22,.64,.44,.05,2.89,charcoal)
 strip(x-.30,z-.2,.6,.4,.025,2.87)
}
circuit='L07'
box(8.86,-.39,.7,.08,.085,2.04,oak)
strip(8.88,-.32,.66,.018,.045,2.05)
circuit='L12'
for(const x of [15.14,17.12])strip(x,8.04,.045,3.1,.018,2.92)
circuit='L20';strip(13.26,5.6,.04,5.8,.02,2.92)
circuit='L21';strip(1.16,5.6,.04,3.8,.02,2.92)
circuit='L18';strip(.52,4.38,16.96,.045,.025,2.91)
circuit='L15';strip(.53,10.25,1.29,.06,.02,2.92)
circuit='L26';strip(.44,13.12,.47,.06,.02,2.92)
circuit='L27';strip(1.44,13.12,.47,.06,.02,2.92)
circuit='L25'
strip(.44,11.22,.47,.06,.02,2.92)
circuit='L16';strip(2.043,10.04,.03,.74,.048,2.07)
circuit='L06'
// 木格栅在电视墙收边，侧房饰面转到床头所在墙面。
box(5.61,-.397,2.78,.06,2.71,.1,'#dfd3bf')
for(const x of [5.62,8.09]){
 for(let i=0;i<6;i++)box(x+i*.049,-.335,.035,.033,2.7,.1,oak).material=surface(oak,true)
 strip(x<6?5.94:8.065,-.324,.016,.025,2.62,.14)
}
for(const [x,dir] of [[.2,1],[17.8,-1]]){
 circuit=x<1?'L03':'L10'
 const edge=x+(dir<0?-.033:0)
 for(let i=0;i<8;i++)box(edge,-.39+i*.48,.033,.473,1.18,.1,oak).material=surface(oak,true)
 box(x+(dir<0?-.04:0),-.39,.04,3.84,.028,1.28,charcoal)
 for(const z of [.27,2.83]){
  box(x+(dir<0?-.07:0),z,.07,.11,.34,1.43,charcoal)
  strip(x+(dir<0?-.082:.07),z+.023,.012,.064,.25,1.47)
 }
}
for(const [x,z] of [[12.4,-.4],[17.8,5.8]]){
 circuit=x<13?'L06':'L11'
 box(x-2.08,z,2.08,.035,.79,.68,'#d6c4aa')
 box(x-.056,z,.056,2,.47,1.065,oak)
 strip(x-.07,z+.05,.018,1.9,.022,1.54)
}
circuit='L13'
strip(17.43,8.75,.03,1.07,.024,1.705)
strip(16.11,11.35,1.6,.035,.024,1.705)
for(const [x,z,w] of [[.2,3.71,17.6],[14.51,5.82,3.28],[.21,10,1.93]])box(x,z,w,.03,.045,2.88,oak)
circuit='L19'
for(const x of [11.66,14.04])for(const z of [13.496,14.068])strip(x-.046,z,.092,.018,.50,1.495)
strip(11.84,13.962,2.02,.026,.022,2.686)
// 街面示意，保留原 J1 检查井的可达范围
paving(0,14,18,4.8,1.2,.6,-.026,['#b9b4a9','#c2bdb4','#b7b3ac'])
const manhole=new T.CylinderGeometry(1,1,1,48)
for(const [radius,y,c] of [[.34,-.014,'#434d4a'],[.307,-.009,'#777e78'],[.277,-.004,'#59645e']]){
 const disc=box(0,0,1,1,1,0,c);disc.geometry=manhole;disc.scale.set(radius,.006,radius);disc.position.set(12.85,y,14.94)
}
for(let i=-4;i<=4;i++){
 const w=2*Math.sqrt(.068-i*i*.003)
 box(12.85-w/2,14.94+i*.055,w,.009,.005,0,'#818984')
}
for(const cx of posts){
 box(cx-.045,5.342,.09,.07,.32,1.71,charcoal)
 strip(cx-.026,5.414,.052,.01,.22,1.76)
}
circuit='L23';strip(12.30,11.384,.97,.04,.03,2.098)
circuit='L24';strip(15.39,5.4,2.16,.035,.025,2.9)
// 同一灯组的面板共享一个状态；室内视角用附近灯具近似照亮表面。
const circuitSets={
 main:[4,5,6,7],westroom:[1,2,3],eastroom:[8,9,10],kitchen:[11,12,13],
 bath:[15,16,17,25,26,27],vanity:[15,16],wc:[26,27,17],shower:[25,17],store:[14],hall:[18,20,21],gate:[19],garage:[],hallwest:[18,21],lounge:[24,18],basin:[23,20],court:[19,18,20,21]
}
for(const id of ['living','sleep','cabinet'])circuitSets[id]=circuitSets.main
circuitSets.cook=circuitSets.kitchen
const params=new URLSearchParams(location.search)
if(params.has('gateOpen')){doorsOpen=true;swingGate(true)}
lightPlan.set(true)
if(params.has('on'))lightPlan.active=new Set(params.get('on').split(',').filter(Boolean))
function showKeys(groups){
 const bar=document.querySelector('#controls')
 bar.replaceChildren()
 const link=document.createElement('a');link.href='lights.html';link.textContent='全院灯控 ↗';bar.append(link)
 for(const l of groups){
  const key=document.createElement('button')
  const ids=panels.filter(p=>p.keys.includes(l)).map(p=>lightPlan.key(p,l)).join(' / ')
  key.textContent=ids+' '+l.name
  key.classList.toggle('on',lightPlan.active.has(l.id))
  key.setAttribute('aria-pressed',lightPlan.active.has(l.id))
  key.onclick=()=>{lightPlan.flip(l.id);illuminate();render()}
  bar.append(key)
 }
 if(shot[1]==='gate'){
  const btn=document.createElement('button')
  btn.textContent=doorsOpen?'关院门':'开院门'
  btn.onclick=()=>{doorsOpen=!doorsOpen;swingGate(doorsOpen);illuminate();render()}
  bar.append(btn)
 }
}
const lamps=Array.from({length:6},()=>{
 const lamp=new T.PointLight('#ffdcad',1,4.2,1.5)
 scene.add(lamp);return lamp
})
let night=false
function illuminate(){
 const groups=circuitSets[shot[1]].map(i=>loads[i-1])
 const enabled=groups.filter(l=>!l.fan&&lightPlan.active.has(l.id))
 showKeys(groups)
 hemi.intensity=night?.28+enabled.length*.07:2.08
 sun.intensity=night?.045:2.05
 hemi.color.set(night?'#c3d4ff':'#fffdfa')
 scene.background.set(night?'#263649':'#c5dbe4')
 for(const [o,id] of emitters){
  const on=lightPlan.active.has(id)
  o.material.emissiveIntensity=on?(night?1.6:.7):0
  o.material.color.set(on?glow:'#827e76')
 }
 const locations=[]
 for(let pass=0;pass<6;pass++)for(const l of enabled){
  let places=l.xy.filter(Boolean)
  if(l.id==='L19'&&shot[1]==='gate')places=[[11.66,14.34],[14.04,14.34],[12.85,14.15]]
  if(l.id==='L18')places=[2,5,8,11,14,17].map(x=>[x,4.4])
  if(l.id==='L20'||l.id==='L21')places=[[places[0][0],6.6],[places[0][0],8.8]]
  if(places[pass]&&pass<4){
   const [x,z]=places[pass]
   const y=l.id==='L19'?(shot[1]==='gate'&&pass===2?2.55:1.86):l.id==='L07'?1.85:l.id==='L13'?1.53:l.name.includes('阅读')?1.54:2.38
   locations.push({x,y,z,linear:l.linear})
  }
 }
 lamps.forEach((lamp,i)=>{
  const pos=locations[i]
  if(!pos){lamp.intensity=0;return}
  lamp.position.set(pos.x,pos.y,pos.z)
  lamp.intensity=(night?1.55:.36)*(pos.linear?.7:1)
  lamp.color.set(['kitchen','cook','bath'].includes(shot[1])?'#fff1d6':'#ffdbac')
 })
}
const toggle=document.querySelector('#light')
toggle.onclick=()=>{
 night=!night;toggle.textContent=night?'看日景':'看夜景'
 illuminate();render()
}
const shots=[
 ['院内','court',[8.14,1.58,13.42],[7.6,1.28,5.22],61,'浅灰防滑铺石，双线拼边通向北廊。木色檐底与柱灯呼应。',['#c7c2b8',oak,charcoal]],
 ['院门','gate',[12.47,1.48,18.33],[12.85,1.48,13.8],48,'南侧主院门 · 2 米门洞，木纹双扇向内开启。门柱灯、门楣灯联动院灯。',['#292e30','#78432c','#b78346']],
 ['北廊','hall',[2.58,1.54,4.45],[8.8,1.36,4.25],72,'正房窗台高 80 厘米，北廊及东西廊朝院窗台高 50 厘米，均从完成地面量起。',[inside[0],charcoal,oak]],
 ['车库','garage',[-2.1,1.5,13.35],[-2,2.85,7.9],76,'车库屋面 · 三扇固定采光窗，三处独立排气预留。通风与防火分隔待核。',['#637982',charcoal,cream]],
 ['西端高窗','hallwest',[2.96,1.48,4.52],[.2,1.57,4.4],66,'北廊西端 · 高窗宽 90 厘米、高 45 厘米，向车库侧按固定防火窗预留，待核。',[inside[0],charcoal,oak]],
 ['① 洗漱','basin',[13.275,1.5,9.17],[13.275,1.5,11.5],74,'东廊南端 · 面向柜体左侧回充，右侧洗漱，上方镜柜与吊柜满墙到顶。',[oak,cream,stone]],
 ['② 休闲','lounge',[14.57,1.34,4.54],[16.66,1.31,4.72],74,'北廊东端 · 沙发上方设 90 × 45 厘米高窗，南墙电视，移动吧台。',['#627c71',oak,cream]],
 ['中正房','main',[9,1.75,3.51],[9,1.03,.5],78,'北墙实木柜桌 · 长 1.80 m × 深 0.55 m × 高 1.20 m',[cream,'#e2d7c5',oak]],
 ['实木柜桌','cabinet',[8.57,1.32,2.19],[9.21,.71,-.08],46,'胡桃木色 · 三抽四门 · 黄铜拉手 · 高 1.20 m',['#865334','#995f3c','#dcb374']],
 ['客厅','living',[8.9,1.73,2.96],[6.71,.96,.9],77,'北墙挂电视，西墙与南窗两侧摆沙发，茶几放在中间。',[cream,'#a1ad97',oak]],
 ['正房床区','sleep',[8.58,1.6,2.33],[11.78,1.17,1.49],75,'东墙衣柜紧贴床南沿，柜门朝西，距南墙约 30 厘米。',[cream,'#728c83',oak]],
 ['西正房','westroom',[4.43,1.65,3.32],[2.49,1.05,1.02],77,'床头靠西墙，北墙布置衣柜，保留南侧入口。',['#dabb99',oak,cream]],
 ['东正房','eastroom',[13.57,1.65,3.32],[15.51,1.05,1.02],77,'床头靠东墙，北墙布置衣柜，保留南侧入口。',['#dabb99',oak,cream]],
 ['东房床区','kitchen',[15.18,1.64,10.34],[16.46,1.05,6.38],69,'大床靠东北角，东墙独立衣柜与橱柜分开。',['#e2dbcf','#728c83',oak]],
 ['厨房','cook',[14.89,1.65,8.13],[16.96,1.23,10.47],75,'东墙备菜和烹饪，南墙水盆，储物室门前留空。',['#eee8db','#b38f6e','#889290']],
 ['储物室','store',[15.48,1.52,12.03],[16.25,1.43,13.8],82,streetHigh?'临街墙顶部备选磨砂高窗。':'南侧临街，整面实墙。',[cream,stone,oak]],
 ['卫生间','bath',[1.23,1.68,10.025],[1.27,.79,11.28],96,'北入口 · 左侧加大台盆，右侧上开盖洗衣机。淋浴间从南侧进入，斜边为固定隔断。',['#8fbab6','#d3b899',stone]],
 ['洗漱台','vanity',[.84,1.55,10.47],[2.05,1.24,10.41],77,'东墙 · 80 × 44 厘米悬空浴室柜，镜柜上沿预留镜前灯。',['#ae784c','#adcdcf',stone]],
 ['双厕位','wc',[1.175,1.85,11.86],[1.175,.61,13.29],73,'面对南墙 · 左边蹲坑，右边马桶。剖视隐藏前门及门框，净宽约 92 至 95 厘米，进深 127 厘米。',['#567673',cream,stone]],
 ['淋浴','shower',[.72,1.47,12.38],[.60,1.13,11.19],93,'独立淋浴 · 最大净宽约 94 厘米、进深 90 厘米。南侧内折门已收起，西墙下设条形地漏。',['#8fbab6',charcoal,stone]]
]
let shot,heading,tilt
function render(){
 camera.rotation.order='YXZ'
 camera.rotation.set(tilt,heading,0)
 r.render(scene,camera)
}
function choose(i){
 shot=shots[i]
 for(const o of bathReturns)o.visible=shot[1]!=="wc"
 for(const o of bathDoors)o.visible=!["wc","shower"].includes(shot[1])
 illuminate()
 const [name,id,eye,target,fov,note,colors]=shot
 camera.position.set(...eye)
 camera.lookAt(...target)
 camera.rotation.reorder('YXZ')
 heading=camera.rotation.y;tilt=camera.rotation.x
 camera.fov=fov
 for(const b of rooms.children){
  b.classList.toggle('on',b.textContent===name)
  if(b.textContent===name)b.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 footer.innerHTML='<div id="notes"><b>'+name+'</b>'+note+'<div id="tips">拖动环视　·　滚轮缩放　·　再次点击房间复位　｜　材质与灯光为示意</div></div><div id="swatches">'+colors.map(c=>'<span><i style="background:'+c+'"></i>'+c.toUpperCase()+'</span>').join('')+'</div>'
 resize()
}
function resize(){
 const h=Math.max(120,innerHeight-footer.offsetHeight-document.querySelector('header').offsetHeight)
 r.setPixelRatio(Math.min(devicePixelRatio,1.75))
 r.setSize(innerWidth,h)
 camera.aspect=innerWidth/h
 camera.updateProjectionMatrix();render()
}
const rooms=document.querySelector('#rooms')
shots.forEach(([name,id],i)=>{
 const b=document.createElement('button')
 b.textContent=name;b.onclick=()=>{location.hash=id;choose(i)};rooms.append(b)
})
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 let a=e.clientX,b=e.clientY
 canvas.onpointermove=m=>{
  heading+=(m.clientX-a)*.004
  tilt=T.MathUtils.clamp(tilt+(m.clientY-b)*.004,-1.5,1.5)
  a=m.clientX;b=m.clientY;render()
 }
}
canvas.onwheel=e=>{
 camera.fov=T.MathUtils.clamp(camera.fov+e.deltaY*.04,35,95)
 camera.updateProjectionMatrix();render()
}
window.onresize=resize
window.onhashchange=()=>choose(Math.max(0,shots.findIndex(s=>s[1]===location.hash.slice(1))))
window.onhashchange()
if(location.search.includes("night"))toggle.click()
})()

(()=>{
const $=id=>document.getElementById(id),plan=$('plan'),space=$('space'),shade=$('shade'),list=$('list')
const ctx=shade.getContext('2d'),state=lightPlan
plan.prepend(canvas);cam.layers.enable(1);canvas.onpointerdown=canvas.onwheel=null
const roomOf=l=>panels.find(p=>p.id===l.main).room
const roomNames=['westroom','main','eastroom','cook','store','bath','hall','hall','hall','court','court','basin','lounge']
for(const [room] of zones)space.add(new Option(room,room))
let panel=panels.find(p=>p.id==='08'),selected=panel.keys[0],proj,display=[]
const locationName=l=>l.id==='L19'?'庭院':roomOf(l)
const active=l=>state.active.has(l.id)
function panelFor(id){return panels.find(p=>p.id===id)}
function setFocus(p,l){
 panel=p;selected=l
 const i=zones.findIndex(z=>z[0]===locationName(l))
 $('interior').href='finish.html?night&on='+[...state.active].join(',')+'#'+roomNames[i]
 $('info').innerHTML='<b>'+p.id+'　'+p.room+' · '+p.wall+'</b><p>'+state.description(p)+'　'+p.h+' mm</p><small>'+p.power+'</small><p style="color:#ffda87">'+state.key(p,l)+'　'+l.id+' '+l.name+'　'+(active(l)?'已开':'已关')+'</p><small>'+[l.main,l.remote].filter(Boolean).map(id=>state.key(panelFor(id),l)+(id===l.main?' 主控':' 副控')).join('　⇄　')+'</small>'
}
function press(p,l,scroll=false){
 state.flip(l.id);setFocus(p,l);refresh()
 if(scroll)reveal()
}
function reveal(){
 const row=list.querySelector('.focused')
 if(row)list.scrollTop+=row.getBoundingClientRect().top-list.getBoundingClientRect().top-10
}
function refresh(){
 setFocus(panel,selected)
 $('stat').textContent=loads.filter(l=>!l.fan&&active(l)).length+' / '+loads.filter(l=>!l.fan).length+' 组灯亮　排风'+(state.active.has('L17')?'开':'关')
 for(const btn of list.querySelectorAll('[data-lamp]')){
  const on=state.active.has(btn.dataset.lamp)
  btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on)
  btn.lastChild.textContent=on?'亮':'关'
  if(btn.dataset.lamp==='L17'&&on)btn.lastChild.textContent='运转'
 }
 for(const sec of list.children)sec.classList.toggle('focused',sec.id==='panel'+panel.id)
 paint()
}
function layout(){
 display=panels.filter(p=>!space.value||p.room===space.value||p.keys.some(l=>locationName(l)===space.value))
 list.replaceChildren()
 for(const p of display){
  const row=document.createElement('section');row.id='panel'+p.id
  row.innerHTML='<div class="line"><button>'+p.id+' '+p.room+' · '+p.wall+'</button><small>'+p.h+' mm</small></div><small>'+state.description(p)+'</small>'
  row.querySelector('button').onclick=()=>{setFocus(p,p.keys[0]);refresh()}
  for(const l of p.keys){
   const key=document.createElement('button');key.className='key';key.dataset.lamp=l.id
   key.innerHTML='<span>'+state.key(p,l)+'　'+l.id+' · '+l.name+'</span><b></b>'
   key.onclick=()=>press(p,l)
   row.append(key)
  }
  list.append(row)
 }
 if(!display.includes(panel)||space.value){
  const p=display.find(p=>p.room===space.value)||display[0]
  setFocus(p,p.keys.find(l=>locationName(l)===space.value)||p.keys[0])
 }
 resize();reveal()
}
function resize(){
 const W=plan.clientWidth,H=plan.clientHeight,pr=Math.min(devicePixelRatio,2)
 const [a,b,c,d]=zones.find(z=>z[0]===space.value)?.[1]||[-4,-.6,18,14]
 const scale=Math.min((W-90)/(c-a),(H-72)/(d-b)),cx=(a+c)/2,cz=(b+d)/2
 proj={W,H,scale,X:x=>W/2+(x-cx)*scale,Y:z=>H/2+(z-cz)*scale}
 r.setPixelRatio(pr);r.setSize(W,H)
 cam.position.set(cx,50,cz);cam.up.set(0,0,-1);cam.lookAt(cx,0,cz)
 Object.assign(cam,{left:-W/2/scale,right:W/2/scale,top:H/2/scale,bottom:-H/2/scale})
 cam.updateProjectionMatrix();r.render(scene,cam)
 shade.width=W*pr;shade.height=H*pr;ctx.setTransform(pr,0,0,pr,0,0)
 refresh()
}
function samples(l){
 if(!l.linear)return l.xy
 const result=[]
 l.xy.forEach((p,i)=>{
  const a=l.xy[i-1]
  if(!p||!a)return
  const n=Math.ceil(Math.hypot(p[0]-a[0],p[1]-a[1])/.55)
  for(let j=0;j<n;j++)result.push([a[0]+(p[0]-a[0])*j/n,a[1]+(p[1]-a[1])*j/n])
 })
 return result
}
function paint(){
 const {W,H,scale:k,X,Y}=proj
 ctx.clearRect(0,0,W,H)
 ctx.fillStyle='rgba(7,19,34,.85)';ctx.fillRect(0,0,W,H)
 for(const l of loads){
  if(!active(l)||l.fan)continue
  ctx.save()
  const [a,b,c,d]=zones.find(z=>z[0]===locationName(l))[1]
  ctx.beginPath();ctx.rect(X(a),Y(b),k*(c-a),k*(d-b));ctx.clip()
  const radius=k*(l.linear?1.42:l.name.includes('主灯')?3.25:2.45)
  for(const [x,z] of samples(l)){
   const u=X(x),v=Y(z)
   for(const mode of ['destination-out','source-over']){
    ctx.globalCompositeOperation=mode
    const g=ctx.createRadialGradient(u,v,0,u,v,radius)
    g.addColorStop(0,mode==='destination-out'?(l.linear?'#0007':'#000e'):(l.linear?'#ffc45442':'#ffcf6b9e'))
    g.addColorStop(1,mode==='destination-out'?'#0000':'#ffc05000')
    ctx.fillStyle=g;ctx.fillRect(u-radius,v-radius,2*radius,2*radius)
   }
  }
  ctx.restore()
 }
 for(const l of loads){
  const on=active(l)
  ctx.save();ctx.shadowBlur=on?9:0;ctx.shadowColor='#ffae28'
  ctx.lineWidth=on?3:1.4;ctx.strokeStyle=on?'#fff5c9':'#829298';ctx.fillStyle=on?'#fff4cc':'#253945'
  ctx.beginPath()
  for(const [i,p] of l.xy.entries()){
   if(!p)continue
   const x=X(p[0]),y=Y(p[1])
   if(l.linear){if(!l.xy[i-1])ctx.moveTo(x,y);else ctx.lineTo(x,y)}
   else{ctx.moveTo(x+5,y);ctx.arc(x,y,5,0,Math.PI*2)}
  }
  if(!l.linear)ctx.fill()
  ctx.stroke();ctx.restore()
 }
 if($('marks').checked){
  const used=new Set()
  ctx.font='bold 12px Microsoft YaHei';ctx.textAlign='center'
  for(const l of loads){
   if(space.value)continue
   const room=locationName(l),[a,b,c,d]=zones.find(z=>z[0]===room)[1]
   if(used.has(room))continue
   used.add(room)
   const x=X((a+c)/2),y=Y((b+d)/2)+26
   ctx.fillStyle='#152531dd';ctx.fillRect(x-34,y-10,68,20);ctx.fillStyle='#fff';ctx.fillText(room,x,y+4)
  }
 }
 for(const el of plan.querySelectorAll('.panel'))el.remove()
 if(!$('marks').checked)return
 const used=[]
 for(const p of display){
  const x=X(p.x),y=Y(p.z)
  if(x<0||x>W||y<0||y>H)continue
  const el=document.createElement('div');el.className='panel'+(p.outputs?'':' remote')
  for(const l of p.keys){
   const btn=document.createElement('button')
   btn.textContent=state.key(p,l);btn.title=p.room+' · '+l.name
   btn.style.minWidth=W<580?'24px':'32px'
   btn.classList.toggle('on',active(l));btn.classList.toggle('current',l===selected)
   btn.setAttribute('aria-pressed',active(l));btn.onclick=()=>press(p,l,true)
   el.append(btn)
  }
  plan.append(el)
  const w=el.offsetWidth
  let u=Math.min(W-w/2-1,Math.max(w/2+1,x)),v=y
  for(let j=0;j<=20;j++){
   const tryY=y+(j%2?-1:1)*Math.ceil(j/2)*30
   if(tryY>13&&tryY<H-13&&!used.some(q=>Math.abs(q.u-u)<(q.w+w)/2+4&&Math.abs(q.v-tryY)<29)){v=tryY;break}
  }
  used.push({u,v,w});el.style.left=u+'px';el.style.top=v+'px'
  ctx.save();ctx.strokeStyle='#cae6f1';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
  if(p.keys.includes(selected)){
   let target=selected.xy.filter(Boolean).sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0]
   ctx.setLineDash([5,4]);ctx.strokeStyle='#00e0ce';ctx.lineWidth=2
   ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(X(target[0]),Y(target[1]));ctx.stroke()
  }
  ctx.restore()
 }
}
$('allOn').onclick=()=>{const fan=state.active.has('L17');state.set(true);if(fan)state.active.add('L17');refresh()}
$('allOff').onclick=()=>{state.set(false);refresh()}
$('evening').onclick=()=>{state.active=new Set(['L02','L06','L09','L15','L18','L21']);refresh()}
$('explain').onclick=()=>$('how').showModal()
$('marks').onchange=paint;space.onchange=layout
window.onresize=resize
state.set(!location.search.includes('off'))
if(location.search.includes('clean'))$('marks').checked=false
if(panelFor(location.hash.slice(1))){panel=panelFor(location.hash.slice(1));selected=panel.keys[0]}
layout()
})()

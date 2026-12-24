(()=>{
const $=id=>document.getElementById(id)
const area=$('map'),zone=$('zone'),filter=$('filter'),rows=$('rows')
const colors={开:'#b45322',插:'#176597',组:'#724a91',专:'#126857'}
const types={开:'照明开关',插:'普通插座',组:'开关＋插座',专:'专用或防溅'}
$('key').innerHTML=Object.keys(colors).map(k=>'<span><b style="color:'+colors[k]+'">●</b>'+types[k]+'</span>').join('')+'<span>* 待核</span>'
for(const [name] of zones)zone.add(new Option(name,name))
area.append(canvas)
canvas.onpointerdown=canvas.onwheel=null
cam.layers.enable(1)
r.setPixelRatio(Math.min(devicePixelRatio,2))
let activePoint=points.find(p=>p.id==='08'),visible=[]
const get=id=>points.find(p=>p.id===id)
const coords=p=>'东 '+Math.round(p.x*1000)+'　南 '+Math.round((p.z-northZ)*1000)+' mm'
function select(p,reveal=true){
 activePoint=p
 const pairs=p.pair?p.pair.split('/'):[]
 $('detail').innerHTML='<h2>'+p.id+'　'+p.room+' · '+p.type+'</h2><p>'+p.wall+'　<b>'+p.h+' mm</b></p><p>'+p.use+'</p><small>相对主院西北角　'+coords(p)+'</small>'+
 (pairs.length?'<p>双控另一端　'+pairs.map(n=>'<button data-to="'+n+'">'+n+' '+get(n).room+' ↗</button>').join('')+'</p>':'')+(p.note?'<em>待核 · '+p.note+'</em>':'')
 const control=panels.find(c=>c.id===p.id)
 if(control){
  const link=document.createElement('a')
  link.style.cssText='display:block;color:#ffdfac;margin-top:7px'
  link.href='lights.html#'+p.id
  link.textContent=lightPlan.description(control)+' · 试灯 ↗'
  $('detail').append(link)
 }
 for(const b of $('detail').querySelectorAll('button'))b.onclick=()=>{const q=get(b.dataset.to);filter.value='';if(zone.value)zone.value=q.room;refresh(q)}
 for(const b of document.querySelectorAll('[data-point]'))b.classList.toggle('on',b.dataset.point===p.id)
 const row=rows.querySelector('.on')
 if(reveal&&row)rows.scrollTop=row.offsetTop-rows.offsetTop-60
}
function refresh(preferred=activePoint){
 visible=points.filter(p=>(!zone.value||zone.value===p.room)&&(!filter.value||(filter.value==='核'?p.note:p.kind===filter.value)))
 rows.replaceChildren()
 $('count').textContent='显示 '+visible.length+' / '+points.length+' 组　·　高度单位 mm　·　* 待核'
 for(const p of visible){
  const b=document.createElement('button')
  b.dataset.point=p.id;b.style.setProperty('--c',colors[p.kind])
  b.innerHTML='<strong>'+p.id+'</strong><div>'+p.type+(p.note?' *':'')+'<small>'+p.room+' · '+p.use+'</small></div><b>'+p.h+'</b>'
  b.onclick=()=>select(p,false);rows.append(b)
 }
 activePoint=visible.includes(preferred)?preferred:visible[0]
 if(activePoint)select(activePoint)
 else $('detail').textContent='当前房间无此类点位，可更换类别。'
 $('focus').disabled=!activePoint
 paint()
}
function paint(){
 const W=area.clientWidth,H=area.clientHeight
 if(!W||!H)return
 $('heights').disabled=!zone.value&&W<620
 const current=zones.find(v=>v[0]===zone.value)
 const [l,t,e,b]=current?current[1]:[-4,-.6,18,14]
 const k=Math.min((W-(current?100:66))/(e-l),(H-(current?96:62))/(b-t))
 const cx=(e+l)/2,cz=(b+t)/2
 r.setSize(W,H);cam.position.set(cx,50,cz);cam.up.set(0,0,-1);cam.lookAt(cx,0,cz)
 Object.assign(cam,{left:-W/2/k,right:W/2/k,top:H/2/k,bottom:-H/2/k})
 cam.updateProjectionMatrix();r.render(scene,cam)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 area.replaceChildren(canvas,svg)
 const X=x=>W/2+(x-cx)*k,Z=z=>H/2+(z-cz)*k
 const detail=!!current&&W>460,high=$('heights').checked&&(current||W>=620)
 const w=detail?110:high?(W<620?47:62):26,h=detail?36:high&&W<620?30:21
 const used=[],occupied=(x,y,w,h)=>used.some(o=>Math.abs(o.x-x)<(o.w+w)/2+3&&Math.abs(o.y-y)<(o.h+h)/2+3)
 let lines='',dots=''
 const pos=visible.map(p=>({p,x:X(p.x),y:Z(p.z)}))
 for(const {p,x,y} of pos){
  let best=Infinity,u,v
  for(let dy=-9;dy<=9;dy++)for(let dx=-12;dx<=12;dx++){
   const a=Math.round(x+dx*(w+4)/4),f=Math.round(y+dy*(h+4)/2)
   if(a<w/2+2||a>W-w/2-2||f<h/2+2||f>H-h/2-2||occupied(a,f,w,h))continue
   const bury=pos.some(q=>Math.abs(q.x-a)<w/2+3&&Math.abs(q.y-f)<h/2+3)
   const score=Math.hypot(a-x,f-y)+(bury?300:0)+Math.abs(dx)*.3
   if(score<best){best=score;u=a;v=f}
  }
  if(u===undefined){u=Math.max(w/2,Math.min(W-w/2,x));v=Math.max(h/2,Math.min(H-h/2,y))}
  used.push({x:u,y:v,w,h})
  const c=colors[p.kind]
  lines+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="1.7"/>'
  dots+='<circle cx="'+x+'" cy="'+y+'" r="3.7" fill="'+c+'" stroke="white"/>'
  const btn=document.createElement('button')
  btn.dataset.point=p.id
  btn.style.cssText='--c:'+c+';left:'+u+'px;top:'+v+'px;width:'+w+'px;height:'+h+'px'
  btn.title=p.room+' '+p.type+' · '+p.h+' mm · '+p.use
  btn.innerHTML=p.id+(p.note?'*':'')+(high?(W<620?'<br>':' · ')+p.h:'')+(detail?'<br><small style="color:white;font-size:11px">'+p.type.replace('一开单控＋','一开＋').replace(' · 防候','')+'</small>':'')
  btn.classList.toggle('on',p===activePoint)
  btn.onclick=()=>select(p);area.append(btn)
 }
 svg.innerHTML=lines+dots
 if(!current)for(const [name,[a,f,g,j]] of zones){
  const x=X((a+g)/2),y=Z((f+j)/2)
  if(occupied(x,y,55,18)||pos.some(q=>Math.abs(q.x-x)<32&&Math.abs(q.y-y)<14))continue
  const el=document.createElement('div');el.className='name';el.textContent=name
  el.style.left=x+'px';el.style.top=y+'px';area.append(el)
 }
}
function table(){
 return [['编号','空间','面板类型','类别','中心高 mm','墙面','用途','双控对应','相对主院西北角','待核事项'],...visible.map(p=>[p.id,p.room,p.type,types[p.kind],p.h,p.wall,p.use,p.pair,coords(p),p.note])]
}
$('export').onclick=()=>{
 const csv=table().map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
 a.download=(zone.value||'全院')+'开关插座草案.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('print').onclick=()=>{
 const data=table()
 $('paper').innerHTML='<h2>共和庭院 · '+(zone.value||'全院')+'开关插座草案</h2><p>按完成地面至面板中心计，单位 mm。每行是一组位置。现场复核后再定位施工。</p><table>'+data.map((line,i)=>'<tr>'+line.map((v,j)=>j===3?'':'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>'
 window.print()
}
$('help').onclick=()=>$('readme').showModal()
$('all').onclick=()=>{zone.value=filter.value='';refresh()}
$('focus').onclick=()=>{zone.value=activePoint.room;filter.value='';refresh()}
$('heights').onchange=paint
zone.onchange=filter.onchange=()=>refresh()
const id=location.hash.slice(1)
if(get(id)){activePoint=get(id);zone.value=activePoint.room}
window.onresize=paint
refresh()
})()

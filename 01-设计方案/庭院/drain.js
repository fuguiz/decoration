const $=id=>document.getElementById(id)
const X=x=>211+43*x,Y=z=>86+43*z
const A=[13.36,12.13],B=[12.85,12.9],J=[12.85,14.94],R=[10.58,8.52]
const brown='#ad4829',blue='#156c99',ink='#344b49',purple='#82559d'
const segments=[
 ['W1','洗漱盆 → A',[[13.02,11.35],[13.02,11.79],A],'盆下预留存水弯、清扫和冷热水空间，穿墙位置核基础。'],
 ['W2','扫地机 → A',[[13.84,11.51],[13.84,11.65],A],'机位独立排水口。设备软管长度、扬程、补水及防回流要求按所选机型确认。'],
 ['W3','厨房水盆 → A',[[16.6,11.34],[16.6,11.55],[16.02,12.13],A],'穿储物室地面段需先探基础、地暖和设备位置，核厨房排水防油堵、通气与检修措施。'],
 ['W4','A → B',[A,B],'A 为室外汇合候选点，需避开墙基及门扇。B 位于院门内，按通行荷载复核。'],
 ['W5','卫生间 → B',[[1.6,11.38],[2.63,11.38],[11.33,11.38],B],'卫生间出户口暂估。长支线经过花园，核查树根、铺装、坡降及清扫口。西侧坐便、东侧蹲便，另有西侧洗衣机、东侧台盆和淋浴地漏。支管、降板与出户标高待复核。'],
 ['W6','B → J1 门外井',[B,J],'穿院门向南出户。井中心暂画在门外约 0.94 m 处，实际井位须按产权、过车荷载及地下管线调整。'],
 ['W7','J1 → 公共污水接入口',[J,[17.35,14.94]],'转向为示意，末端并非已探明的管网。由管理单位确认接口、井位、流向、接入标高及道路作业条件。'],
 ['Y1','北檐落水 → R',[[3.04,5.64],[3.04,7.63],[3.93,8.52],R],'北檐收水位置待核。屋面汇水量和落水管数量另算。'],
 ['Y2','东檐落水 → R',[[11.69,6.48],[11.69,7.41],R],'核东厢房屋面落水、檐沟及门前铺装坡向。'],
 ['Y3','庭院收水 → R',[[7.9,9.51],[9.59,9.51],R],'雨水口位置由院内实测低点决定，图示不代表现有地面坡向。'],
 ['Y4','R → 待定雨水出口',[R,[10.58,10.28]],'雨水独立留口。核定可用雨水设施及高程前不外接，不接入 J1。']
].map(([id,title,path,note])=>({id,title,path,note,rain:id[0]==='Y',pending:['Y4','W7'].includes(id)}))
function len(s){return s.path.slice(1).reduce((v,[x,y],i)=>v+Math.hypot(x-s.path[i][0],y-s.path[i][1]),0)}
let mode='both',chosen='W6'
const text=(x,y,t,size=15,color=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'">'+t+'</text>'
function tag(x,y,t,c){
 const w=[...t].reduce((n,q)=>n+(q.charCodeAt(0)>255?15:8),18)
 return '<rect x="'+(x-w/2)+'" y="'+(y-16)+'" width="'+w+'" height="24" rx="5" fill="'+c+'"/>'+text(x,y+1,t,14,'white')
}
function block(x,z,w,d,label,c='#eee7da'){
 return '<rect x="'+X(x)+'" y="'+Y(z)+'" width="'+w*43+'" height="'+d*43+'" fill="'+c+'" stroke="#9b9b90" stroke-width="2"/>'+text(X(x+w/2),Y(z+d/2)+4,label)
}
function dot([x,z],c,r=5){
 return '<circle cx="'+X(x)+'" cy="'+Y(z)+'" r="'+r+'" fill="white" stroke="'+c+'" stroke-width="3"/>'
}
function pipe(s){
 const c=s.pending?purple:s.rain?blue:brown
 const pts=s.path.map(([x,z])=>[X(x),Y(z)])
 const d='M'+pts.map(p=>p.join(',')).join(' L')
 let html='<g data-id="'+s.id+'" style="cursor:pointer"><path d="'+d+'" fill="none" stroke="white" stroke-width="11"/><path d="'+d+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-width="'+(chosen===s.id?8:5)+'" '+(s.pending?'stroke-dasharray="8 5"':'')+'/>'
 if(!s.pending)html+='<path class="flow" d="'+d+'" fill="none" stroke="white" stroke-width="2"/>'
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[x,y]=pts[i],angle=Math.atan2(y-b,x-a)*180/Math.PI
  if(Math.hypot(x-a,y-b)>27)html+='<path transform="translate('+((a+x)/2)+' '+((b+y)/2)+') rotate('+angle+')" fill="'+c+'" d="M-7 -7 L9 0 L-7 7 Z"/>'
 }
 return html+'</g>'
}
function render(){
 const east=$('side').value==='1'
 segments[6].path=[J,[east?17.35:7.75,14.94]]
 const visible=segments.filter(s=>mode==='both'||s.rain===(mode==='rain'))
 if(!visible.some(s=>s.id===chosen))chosen=visible[0].id
 let svg=text(190,30,'北 ↑　主院宽 18 m　·　西侧院约 4 m',16)+tag(575,30,'生活污水',brown)+tag(703,30,'雨水',blue)+tag(856,30,'待测 / 未接通',purple)
 svg+=block(-4,-.6,4,14.6,'车库侧院','#eff0ec')+block(0,-.6,18,14.6,'','#f8f7ee')
 for(const [x,w,n] of [[0,5.5,'西正房'],[5.5,7,'中正房'],[12.5,5.5,'东正房']])svg+=block(x,-.6,w,4.2,n)
 const hall='#dfede6'
 svg+=block(0,3.6,14.4,1.6,'北廊　净宽 1.40 m',hall)+block(14.4,3.6,3.6,2.1,'② 休闲区',hall)
 svg+=block(0,5.2,2.25,4.7,'西廊',hall)+block(0,9.9,2.25,4.1,'卫生间')
 svg+=block(12.15,5.2,2.25,6.6,'东廊',hall)+block(14.4,5.7,3.6,6.1,'厨房')+block(14.4,11.8,3.6,2.2,'储物室')
 svg+=block(2.36,9.95,4.44,3.78,'','#e1ead1')+text(390,636,'花园')+text(506,362,'露天庭院',20)
 svg+=block(12.51,11.09,1.71,.6,'','#b8ccb9')+block(16.05,11.06,1.75,.64,'','#d0b08a')
 svg+='<rect x="36" y="'+Y(14.03)+'" width="960" height="105" fill="#e9ebeb"/>'+text(204,737,'南侧道路　·　边界待测',16)+text(700,682,'院门 2 m')
 svg+='<path d="M'+X(11.85)+' '+Y(14)+'h86" stroke="#fffefa" stroke-width="6"/>'
 svg+=visible.map(pipe).join('')
 if(mode!=='rain'){
  for(const i of [0,1,2,4])svg+=dot(segments[i].path[0],brown)
  svg+=dot(A,brown,6)+dot(B,brown,7)+dot(J,brown,12)+dot(J,brown,5)
  svg+=tag(307,547,'W5 卫生间',brown)+tag(474,550,'向东汇入 B',brown)
  svg+=tag(762,502,'① 洗漱 / 基站',ink)+tag(733,537,'W1',brown)+tag(820,537,'W2',brown)+tag(940,546,'W3 水盆',brown)
  svg+=tag(805,626,'A',brown)+tag(756,594,'W4',brown)+tag(791,653,'B',brown)+tag(808,692,'W6',brown)
  svg+=tag(X(12.85),770,'J1 院门外独立检查井',brown)+tag(east?883:618,712,'W7 转向待核',purple)
  svg+=dot(segments[6].path[1],purple,8)+text(east?953:518,759,'公共污水接入口？',14,purple)
 }
 if(mode!=='sewer'){
  for(const s of segments.slice(7,10))svg+=dot(s.path[0],blue)
  svg+=dot(R,blue,7)+tag(401,334,'Y1 北檐',blue)+tag(649,363,'Y2 东檐',blue)+tag(512,501,'Y3 院内雨水口',blue)
  svg+=tag(622,431,'R',blue)+tag(624,549,'Y4 出口待查',purple)+dot(segments[10].path[1],purple)
 }
 svg+=text(520,817,'示意比例　｜　A、B 为候选汇合点，非已建井　｜　箭头表示拟排方向，图中管段不含竖向落差',15)
 $('map').innerHTML=svg
 $('segments').innerHTML=visible.map(s=>'<tr data-id="'+s.id+'" class="'+(s.id===chosen?'selected':'')+'"><td style="color:'+(s.rain?blue:brown)+'">'+s.id+'</td><td>'+s.title+'</td><td>'+(s.pending?'待测':len(s).toFixed(2)+' m')+'</td></tr>').join('')
 document.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>{chosen=el.dataset.id;render()})
 const s=segments.find(s=>s.id===chosen)
 $('detail').innerHTML='<b>'+s.id+'　'+s.title+'</b><br>'+s.note
 $('slope').disabled=s.pending
 $('slope').value=''
 $('slope').oninput=()=>{const v=Number($('slope').value);$('out').textContent=s.pending?'接驳未定，不计算落差。':v>0?'所需落差约 '+(len(s)*v).toFixed(1)+' mm':'选取表内管段后输入坡度。'}
 $('slope').oninput()
}
$('survey').innerHTML=[['公共管','先确认管网性质、接入许可与下游水位'],['J1','院门外独立检查井，进出管底分别记录'],['B','院门内汇合、门基与过车'],['A','洗漱、基站、厨房支管汇合'],['W1 / W2','盆下与机位接口、清水和电源分隔'],['W3','厨房排水及储物室地坪'],['W5','卫生间洁具、穿墙及花园段'],['Y1 / Y2','屋面落水、檐沟与防冻'],['Y3 / Y4','院内低点、防倒灌与雨水去向']].map(([key,n])=>'<tr><td>'+key+'</td><td>'+n+'</td><td></td><td></td><td></td><td></td><td></td></tr>').join('')
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(el=>el.classList.toggle('on',el===b));render()})
$('side').onchange=()=>{if(mode==='rain')document.querySelector('[data-mode=both]').click();chosen='W7';render()}
$('pause').onclick=()=>{$('pause').textContent=$('map').classList.toggle('paused')?'继续流动':'暂停流动'}
render()

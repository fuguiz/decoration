from pathlib import Path
import json, re, zipfile, base64
out=Path(__file__).resolve().parent
src=out.parent/'01-设计方案'/'庭院'
pages={}
for p in src.glob('*.html'):
    t=p.read_text('utf-8-sig')
    def inline(m):
        f=m[1]
        if f.startswith('vendor/'):return '<script>__THREE__</script>'
        code=(src/f).read_text('utf8')
        if f=='model.js':
            code=code.replace('sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.set(1024,1024)').replace('Math.min(devicePixelRatio,2)','Math.min(devicePixelRatio,1.5)')
        return '<script>'+code+'</script>'
    t=re.sub(r'<script src="([^"]+)"></script>',inline,t)
    t=t.replace('location.href=url.href','parent.go(url.pathname.slice(1)+url.search+url.hash)').replace('location.reload()','parent.reloadView()')
    t=t.replace('location.hash=id;choose(i)','mobileRoute.hash=id;choose(i)')
    t=re.sub(r'\blocation\.(href|hash|search)',r'mobileRoute.\1',t)
    t=t.replace("link.href+='?high=1'","link.setAttribute('href',link.getAttribute('href')+'?high=1')")
    t=t.replace('href="智能开关预留表.csv" download','href="data:text/csv;base64,'+base64.b64encode((src/'智能开关预留表.csv').read_bytes()).decode()+'" download="智能开关预留表.csv"')
    if p.stem=='points':
        t=t.replace('current&&W>460','current&&W>=620')
    if p.stem=='finish':
        t=t.replace('camera.fov=fov','camera.fov=Math.min(106,fov+(innerWidth<innerHeight?14:0))')
        t=t.replace('window.onresize=resize', '''const zoomBar=document.querySelector('#light').parentElement
for(const [label,delta] of [['＋',-8],['−',8]]){
 const key=document.createElement('button')
 key.textContent=label
 key.onclick=()=>{camera.fov=T.MathUtils.clamp(camera.fov+delta,35,108);render()}
 zoomBar.append(key)
}
window.onresize=resize''')
    pages[p.stem]=t
files=dict(pages=pages,three=(src/'vendor/three.min.js').read_text('utf8'),license=(src/'vendor/LICENSE.txt').read_text('utf8'))
template="""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>共和庭院 · 施工看图</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#faf8f2;font:15px sans-serif;color:#183f38}nav{display:flex;align-items:center;gap:4px;overflow:auto;background:#153e36;padding:6px;height:50px;scrollbar-width:none}nav a{padding:9px 12px;color:#f4f0dd;white-space:nowrap;text-decoration:none;border-radius:6px}nav a.active{background:#f5ebd4;color:#153e36}iframe{display:block;width:100%;height:calc(100vh - 50px);height:calc(100dvh - 50px);border:0}#warn{padding:16px;background:#fff3d5}nav a:first-child{font-weight:bold}
</style>
<nav></nav><noscript>请保存文件后用支持 JavaScript 的浏览器打开。</noscript>
<div id="warn" hidden>互动视图加载失败，请返回图册查看对应图纸，或用系统浏览器打开。</div>
<iframe title="庭院图纸"></iframe>
<script type="application/json" id="files">__FILES__</script>
<script>
const {pages,three}=JSON.parse(document.getElementById('files').textContent)
const frame=document.querySelector('iframe'),nav=document.querySelector('nav')
for(const [id,title] of Object.entries({index:'庭院模型',finish:'房间效果',points:'开关插座',lights:'灯控',bath:'卫生间',drain:'排水图',loops:'地暖'})){
 const a=document.createElement('a');a.href='#'+id+'.html';a.textContent=title;nav.append(a)
}
function go(path){location.hash=path}
function reportFailure(){document.getElementById('warn').hidden=false}
function setup(route){
 window.mobileRoute=new URL(route,'https://offline.invalid/')
 window.addEventListener('error',()=>parent.reportFailure())
 document.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a)return
  const path=a.getAttribute('href')
  if(!path||a.hasAttribute('download'))return
  if(path.startsWith('#')){
   e.preventDefault();mobileRoute.hash=path
   if(window.onhashchange)window.onhashchange()
   else document.getElementById(path.slice(1))?.scrollIntoView()
  }else if(/^[a-z]+[.]html/.test(path)){e.preventDefault();parent.go(path)}
  else if(path.startsWith('https://')){a.target='_blank';a.rel='noopener'}
 })
}
const css=`
@media(max-width:1050px){
 header{flex-wrap:wrap}button,select{font-size:13px}
 body[data-finish] header>div:first-child,body[data-finish] header a,body[data-finish] #tips{display:none}
 body[data-finish] header{height:77px;padding:0 6px}body[data-finish] canvas{top:77px}
 body[data-finish] footer{height:58px;padding:4px 9px}body[data-finish] #controls{bottom:60px;width:max-content;max-width:98%;white-space:nowrap}
 body[data-finish] button{padding:6px 10px}body[data-finish] #rooms{height:38px}
}
body.index header,body.index section,body.index>a{display:none}
body.index nav{top:4px;left:4px;right:auto;max-width:98vw}
body.index aside{bottom:31px}body.index footer{white-space:nowrap;height:21px;bottom:1px;padding:0 8px;font-size:11px;overflow:hidden}
body.index #tools{position:fixed;top:54px;right:5vw;display:grid;gap:4px}
#tools button{background:#194839;color:white;border-radius:7px;padding:9px;min-width:40px}
body.bath svg{min-width:850px;max-height:none} body.bath{overflow:auto} #rooms,nav,aside,#controls{scrollbar-width:none}
@media(max-width:700px){body.bath svg{min-width:760px}}
body.loops section{overflow:auto}
`
function reloadView(){
 const raw=location.hash.slice(1)||(location.href==="about:srcdoc" && parent.initialPage)||'index.html'
 const id=raw.split('.')[0]
 if(!Object.prototype.hasOwnProperty.call(pages,id)||!/^([a-z]+)[.]html([?#].*)?$/.test(raw)){go('index.html');return}
 document.getElementById('warn').hidden=true
 for(const a of nav.children){a.classList.toggle('active',a.hash==='#'+id+'.html');if(a.classList.contains('active'))a.scrollIntoView({inline:'nearest',block:'nearest'})}
 const script=code=>'<script>'+code+'<\\/script>'
 const controls=id==='index'?`<div id="tools"><button onclick="zoom=Math.min(5,zoom*1.3);draw()">＋</button><button onclick="zoom=Math.max(.5,zoom/1.3);draw()">−</button><button onclick="this.classList.toggle('pan');this.textContent=this.classList.contains('pan')?'旋转':'平移'">平移</button><button onclick="showGarage()">车库</button><button onclick="parent.go('finish.html#gate')">院门</button></div>`:''
 const init=script('('+setup.toString()+')('+JSON.stringify(raw).replaceAll('<','\\\\u003c')+')')
 let html=pages[id].replace('m.shiftKey','m.shiftKey||document.querySelector("#tools .pan")').replace('拖动旋转 · 滚轮缩放 · 右键平移','方案示意 · 拖动旋转，点平移后拖动').replace('__THREE__',()=>three)
 html=html.replace('<meta charset="utf-8">',()=>'<meta charset="utf-8">'+init)
 const end='<style>'+css+'</style>'+controls+script("document.body.classList.add('"+id+"');window.dispatchEvent(new Event('resize'))")
 if(!('srcdoc' in frame)){reportFailure();return}
 frame.srcdoc=html.replace('</html>',()=>end+'</html>')
}
window.onhashchange=reloadView
reloadView()
</script></html>"""
html=template.replace('__FILES__',json.dumps(files,ensure_ascii=False).replace('<',r'\u003c'))
(out/'共和庭院-手机看图.html').write_bytes(html.encode('utf8'))
with zipfile.ZipFile(out/'施工看图-网站部署.zip','w',zipfile.ZIP_DEFLATED) as z:z.writestr('index.html',html)
print(len(html),pages.keys())

# 微信页面默认只读图纸。部署版按需加载原图和互动页，单文件预览内嵌相同资源。
groups=[
 ('总览','三维查看','index.html','预览 正北俯视 北廊立面 正房立面 东侧分区 西廊双门 侧院入口 北屋单坡 车库封顶 车库内景 主院门-日景 主院门-开启 主院门-夜景'),
 ('水电','查看点位','points.html','开关插座-全院 开关插座-中正房 开关插座-厨房 开关插座-卫生间 开关插座-东廊洗漱 开关插座-北廊休闲 开关插座-院门'),
 ('卫生间','分区与水路','bath.html','卫生间-分区平面 卫生间-给水 卫生间-排水 硬装-卫生间 卫生间-东墙洗漱台 卫生间-淋浴 卫生间-双厕位'),
 ('排水','管路复测','drain.html','庭院排水走向 排水复测单 卫生间-排水 卫生间-给水'),
 ('地暖','回路试算','loops.html','地暖分区 西侧主管 西侧设备候选 东侧设备候选'),
 ('硬装','房间漫游','finish.html','硬装-庭院 硬装-庭院夜景 硬装-北廊 北廊-休闲 北廊-西端高窗 东廊-洗漱 硬装-正房 硬装-客厅 硬装-实木柜桌 硬装-正房床区 硬装-正房夜景 硬装-侧房 硬装-东正房 硬装-东房床区 硬装-厨房 硬装-储物室 硬装-卫生间 备选-临街高窗 备选-储物室高窗 备选-卫生间高窗'),
 ('灯控','模拟开关','lights.html','智能灯控-全院 智能灯控-全亮 智能灯控-全关 智能灯控-厨房夜景 智能灯控-正房夜景 智能灯控-院内夜景 智能灯控-卫生间')
]
groups=[(a,b,c,d.split()) for a,b,c,d in groups]
photos={name:src/(name+'.png') for *_,names in groups for name in names}
wx=(out/'微信模板.html').read_text('utf-8-sig')
def build_wechat(inline):
    assets={k:'data:image/png;base64,'+base64.b64encode(v.read_bytes()).decode() for k,v in photos.items()} if inline else {}
    data=json.dumps(dict(groups=groups,assets=assets,embedded=html if inline else ''),ensure_ascii=False).replace('<',r'\u003c')
    return wx.replace('__COVER__',assets.get('预览','images/预览.png')).replace('__DATA__',data)
(out/'共和庭院-微信看图.html').write_bytes(build_wechat(True).encode())
with zipfile.ZipFile(out/'微信看图-网站部署.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('index.html',build_wechat(False))
    z.writestr('viewer.html',html)
    for name,path in photos.items():z.write(path,'images/'+path.name)
print('微信图册',len(photos),'张')

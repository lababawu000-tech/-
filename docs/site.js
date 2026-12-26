const home=$('#home'), stage=$('.stage'), stories=all('.story')
const video=$('.world video'), play=$('#play'), clock=$('#clock'), marks=all('.pager button'), scrub=$('#scrub')
let optedIn=!navigator.connection?.saveData
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const compact=matchMedia('(max-width:760px),(orientation:portrait) and (max-width:1024px),(max-height:580px)')
const clamp=x=>Math.max(0,Math.min(1,x))
const chapters=[0,.49,.86]
let manualTop=0
const fmt=t=>'00:'+String(Math.floor(t)).padStart(2,'0')
let span=0,current=-1,ready=false,failed=false,loading=false,manual=false,playWhenReady=false
let target=0,position=0,raf=0,last=0,desired=0,recovery=0,source=''
function show(n){
 if(n===current)return
 current=n
 stories.forEach((item,i)=>item.hidden=i!==n)
 marks.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
}
function visual(p){
 show(p<.34?0:p<.69?1:2)
 $('.compass').style.transform='rotate('+(p*72)+'deg)'
 $('.pager').style.setProperty('--played',100*p+'%')
}
function displayTime(){
 if(!ready)return
 const t=video.currentTime
 const label=fmt(t)+' / '+fmt(Math.round(video.duration))
 if(clock.textContent!==label)clock.textContent=label
}
function seek(){
 if(!ready||manual||video.seeking||video.readyState===0)return
 if(Math.abs(video.currentTime-desired)<.008)return
 video.currentTime=desired
 clearTimeout(recovery)
 recovery=setTimeout(()=>{if(!video.seeking)seek()},350)
}
video.addEventListener('seeked',()=>{clearTimeout(recovery);displayTime();seek()})
function frame(t){
 const dt=Math.min(55,t-last)
 last=t
 if(manual){
   position=target=clamp(video.currentTime/video.duration)
   displayTime()
 }else{
   position+=(target-position)*(1-Math.exp(-dt/95))
   if(Math.abs(position-target)<.001)position=target
   desired=position*Math.max(0,video.duration-0.036)
   seek()
 }
 visual(position)
 raf=manual||position!==target?requestAnimationFrame(frame):0
}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
function stop(){
 if(!manual)return
 manual=false
 video.pause()
 desired=video.currentTime
 target=position=clamp(desired/video.duration)
 play.innerHTML='<span>▶</span> 播放视频'
}
function paint(){
 header.classList.toggle('dark',scrollY>24)
 const active=all('main > section').filter(s=>s.getBoundingClientRect().top<=130).pop()
 const section=active?.id
 const group=section==='studio'?($('#seo').getBoundingClientRect().top<=130?'growth':'ai-tools'):['home','strengths','needs','ethan','faq'].includes(section)?null:'sites'
 $('#main-nav>a').classList.toggle('active',['home','strengths','needs','ethan'].includes(section))
 all('.branch button').forEach(b=>b.classList.toggle('active',b.getAttribute('aria-controls')===group))
 if(manual){
  if(Math.abs(scrollY-manualTop)<2)return
  stop()
 }
 if(!span)return
 const next=clamp(scrollY/span)
 if(next!==target){target=next;wake()}
}
let nearHero=!location.hash||location.hash==='#home'||!('IntersectionObserver' in window)
if(!nearHero){
 const observer=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&scrollY<home.offsetHeight){
   nearHero=true
   observer.disconnect()
   layout()
  }
 })
 addEventListener('load',()=>requestAnimationFrame(()=>observer.observe(stage)),{once:true})
}
function layout(){
 const wide=!reduced.matches&&(!compact.matches||optedIn)
 const before=home.offsetHeight
 // Reserve scroll space before media loads to keep deep links stable.
 const reserve=wide&&!failed?Math.round(stage.offsetHeight*(compact.matches?1.35:2.1)):0
 span=ready?reserve:0
 home.style.height=reserve?reserve+stage.offsetHeight+'px':'auto'
 if(location.hash&&home.offsetHeight!==before&&(failed||scrollY>=before-100)){
   const area=document.getElementById(location.hash.slice(1))
   if(area&&area!==home)area.scrollIntoView({behavior:'instant'})
 }
 scrub.hidden=failed||!compact.matches||reduced.matches
 scrub.textContent=optedIn?(ready?'关闭滚动':'加载中…'):'开启滚动'
 scrub.setAttribute('aria-pressed',optedIn)
 $('.scroll span').textContent=span?'滚动控制视频':'查看需求'
 if(nearHero&&!ready&&wide&&!failed)loadMovie()
 if(!span&&ready&&!manual&&reduced.matches){target=position=chapters[current];desired=position*video.duration;visual(position);seek()}
 paint()
}
function fallback(){
 stop();ready=false;failed=true;cancelAnimationFrame(raf);raf=0
 play.hidden=clock.hidden=true
 video.style.opacity=0
 layout();show(0)
}
async function loadMovie(){
 if(loading||ready||failed)return
 loading=true
 const path='assets/hero-scrub.mp4'
 try{
  if(location.protocol==='file:')source=path
  else{
   const response=await fetch(path,{signal:AbortSignal.timeout(30000)})
   if(!response.ok)throw Error('Video missing')
   source=URL.createObjectURL(await response.blob())
  }
  video.src=source
  video.load()
 }catch{fallback()}
}
video.addEventListener('error',fallback)
video.addEventListener('loadeddata',()=>{
 if(!Number.isFinite(video.duration)||video.duration<=0)return fallback()
 ready=true;video.style.opacity=1;play.hidden=clock.hidden=false
 displayTime();layout()
 if(playWhenReady&&!manual){playWhenReady=false;play.click()}
},{once:true})
play.onclick=async()=>{
 if(!ready){
   if(!loading){source='assets/hero-scrub.mp4';video.src=source;loading=true}
   else{playWhenReady=true;play.textContent='正在加载…';return}
 }
 if(manual){stop();alignFilm();return}
 manualTop=scrollY
 manual=true
 if(video.ended||video.currentTime>video.duration-.1)video.currentTime=0
 play.innerHTML='<span>Ⅱ</span> 暂停视频'
 try{await video.play();wake()}catch{stop()}
}
function alignFilm(){
 if(span)scrollTo({top:Math.round(position*span),behavior:'instant'})
}
video.addEventListener('ended',()=>{stop();alignFilm();visual(1);displayTime()})
marks.forEach((b,n)=>b.onclick=()=>{
 stop()
 if(!ready){
  show(n)
  const travel=home.offsetHeight-stage.offsetHeight
  if(travel>0)scrollTo({top:Math.round(chapters[n]*travel),behavior:'instant'})
  return
 }
 target=chapters[n]
 if(span)scrollTo({top:Math.round(target*span),behavior:'instant'})
 if(reduced.matches)position=target
 wake()
})
scrub.onclick=()=>{
 stop()
 optedIn=!optedIn
 const preserved=position
 if(!optedIn)scrollTo({top:0,behavior:'instant'})
 layout()
 if(optedIn&&ready)scrollTo({top:Math.round(preserved*span),behavior:'instant'})
}
show(0);play.hidden=false
layout()
addEventListener('load',()=>requestAnimationFrame(()=>{
 const linked=document.getElementById(location.hash.slice(1))
 if(linked)linked.scrollIntoView({behavior:'instant'})
 document.documentElement.classList.add('interactive')
}))
addEventListener('resize',layout)
reduced.addEventListener('change',()=>{stop();layout()})
addEventListener('scroll',paint,{passive:true})

let selectedPlan=0
function choose(n){
 const [title,description,items,img]=plans[n]
 all('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('#detail h3').textContent=title;$('#detail p').textContent=description
 all('#detail li').forEach((l,i)=>l.textContent=items[i])
 
 const sample=[['AXIS / MFG','Precision<br>at scale.','Request a quote ↗'],['F O R M','Sound in<br>silence.','Shop headphones ↗'],['ORBIT®','Beyond<br>borders.','Meet our partners ↗']][n]
 $('.visual b').textContent=sample[0]
 $('.visual strong').innerHTML=sample[1]
 $('.mock span').textContent=sample[2]
 $('#photo').src='assets/'+img+'.webp';selectedPlan=n
 for(const a of all('#detail a'))a.href='contact.html?kind='+n+'#project'
 all('.packages a').forEach(a=>a.href='contact.html?kind='+n+'&mode='+a.dataset.mode+'#project')
 $('#request-art').href='contact.html?kind='+n+'&art=1#project'

}
all('#tabs button').forEach((b,i)=>b.onclick=()=>choose(i))
const example=new URLSearchParams(location.search).get('example')
choose(/^[012]$/.test(example)?Number(example):0)


const sectors=[
 ['这台设备能接入现有产线吗？','用生产节拍、尺寸和接口条件帮助采购商选型。把试机视频、工艺流程和安装空间要求放在同一页。',['按产能筛选','对比机型','预约试机'],0],
 ['这个零件能装到我的车上吗？','让买家按车型、年份或零件编号检索，查看尺寸图、适配范围与包装信息。',['查零件编号','核对适配表','索取批量报价'],0],
 ['能按图加工吗？起订量是多少？','分类展示材质、表面处理和公差范围，让采购方在询价时一起提交图纸、数量和交期。',['选材料与工艺','提交图纸','确认打样'],0],
 ['这个系列适合我们的门店吗？','按空间和风格组织产品系列。配合场景图、尺寸、色卡和装箱资料，方便经销商组合选品。',['浏览场景','下载产品目录','申请经销'],2],
 ['这款产品适合我的日常使用吗？','用通勤和居家等真实场景讲清产品差异。在选购区呈现兼容性、配件、配送与售后信息。',['查看使用场景','比较版本','选择购买渠道'],1],
 ['大货和样品能保持一致吗？','服装采购商需要核对面料、尺码偏差和交货批次。日用品买家还会关注包装、装箱数量与贴牌条件。',['筛选款式','核对样品','询问批量交期'],0]
]
const sectorAdvice=[
 ['用产能、占地和接口参数做选型表，配套实机视频和可下载的安装图。','围绕生产线应用做搜索落地页，用试机视频引导客户预约打样。'],
 ['按零件号、车型或规格检索，附尺寸图和适配限制。经销商可以一次提交多个型号。','围绕零件号与适配问题制作选型指南，链接到对应产品页。'],
 ['按材质和工艺组织样件库，说明可定制范围和打样条件，设置图纸询价入口。','把来图到成品的过程拍成短片，让感兴趣的采购商直接提交需求。'],
 ['按客厅、餐厅等空间做系列页，配尺寸、色卡与装箱信息，为经销商提供目录入口。','用场景图吸引买家，按市场提供当地语言的系列图册和合作入口。'],
 ['按使用场景展示版本差异，列出兼容设备、包装清单与售后说明。','让测评或短视频直接链接到同款商品，比较不同渠道的加购和下单表现。'],
 ['为每个款式配尺码表、面料近照和包装方案，列清打样周期与各款起订量。','围绕季节上新制作选款图册，给不同地区的批发客户发送对应系列。']
]
const industryButtons=all('#sectors button')
function selectSector(i){
 industryButtons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const [question,answer,flow]=sectors[i]
 all('.sector-plan p').forEach((el,j)=>el.textContent=sectorAdvice[i][j])
 const query=new URLSearchParams({kind:sectors[i][3],industry:industryButtons[i].textContent})
 $('#industry-detail a').href='contact.html?'+query+'#project'
 $('#industry-detail h3').textContent=question
 $('#industry-detail p').textContent=answer
 $('#industry-detail ol').replaceChildren(...flow.map(t=>{const li=document.createElement('li');li.textContent=t;return li}))
}
industryButtons.forEach((b,i)=>b.onclick=()=>selectSector(i))
selectSector(0)
all('[data-plan]').forEach(a=>a.onclick=()=>choose(Number(a.dataset.plan)))
all('#switch button').forEach((b,i)=>b.onclick=()=>{
 const image=$('.feature img')
 image.src=i?'assets/commute.webp':'assets/3.webp'
 image.alt=i?'通勤者在列车上佩戴耳机的广告概念图':'银色头戴耳机棚拍概念图'
 $('.feature strong').innerHTML=i?'Your ride.<br>Your sound.':'Sound in<br>silence.'
 all('#switch button').forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
})

$('#demo').onclick=$('#explore').onclick=()=>{
 location.href='demo-'+['axis','form','orbit'][selectedPlan]+'.html'
}

(()=>{
const get=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const video=get('.lab video')
const filters=all('.filters button')
filters.forEach((button,i)=>button.onclick=()=>{
 filters.forEach(b=>b.setAttribute('aria-pressed',b===button))
 all('[data-work]').forEach(a=>a.hidden=i!==0&&+a.dataset.work!==i)
 all('.lab-panel').forEach((a,j)=>a.hidden=j!==i)
 if(video)video.pause()
})
if(video){
 const market=get('#market'),type=get('#type'),asset=get('#asset')
 const companies=[['Lakeway Parts','美国','经销商','拖车配件'],['West Mill','美国','零售商','五金工具'],['Talwerk','德国','经销商','工业设备'],['Hauslicht','德国','零售商','家居用品']]
 function leads(){
  const list=companies.filter(a=>[market,type].every((s,i)=>s.value==='全部'||s.value===a[i+1]))
  get('#leads').innerHTML='<b>匹配 '+list.length+' 家示例企业</b>'+list.map(([n,m,t,p])=>'<p><strong>'+n+'</strong><br>'+[m,t,p].join(' · ')+'</p>').join('')
 }
 market.onchange=type.onchange=leads
 leads()
 asset.onchange=()=>{
  const img=get('#creative')
  video.pause()
  video.hidden=asset.selectedIndex!==2
  img.hidden=!video.hidden
  if(video.hidden){img.src=asset.selectedIndex?'assets/commute.webp':'assets/3.webp';img.alt=asset.value}
 }
 const parse=()=>{
  const s=get('#inquiry').value
  const values=[s.match(/\b[A-Z]{1,8}-\d+\b/i)?.[0],s.match(/\b\d+\s*(?:pcs|units)\b/i)?.[0],s.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]]
  const panel=get('#brief-result')
  panel.innerHTML='<b>待人工核对</b>'+values.map((v,i)=>'<p>'+['产品型号','数量','交期'][i]+'　<strong>'+(v||'待补充')+'</strong></p>').join('')+'<a href="contact.html?service=automation#project">咨询询盘自动化 ↗</a>'
 }
 get('#extract').onclick=parse
 get('#inquiry').oninput=()=>get('#brief-result').textContent='内容已修改，请重新整理。'
 parse()
}
const id=document.body.dataset.demo
if(!id)return
const choice=get('#choice'),second=get('#second'),qty=get('#qty'),result=get('#result'),hint=get('#hint')
const materials=[['Aluminum 6061','Stainless steel 304'],['Cold rolled steel','Aluminum 5052'],['Carbon steel','Stainless steel 304']]
const partner=['Retail store','Distributor','Brand collaboration']
const packs=['Headphones','Travel set','Desk set'],prices=[149,179,199],bag=[0,0,0]
const update=()=>{
 const n=choice.selectedIndex
 if(second){
  result.textContent=''
  second.replaceChildren(...(id==='axis'?materials[n]:partner).map(t=>new Option(t,t)))
 }
 hint.textContent=id==='axis'?['AX-42 · CNC machining','SM-08 · Laser cutting','WF-12 · Frame fabrication'][n]:
 id==='orbit'?['List the countries where you plan to sell.','Include the states or provinces you serve.','Select your first launch country and language.'][n]:
 '$'+prices[n]+' USD · '+['Over-ear headphones','Headphones + travel case','Headphones + desktop stand'][n]
}
choice.onchange=update
for(const el of [qty,second])if(el&&id!=='form')el.oninput=()=>result.textContent=''
update()
function draw(){
 result.replaceChildren()
 let total=0
 bag.forEach((amount,n)=>{
  if(!amount)return
  total+=prices[n]*amount
  const row=document.createElement('div')
  row.className='bag-item'
  row.textContent=packs[n]+' × '+amount
  for(const [text,delta] of [['−',-1],['+',1],['Remove',-amount]]){
   const b=document.createElement('button')
   b.textContent=text
   b.setAttribute('aria-label',text+' '+packs[n])
   b.onclick=()=>{bag[n]+=delta;draw()}
   row.append(b)
  }
  result.append(row)
 })
 const sum=document.createElement('strong')
 sum.textContent=total?'Subtotal · $'+total+' USD':'Your bag is empty.'
 result.append(sum)
}
get('form').onsubmit=e=>{
 e.preventDefault()
 if(id==='form'){
  bag[choice.selectedIndex]+=qty.valueAsNumber
  draw()
 }else if(id==='axis'){
  result.textContent='RFQ preview · '+choice.value+'\n'+hint.textContent+'\n'+second.value+' · '+qty.value+' pcs\nNext: attach a drawing and confirm tolerances.'
 }else{
  result.textContent=choice.value+' / '+second.value+'\n'+hint.textContent+'\n'+['Prepare store photos, locations and sample preferences.','Prepare a territory map, dealer list and first-order estimate.','Prepare an audience profile, launch calendar and campaign brief.'][second.selectedIndex]
 }
 result.scrollIntoView({block:'nearest'})
}
})()

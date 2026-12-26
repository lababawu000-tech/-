const form=$('#project'),fields=form.elements
const params=new URLSearchParams(location.search)
function preselect(field,key){
 const value=params.get(key)
 if(value!==null&&/^\d+$/.test(value)&&Number(value)<field.options.length)field.selectedIndex=Number(value)
}
for(const service of services){
 const option=new Option(service.name,service.id)
 fields.kind.add(option)
}
function selectService(id){
 if(services.some(s=>s.id===id))fields.kind.value=id
 const custom=fields.kind.selectedIndex>=3
 fields.region.required=!custom
 fields.region.placeholder=custom?'选填，例如美国、德国':'例如，美国、德国'
}
fields.kind.addEventListener('change',()=>selectService(fields.kind.value))
preselect(fields.kind,'kind')
selectService(params.get('service'))
const mode=params.get('mode')
if([...fields.mode.options].some(o=>o.value===mode))fields.mode.value=mode
if(params.has('industry'))fields.product.value=params.get('industry').slice(0,80)
if(params.get('art')==='1')form.querySelector('[name=extra]').checked=true
document.documentElement.classList.add('interactive')

const qr=$('#code')
all('[data-code]').forEach((b,i)=>b.onclick=()=>{
 $('#code h3').textContent=i?'扫码写邮件':'扫码添加 Ethan'
 $('#code img').src=b.querySelector('img').src
 $('#code img').alt=b.querySelector('img').alt
 $('#code p').textContent=i?'aosong813@gmail.com':'请使用微信或企业微信扫码'
 $('#code a').href=$('#code img').src
 $('#code a').download=i?'嵩研出海-邮箱.png':'嵩研出海-企业微信.jpg'
 qr.showModal()
})
form.onsubmit=e=>{
 e.preventDefault()
 const n=fields.kind.selectedIndex,service=services.find(s=>s.id===fields.kind.value),dir=service?.name||plans[n][0],data=new FormData(form)
 const parts=['嵩研出海 SONGYAN GLOBAL · 项目需求单','咨询方向：'+dir,'合作方式：'+fields.mode.selectedOptions[0].textContent,
 '主营产品：'+fields.product.value.trim(),'目标市场：'+(fields.region.value.trim()||'待沟通'),'联系方式：'+(fields.reply.value.trim()||'待沟通'),
 '附加服务：'+(data.getAll('extra').join('、')||'暂无'),'其他需求：'+(fields.notes.value.trim()||'待沟通'),
 '建议内容：'+(service?.items||plans[n][2]).join('、'),'建议准备：'+(service?.prep||['规格表、车间照片、起订量及资质文件','商品清单、价格与库存、配送及退换政策','品牌手册、各市场语言、渠道与经销政策'][n])]
 const content=parts.join('\n')
 $('#summary pre').textContent=content
 $('#mail').href='mailto:aosong813@gmail.com?subject='+encodeURIComponent('项目咨询 · '+dir)+'&body='+encodeURIComponent(content)
 $('#save').href='data:text/plain;charset=utf-8,'+encodeURIComponent(content)
 const copy=$('#copy')
 copy.textContent='复制内容'
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(content);copy.textContent='已复制'}catch{getSelection().selectAllChildren($('#summary pre'));copy.textContent='请手动复制'}}
 $('#summary').showModal()
}

const previewOnly=form.onsubmit
const submitLead=$('#submit-lead'),feedback=$('#feedback')
const localPreview=['localhost','127.0.0.1'].includes(location.hostname)
$('#local-warning').hidden=!localPreview
if(localPreview)submitLead.textContent='提交本地测试'
let onlineReady=false
const availability=document.createElement('p')
availability.setAttribute('role','status')
availability.textContent='正在检查在线提交服务…'
submitLead.parentElement.after(availability)
submitLead.disabled=true
fetch('/api/leads',{cache:'no-store',signal:AbortSignal.timeout(6000)})
 .then(async r=>{onlineReady=r.ok&&(await r.json()).ready===true})
 .catch(()=>{}).finally(()=>{
  submitLead.disabled=!onlineReady
  availability.textContent=onlineReady?'':'在线提交暂未开放，请预览需求单后通过企业微信或邮件发送。'
 })
let submissionId,completed=false,busy=false
form.oninput=()=>{
 if(!busy){submissionId=null;completed=false;submitLead.disabled=!onlineReady;feedback.textContent=''}
}
form.onsubmit=async event=>{
 event.preventDefault()
 if(event.submitter!==submitLead)return previewOnly(event)
 if(!onlineReady||busy||completed)return
 const show=t=>{feedback.textContent=t;feedback.focus()}
 if(fields.reply.value.trim().length<3){show('请填写微信、电话或邮箱，方便回复。');fields.reply.focus();return}
 if(!$('#consent').checked){show('在线提交前请先阅读隐私政策并勾选同意。');$('#consent').focus();return}
 const values=new FormData(form)
 submissionId??=crypto.randomUUID()
 const record={id:submissionId,kind:fields.kind.selectedOptions[0].textContent,mode:fields.mode.selectedOptions[0].textContent,product:fields.product.value,region:fields.region.value,reply:fields.reply.value,extra:values.getAll('extra').join('、'),notes:fields.notes.value,website:fields.website.value,consent:true}
 busy=true
 const controls=[...form.querySelectorAll('input,select,button,textarea')]
 controls.forEach(c=>c.disabled=true)
 feedback.textContent='正在保存…'
 try{
  const response=await fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(record),signal:AbortSignal.timeout(15000)})
  const result=await response.json()
  if(!response.ok||result.id!==submissionId){show(result.error||'暂时无法确认，请稍后重试。');return}
  completed=true
  show((localPreview?'测试已保存到本机，未通知 Ethan。':'提交成功，请保留咨询编号。')+'编号 '+result.id)
 }catch{show('暂时无法确认提交结果。可重试，或预览需求单后通过企业微信联系。')}
 finally{busy=false;controls.forEach(c=>c.disabled=false);submitLead.disabled=completed}
}

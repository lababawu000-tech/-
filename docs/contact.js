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


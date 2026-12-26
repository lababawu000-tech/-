const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const header=$('header')
const narrowNav=matchMedia('(max-width:970px), (orientation:portrait) and (max-width:1024px)')
function branch(current){
 for(const b of all('.branch')){
  b.firstElementChild.setAttribute('aria-expanded',b===current)
  b.lastElementChild.hidden=b!==current
 }
}
function menu(open){
 branch(null)
 header.classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',open)
}
$('#menu').onclick=()=>menu(!header.classList.contains('open'))
let compactMenu=narrowNav.matches
narrowNav.onchange=()=>{
 if(compactMenu===narrowNav.matches)return
 compactMenu=narrowNav.matches
 menu(false)
}
for(const b of all('.branch')){
 b.onpointerenter=e=>{if(!narrowNav.matches&&e.pointerType==='mouse')branch(b)}
 b.onpointerleave=e=>{if(!narrowNav.matches&&e.pointerType==='mouse'&&!b.contains(document.querySelector(":focus-visible")))branch(null)}
 b.firstElementChild.onclick=e=>branch(b.lastElementChild.hidden||(!narrowNav.matches&&e.pointerType==='mouse')?b:null)
 b.onfocusout=e=>{if(!b.contains(e.relatedTarget)&&!b.lastElementChild.hidden)branch(null)}
}
header.addEventListener('click',e=>{
 if(e.target.closest('a'))menu(false)

})
for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{if(!header.contains(e.target))menu(false)})
addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 const expanded=$('.branch button[aria-expanded="true"]')
 if(expanded){branch(null);expanded.focus()}
 else if(header.classList.contains('open')){menu(false);$('#menu').focus()}
})
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close()})
const plans=[
 ['外贸询盘站',"采购商从产品目录进入，按规格查找型号，核对生产能力，再带着图纸和采购数量询价。",["产品分类与参数对比","工艺、质检与认证展示","样品申请与批量询价"],1],
 ['跨境电商独立站','顾客从广告进入商品页，查看款式、配送范围和退换规则，再前往店铺结账。',['广告落地页与商品详情','多币种与物流信息展示','购物车和结账流程对接'],3],
 ['海外品牌官网','让消费者了解品牌与产品，也让海外经销商快速找到当地销售渠道和合作入口。',['多语言品牌故事','产品系列与渠道导航','经销商合作申请'],0]]
for(const service of services){
 const group=$('#'+service.group)
 const link=document.createElement('a')
 link.textContent=service.name
 link.href='service-'+service.id+'.html'
 link.dataset.service=service.id
 group.insertBefore(link,group.querySelector('[data-shortcut]'))
 if(document.body.dataset.current===service.id){
  link.setAttribute('aria-current','page')
  group.previousElementSibling.classList.add('active')
 }
}


const mainContent=$('main')
if(mainContent){
 const skip=document.createElement('a')
 mainContent.id ||= 'content'
 mainContent.tabIndex=-1
 skip.className='skip-main'
 skip.href='#'+mainContent.id
 skip.textContent='跳至正文'
 document.body.prepend(skip)
}



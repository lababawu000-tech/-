const get=s=>document.querySelector(s),states=['待跟进','已联系','已成交','已关闭']
let key='',rows=[],offset=0
const info=get('#status'),list=get('#list')
states.forEach(t=>get('select').add(new Option(t,t)))
async function call(data){
 const res=await fetch('/api/manage?offset='+offset,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,cache:'no-store'})
 const r=await res.json()
 if(!res.ok)throw Error(r.error||'操作失败')
 return r
}
function render(){
 list.replaceChildren()
 const filter=get('select').value,q=get('[type=search]').value.trim().toLowerCase()
 for(const r of rows){
  if(filter&&filter!==r.status||!JSON.stringify(r).toLowerCase().includes(q))continue
  const a=document.createElement('article'),d=r.payload
  function el(tag,t){const x=document.createElement(tag);x.textContent=t;a.append(x);return x}
  el('small',new Date(r.created).toLocaleString('zh-CN')+' · '+r.id)
  el('h2',d.product+' / '+d.kind)
  el('p',[d.mode,d.region,d.extra].filter(Boolean).join(' · ')+'\n联系方式　'+d.reply+'\n'+d.notes)
  el('small','通知状态　'+r.mail)
  el('p','跟进状态与内部备注')
  const state=el('select',''),memo=el('textarea','')
  states.forEach(t=>state.add(new Option(t,t)))
  state.value=r.status;memo.maxLength=600;memo.value=r.memo
  function action(title,data){
   const button=el('button',title)
   button.onclick=async()=>{
    if(data==='delete'&&!confirm('确认永久删除这条询盘和备注？'))return
    button.disabled=true
    try{
     await call({id:r.id,action:data,status:state.value,memo:memo.value})
     await load()
    }catch(e){info.textContent=e.message;button.disabled=false}
   }
   return button
  }
  action('保存跟进','save')
  if(['通知失败','未配置'].includes(r.mail)&&!['localhost','127.0.0.1'].includes(location.hostname))action('重试通知','retry')
  action('删除','delete').className='danger'
  list.append(a)
 }
 info.textContent='第 '+(offset/50+1)+' 页 · 显示 '+list.children.length+' 条'
}
async function load(){
 try{
  const data=await call()
  rows=data.rows
  get('form').hidden=true;get('section').hidden=false
  get('#next').disabled=!data.more;get('#prev').disabled=!offset
  render()
 }catch(e){info.textContent=e.message}
}
get('form').onsubmit=e=>{e.preventDefault();key=get('input').value.trim();get('input').value='';load()}
get('select').onchange=get('[type=search]').oninput=render
get('#refresh').onclick=load
get('#prev').onclick=()=>{offset=Math.max(0,offset-50);load()}
get('#next').onclick=()=>{offset+=50;load()}
get('#logout').onclick=()=>location.reload()
addEventListener('pagehide',()=>{key='';rows=[];list.replaceChildren();get('section').hidden=true;get('form').hidden=false})

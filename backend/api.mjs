const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const fail=(status,error)=>json({error},status)
const validId=id=>/^[a-f0-9-]{36}$/.test(id||'')
async function notify(env,db,id){
 let state='未配置'
 if(env.EMAIL&&env.MAIL_FROM&&env.MAIL_TO){
  try{
   const msg={from:env.MAIL_FROM,to:env.MAIL_TO,subject:'嵩研出海 · 新项目咨询',text:'请登录询盘后台查看。编号 '+id}
   const response=await env.EMAIL.send(msg)
   state=response.messageId?'已交邮件服务':'通知失败'
  }catch{state='通知失败'}
 }
 await db.prepare('UPDATE leads SET mail=? WHERE id=?').bind(state,id).run()
 return state
}
export async function api(req,env){
 const url=new URL(req.url),path=url.pathname,db=env.DB
 const admin=path==='/api/manage'
 if(path!=='/api/leads'&&!admin)return fail(404,'接口不存在')
 if(!db)return fail(503,'服务未配置，请通过企业微信或邮件咨询。')
 if(admin&&(!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<32||req.headers.get('Authorization')!=='Bearer '+env.ADMIN_TOKEN))return fail(401,'管理口令无效')
 if(admin&&req.method==='GET'){
  const offset=Math.max(0,Number.parseInt(url.searchParams.get('offset'))||0)
  const {results}=await db.prepare('SELECT * FROM leads ORDER BY created DESC,id LIMIT 51 OFFSET ?').bind(offset).all()
  return json({rows:results.slice(0,50).map(x=>({...x,payload:JSON.parse(x.payload)})),more:results.length>50})
 }
 if(req.method!=='POST'||req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return fail(403,'请求来源或格式无效')
 if(Number(req.headers.get('content-length')||0)>8192)return fail(413,'内容太长')
 const raw=await req.text()
 if(new TextEncoder().encode(raw).length>8192)return fail(413,'内容太长')
 let data
 try{data=JSON.parse(raw)}catch{return fail(400,'格式无效')}
 if(!data||!validId(data.id))return fail(400,'请求编号无效')
 const {id}=data
 if(admin){
  if(data.action==='delete'){
   await db.prepare('DELETE FROM leads WHERE id=?').bind(id).run()
   return json({ok:true})
  }
  if(data.action==='retry'){
   const lock=await db.prepare("UPDATE leads SET mail='待处理' WHERE id=? AND mail IN ('通知失败','未配置')").bind(id).run()
   if(!lock.meta.changes)return fail(409,'无需重复发送')
   return json({mail:await notify(env,db,id)})
  }
  if(!['待跟进','已联系','已成交','已关闭'].includes(data.status)||typeof data.memo!=='string'||data.memo.length>600)return fail(400,'跟进内容无效')
  await db.prepare('UPDATE leads SET status=?,memo=? WHERE id=?').bind(data.status,data.memo,id).run()
  return json({ok:true})
 }
 const payload={}
 for(const [k,max] of Object.entries({kind:50,mode:30,product:80,region:80,reply:80,extra:120,notes:450})){
  if(typeof data[k]!=='string'||data[k].length>max)return fail(400,'请检查填写内容')
  payload[k]=data[k].trim()
 }
 if(!payload.product||!payload.kind||!payload.mode||payload.reply.length<3||data.consent!==true||data.website)return fail(400,'请填写有效联系方式并同意隐私政策。')
 payload.consent='v1'
 if(env.LIMITER){
  const {success}=await env.LIMITER.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'})
  if(!success)return fail(429,'操作频繁，请稍后再试。')
 }
 const inserted=await db.prepare('INSERT OR IGNORE INTO leads(id,created,payload) VALUES(?,?,?)').bind(id,Date.now(),JSON.stringify(payload)).run()
 if(inserted.meta.changes)await notify(env,db,id).catch(()=>{})
 return json({id},201)
}

export async function handle({request,env}){
 const probe=request.method==='GET'&&new URL(request.url).pathname==='/api/leads'
 const configured=env.DB&&env.ADMIN_TOKEN?.length>=32
 if(probe){
  if(configured)try{
   await env.DB.prepare('SELECT id,created,payload,status,memo,mail FROM leads LIMIT 0').all()
   return json({ready:true})
  }catch{}
  return json({ready:false})
 }
 if(!configured)return fail(503,'暂未开放，请使用企业微信或邮件。')
 try{return await api(request,env)}catch{return fail(503,'暂时无法确认，请稍后重试。')}
}

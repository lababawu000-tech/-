if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   const item=entry.target
   observer.unobserve(item)
   item.classList.add('entered')
   const metric=item.querySelector('strong')
   if(metric?.textContent==='7 年'){
    const start=performance.now()
    function tick(now){
     const n=Math.min(7,Math.max(1,Math.ceil((now-start)/85)))
     metric.textContent=n+' 年'
     if(n<7)requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
   }
  }
 },{threshold:.08})
 document.querySelectorAll('[data-enter]').forEach(el=>observer.observe(el))
}

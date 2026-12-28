/* Optional, production-only extension. Never referenced in either V4.1 reading file.
   Include after the application script ONLY on the authorized canonical host. */
;(()=>{
 const path='/api/portfolio-visits'
 if(location.origin!=='https://chenshuhan.cloud'||!['/','/index.html'].includes(location.pathname)||
    window.top!==window||document.currentScript?.dataset.mode!=='production-v41-s1'||
    /(?:^|[?&])(preview|qa|test|draft|local)(?:[=&]|$)/i.test(location.search)||
    navigator.webdriver||window.__cshVisits)return
 window.__cshVisits=true
 let aggregate=null,attempted=false,confirmed=false,last=0,reading=false,activeAt=0
 const num=n=>n.toLocaleString('zh-CN')
 const valid=n=>Number.isSafeInteger(n)&&n>=0
 const API='portfolio-visits/s1', SESSION='portfolio.sessions'
 const sessionMetric=v=>v?.metric===SESSION&&v.idleSeconds===1800
 function historyOnly(row,asOf){
  if(row?.host!=='chenshuhan.cloud'||row.metric!=='busuanzi.site_pv'||!valid(row.count)||
     typeof row.capturedUTC!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(row.capturedUTC)||
     row.capturedUTC.startsWith('0000'))return null
  const ms=Date.parse(row.capturedUTC)
  if(!Number.isFinite(ms)||ms>asOf||new Date(ms).toISOString()!==row.capturedUTC.slice(0,-1)+'.000Z')return null
  return {count:row.count,beijing:new Date(ms+8*3600000).toISOString().slice(0,19).replace('T',' ')}
 }
 function accept(data){
  const current=data?.newSessions,asOf=Date.parse(data?.asOfUTC)
  if(data?.api!==API||!Number.isFinite(asOf)||!sessionMetric(current)||!valid(current.count)||
     !Array.isArray(current.days)||!current.days.every(v=>typeof v?.day==='string'&&valid(v.sessions)))return false
  aggregate={asOfUTC:data.asOfUTC,newSessions:current,historicalPV:historyOnly(data.historicalPV,asOf)}
  draw()
  return true
 }
 function draw(){
  const box=document.querySelector('.sitebar .viewbar')
  if(!box)return
  const b=box.querySelector('b')
  if(!b)return
  if(!aggregate){
   b.textContent='会话 —'
   box.onclick=box.onkeydown=null
   box.tabIndex=-1
   box.setAttribute('role','img')
   box.removeAttribute?.('aria-haspopup')
   box.title='新站会话暂不可用'
   box.setAttribute('aria-label',box.title)
   return
  }
  const n=aggregate.newSessions.count
  const detail='新站会话 '+num(n)
  b.textContent='会话 '+num(n)
  box.title=detail
  box.tabIndex=0
  box.setAttribute('role','button')
  box.setAttribute('aria-haspopup','dialog')
  box.setAttribute('aria-label',detail+' 查看会话明细')
  box.onclick=()=>details(box,detail)
  box.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();box.click()}}
 }
 function details(box,detail){
  if(document.querySelector('dialog[open]'))return
  const el=document.createElement('dialog')
  el.className='stats-dialog';el.setAttribute('aria-labelledby','reading-title-v41')
  el.innerHTML='<div class="vs-panel"><div class="vs-head"><h2 id="reading-title-v41">访问会话</h2><button type="button" class="vs-close">关闭 ×</button></div><div class="vs-body"><p class="vs-note"></p><p>连续 30 分钟没有记录到活动，再次打开才开始新会话。站内切换与返回不单独增加次数。按北京时间统计会话开始时间。阅读时顶栏每分钟更新。</p><section class="vs-section"><div class="vs-section-head"><h3>近 7 天会话</h3></div><div class="vs-days"></div></section><section class="vs-section"><div class="vs-section-head"><h3>分时会话</h3><label class="vs-date">日期 <input type="date" aria-label="选择日期"></label></div><div class="vs-hours" aria-live="polite"></div></section><p class="vs-legacy" hidden></p></div></div>'
  el.querySelector('.vs-note').textContent=detail
  // The archive is a separate, dated row. It never sets a header or a chart value.
  const old=aggregate.historicalPV
  if(old){
   const archived=el.querySelector('.vs-legacy')
   archived.textContent='旧站浏览量（PV） '+num(old.count)+' · 不蒜子 site_pv · 快照时间（北京） '+old.beijing
   archived.hidden=false
  }
  const input=el.querySelector('input'),rows=el.querySelector('.vs-hours'),days=el.querySelector('.vs-days')
  const now=(Date.parse(aggregate.asOfUTC)||Date.now())+8*3600000
  const date=delta=>new Date(now-delta*86400000).toISOString().slice(0,10)
  const today=date(0)
  let serial=0
  input.max=today
  const view=async day=>{
   const order=++serial
   input.value=day
   for(const b of days.children){
    const selected=b.dataset.day===day
    b.classList.toggle('is-chosen',selected)
    b.setAttribute('aria-pressed',String(selected))
   }
   rows.textContent='读取中…'
   try{
    const info=await request(null,day)
    if(order!==serial||!el.isConnected)return
    if(info?.api!==API||!sessionMetric(info)||info.day!==day||!Array.isArray(info.slots)||!info.slots.every(v=>valid(v.slot)&&v.slot<12&&valid(v.sessions)))throw Error()
    if(!info.slots.length){rows.textContent='当天没有可显示的新站记录。';return}
    rows.replaceChildren()
    const hour=t=>String(t*2).padStart(2,'0')+':00'
    for(const item of info.slots){
     const row=document.createElement('div'),time=document.createElement('span'),n=document.createElement('b')
     row.className='vs-hour'
     time.textContent=hour(item.slot)+' – '+hour(item.slot+1)
     n.textContent=num(item.sessions)+' 次会话'
     row.append(time,n);rows.append(row)
    }
   }catch{if(order===serial)rows.textContent='这一天的记录暂时无法读取。'}
  }
  for(let i=6;i>=0;i--){
   const day=date(i),b=document.createElement('button')
   b.type='button';b.className='vs-day';b.dataset.day=day
   const n=aggregate.newSessions.days.find(v=>v.day===day)?.sessions
   const name=document.createElement('small'),count=document.createElement('b')
   name.textContent=day.slice(5).replace('-','/')
   count.textContent=valid(n)?num(n):'—'
   b.setAttribute('aria-label',day+'，'+(valid(n)?num(n)+' 次会话':'暂无记录'))
   b.append(name,count)
   b.onclick=()=>view(day)
   days.append(b)
  }
  input.onchange=()=>view(input.value&&input.value<=today?input.value:today)
  el.querySelector('button').onclick=()=>el.close()
  el.onclick=e=>{if(e.target===el)el.close()}
  el.onclose=()=>{el.remove();box.focus({preventScroll:true})}
  document.body.append(el);el.showModal();view(today)
 }
 const css=document.createElement('style')
 css.textContent='.viewbar[role=button]{cursor:pointer;min-height:44px}.viewbar[role=button]:focus-visible{outline:2px solid var(--berry)}.stats-dialog .vs-panel{max-height:80dvh;overflow:auto}.stats-dialog .vs-body p{line-height:1.7;margin-bottom:18px}.sitebar .bar-end,.sitebar .brand .heartmark{flex-shrink:0}.sitebar .brand{min-width:0;flex-shrink:1}.sitebar .brand span{min-width:0;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}.sitebar .viewbar b{font-variant-numeric:tabular-nums}@media(max-width:530px){.sitebar .viewbar b{max-width:clamp(86px,28vw,132px);line-height:1.16;white-space:normal;overflow-wrap:anywhere;text-align:right}}'
 css.textContent+='.stats-dialog .vs-head{position:sticky;top:0;padding:16px 20px;align-items:center;z-index:1}.stats-dialog .vs-head h2{font-size:23px;margin:0}.stats-dialog .vs-body{font-size:15px;padding:18px}.stats-dialog .vs-note{font-size:16px;color:var(--ink);font-weight:600}.stats-dialog .vs-hour{padding:10px 12px;font-size:15px;flex-wrap:wrap}.stats-dialog .vs-hour b{max-width:100%;overflow-wrap:anywhere;text-align:right;margin-inline-start:auto}.stats-dialog .vs-note{overflow-wrap:anywhere}.stats-dialog .vs-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}.stats-dialog button{border-radius:5px;min-height:44px}.stats-dialog .vs-day{padding-inline:3px}.stats-dialog .vs-day b{font-size:16px;overflow-wrap:anywhere}.stats-dialog .vs-day small{font-size:13px}.stats-dialog input{min-height:44px;font-size:16px}@media(max-width:650px){.stats-dialog .vs-days{grid-template-columns:repeat(4,minmax(0,1fr))}}'
 css.textContent+='.stats-dialog .vs-legacy[hidden]{display:none}.stats-dialog .vs-legacy{font-size:14px;line-height:1.7;margin-top:20px;padding-top:14px;border-top:1px solid currentColor;overflow-wrap:anywhere}'
 document.head.append(css)
 window.addEventListener('portfolio:readout',draw)
 const canCount=!!navigator.locks?.request&&navigator.cookieEnabled&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'
 const visible=()=>document.visibilityState==='visible'&&!document.prerendering
 const request=async(mode,day=null)=>{
  const r=await fetch(day?path+"?day="+encodeURIComponent(day):path,{method:mode?'POST':'GET',cache:'no-store',credentials:mode?'same-origin':'omit',redirect:'error',
   headers:mode?{'X-Portfolio-Visit':mode}:{},referrerPolicy:'origin',signal:AbortSignal.timeout(4500)})
  if(!r.ok)throw Error('unavailable')
  return r.json()
 }
 const locked=fn=>navigator.locks.request('portfolio-v41-session',{mode:'exclusive'},fn)
 async function open(){
  if(attempted||!visible())return
  attempted=true;activeAt=Date.now()
  try{
   if(canCount)await locked(async()=>{
    if(!visible())return
    let data=await request('open')
    if(data?.confirm&&visible())data=await request('confirm')
    confirmed=accept(data)
    if(confirmed)last=Date.now()
   })
   if(!confirmed)accept(await request())
  }catch{draw()}
  // Read only, no cookie renewal. Installed once per document, never once per route.
  window.setInterval?.(refreshSummary,60000)
 }
 async function refreshSummary(){
  if(reading||!visible()||Date.now()-activeAt>=1800000||document.querySelector('dialog[open]'))return
  reading=true
  try{
   const fresh=await request()
   if(!accept(fresh))throw Error('Invalid session response')
  }catch{
   aggregate=null
   draw()
  }finally{reading=false}
 }
 async function activity(e){
  if(e.isTrusted&&visible())activeAt=Date.now()
  if(!confirmed||!e.isTrusted||!visible()||Date.now()-last<60000)return
  last=Date.now()
  try{await locked(async()=>{
   if(!visible())return
   const response=await request('touch')
   if(!response?.active)confirmed=false
  })}catch{}
 }
 // No hashchange, popstate, pageshow, heartbeat or section-render counter.
 for(const name of ['pointerdown','keydown','touchstart','wheel'])addEventListener(name,activity,{passive:true,capture:true})
 document.addEventListener('visibilitychange',open)
 document.addEventListener('prerenderingchange',open)
 draw();open()
})()

/* Future Cloudflare Pages module, inactive until explicitly deployed with the gate.
 * No third-party service, no IP logging, no browser fingerprint or path storage.
 * Keep READS and the old reads_by_minute backup separate from this metric.
 */
const ORIGIN='https://chenshuhan.cloud'
const PATH='/api/portfolio-visits'
const COOKIE='__Host-csh-visit'
const WINDOW=1800, PENDING=120
// S1: a session and a historical page view never share a count.
const API='portfolio-visits/s1', SESSIONS='portfolio.sessions'
const PV='busuanzi.site_pv', HOST='chenshuhan.cloud'
const valid=n=>Number.isSafeInteger(n)&&n>=0
function utcSecond(value){
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value)||value.startsWith('0000'))return NaN
 const ms=Date.parse(value)
 return Number.isFinite(ms)&&new Date(ms).toISOString()===value.slice(0,-1)+'.000Z'?ms:NaN
}
// The owner must authenticate the source and approve import-legacy.py offline.
// Structural checks here are additional guards. Never publish raw evidence or its digest.
function snapshot(row,now){
 if(!row||row.host!==HOST||row.metric!==PV||!valid(row.page_views)||
    typeof row.evidence_sha256!=='string'||!/^[a-f0-9]{64}$/.test(row.evidence_sha256))return null
 const stop=utcSecond(row.stopped_utc),capture=utcSecond(row.captured_utc)
 if(!(stop<=capture&&capture<=now*1000))return null
 return {host:HOST,metric:PV,count:row.page_views,capturedUTC:row.captured_utc}
}
const json=(value,status=200,cookie)=>Response.json(value,{status,headers:{
 'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff',
 ...(cookie?{'Set-Cookie':cookie}:{})
}})
const cookie=(token,age)=>COOKIE+'='+token+'; Max-Age='+age+'; Path=/; Secure; HttpOnly; SameSite=Lax'
const hex=bytes=>[...bytes].map(n=>n.toString(16).padStart(2,'0')).join('')
const digest=async token=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))))
const seconds=()=>Math.floor(Date.now()/1000)
const skip=request=>{
 const h=request.headers,agent=h.get('User-Agent')||''
 const purpose=[h.get('Sec-Purpose'),h.get('Purpose'),h.get('X-Purpose')].join(' ')
 return h.get('DNT')==='1'||h.get('Sec-GPC')==='1'||/prefetch|prerender|preview/i.test(purpose)||
  !agent||/bot\b|crawler|spider|headless|lighthouse|pingdom|uptime|monitor|preview|curl\/|wget\/|python-requests|slurp|facebookexternalhit/i.test(agent)||
  !!request.cf?.botManagement?.verifiedBot
}
const chinaDate=timestamp=>new Date((timestamp+28800)*1000).toISOString().slice(0,10)
// Some static HTML files declare their charset after a large inline script.
// Deliver an explicit charset so browsers parse those bytes as UTF-8 every time.
function htmlUtf8(response){
 const type=response.headers.get('Content-Type')||''
 if(response.status!==200||!/^text\/html(?:;|$)/i.test(type)||/charset=/i.test(type))return response
 const headers=new Headers(response.headers)
 headers.set('Content-Type','text/html; charset=utf-8')
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers})
}
async function assetResponse(request,env){
 return htmlUtf8(await env.ASSETS.fetch(request))
}
async function readDay(db,day){
 const iso=day+'T00:00:00Z'
 if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(day)||!Number.isFinite(Date.parse(iso))||
    new Date(iso).toISOString().slice(0,10)!==day||day>chinaDate(seconds()))return json(null,400)
 const {results:slots}=await db.prepare('SELECT slot,sessions FROM portfolio_v41_slots WHERE day=? ORDER BY slot').bind(day).all()
 return json({api:API,metric:SESSIONS,idleSeconds:WINDOW,day,slots})
}
async function aggregate(db){
 const now=seconds(),since=chinaDate(now-6*86400)
 // Only the session day table contributes to the eye and daily series.
 const head=await db.prepare('SELECT coalesce(sum(sessions),0) AS sessions FROM portfolio_v41_days').first()
 if(!valid(head?.sessions))throw Error('Invalid session count')
 const {results:days}=await db.prepare('SELECT day,sessions FROM portfolio_v41_days WHERE day>=? ORDER BY day DESC LIMIT 7').bind(since).all()
 const newSessions={metric:SESSIONS,idleSeconds:WINDOW,count:head.sessions,days}
 let historicalPV=null
 try{
  const row=await db.prepare('SELECT host,metric,page_views,stopped_utc,captured_utc,evidence_sha256 FROM portfolio_v41_legacy WHERE host=? AND metric=?').bind(HOST,PV).first()
  historicalPV=snapshot(row,now)
 }catch{
  // An unavailable optional archive must not change or conceal the current counter.
 }
 return {api:API,asOfUTC:new Date(now*1000).toISOString(),newSessions,historicalPV}
}
async function purge(db,now){
 await db.prepare('DELETE FROM portfolio_v41_sessions WHERE id_hash IN ('+
   'SELECT id_hash FROM portfolio_v41_sessions WHERE seen<=? OR (started IS NULL AND issued<=?) LIMIT 256)'
 ).bind(now-WINDOW,now-PENDING).run()
}
// Workers Static Assets can return a complete 200 for a single range.
// Limit the compatibility path to the four first-party project players.
const clips=new Set([
 '/assets/main/57f2f736c724d79c5384.mp4',
 '/assets/main/76ecad0400ff953436f4.mp4',
 '/assets/main/80d5a63703c9b0605a41.mp4',
 '/assets/shunian/pv.mp4'
])
async function clipResponse(request,env){
 const raw=await env.ASSETS.fetch(request)
 if(raw.status!==200||!['GET','HEAD'].includes(request.method)||raw.headers.has('Content-Encoding'))return raw
 const h=new Headers(raw.headers)
 h.set('Accept-Ranges','bytes')
 const range=request.headers.get('Range')?.trim().match(/^bytes=(\d*)-(\d*)$/i)
 const validator=request.headers.get('If-Range')
 const mismatch=validator&&!(validator.startsWith('"')&&validator===h.get('ETag')||validator===h.get('Last-Modified'))
 if(request.method==='HEAD'||!range||(!range[1]&&!range[2])||mismatch)
  return new Response(raw.body,{status:200,headers:h})
 let length=Number(h.get('Content-Length')),all
 if(!Number.isSafeInteger(length)||length<1){
  all=await raw.arrayBuffer();length=all.byteLength
 }
 const start=range[1]?Number(range[1]):Math.max(0,length-Number(range[2]))
 const end=range[1]&&range[2]?Math.min(length-1,Number(range[2])):length-1
 if(start>end||start>=length){
  if(!all)await raw.body?.cancel()
  return new Response(null,{status:416,headers:{'Accept-Ranges':'bytes','Content-Range':'bytes */'+length,'Cache-Control':'no-store'}})
 }
 h.set('Content-Range','bytes '+start+'-'+end+'/'+length)
 h.set('Content-Length',String(end-start+1))
 if(!all&&start===0&&end===length-1)return new Response(raw.body,{status:206,headers:h})
 // Source clips are under 15 MB. Reuse their backing buffer for the selected bytes.
 all??=await raw.arrayBuffer()
 return new Response(new Uint8Array(all,start,end-start+1),{status:206,headers:h})
}

async function processVisit(request,env){
 const url=new URL(request.url)
 // Retired legacy route. Never forward a stale tab's write or return index.html here.
 if(url.pathname==='/api/reads')return json(null,410)
 if(clips.has(url.pathname))return clipResponse(request,env)
 if(url.pathname!==PATH)return assetResponse(request,env)
 if(url.origin!==ORIGIN||env.VISITS_ENABLED!=='production-v41-s1'||!env.READS)return json(null,404)
 if(request.method!=='GET'&&request.method!=='POST')return json(null,405)
 const db=env.READS
 if(request.method==='GET'){
  if(url.searchParams.has('day'))return readDay(db,url.searchParams.get('day'))
  return json(await aggregate(db))
 }
 const mode=request.headers.get('X-Portfolio-Visit')
 if(request.headers.get('Origin')!==ORIGIN||request.headers.get('Sec-Fetch-Site')!=='same-origin'||
    !['open','confirm','touch'].includes(mode)||url.search||Number(request.headers.get('Content-Length')||0)>0)return json(null,403)
 if(skip(request))return json({skipped:true})
 const now=seconds()
 const token=request.headers.get('Cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)
 const id=token&&/^[a-f0-9]{48}$/.test(token)?await digest(token):null
 await purge(db,now)
 if(id){
  // An active visit can only be extended. Only a returned pending cookie can start one.
  let row
  if(mode==='touch'){
   row=await db.prepare('UPDATE portfolio_v41_sessions SET seen=max(seen,?) WHERE id_hash=? AND started IS NOT NULL AND seen>? RETURNING started')
              .bind(now,id,now-WINDOW).first()
  }else{
   row=await db.prepare('UPDATE portfolio_v41_sessions SET started=coalesce(started,max(issued,?)),seen=max(seen,?) '+
    'WHERE id_hash=? AND ((started IS NOT NULL AND seen>?) OR (started IS NULL AND issued>?)) RETURNING started')
    .bind(now,now,id,now-WINDOW,now-PENDING).first()
  }
  if(row)return json(mode==='touch'?{active:true}:await aggregate(db),200,cookie(token,WINDOW))
 }
 if(mode!=='open')return json({skipped:true})
 const fresh=hex(crypto.getRandomValues(new Uint8Array(24)))
 await db.prepare('INSERT INTO portfolio_v41_sessions(id_hash,issued,seen) VALUES(?,?,?)').bind(await digest(fresh),now,now).run()
 return json({confirm:true},200,cookie(fresh,PENDING))
}
export default {
 async fetch(request,env){
  try{return await processVisit(request,env)}
  catch{return json(null,503)}
 },
 // Optional only if the existing hosting setup supports scheduled handlers.
 async scheduled(_event,env){
  if(env.VISITS_ENABLED==='production-v41-s1'&&env.READS)await purge(env.READS,seconds())
 }
}

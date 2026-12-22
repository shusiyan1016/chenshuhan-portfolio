// Cloudflare Pages. Bind a D1 database named READS. Times are grouped in Beijing time.
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname!=='/api/reads')return env.ASSETS.fetch(request)
  if(!env.READS)return json(null,503)
  if(!['GET','POST'].includes(request.method))return json(null,405)
  if(request.method==='POST'&&(request.headers.get('X-Portfolio-Read')!=='1'||request.headers.get('Origin')!==url.origin))return json(null,403)
  const now=new Date(Date.now()+28800000).toISOString()
  const date=request.method==='GET'?url.searchParams.get('date'):now.slice(0,10)
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return json(null,400)
  try{
   const db=env.READS
   await db.prepare('CREATE TABLE IF NOT EXISTS reads_by_minute (day TEXT NOT NULL, time TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(day,time))').run()
   if(request.method==='POST'){
    await db.prepare('INSERT INTO reads_by_minute (day,time,count) VALUES (?,?,1) ON CONFLICT(day,time) DO UPDATE SET count=count+1').bind(date,now.slice(11,16)).run()
    return json({ok:true})
   }
   const {results}=await db.prepare('SELECT time,count FROM reads_by_minute WHERE day=? ORDER BY time DESC').bind(date).all()
   return json(results)
  }catch{return json(null,503)}
 }
}

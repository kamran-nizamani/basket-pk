const {DatabaseSync} = require('node:sqlite')
const {createServer} = require('node:http')
const {readFileSync} = require('node:fs')
const {compare,items,dates,sources,sourceFor} = require('./core')
const seed = require('./data.json')

function serve() {
  const db = new DatabaseSync(':memory:')
  db.exec('CREATE TABLE prices(city TEXT, period INTEGER, item INTEGER, paisa INTEGER NOT NULL CHECK(paisa > 0), PRIMARY KEY(city,period,item)) STRICT')
  const insert = db.prepare('INSERT INTO prices VALUES (?,?,?,?)')
  for (const [city,period,...prices] of seed)
    prices.forEach((price,i)=>insert.run(city,period,i,price))
  const read = db.prepare('SELECT paisa FROM prices WHERE city=? AND period=? ORDER BY item')
  const rows = seed.map(([city,t])=>[city,t,...read.all(city,t).map(x=>x.paisa)])
  const files = {'/':'index.html','/core.js':'core.js','/ui.js':'ui.js','/style.css':'style.css','/data.json':'data.json'}
  const server = createServer((req,res)=>{
    res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'")
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Type','application/json')
    function json(code,body){ res.statusCode=code; res.end(JSON.stringify(body)) }
    try {
      if(req.method!=='GET') return json(405,{error:'GET only'})
      const {pathname,searchParams:p}=new URL(req.url,'http://localhost')
      if(pathname==='/api/prices') return json(200,{rows,items,dates,sources,rowSources:rows.map(sourceFor)})
      if(pathname==='/api/compare'){
        const values=['a','b','q'].map(k=>p.getAll(k))
        if(!values.every(list=>list.length===1)) return json(400,{error:'Invalid parameters'})
        const [a,b,q]=values.map(([value])=>value)
        const quantities=q.split(',')
        const integer=s=>s.length>0 && !/[^0-9]/.test(s)
        if(!integer(a) || !integer(b) || quantities.length!==items.length || !quantities.every(integer))
          return json(400,{error:'Invalid parameters'})
        return json(200,compare(rows,Number(a),Number(b),quantities.map(Number)))
      }
      if(!Object.hasOwn(files,pathname)) return json(404,{error:'Unknown path'})
      const file=files[pathname]
      const mime={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json'}
      res.setHeader('Content-Type',mime[file.split('.')[1]]+'; charset=utf-8')
      res.end(readFileSync(__dirname+'/'+file))
    } catch(e) {
      if(e instanceof RangeError || e.code==='ERR_INVALID_URL') return json(400,{error:'Invalid request'})
      console.error(e.message)
      json(500,{error:'Internal error'})
    }
  })
  server.on('close',()=>db.close())
  return server
}
module.exports=serve
if(require.main===module) serve().listen(Number(process.env.PORT||3080),process.env.HOST||'127.0.0.1',function(){
  console.log('Basket PK listening on',this.address())
})

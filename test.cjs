const test=require('node:test')
const assert=require('node:assert/strict')
const {compare}=require('./core')
const rows=require('./data.json')
const serve=require('./server.cjs')
const ones=[1,1,1,1,1]
test('Sukkur to Karachi manual totals',()=>{
  const result=compare(rows,4,9,ones)
  assert.equal(result.start,216793)
  assert.equal(result.end,233626)
  assert.equal(result.delta,16833)
})
test('all 196 comparisons reverse exactly',()=>{
  for(let a=0;a<14;a++) for(let b=0;b<14;b++)
    assert.equal(compare(rows,a,b,ones).delta+compare(rows,b,a,ones).delta,0)
})
test('bounds and empty baskets',()=>{
  for(const q of [-1,100,0.5,NaN]) assert.throws(()=>compare(rows,0,1,[q,0,0,0,0]),RangeError)
  assert.equal(compare(rows,0,1,ones.map(()=>0)).start,0)
})
test('SQLite round trip, endpoint totals, input and file boundaries',async t=>{
  const s=serve()
  await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve))
  t.after(()=>s.close())
  const get=(path,opts)=>fetch('http://127.0.0.1:'+s.address().port+path,opts)
  assert.deepEqual((await (await get('/api/prices')).json()).rows,rows)
  assert.equal((await (await get('/api/compare?a=4&b=11&q=0,2,0,0,0')).json()).delta,-4000)
  for(const path of ['/api/compare','/api/compare?a=14&b=0&q=1,1,1,1,1','/api/compare?a=0&b=1&q=2.5']) assert.equal((await get(path)).status,400)
  assert.equal((await get('/server.cjs')).status,404)
  assert.equal((await get('/',{method:'POST'})).status,405)
  for(const path of ['/','/core.js','/style.css','/ui.js','/data.json']){
    const res=await get(path)
    assert.equal(res.status,200)
    assert.ok(res.headers.has('content-security-policy'))
  }
})

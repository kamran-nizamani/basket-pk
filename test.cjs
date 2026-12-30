const test=require('node:test')
const assert=require('node:assert/strict')
const {compare,sourceFor,dates,periodsNewestFirst}=require('./core')
const rows=require('./data.json')
const serve=require('./server.cjs')
const ones=[1,1,1,1,1]
test('Sukkur to Karachi manual totals',()=>{
  const result=compare(rows,4,9,ones)
  assert.equal(result.start,216793)
  assert.equal(result.end,233626)
  assert.equal(result.delta,16833)
})
test('all ordered comparisons reverse exactly',()=>{
  for(let a=0;a<rows.length;a++) for(let b=0;b<rows.length;b++)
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
  const payload=await (await get('/api/prices')).json()
  assert.deepEqual(payload.rows,rows)
  assert.deepEqual(payload.rowSources,rows.map(sourceFor))
  assert.equal((await (await get('/api/compare?a=25&b=42&q=1,1,1,1,1')).json()).delta,6015)
  assert.equal((await (await get('/api/compare?a=4&b=11&q=0,2,0,0,0')).json()).delta,-4000)
  for(const path of ['/api/compare',`/api/compare?a=${rows.length}&b=0&q=1,1,1,1,1`,'/api/compare?a=0&b=1&q=2.5']) assert.equal((await get(path)).status,400)
  assert.equal((await get('/server.cjs')).status,404)
  assert.equal((await get('/',{method:'POST'})).status,405)
  for(const path of ['/','/core.js','/style.css','/ui.js','/data.json']){
    const res=await get(path)
    assert.equal(res.status,200)
    assert.ok(res.headers.has('content-security-policy'))
  }
})

test('December source pages and same-city weekly delta',()=>{
  assert.deepEqual(rows[25],['Sukkur',2,334000,32985,7937,10000,8000])
  assert.deepEqual(rows[42],['Sukkur',3,340000,35000,7937,10000,6000])
  const {start,end,delta}=compare(rows,25,42,ones)
  assert.deepEqual([start,end,delta],[392922,398937,6015])
  assert.match(sourceFor(rows[14]),/Annex_03\.12\.2026\.pdf#page=1$/)
  assert.match(sourceFor(rows[42]),/SPI-Annexture_10\.12\.2026\.pdf#page=2$/)
  assert.match(sourceFor(rows[47]),/10\.12\.2026\.pdf#page=3$/)
  assert.match(sourceFor(rows[4]),/06032025-1\.pdf#page=2$/)
})
test('all periods have unique city keys and complete positive prices',()=>{
  assert.deepEqual(dates.map((_,i)=>rows.filter(r=>r[1]===i).length),[7,7,17,17,17,17,17,17])
  assert.equal(new Set(rows.map(([city,t])=>city+t)).size,rows.length)
  for(const [city,t,...prices] of rows){
    assert.ok(sourceFor([city,t]))
    assert.equal(prices.length,5)
    assert.ok(prices.every(n=>Number.isSafeInteger(n)&&n>0))
  }
})

test('17 December Sukkur basket and its PBS source',()=>{
  assert.deepEqual(rows[59],['Sukkur',4,344000,32000,7000,10000,5000])
  const {start,end,delta}=compare(rows,42,59,ones)
  assert.deepEqual([start,end,delta],[398937,398000,-937])
  assert.match(sourceFor(rows[59]),/Annex_17\.12\.2026\.pdf#page=2$/)
})

test('earlier week preserves ordering and source mapping',()=>{
  assert.deepEqual(periodsNewestFirst(),[7,4,3,2,5,6,1,0])
  assert.deepEqual(rows[76],['Sukkur',5,344000,32000,5000,10000,10000])
  assert.match(sourceFor(rows[76]),/Annex_26\.11\.2026\.pdf#page=2$/)
})

test('19 November Sukkur price and source',()=>{
  assert.deepEqual(rows[93],['Sukkur',6,336000,32000,5000,15000,10000])
  assert.match(sourceFor(rows[93]),/Annex_19\.11\.2026\.pdf#page=2$/)
})

test('24 December candidate covers the three city blocks and new default totals',()=>{
  assert.equal(rows.length,116)
  assert.deepEqual(rows[110],['Sukkur',7,340000,30000,6000,8000,6000])
  const {start,end,delta}=compare(rows,59,110,ones)
  assert.deepEqual([start,end,delta],[398000,390000,-8000])
  assert.match(sourceFor(rows[99]),/Annex_24\.12\.2026\.pdf#page=1$/)
  assert.match(sourceFor(rows[110]),/Annex_24\.12\.2026\.pdf#page=2$/)
  assert.match(sourceFor(rows[115]),/Annex_24\.12\.2026\.pdf#page=3$/)
})

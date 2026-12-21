const $ = s => document.querySelector(s)
const money = n => (n/100).toFixed(2)
async function start(){
  const res = await fetch('data.json')
  if(!res.ok) throw Error('Data unavailable')
  const rows = await res.json()
  const names = rows.map(([city,t])=>city+' · '+dates[t])
  const a=$('#a'), b=$('#b')
  for(const select of [a,b]){
    for(const t of periodsNewestFirst()){
      const group=document.createElement('optgroup')
      group.label=dates[t]
      rows.forEach((row,i)=>{
        if(row[1]===t) group.append(new Option(names[i],i))
      })
      select.append(group)
    }
  }
  const inputs=items.map((item,i)=>{
    const row=document.createElement('div')
    row.className='row'
    row.innerHTML='<label for="q'+i+'">'+item+'</label><input id="q'+i+'" type="number" min="0" max="99" required><span></span><span></span>'
    $('#list').append(row)
    return row.children[1]
  })
  let current
  function update(){
    const base=rows[a.value], other=rows[b.value]
    $('#context').textContent=a.value===b.value?'Both selections are identical.':
      base[1]===other[1]?'Same date · comparing cities':
      base[0]===other[0]?'Same city · comparing dates':
      'Both city and date changed. The difference includes both effects.'
    for(const [link,select] of [[$('#first'),a],[$('#second'),b]]){
      link.textContent=names[select.value]+' (PDF)'
      link.href=sourceFor(rows[select.value])
    }
    const valid=inputs.every(el=>el.validity.valid)
    current=valid?compare(rows,+a.value,+b.value,inputs.map(el=>el.valueAsNumber)):null
    $('#save').disabled=!current || !current.start
    $('#diff').textContent=!valid?'Use whole units from 0 to 99':!current.start?'Add groceries':(current.delta>0?'+':'')+'Rs '+money(current.delta)
    $('#totals').textContent=valid?'Base   Rs '+money(current.start)+'\nOther   Rs '+money(current.end):''
    inputs.forEach((el,i)=>{
      const cells=el.parentElement.children
      for(const [j,key] of ['start','end'].entries()) cells[j+2].textContent=valid?money(current.lines[i][key]):'—'
    })
  }
  function reset(){
    const latest = periodsNewestFirst()
    const sukkur = latest.map(period=>rows.findIndex(row=>row[0]==='Sukkur' && row[1]===period)).filter(i=>i>=0)
    a.value=sukkur[1]; b.value=sukkur[0]
    inputs.forEach(el=>el.value=1)
    update()
  }
  $('#save').onclick=()=>{
    const csv=[['Item','Units',names[a.value]+' PKR',names[b.value]+' PKR'],
      ...current.lines.map(l=>[l.item,l.quantity,money(l.start),money(l.end)]),
      ['Total','',money(current.start),money(current.end)],
      ['Source','',sourceFor(rows[a.value]),sourceFor(rows[b.value])]]
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob(['\ufeff'+csv.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}))
    link.download='basket-pk.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  $('#swap').onclick=()=>{
    const previous=a.value
    a.value=b.value
    b.value=previous
    update()
  }
  $('#reset').onclick=reset
  $('section').oninput=update
  reset()
  $('#status').textContent=''
  $('section').hidden=false
}
start().catch(()=>$('#status').textContent='Could not load prices. Start the server and reload this page.')

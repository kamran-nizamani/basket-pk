const $ = s => document.querySelector(s)
const money = n => (n/100).toFixed(2)
async function start(){
  const res = await fetch('data.json')
  if(!res.ok) throw Error('Data unavailable')
  const rows = await res.json()
  const names = rows.map(([city,t])=>city+' · '+dates[t])
  const a=$('#a'), b=$('#b')
  for(const select of [a,b]) names.forEach((name,i)=>select.add(new Option(name,i)))
  $('#first').href=sources[0]
  $('#second').href=sources[1]
  const inputs=items.map((item,i)=>{
    const row=document.createElement('div')
    row.className='row'
    row.innerHTML='<label for="q'+i+'">'+item+'</label><input id="q'+i+'" type="number" min="0" max="99" required><span></span><span></span>'
    $('#list').append(row)
    return row.children[1]
  })
  let current
  function update(){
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
    a.value='4'; b.value='9'
    inputs.forEach(el=>el.value=1)
    update()
  }
  $('#save').onclick=()=>{
    const csv=[['Item','Units',names[a.value]+' PKR',names[b.value]+' PKR'],
      ...current.lines.map(l=>[l.item,l.quantity,money(l.start),money(l.end)]),
      ['Total','',money(current.start),money(current.end)],
      ['Source','',sources[rows[a.value][1]],sources[rows[b.value][1]]]]
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob(['\ufeff'+csv.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}))
    link.download='basket-pk.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  $('#reset').onclick=reset
  $('section').oninput=update
  reset()
  $('#status').textContent=''
  $('section').hidden=false
}
start().catch(()=>$('#status').textContent='Could not load prices. Start the server and reload this page.')

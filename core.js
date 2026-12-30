const items = ['Wheat flour · 20 kg','Eggs · dozen','Potatoes · kg','Onions · kg','Tomatoes · kg']
const dates = ['06 Mar 2025','20 Mar 2025','03 Dec 2026','10 Dec 2026','17 Dec 2026','26 Nov 2026','19 Nov 2026','24 Dec 2026']
const sources = ['SPI-Annex-USCP_06032025-1','SPI-AnnexUSCP_20032025-1','Annex_03.12.2026','SPI-Annexture_10.12.2026','Annex_17.12.2026','Annex_26.11.2026','Annex_19.11.2026','Annex_24.12.2026']
  .map((file, i) => 'https://www.pbs.gov.pk/wp-content/uploads/2020/07/'+file+'.pdf'+(i<2?'#page=2':''))

// Appendix A groups cities in the same order as the PBS city codes.
const pages = [
  'Islamabad Rawalpindi Gujranwala Sialkot Lahore Faisalabad Sargodha',
  'Multan Bahawalpur Karachi Hyderabad Sukkur Larkana Peshawar',
  'Bannu Quetta Khuzdar'
].map(group => group.split(' '))
function sourceFor([city, period]) {
  const page = pages.findIndex(group => group.includes(city))+1
  if(!page || !sources[period]) throw new RangeError('Unknown PBS observation')
  return sources[period].split('#')[0]+'#page='+page
}

function periodsNewestFirst() {
  return dates.map((date,index)=>({index,time:Date.parse(date+' 00:00:00 UTC')}))
    .sort((a,b)=>b.time-a.time).map(entry=>entry.index)
}
function compare(rows, a, b, quantities) {
  if (![a,b].every(i => Number.isInteger(i) && i >= 0 && i < rows.length)
    || quantities.length !== items.length
    || !quantities.every(q => Number.isInteger(q) && q >= 0 && q <= 99))
    throw new RangeError('Select two observations and five whole quantities from 0 to 99.')
  const lines = items.map((item,i) => ({
    item, quantity: quantities[i],
    start: rows[a][i+2]*quantities[i], end: rows[b][i+2]*quantities[i]
  }))
  const total = key => lines.reduce((sum,row) => sum+row[key],0)
  const start = total('start'), end = total('end')
  return {lines,start,end,delta:end-start}
}
if (typeof module !== 'undefined') module.exports = {compare,items,dates,sources,sourceFor,periodsNewestFirst}

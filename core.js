const items = ['Wheat flour · 20 kg','Eggs · dozen','Potatoes · kg','Onions · kg','Tomatoes · kg']
const dates = ['06 Mar 2025','20 Mar 2025']
const sources = ['SPI-Annex-USCP_06032025-1','SPI-AnnexUSCP_20032025-1']
  .map(file => 'https://www.pbs.gov.pk/wp-content/uploads/2020/07/'+file+'.pdf#page=2')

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
if (typeof module !== 'undefined') module.exports = {compare,items,dates,sources}

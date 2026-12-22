export function todayKST(now=new Date()){
 return new Date(now.getTime()+32400000).toISOString().slice(0,10)
}
function day(s){
 const d=new Date(s+'T00:00:00Z')
 if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw Error('YYYY-MM-DD')
 return +d/86400000
}
export function daily(events,date=todayKST()){
 day(date)
 return events.filter(e=>e.date.slice(5)===date.slice(5)&&e.date<=date)
 .map(e=>{const n=Number(date.slice(0,4))-Number(e.date.slice(0,4))
 return {...e,years:n,label:e.type==='생일'?(n?n+'번째 생일':'태어난 날'):n?n+'주년':'오늘'}})
 .sort((a,b)=>a.date.localeCompare(b.date)||(a.match?.number??100)-(b.match?.number??100))
}
export function monthly(events,ym){
 const days=new Date(Date.UTC(+ym.slice(0,4),+ym.slice(5),0)).getUTCDate()
 return Array.from({length:days},(_,i)=>{const date=ym+'-'+String(i+1).padStart(2,'0');return {date,events:daily(events,date)}})
}
// SGF notation, aa = top left. Capture before drawing the next move.
export function replay(game,count=game.moves.length){
 const board=new Map(), frames=[]
 function group(p){
  let seen=new Set([p]),free=false
  for(const s of seen)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const q=String.fromCharCode(s.charCodeAt(0)+dx,s.charCodeAt(1)+dy)
   if(!/^[a-s]{2}$/.test(q))continue
   if(!board.has(q))free=true
   else if(board.get(q)===board.get(p))seen.add(q)
  }
  return free?[]:[...seen]
 }
 game.moves.slice(0,count).forEach((p,i)=>{
  if(board.has(p)||!/^[a-s]{2}$/.test(p))throw Error('invalid '+(i+1))
  const color=i%2?'W':'B',removed=[]
  board.set(p,color)
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const q=String.fromCharCode(p.charCodeAt(0)+dx,p.charCodeAt(1)+dy)
   if(board.has(q)&&board.get(q)!==color)for(const r of group(q)){board.delete(r);removed.push(r)}
  }
  if(group(p).length)throw Error('suicide '+(i+1))
  frames.push({number:i+1,p,color,removed,board:Object.fromEntries(board)})
 })
 return frames
}
export function background(games,date=todayKST(),start='2027-01-01'){
 const lengths=games.map(g=>Math.ceil(g.moves.length/2)),cycle=lengths.reduce((a,b)=>a+b,0)
 let pos=((day(date)-day(start))%cycle+cycle)%cycle,i=0
 while(pos>=lengths[i])pos-=lengths[i++]
 const game=games[i],frames=replay(game,pos*2+2)
 return {title:game.title,black:game.black,white:game.white,total:game.moves.length,cycle,prior:frames[pos*2-1]?.board??{},steps:frames.slice(pos*2)}
}

// Only the event actually shown in each cell determines its series.
export function monthCells(days){
 const cells=days.map(({date,events})=>{
  const first=events.find(e=>e.type==='대국')||events[0]
  return {date,events,first,band:first?.type==='대국'?first.series:undefined}
 })
 let last=-1
 for(let i=0;i<cells.length;i++){
  if(!cells[i].first)continue
  if(last>=0&&cells[i].band&&cells[last].band===cells[i].band){
   for(let j=last+1;j<i;j++)cells[j].band=cells[i].band
  }
  last=i
 }
 return cells.map((cell,i)=>({...cell,
  left:!!cell.band&&cells[i-1]?.band===cell.band,
  right:!!cell.band&&cells[i+1]?.band===cell.band
 }))
}

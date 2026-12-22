import {todayKST,daily,monthly,replay} from './calendar.mjs?v=12'
const $=s=>document.querySelector(s)
const events=await (await fetch('./events.json?v=12')).json()
const compact=document.documentElement.classList.contains('compact')
if(compact){
 $('#compact').textContent='기보와 함께 보기'
 $('#compact').href='./'
}
let date=todayKST(), view='day',idx=0,today=date
const iso=d=>d.toISOString().slice(0,10)
const labelDate=d=>d.slice(5,7)+'월 '+d.slice(8)+'일'
const fmt=d=>d.replaceAll('-','.')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let stopReview=()=>{}
function show(d,v='day'){
 stopReview()
 date=d;view=v;idx=0

 $('#sheet').hidden=view!=='day';$('#grid').hidden=view==='day'
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',b.id===view)
 const [y,m,n]=date.split('-').map(Number)
 const label=y+'년 '+m+'월'
 if(v==='month'){
  $('#ym').textContent=label
  const days=monthly(events,date.slice(0,7))
  const cells=days.map(({date:d,events:a},i)=>{
   const dow=new Date(d).getUTCDay()
   const first=a.find(e=>e.type==='대국')||a[0]
   const series=first?.series
   const connects=j=>series&&days[j]?.events.some(e=>e.series===series)
   const group=[connects(i-1)&&dow>0?'joinLeft':'',connects(i+1)&&dow<6?'joinRight':''].join(' ')
   const dots=a.map(e=>'<i class="'+(e.type==='대국'?'match':'')+'"></i>').join('')
   const details=a.map(e=>e.date.slice(0,4)+'년 '+(e.type==='대국'?'백돌 대국 ':'흑돌 ')+e.monthLabel).join(', ')
   const label=first?'<small class="'+(first.type==='대국'?'bout':'')+'"><em>'+first.date.slice(0,4)+'</em>' +first.monthLabel+a.filter(x=>x!==first&&x.milestone).map(x=>'<em class="milestone">'+x.date.slice(0,4)+'</em>'+x.milestone).join('')+'</small>':''
   return '<button aria-label="'+labelDate(d)+ ' '+details+'" title="'+details+'" style="'+(i?'':'grid-column:'+(dow+1))+'" data-date="'+d+'" class="'+(date===d?'sel ':'')+(d===today?'now ':'')+group+'"><span>'+(i+1)+'<b>'+dots+'</b></span>'+label+'</button>'
  })
  $('#days').innerHTML=[...'일월화수목금토'].map(s=>'<span>'+s+'</span>').join('')+cells.join('')
  return
 }
 $('#pick').textContent=label;$('#num').textContent=n;$('#weekday').textContent='일월화수목금토'[new Date(d).getUTCDay()]+'요일'
 story()
}
function story(){
 const a=daily(events,date),e=a[idx],s=$('#story')
 const bouts=a.filter(item=>item.match)
 const selected=compact?null:(e?.match?e:bouts.find(x=>x.date===e?.date))
 $('.caption').hidden=$('.players').hidden=!selected
 $('#story').hidden=!e
 $('#story').classList.toggle('bout',e?.type==='대국')
 $('#board').setAttribute('aria-label',selected?'대국 기보':e?.opening?'천원에 흑, 바로 아래에 백':'빈 바둑판')
 if(compact)$('#compact').href='./?date='+date
 else $('#compact').href='?mode=card'
 stopReview()
 $('#transport').hidden=!selected
 $('#matches').hidden=!selected||bouts.length<2
 $('#matches').replaceChildren()
 if(selected){
  for(const bout of bouts){
   const button=document.createElement('button')
   button.textContent=bout.date.slice(0,4)+' · '+bout.match.number+'국'
   button.setAttribute('aria-pressed',bout===selected)
   button.onclick=()=>{idx=a.indexOf(bout);story()}
   $('#matches').append(button)
  }
  review(selected)
 }else{
  draw({})
  if(e?.opening&&!compact){
   const [first,second]=e.opening
   const finish=()=>draw({[first]:'B',[second]:'W'})
   draw({[first]:'B'})
   if(motion.matches)finish()
   else{
    const timer=setTimeout(finish,650)
    stopReview=()=>{clearTimeout(timer);stopReview=()=>{}}
   }
  }
 }
 if(!e){s.replaceChildren();return}
 const sources=e.links.map(url=>{
 const host=new URL(url).hostname
 return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+(host.includes('notion')?'아카이브':host.includes('gulee')?'중문 기록':host.includes('weibo.com')?'해설 기록':host.includes('bjnews')?'신경보 기사':host.includes('leesedol-vs-guli')?'전적표':'관련 기사')+' ↗</a>'
 }).join('')
 const label=e.type==='영상 공개'?'영상 공개'+(e.years?' '+e.years+'주년':''):e.type==='직접 쓴 글'&&e.years?e.years+'년 전 쓴 글':e.label
 s.innerHTML='<div class="meta">'+fmt(e.date)+'　·　'+label+(e.milestone?'<br>'+e.milestone:'')+'</div><h1></h1><p class="details"></p><div class="links">'+sources+'</div>'+(a.length>1?'<div class="pager"><button aria-label="이전 기록">‹</button>'+(idx+1)+' / '+a.length+'<button aria-label="다음 기록">›</button></div>':'')
 const headline=$('h1')
 headline.textContent=e.original ? e.translation : e.speaker ? '“'+e.translation+'”' : e.line||e.title
 if(e.original){
  const original=document.createElement('span')
  original.lang='zh-Hans'
  original.className='original'
  original.textContent='“'+e.original+'”'
  headline.prepend(original)
 }
 if(e.speaker){
  const credit=document.createElement('div')
  credit.className='credit'
  credit.textContent=e.speaker+(e.medium?' · '+e.medium:'')+(e.original?' · 번역':'')
  headline.after(credit)
 }
 if(e.match){
  const {number}=e.match
  const [score,context]=e.description.split('　')
  const panel=document.createElement('div')
  panel.className='record'
  panel.innerHTML='<strong>'+score+'</strong>'+(context===headline.textContent?'':'<div>'+context+'</div>')
  $('.details').replaceWith(panel)
 }else $('.details').textContent=e.description
 s.querySelectorAll('.pager button').forEach((b,i)=>b.onclick=()=>{idx=(idx+(i?1:-1)+a.length)%a.length;story()})
}
const axis=Array.from({length:19},(_,i)=>20+i*20)
const grid='<defs>'+['B','W'].map((c,i)=>'<radialGradient id="'+c+'" cx=".31" cy=".23" r=".8"><stop stop-color="'+(i?'#fff':'#525352')+'"/><stop offset=".68" stop-color="'+(i?'#f3f2e9':'#171918')+'"/><stop offset="1" stop-color="'+(i?'#c1bbae':'#080908')+'"/></radialGradient>').join('')+'</defs><path stroke="#543716" stroke-width=".68" fill="none" d="'+axis.map(v=>'M20 '+v+'H380M'+v+' 20V380').join('')+'"/>'+[80,200,320].flatMap(x=>[80,200,320].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="2" fill="#442c12"/>')).join('')
 function draw(board,mark){
  $('#board').innerHTML=grid+Object.entries(board).map(([p,c])=>{
   const [x,y]=[...p].map(a=>(a.charCodeAt(0)-96)*20)
   return '<g transform="translate('+x+' '+y+')"><circle cy="1.2" r="9.8" fill="#41280f55"/><circle r="9.6" fill="url(#'+c+')"/>'+(p===mark?'<circle r="3.4" fill="#c64c31" stroke="white" stroke-width=".65"/>':'')+'</g>'
  }).join('')
 }
let speed=0.25
function review(event){
 const {number,black,sequence}=event.match
 const frames=replay({moves:sequence.match(/../g)}),end=frames.length
 const slider=$('#seek'),play=$('#play'),back=$('#back'),next=$('#forward'),rate=$('#speed')
 const board=$('#board')
 const title=event.description.split('　')[1].split('. ')[0].replace(/。$/,'')
 $('#game').textContent=number+'국 · '+title
 $('#again').title=$('#again').ariaLabel='첫 수부터 다시 보기'
 $('.players').innerHTML='<b>● '+black+'　○ '+(black==='구리'?'이세돌':'구리')+'</b><span></span>'
 slider.max=end
 let n=0,active=!motion.matches,visible=false,timer,closed=false
 const stones=new Map()
 board.innerHTML=grid
 function render(k){
  const frame=frames[k-1],state=frame?.board||{}
  for(const [p,stone] of stones)if(stone.dataset.color!==state[p]){
   stone.remove();stones.delete(p)
  }
  for(const [p,c] of Object.entries(state))if(!stones.has(p)){
   const [x,y]=[...p].map(ch=>(ch.charCodeAt(0)-96)*20)
   const stone=document.createElementNS(board.namespaceURI,'g')
   stone.dataset.color=c
   stone.setAttribute('transform','translate('+x+' '+y+')')
   stone.innerHTML='<circle cy="1.2" r="9.8" fill="#41280f55"/><circle r="9.6" fill="url(#'+c+')"/>'
   board.append(stone);stones.set(p,stone)
  }
  board.querySelector('.mark')?.remove()
  if(frame)stones.get(frame.p).insertAdjacentHTML('beforeend','<circle class="mark" r="3.4" fill="#c64c31" stroke="white" stroke-width=".65"/>')
  slider.value=n=k
  $('.players span').textContent=k+'수 / '+end+'수'
  back.disabled=k===0;next.disabled=k===end
  if(k===end)active=false
  play.textContent=active?'일시정지':k===end?'다시 보기':'재생'

 }
 function schedule(){
  cancelAnimationFrame(timer)
  if(!active||!visible||closed||document.hidden)return
  const start=performance.now(),initial=n,interval=65/speed
  function tick(now){
   const k=Math.min(end,initial+Math.floor((now-start)/interval))
   if(k>n)render(k)
   if(active)timer=requestAnimationFrame(tick)
  }
  timer=requestAnimationFrame(tick)
 }
 function seek(k,run=false){
  active=run
  render(k);schedule()
 }
 slider.oninput=()=>seek(+slider.value)
 back.onclick=()=>seek(n-1)
 next.onclick=()=>seek(n+1)
 play.onclick=()=>seek(n===end?0:n,!active)
 $('#again').onclick=()=>seek(0,true)
 rate.value=String(speed)
 rate.onchange=()=>{speed=Number(rate.value);schedule()}
 render(active?0:end)
 const watcher=new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=0.35;schedule()
 },{threshold:[0,0.35]})
 watcher.observe(board)
 document.addEventListener('visibilitychange',schedule)
 stopReview=()=>{
  closed=true;cancelAnimationFrame(timer);watcher.disconnect()
  document.removeEventListener('visibilitychange',schedule)
  stopReview=()=>{}
 }
}
function move(delta){
 const d=new Date(date)
 if(view==='month'){d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+delta)}
 else d.setUTCDate(d.getUTCDate()+delta)
 show(iso(d),view)
}
document.querySelectorAll('.prev,.next').forEach(b=>b.onclick=()=>move(b.matches('.prev')?-1:1))
$('#day').onclick=()=>show(date);$('#month').onclick=$('#pick').onclick=()=>show(date,'month')
$('#home').onclick=$('#today').onclick=()=>show(todayKST())
$('#days').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.date)}
const dlg=$('dialog')
$('#about').onclick=()=>{
 $('#info').innerHTML='<h2>古李</h2><p>구리와 이세돌이 함께 둔 바둑과 서로에 대해 남긴 말을 월일별로 모았습니다. 중국어 원문이 있으면 원문에만 큰따옴표를 붙이고 그 아래에 한국어 번역을 실었습니다. 아카이브에서 옮긴 번역과 전사, 보존본 제목은 별도로 표시했습니다. 그 밖의 제목은 아카이브의 발언과 장면을 바탕으로 다듬었습니다. 두 사람이 만난 날과 서로에 대해 말하거나 직접 글을 쓴 날을 기록했습니다. 영상에서 상대를 언급한 경우에는 공개일을 따로 표시합니다. 기사 발행일은 제외했습니다.</p><p>월력의 돌 하나는 기록 한 건입니다. 흑돌은 생일과 그 외의 기록, 백돌은 대국을 뜻합니다. 같은 날의 기록은 오래된 순으로 넘겨 볼 수 있습니다. 연이어 열린 같은 대회는 띠로 연결했습니다. 붉은 점은 마지막 수입니다. 구리와 이세돌의 대국 기록을 열면 그날의 기보가 자동으로 재생됩니다. 기본 속도는 0.25×입니다. 최대 16×까지 선택하거나 막대를 움직여 원하는 수를 볼 수 있습니다. 사패빅은 1무로 셉니다.</p><a href="https://bronze-bottom-754.notion.site/3f8d33bb5f498132965dd3814a480839" target="_blank" rel="noopener">이세돌 & 구리 스타터 아카이브 ↗</a>'
 const cards=daily(events,date)
 const match=cards[idx]?.match||cards.find(e=>e.match&&e.date===cards[idx]?.date)?.match
 if(match){
  const note=document.createElement('p')
  note.textContent=match.number+'국 기보 출처 · '+(match.number===30?'PGD':'Lee Sedol SGF Pack')
  if(match.number===19)note.textContent+=' · 331수 기록을 사용했습니다.'
  $('#info').append(note)
 }
 $('#info').insertAdjacentHTML('beforeend','<p><a href="?mode=card">일력만 보기</a>를 열고 브라우저에서 홈 화면에 추가하면 바둑판 없이 오늘 날짜를 볼 수 있습니다.</p>')
 dlg.showModal()
}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
onkeydown=e=>{if(!e.target.closest?.('input,select')&&!dlg.open&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)}
let x,y
$('main').ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
$('main').ontouchend=e=>{if(e.target.closest("input,select"))return;let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)*1.6)move(dx>0?-1:1)}
setInterval(()=>{const t=todayKST();if(t!==today){const follow=date===today;today=t;show(follow?t:date,view)}},30000)
const requested=new URLSearchParams(location.search).get('date')
if(/^\d{4}-\d{2}-\d{2}$/.test(requested)&&isFinite(Date.parse(requested))&&iso(new Date(requested))===requested)date=requested
show(date)

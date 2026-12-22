import {todayKST,daily,monthly,replay,monthCells} from './calendar.mjs?v=16'
const $=s=>document.querySelector(s)
import {name as zhName,localize,age,translateUI,about as zhAbout} from './language.mjs?v=19'
const cn=document.documentElement.lang==='zh-Hans'
const tr=(ko,zh)=>cn?zh:ko
const params=new URLSearchParams(location.search)
const daysOfWeek=tr('일월화수목금토','日一二三四五六')
const read=async path=>(await fetch(path+'?v=16')).json()
const [raw,dict]=await Promise.all([read('./events.json'),cn?read('./zh.json'):null])
const events=cn?raw.map(e=>localize(e,dict)):raw
if(cn)translateUI()
const language=$('#language')
language.textContent=tr('中文','한국어')
language.lang=tr('zh-Hans','ko')
language.onclick=()=>{
 const q=new URLSearchParams(location.search)
 q.set('lang',tr('zh','ko'))
 q.set('date',date)
 q.set('view',view)
 q.set('page',idx+1)
 location.search=q.toString()
}
const compact=document.documentElement.classList.contains('compact')
if(compact){
 $('#compact').textContent=tr('기보와 함께 보기','查看棋谱')
 $('#compact').href='./'
}
let date=todayKST(), view='day',idx=0,today=date
const iso=d=>d.toISOString().slice(0,10)
const labelDate=d=>d.slice(5,7)+tr('월 ','月')+d.slice(8)+tr('일','日')
const fmt=d=>d.replaceAll('-','.')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let stopReview=()=>{}
let rotation,paused=motion.matches
function rotateLater(delay=6000){
 clearTimeout(rotation)
 const count=daily(events,date).length
 if(paused||view!=='day'||count<2||document.hidden)return
 rotation=setTimeout(()=>{
  if($('dialog').open||$('.record-index[open]')||
     document.activeElement?.matches('#story a, #story button:focus-visible:not(.rotate)')||window.getSelection()?.toString()){
   rotateLater(1000);return
  }
  idx=(idx+1)%count
  story()
 },delay)
}
function setPaused(value){
 paused=value
 const btn=$('.rotate')
 if(btn){
  btn.dataset.paused=String(paused)
  btn.title=btn.ariaLabel=paused?tr('자동 넘김 시작','开始轮播'):tr('자동 넘김 정지','暂停轮播')
  $('#story').setAttribute('aria-live',paused?'polite':'off')
 }
 rotateLater()
}
document.addEventListener('visibilitychange',()=>rotateLater())
motion.addEventListener('change',()=>setPaused(motion.matches))
const headlineOf=e=>cn?e.heading:e.original?e.translation:e.speaker?'“'+e.translation+'”':e.line||e.title
const excerptOf=e=>cn?e.koLayout:e.original
const tip=document.createElement('aside')
tip.id='dayPreview'
tip.setAttribute('role','tooltip')
tip.hidden=true
document.body.append(tip)
let previewDay
function hidePreview(){
 previewDay?.removeAttribute('aria-describedby')
 previewDay=null
 tip.hidden=true
}
function preview(button){
 if(previewDay===button)return
 hidePreview()
 if(!button)return
 const entries=daily(events,button.dataset.date)
 if(!entries.length)return
 previewDay=button
 tip.replaceChildren()
 for(const e of entries){
  const part=document.createElement('div')
  const meta=document.createElement('small')
  meta.textContent=[fmt(e.date),e.speaker,e.medium].filter(Boolean).join(' · ')
  part.append(meta)
  const excerpt=excerptOf(e)
  if(excerpt){
   const original=document.createElement('strong')
   original.lang=tr('zh-Hans','ko')
   original.textContent='“'+excerpt.replaceAll('\n',' ')+'”'
   part.append(original)
  }
  const phrase=document.createElement('b')
  let line=headlineOf(e)
  if(!e.speaker&&!excerpt&&!e.line&&e.match)line=e.description.split('　')[0].split(/[（(]/)[0].trim()
  else if(!e.speaker&&!excerpt&&!e.line&&e.type==='대국')line=e.description
  phrase.textContent=line
  part.append(phrase)
  tip.append(part)
 }
 button.setAttribute('aria-describedby',tip.id)
 tip.hidden=false
 const box=button.getBoundingClientRect()
 const w=tip.offsetWidth,h=tip.offsetHeight
 tip.style.left=Math.max(10,Math.min(innerWidth-w-15,box.left+(box.width-w)/2))+'px'
 const above=box.top-h-6,below=box.bottom+6
 tip.style.top=Math.max(8,Math.min(innerHeight-h-8,below+h<=innerHeight-8?below:above))+'px'
}
const daysGrid=$('#days')
daysGrid.onpointerover=e=>{if(e.pointerType!=='touch')preview(e.target.closest('button[data-date]'))}
daysGrid.onpointerleave=hidePreview
daysGrid.onfocusin=e=>{if(e.target.matches('button:focus-visible'))preview(e.target)}
daysGrid.onfocusout=hidePreview
window.addEventListener('scroll',hidePreview,{passive:true})
window.addEventListener('resize',hidePreview)
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePreview()})
function show(d,v='day',page=0){
 hidePreview()
 clearTimeout(rotation)
 paused=motion.matches
 stopReview()
 date=d;view=v;idx=Number.isInteger(page)&&page>0&&page<daily(events,d).length?page:0

 $('#sheet').hidden=view!=='day';$('#grid').hidden=view==='day'
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',b.id===view)
 const [y,m,n]=date.split('-').map(Number)
 const label=y+tr('년 ','年')+m+tr('월','月')
 if(v==='month'){
  $('#ym').textContent=label
  const cells=monthCells(monthly(events,date.slice(0,7))).map(({date:d,events:a,first,band,left,right},i)=>{
   const dow=new Date(d).getUTCDay()
   const group=[left?'joinLeft':'',right?'joinRight':'',band?'series':''].join(' ')
   const dots=a.map(e=>'<i class="'+(e.type==='대국'?'match':'')+'"></i>').join('')
   const details=a.map(e=>e.date.slice(0,4)+tr('년 ','年 ')+(e.type==='대국'?tr('대국 ','对局 '):'')+e.monthLabel).join(tr(', ','，'))
   const primary=first?'<small class="primary"><em>'+first.date.slice(0,4)+'</em>'+first.monthLabel+'</small>':''
   const extras=a.filter(x=>x!==first&&x.milestone).map(x=>'<small class="extra"><em>'+x.date.slice(0,4)+'</em>'+x.milestone+'</small>').join('')
   const label=primary+extras
   return '<button aria-label="'+labelDate(d)+ ' '+details+'" style="'+(i?'':'grid-column:'+(dow+1))+'" data-date="'+d+'" class="'+(date===d?'sel ':'')+(d===today?'now ':'')+group+'"><span>'+(i+1)+'<b>'+dots+'</b></span>'+label+'</button>'
  })
  $('#days').innerHTML=[...daysOfWeek].map(s=>'<span>'+s+'</span>').join('')+cells.join('')
  alignBands()
  return
 }
 $('#pick').textContent=label;$('#num').textContent=n;$('#weekday').textContent=tr('','星期')+daysOfWeek[new Date(d).getUTCDay()]+tr('요일','')
 story()
}
// Keep only the tournament row as tall as its peers, never the notes below it.
function alignBands(){
 if(view!=='month')return
 const bands=[...document.querySelectorAll('#days .series .primary')]
 for(const b of bands)b.style.height=''
 const rows=new Map()
 for(const b of bands){
  const y=b.parentElement.offsetTop
  if(!rows.has(y))rows.set(y,[])
  rows.get(y).push(b)
 }
 const sizes=[...rows.values()].map(row=>[row,Math.max(...row.map(b=>b.offsetHeight))])
 for(const [row,h] of sizes)for(const b of row)b.style.height=h+'px'
}
new ResizeObserver(alignBands).observe(document.querySelector('#grid .datebar'))
document.fonts.addEventListener('loadingdone',alignBands)
window.addEventListener('resize',alignBands)
function story(){
 const a=daily(events,date),e=a[idx],s=$('#story')
 const bouts=a.filter(item=>item.match)
 const selected=compact?null:(e?.match?e:bouts.find(x=>x.date===e?.date))
 $('.caption').hidden=$('.players').hidden=!selected
 $('#story').hidden=!e
 $('#story').classList.toggle('bout',e?.type==='대국')
 $('#board').setAttribute('aria-label',selected?tr('대국 기보','对局棋谱'):e?.opening?tr('천원에 흑, 바로 아래에 백','黑棋天元，白棋紧贴在下方'):tr('빈 바둑판','空棋盘'))
 if(compact)$('#compact').href='./?date='+date+'&lang='+tr('ko','zh')
 else $('#compact').href='?mode=card&lang='+tr('ko','zh')
 stopReview()
 $('#transport').hidden=!selected
 $('#matches').hidden=!selected||bouts.length<2
 $('#matches').replaceChildren()
 if(selected){
  for(const bout of bouts){
   const button=document.createElement('button')
   button.textContent=bout.date.slice(0,4)+' · '+bout.match.number+tr('국','局')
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
 return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+(host.includes('notion')?tr('아카이브','档案'):host.includes('gulee')?tr('중문 기록','中文记录'):host.includes('weibo.com')?tr('해설 기록','解说记录'):host.includes('bjnews')?tr('신경보 기사','新京报'):host.includes('leesedol-vs-guli')?tr('전적표','交手记录'):tr('관련 기사','相关新闻'))+' ↗</a>'
 }).join('')
 const label=cn?age(e):e.type==='영상 공개'?'영상 공개'+(e.years?' '+e.years+'주년':''):e.type==='직접 쓴 글'&&e.years?e.years+'년 전 쓴 글':e.label
 s.innerHTML='<div class="meta">'+fmt(e.date)+'　·　'+label+(e.milestone?'<br>'+e.milestone:'')+'</div><h1></h1><p class="details"></p><div class="links">'+sources+'</div>'+(a.length>1?'<div class="pager"><button aria-label="'+tr('이전 기록','上一条记录')+'">‹</button>'+(idx+1)+' / '+a.length+'<button aria-label="'+tr('다음 기록','下一条记录')+'">›</button><button class="rotate"></button></div>':'')
 const headline=$('h1')
 headline.textContent=headlineOf(e)
 const excerpt=excerptOf(e)
 if(excerpt){
  const original=document.createElement('span')
  original.lang=tr('zh-Hans','ko')
  original.className='original'
  const quote='“'+excerpt+'”'
  if(cn){
   for(const row of quote.split('\n')){
    const line=document.createElement('span')
    line.className='ko-line'
    for(const word of row.split(' ')){
     if(line.childNodes.length)line.append(' ')
     const part=document.createElement('span')
     part.textContent=word
     line.append(part)
    }
    if(original.childNodes.length)original.append(' ')
    original.append(line)
   }
  }else original.textContent=quote
  headline.prepend(original)
 }
 if(e.speaker){
  const credit=document.createElement('div')
  credit.className='credit'
  credit.textContent=e.speaker+(e.medium?' · '+e.medium:'')+(excerpt?tr(' · 번역',' · 中译'):'')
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
 s.querySelectorAll('.pager button:not(.rotate)').forEach((b,i)=>b.onclick=()=>{idx=(idx+(i?1:-1)+a.length)%a.length;story()})
 if(a.length>1){
  const menu=document.createElement('details')
  menu.className='record-index'
  const summary=document.createElement('summary')
  summary.textContent=tr('이날의 기록','当日记录')+' · '+a.length
  menu.append(summary)
  a.forEach((item,i)=>{
   const row=document.createElement('button')
   row.setAttribute('aria-current',String(i===idx))
   const year=document.createElement('time')
   year.textContent=item.date.slice(0,4)
   row.append(year,item.monthLabel||item.title)
   row.onclick=()=>{
    idx=i
    paused=true
    story()
    $('.record-index summary').focus({preventScroll:true})
   }
   menu.append(row)
  })
  menu.ontoggle=()=>{if(!menu.open&&menu.isConnected)rotateLater()}
  s.prepend(menu)
  $('.rotate').onclick=()=>setPaused(!paused)
  setPaused(paused)
 }else s.setAttribute('aria-live','polite')
}
const axis=Array.from({length:19},(_,i)=>20+i*20)
const grid='<defs>'+['B','W'].map((c,i)=>'<radialGradient id="'+c+'" cx=".31" cy=".23" r=".8"><stop stop-color="'+(i?'#fff':'#525352')+'"/><stop offset=".68" stop-color="'+(i?'#f3f2e9':'#171918')+'"/><stop offset="1" stop-color="'+(i?'#c1bbae':'#080908')+'"/></radialGradient>').join('')+'</defs><path stroke="#543716" stroke-width=".68" fill="none" d="'+axis.map(v=>'M20 '+v+'H380M'+v+' 20V380').join('')+'"/>'+[80,200,320].flatMap(x=>[80,200,320].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="2" fill="#442c12"/>')).join('')
 function draw(board,mark){
  $('#board').innerHTML=grid+Object.entries(board).map(([p,c])=>{
   const [x,y]=[...p].map(a=>(a.charCodeAt(0)-96)*20)
   return '<g transform="translate('+x+' '+y+')"><circle cy="1.2" r="9.8" fill="#41280f55"/><circle r="9.6" fill="url(#'+c+')"/>'+(p===mark?'<circle r="3.4" fill="#c64c31" stroke="white" stroke-width=".65"/>':'')+'</g>'
  }).join('')
 }
let speed=1
function review(event){
 const {number,black,sequence}=event.match
 const frames=replay({moves:sequence.match(/../g)}),end=frames.length
 const slider=$('#seek'),play=$('#play'),back=$('#back'),next=$('#forward'),rate=$('#speed')
 const board=$('#board')
 const title=event.description.split('　')[1].split('. ')[0].replace(/。$/,'')
 $('#game').textContent=cn?'第'+number+'局 · '+event.monthLabel:number+'국 · '+title
 $('#again').title=$('#again').ariaLabel=tr('첫 수부터 다시 보기','从头播放')
 $('.players').innerHTML='<b>● '+tr(black,zhName(black))+'　○ '+(black==='구리'?tr('이세돌','李世石'):tr('구리','古力'))+'</b><span></span>'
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
  $('.players span').textContent=k+tr('수 / ','手 / ')+end+tr('수','手')
  back.disabled=k===0;next.disabled=k===end
  if(k===end){
   active=false
  }
  play.textContent=active?tr('일시정지','暂停'):k===end?tr('다시 보기','重播'):tr('재생','播放')

 }
 function schedule(){
  cancelAnimationFrame(timer)
  if(!active||!visible||closed||document.hidden)return
  const start=performance.now(),initial=n,interval=520/speed
  function tick(now){
   const k=Math.min(end,initial+Math.floor((now-start)/interval))
   if(k>n)render(k)
   if(active)timer=requestAnimationFrame(tick)
  }
  timer=requestAnimationFrame(tick)
 }
 function seek(k,run=false){
  setPaused(true)
  active=run
  render(k);schedule()
 }
 slider.oninput=()=>seek(+slider.value)
 back.onclick=()=>seek(n-1)
 next.onclick=()=>seek(n+1)
 play.onclick=()=>seek(n===end?0:n,!active)
 $('#again').onclick=()=>seek(0,true)
 rate.value=String(speed)
 rate.onchange=()=>{setPaused(true);speed=Number(rate.value);schedule()}
 render(active?0:end)
 const watcher=new IntersectionObserver(([entry])=>{
  if(closed)return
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
 $('#info').innerHTML=cn?zhAbout:'<h2>古李</h2><p>구리와 이세돌이 함께 둔 바둑과 서로에 대해 남긴 말을 월일별로 모았습니다. 중국어 원문이 있으면 원문에만 큰따옴표를 붙이고 그 아래에 한국어 번역을 실었습니다. 아카이브에서 옮긴 번역과 전사, 보존본 제목은 별도로 표시했습니다. 그 밖의 제목은 아카이브의 발언과 장면을 바탕으로 다듬었습니다. 두 사람이 만난 날과 서로에 대해 말하거나 직접 글을 쓴 날을 기록했습니다. 영상에서 상대를 언급한 경우에는 공개일을 따로 표시합니다. 기사 발행일은 제외했습니다.</p><p>월력의 돌 하나는 기록 한 건입니다. 흑돌은 생일과 그 외의 기록, 백돌은 대국을 뜻합니다. 같은 날의 기록은 오래된 순으로 넘겨 볼 수 있습니다. 같은 시리즈의 대국은 각각 배경을 넣고 연속된 날만 연결했습니다. 붉은 점은 마지막 수입니다. 구리와 이세돌의 대국 기록을 열면 그날의 기보가 자동으로 재생됩니다. 기본 속도는 1×입니다. 최대 16×까지 선택하거나 막대를 움직여 원하는 수를 볼 수 있습니다. 사패빅은 1무로 셉니다.</p><a href="https://bronze-bottom-754.notion.site/3f8d33bb5f498132965dd3814a480839" target="_blank" rel="noopener">이세돌 & 구리 스타터 아카이브 ↗</a>'
 const cards=daily(events,date)
 const match=cards[idx]?.match||cards.find(e=>e.match&&e.date===cards[idx]?.date)?.match
 if(match){
  const note=document.createElement('p')
  note.textContent=match.number+tr('국 기보 출처 · ','局棋谱来源 · ')+(match.number===30?'PGD':'Lee Sedol SGF Pack')
  if(match.number===19)note.textContent+=tr(' · 331수 기록을 사용했습니다.',' · 采用331手版本。')
  $('#info').append(note)
 }
 $('#info').insertAdjacentHTML('beforeend',cn?'<p>打开<a href="?mode=card&lang=zh">只看日历</a>，在浏览器中添加到主屏幕，即可查看不含棋盘的日历。</p>':'<p><a href="?mode=card">일력만 보기</a>를 열고 브라우저에서 홈 화면에 추가하면 바둑판 없이 오늘 날짜를 볼 수 있습니다.</p>')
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
show(date,params.get('view')==='month'?'month':'day',Number(params.get('page'))-1)

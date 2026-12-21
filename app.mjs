import {todayKST,daily,monthly,background,replay} from './calendar.mjs'
const $=s=>document.querySelector(s)
const [events,games]=await Promise.all(['events','games'].map(async key=>(await fetch('./'+key+'.json?v=2')).json()))
let date=todayKST(), view='day',idx=0,timers=[],today=date
const iso=d=>d.toISOString().slice(0,10)
const fmt=d=>d.replaceAll('-','.')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function show(d,v='day'){
 date=d;view=v;idx=0
 timers.forEach(clearTimeout);timers=[]
 $('#sheet').hidden=view!=='day';$('#grid').hidden=view==='day'
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',b.id===view)
 const [y,m,n]=date.split('-').map(Number)
 const label=y+'년 '+m+'월'
 if(v==='month'){
  $('#ym').textContent=label
  const days=monthly(events,date.slice(0,7))
  $('#days').innerHTML=[...'일월화수목금토'].map(s=>'<span>'+s+'</span>').join('')+days.map(({date:d,events:a},i)=>
   '<button style="'+(i?'':'grid-column:'+(new Date(d).getUTCDay()+1))+'" data-date="'+d+'" class="'+(date===d?'sel ':'')+(d===today?'now':'')+'"><span>'+(i+1)+(a.length?'<i></i>':'')+'</span><small>'+(a[0]?.line||a[0]?.title||'')+'</small></button>').join('')
  return
 }
 $('#pick').textContent=label;$('#num').textContent=n;$('#weekday').textContent='일월화수목금토'[new Date(d).getUTCDay()]+'요일'
 story();paint()
}
function story(){
 const a=daily(events,date),e=a[idx],s=$('#story')
 if(!e){s.innerHTML=`<h1>오늘의 기보</h1><p class="details">${background(games,date).title}</p>`;return}
 const sources=e.links.map(url=>{
 const host=new URL(url).hostname
 return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+(host.includes('notion')?'아카이브':host.includes('gulee')?'중문 기록':host.includes('weibo.com')?'해설 기록':host.includes('bjnews')?'신경보 기사':host.includes('leesedol-vs-guli')?'전적표':'관련 기사')+' ↗</a>'
 }).join('')
 const label=['보도','게시'].includes(e.type)&&e.years?e.years+'년 전 '+e.type:e.label
 s.innerHTML='<div class="meta">'+fmt(e.date)+'　·　'+label+'</div><h1></h1><p class="details"></p><div class="links">'+sources+'</div>'+(a.length>1?'<div class="pager"><button aria-label="이전 기록">‹</button>'+(idx+1)+' / '+a.length+'<button aria-label="다음 기록">›</button></div>':'')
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
  credit.textContent=e.speaker+' · '+e.medium+(e.original?' · 번역':'')
  headline.after(credit)
 }
 if(e.match){
  const {number,black,moves,url}=e.match
  const [score,context]=e.description.split('　')
  const panel=document.createElement('div')
  panel.className='record'
  panel.innerHTML='<strong>'+score+'</strong><div>'+context+'</div><a href="'+url+'" target="_blank" rel="noopener noreferrer">기보 보기 ↗</a><span>● '+black+'　○ '+(black==='구리'?'이세돌':'구리')+(moves?'　·　'+moves+'수':'')+'</span>'
  if(number===48)panel.innerHTML+='<small>기보에는 10월 27일로 표기되어 있어 당일 보도 날짜를 따랐습니다.</small>'
  $('.details').replaceWith(panel)
  const game=games[[1,29,37].indexOf(number)]
  if(game)review(panel,game)
 }else $('.details').textContent=e.description.startsWith('구리의 SNS 게시일')?e.title:e.description
 s.querySelectorAll('.pager button').forEach((b,i)=>b.onclick=()=>{idx=(idx+(i?1:-1)+a.length)%a.length;story()})
}
const axis=Array.from({length:19},(_,i)=>20+i*20)
const grid='<defs>'+['B','W'].map((c,i)=>'<radialGradient id="'+c+'" cx=".31" cy=".23" r=".8"><stop stop-color="'+(i?'#fff':'#525352')+'"/><stop offset=".68" stop-color="'+(i?'#f3f2e9':'#171918')+'"/><stop offset="1" stop-color="'+(i?'#c1bbae':'#080908')+'"/></radialGradient>').join('')+'</defs><path stroke="#543716" stroke-width=".68" fill="none" d="'+axis.map(v=>'M20 '+v+'H380M'+v+' 20V380').join('')+'"/>'+[80,200,320].flatMap(x=>[80,200,320].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="2" fill="#442c12"/>')).join('')
 function draw(board,mark,target=$("#board")){
  target.innerHTML=(target.id==='board'?grid:grid.slice(grid.indexOf('<path')))+Object.entries(board).map(([p,c])=>{
   const [x,y]=[...p].map(a=>(a.charCodeAt(0)-96)*20)
   return '<g transform="translate('+x+' '+y+')"><circle cy="1.2" r="9.8" fill="#41280f55"/><circle r="9.6" fill="url(#'+c+')"/>'+(p===mark?'<circle r="3.4" fill="#c64c31" stroke="white" stroke-width=".65"/>':'')+'</g>'
  }).join('')
 }
function review(panel,game){
 const frames=replay(game),end=frames.length
 const box=document.createElement('details')
 box.innerHTML='<summary>일력에서 복기하기</summary><div class="wood"><svg viewBox="0 0 400 400" role="img" aria-label="대국 당시 기보"></svg></div><div class="controls"><button aria-label="한 수 전">‹</button><input type="range" aria-label="수순" min="0" max="'+end+'" value="'+end+'"><output></output><button aria-label="한 수 뒤">›</button></div>'
 panel.append(box)
 const slider=box.querySelector('input'),[back,next]=box.querySelectorAll('button')
 function seek(n){
  slider.value=n
  const f=frames[n-1]
  draw(f?.board||{},f?.p,box.querySelector('svg'))
  box.querySelector('output').textContent=n+'수'
  back.disabled=n===0;next.disabled=n===end
 }
 slider.oninput=()=>seek(+slider.value)
 back.onclick=()=>seek(+slider.value-1)
 next.onclick=()=>seek(+slider.value+1)
 seek(end)
}
function paint(){
 timers.forEach(clearTimeout);timers=[]
 const b=background(games,date),last=b.steps.at(-1)
 $('#game').textContent=b.title
 $('.players').innerHTML='<b>● '+b.black+'　○ '+b.white+'</b><span>'+b.steps[0].number+(b.steps.length>1?'–'+last.number:'')+'수 / '+b.total+'수</span>'
 if(motion.matches)return draw(last.board,last.p)
 draw(b.prior);b.steps.forEach((s,i)=>timers.push(setTimeout(()=>draw(s.board,s.p),320+i*540)))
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
$('#again').onclick=paint
const dlg=$('dialog')
$('#about').onclick=()=>{
 $('#info').innerHTML='<h2>古李</h2><p>구리와 이세돌이 함께 둔 바둑과 서로에 대해 남긴 말을 월일별로 모았습니다. 중국어 원문이 있으면 원문에만 큰따옴표를 붙이고 그 아래에 한국어 번역을 실었습니다. 아카이브에서 옮긴 번역과 전사, 보존본 제목은 별도로 표시했습니다. 그 밖의 제목은 아카이브의 발언과 장면을 바탕으로 다듬었습니다. 보도와 게시는 자료가 공개된 날을 가리킵니다.</p><p>한국 시간으로 날짜가 바뀌면 기보도 이어집니다. 붉은 점은 마지막 수입니다. 대국일에는 당시의 누적 전적과 기보 링크를 실었습니다. 사패빅은 1무로 셉니다.</p><a href="https://bronze-bottom-754.notion.site/3f8d33bb5f498132965dd3814a480839" target="_blank" rel="noopener">이세돌 & 구리 스타터 아카이브 ↗</a>'
 dlg.showModal()
}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
onkeydown=e=>{if(!e.target.closest?.('input')&&!dlg.open&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)}
let x,y
$('main').ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
$('main').ontouchend=e=>{if(e.target.closest("input"))return;let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)*1.6)move(dx>0?-1:1)}
setInterval(()=>{const t=todayKST();if(t!==today){const follow=date===today;today=t;show(follow?t:date,view)}},30000)
show(date)

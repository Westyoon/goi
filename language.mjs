export const name=s=>s==='구리'?'古力':s==='이세돌'?'李世石':s
export function localize(e,dict){
 const z=dict[[e.date,e.title,e.speaker||''].join('|')]
 if(!z)return e
 const heading=e.original||z.heading||z.monthLabel
 const detail=z.detail||z.monthLabel
 let description=detail
 if(e.match){
  const [gu,lee,tie]=e.match.score
  const result=e.description.includes('구리 승 (')?'古力胜':e.description.includes('이세돌 승 (')?'李世石胜':'无胜负'
  description='第'+e.match.number+'局 · '+result+'（古力'+gu+'胜 · 李世石'+lee+'胜 · '+tie+'局无胜负）　'+detail
 }
 return {...e,...z,ko:z.ko?.replaceAll("\n"," "),koLayout:z.ko,heading,description,speaker:z.speaker||name(e.speaker),medium:z.medium||'',milestone:z.milestone||''}
}
export function age(e){
 const y=e.years
 if(e.type==='생일')return y?y+'岁生日':'出生'
 if(e.type==='영상 공개')return '视频发布'+(y?' '+y+'周年':'')
 if(e.type==='직접 쓴 글'&&y)return '写于'+y+'年前'
 return y?y+'周年':'今天'
}
export function translateUI(){
 const labels={'고이, 오늘 일력':'古李，回到今天','전날':'前一天','다음 날':'后一天','이전 달':'上个月','다음 달':'下个月','첫 수부터 다시 보기':'从头播放','기보 수순':'棋谱手数','한 수 전':'上一步','한 수 뒤':'下一步','재생 속도':'播放速度','닫기':'关闭','날짜 선택':'选择日期'}
 document.documentElement.lang='zh-Hans'
 document.title='古李 · 围棋日历'
 for(const attr of ['aria-label','title'])document.querySelectorAll('['+attr+']').forEach(el=>{
  const label=labels[el.getAttribute(attr)]
  if(label)el.setAttribute(attr,label)
 })
 for(const [id,text] of Object.entries({day:'日历',month:'月历',today:'今天',compact:'只看日历',about:'关于日历',play:'播放'}))document.getElementById(id).textContent=text
 document.querySelector('.key').innerHTML='<span><i></i>生日及其他</span><span><i class="match"></i>对局</span>'
}
export const about='<h2>古李</h2><p>这本日历按月日收录古力与李世石的对局、相遇和彼此谈起对方的片段，也记下了李世石与 AlphaGo 的五番棋。视频以公开日期为准。韩语原文加引号，下方附中文翻译。中文原文直接呈现，转译的内容另有标注。部分标题据档案整理。</p><p>月历中，每颗棋子代表一条记录。白子代表对局，黑子代表生日及其他记录。同一系列的各局都有浅色底纹，只有连续对局的日期才相连。同一天的记录按时间先后排列。</p><p>古李对局的棋谱会自动播放。红点表示最后一手，默认速度为 0.25 倍，最高可调至 16 倍，也可以拖动进度条。四劫循环计为一局无胜负。</p><a href="https://bronze-bottom-754.notion.site/3f8d33bb5f498132965dd3814a480839" target="_blank" rel="noopener">古力与李世石档案 ↗</a>'

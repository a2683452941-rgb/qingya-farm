import {via,row,$} from './ui.js'
import {icon} from './icons.js'
import {produce} from './game.js'
import {areas,goods,labels,dishes,handmade,contacts,orders,collect,receive,make,eat,deliver,meet,enough} from './island.js'

const coast=`<svg viewBox="0 0 660 425" preserveAspectRatio="none" aria-hidden="true">
  <rect width="660" height="425" fill="#87d6d9"/>
  <path d="M36 14 Q86 -6 204 14 T439 8 Q633 -6 645 48 Q665 163 645 311 Q655 365 600 378 L532 372 Q467 364 437 410 L385 398 Q342 364 274 383 Q218 400 158 385 Q34 394 13 342 L9 81 Q3 39 36 14Z" fill="#ffe7ab" stroke="#d7f9eb" stroke-width="7"/>
  <path d="M39 18 Q86 0 201 20 T439 15 Q626 -2 639 49 Q663 158 639 303 Q639 350 600 347 Q494 318 393 346 Q336 322 256 353 Q202 371 129 350 Q19 361 19 322 L16 81 Q15 40 39 18Z" fill="#b4d87c"/>
  <path d="M27 170Q70 120 164 151T188 241Q133 276 26 252Z" fill="#8cc989"/>
  <path d="M478 178 Q523 111 604 136 L631 235 Q568 265 500 249Z" fill="#d9c496"/>
  <path d="M89 47L95 328 M320 47L336 354 M534 44L545 332 M54 67L611 60 M37 204L616 193 M50 321L619 316" fill="none" stroke="#f8e5ac" stroke-width="14" stroke-linecap="round"/>
  <path d="M418 0 C457 58 399 108 425 148 S448 211 421 241 S448 310 415 400" fill="none" stroke="#8adadd" stroke-width="29"/>
  <path d="M401 63h58M412 197h52M401 316h52" stroke="#ab6b39" stroke-width="16"/>
  <path d="M401 63h58M412 197h52M401 316h52" stroke="#ffce81" stroke-width="11" stroke-dasharray="6 2"/>
  <g fill="none" stroke="#d4fff1" stroke-width="4" stroke-linecap="round"><path d="M30 392q10 -9 20 0t20 0m430 5q10 -9 20 0t20 0m44 -24q7 -8 14 0t14 0"/></g>
  </svg>`
const tabs=selected=>'<div class="tabs">'+[['map','岛屿地图'],['album','旅行图鉴'],['contracts','每日委托']].map(([k,name])=>via(k,name,k===selected?'on':'')).join('')+'</div>'
const each=(dict,fn)=>Object.keys(dict).map(id=>fn(id,dict[id])).join('')
const areaInfo={
  mill:['juice'],bakery:['pie','pudding','soup','juice'],workshop:Object.keys(handmade),
  mushroomHouse:['pie','mushroomTable'],barn:['pudding','soup'],beach:['juice','shellSeat']
}
const characters={fox:'栗米',bear:'麦团',cat:'泡芙'}
export function travelUI(s,ui,world,choice,commit,chime){
  const log=s.island
  let shop='',pattern=[],played=0
  const recipeList=needs=>Object.entries(needs).map(([id,n])=>`${produce[id].name} ${s.bag[id]}/${n}`).join('　')
  function map(){
    const stations=each(areas,(id,[name,,,desc,symbol])=>{
      const active=id===choice.area
      return via('travel '+id,icon(symbol)+`<span>${name}<small>${active?'你在这里':desc}</small></span>${log.visited.includes(id)?'<i>✓</i>':''}`,'station '+(active?'current':''))
    })
    ui.open('map','风铃岛',tabs('map')+'<div class="atlas">'+coast+'<div class="stations">'+stations+'</div></div>'+
      `<div class="hint">已探索 ${log.visited.length} / 9　·　点击地标直接前往，也可以沿小路步行探索</div>`)
    ui.dialog.classList.add('wide')
  }
  function album(){
    const grid=each(goods,(id,item)=>`<div class="cell ${log.found.includes(id)?'':'undiscovered'}">${icon(id)}${item.name}<span>${item.from}</span></div>`)
    ui.open('book','旅行图鉴',tabs('album')+`<h3>地区纪念章　${log.visited.length} / 9</h3>`+
      '<div class="stamps">'+each(areas,(id,[name,,,,symbol])=>`<div title="${name}" class="${log.visited.includes(id)?'':'undiscovered'}">${icon(symbol)}</div>`)+'</div>'+
      `<h3>物产记录　${log.found.length} / ${Object.keys(goods).length}</h3><div class="grid">${grid}</div><h3>邻里好感</h3><div class="grid">`+
      each(characters,(id,name)=>`<div class="cell">${icon(id)}${name}　♥ ${log.friends[id]}</div>`)+'</div>')
  }
  function contracts(message=''){
    const here=choice.area==='square'
    const cards=orders(s.day).map(([title,needs,reward],i)=>{
      const done=log.done['order'+i]
      return row(Object.keys(needs)[0],title,recipeList(needs),done?'已交付':via('deliver '+i,icon('coin')+'+'+reward,'action',!here||!enough(s,needs)))
    }).join('')
    ui.open('task','广场委托',tabs('contracts')+cards+
      (here?'':via('travel square','前往铃兰广场交付','primary'))+
      `<div class="hint">每天更新三份委托 · 累计完成 ${log.delivered||0} 份</div>`,true)
    feedback(message)
  }
  function feedback(message){ui.dialog.querySelector('.dialogStatus').textContent=message}
  function recipes(id,message=''){
    shop=id
    const rows=areaInfo[id].map(k=>{
      const d=dishes[k]||handmade[k]
      return row(k,d.name+(d.energy?' · 体力 +'+d.energy:''),recipeList(d.needs),via('make '+k,'制作','action',!enough(s,d.needs)))
    }).join('')
    ui.open(areaInfo[id][0],labels[id],rows+'<div class="hint">数量为持有 / 所需。料理放入背包，家具带回家摆放。</div>'+via('album','查看材料出产地','primary'))
    feedback(message)
  }
  function talk(id,msg=''){
    const [name,a,b,like]=contacts[id]
    const text=log.done['gift'+id]?'今天的礼物我收下啦，明天见！':s.day%2?a:b
    ui.open(id,name,`<h3>好感度　${log.friends[id]}</h3><p class="note">“${text}”</p>`+
      row(like,'喜欢'+goods[like].name,'背包中有 '+s.bag[like]+' 个',via('present '+id,log.done['gift'+id]?'已送礼':'送一份','action',!s.bag[like]||log.done['gift'+id]))+via('close','下次再聊','primary'))
    feedback(msg)
  }
  function challenge(id,info=''){
    const mine=id==='mine'
    const done=log.done[id]
    const body=done?'<p class="note">今天的奖励已领取，明天再来吧！</p>':mine?
      '<p>在指针落入金色区域时敲击，收获 2 枚蓝晶石。</p><div class="gauge"><i></i></div>'+via('strike','敲击晶石','primary'):
      '<p>从 1 到 5 依次点亮星星，连成星座可获得 2 份星砂。</p><div class="starfield">'+pattern.map((n,i)=>via('star '+n,n,'constellation c'+i,n<=played)).join('')+'</div>'
    ui.open(mine?'crystal':'stardust',labels[id],body)
    feedback(info)
  }
  function interact(q){
    const id=q.id
    if(q.kind==='find'){
      const n=collect(s,q)
      if(typeof n==='string'){ui.toast(n);return false}
      world.island.refresh()
      world.burst(q.x,.68,q.z,id==='crystal'?0x77f4ff:0xffef72)
      ui.toast(icon(id)+goods[id].name+' +'+n,1300)
      chime(554,739,988)
      commit()
      return true
    }
    if(q.kind==='friend'){
      const first=meet(s,id)
      if(first)commit()
      talk(id,first?'今日聊天 · 好感 +1':'')
    }else if(areaInfo[id])recipes(id)
    else if(id==='fountain')contracts()
    else if(id==='lighthouse')ui.open('tower','守塔人的航海簿',
      '<p class="note">栈桥尽头的海水最清。拿起钓竿，盯住浮漂就行。</p>'+
      ['clown','tang','ray'].map(k=>row(k,goods[k].name,'售价 '+goods[k].sell,log.found.includes(k)?'已发现':'未发现')).join('')+via('pier','走去栈桥尽头','primary'))
    else {
      played=0
      pattern=[1,2,3,4,5].sort(()=>Math.random()-.5)
      challenge(id)
    }
    return false
  }
  function win(id,item){
    if(log.done[id])return
    log.done[id]=true
    receive(s,item,2)
    commit()
    chime(554,740,880,1108)
    challenge(id,goods[item].name+' +2')
  }
  function command(action,arg){
    if(action==='map')map()
    if(action==='album')album()
    if(action==='contracts')contracts()
    if(action==='deliver'&&choice.area==='square'){
      const n=deliver(s,Number(arg))
      commit()
      contracts(n?'完成委托，获得 '+n+' 金币':'材料不足')
    }
    if(action==='make'&&make(s,arg)){
      commit()
      recipes(shop,'已制作 '+(dishes[arg]||handmade[arg]).name+' ×1')
      chime(784,988)
    }
    if(action==='eat'){
      const n=eat(s,arg)
      commit()
      ui.bag()
      feedback(n?'体力 +'+n:'体力已经满了')
    }
    if(action==='present'&&meet(s,arg,true)){
      commit()
      talk(arg,'好感 +3　获得回礼 '+(goods[contacts[arg][3]].sell+15)+' 金币')
    }
    if(action==='strike'){
      const bar=ui.dialog.querySelector('.gauge')
      const x=(bar.firstChild.getBoundingClientRect().left-bar.getBoundingClientRect().left)/bar.clientWidth
      if(x>=.345&&x<=.655)win('mine','crystal')
      else feedback('偏了一点，掌握节奏再试一次！')
    }
    if(action==='star'){
      const ok=Number(arg)===played+1
      played=ok?played+1:0
      if(played===5)win('camp','stardust')
      else {chime(440+played*110);challenge('camp',ok?'':'顺序不对，从 1 重新点亮吧')}
    }
  }
  return {interact,command}
}

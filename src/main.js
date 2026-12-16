import './screen.js'
import {createWorld} from './world.js'
import {createUI,tools,$} from './ui.js'
import {icon} from './icons.js'
import {home,shop,neighbor} from './land.js'
import {areas,areaAt,expand,bank,farBank,labels,goods,handmade,receive,onPier} from './island.js'
import {travelUI} from './travel.js'
import {newGame,plots,crops,furniture,produce,ripe,progress,nextDay,farmAction,buy,sell,gift} from './game.js'

const {min,max,abs,hypot,atan2,sin,cos}=Math
const clamp=(n,a,b)=>max(a,min(b,n))
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const host=window.chrome.webview
const s=expand(window.farmSave||newGame())
const furnishings={...furniture,...handmade}
let canSave=true
const choice={area:areaAt(s.island.position.x,s.island.position.z),tool:'hand',seed:Object.keys(crops).find(id=>s.seeds[id])||'carrot',deco:'planter'}
const canvas=$('world')
if(!canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})){
  throw new Error('晴芽农场需要 WebGL 2，请检查显卡驱动与硬件加速。')
}
const world=createWorld(canvas,s)
const ui=createUI(s,choice,command)
const travel=travelUI(s,ui,world,choice,commit,chime)
const {nav,targets}=world.island
const pos=world.player.position
let ocean=false
const keys=new Set()
let moving=null,acting=0,hover=null,walking=0,gesture=''
let fishing='',fishTimer=0,t=0,elapsed=0
let audio
const points={home:{x:home.x+.12,z:-1.39},shop:{x:shop.x+.16,z:-2.05},rabbit:neighbor}
host.addEventListener('message',({data})=>{
  if(data==='save-error'){
    if(canSave) ui.toast('保存失败，请检查游戏目录的写入权限和磁盘空间',4200)
    canSave=false
    if(ui.dialog.open) ui.settings(false)
  }
})
function save(){
  s.island.position={x:pos.x,z:pos.z}
  host.postMessage(s)
}
function updateArea(){
  const id=areaAt(pos.x,pos.z)
  if(choice.area===id)return
  choice.area=id
  ui.location(id)
  if(!s.island.visited.includes(id)){
    s.island.visited.push(id)
    const complete=s.island.visited.length===9
    if(complete)s.coins+=150
    ui.toast(icon(areas[id][4])+'发现'+areas[id][0]+(complete?' · 全岛探索完成，金币 +150':''),2300)
    chime(523,659,784)
    commit()
  }
}
function teleport(id){
  ui.dialog.close()
  clearHover()
  moving=null
  walking=acting=0
  keys.clear()
  choice.tool='hand'
  const [,x,z]=areas[id]
  pos.set(x,0,z)
  world.player.rotation.y=0
  world.orbit(0)
  world.setZoom(1)
  world.center()
  updateArea()
  commit()
  canvas.animate([{opacity:.16},{opacity:1}],{duration:380})
}
function commit(){ui.refresh();save()}
function chime(...notes){
  if(s.muted||!window.AudioContext) return
  audio??=new AudioContext()
  if(audio.state==='suspended') audio.resume()
  notes.forEach((note,i)=>{
    const a=audio.currentTime+i*.081
    const osc=audio.createOscillator(),gain=audio.createGain()
    osc.frequency.value=note
    osc.type='sine'
    gain.gain.setValueAtTime(.001,a)
    gain.gain.exponentialRampToValueAtTime(.108,a+.017)
    gain.gain.exponentialRampToValueAtTime(.001,a+.32)
    osc.connect(gain).connect(audio.destination)
    osc.start(a);osc.stop(a+.33)
  })
}
function bonus(n){
  return n?'　心愿达成 '+icon('coin')+'+'+n:''
}
function choose(tool){
  clearHover()
  choice.tool=tool
  moving=null
  ui.refresh()
  if(tool==='rod') ui.toast('点击溪流或海面，走到岸边抛竿')
  if(tool==='place'){
    if(choice.area!=='farm'){teleport('farm');choice.tool=tool;ui.refresh()}
    ui.toast('点亮起的草地摆放，点家具可以收回',2300)
  }
  if(tool==='hand') ui.toast('巧手 · 自动翻土、播种、浇水、收获')
}
function command(action,arg){
  if(action==='close'){ui.dialog.close();return}
  if(fishing){reel();return}
  chime(598)
  moving=null
  switch(action) {
    case 'travel':teleport(arg);break
    case 'pier':ui.dialog.close();approach({kind:'ground',x:21,z:27});break
    case 'tool': choose(arg);break
    case 'seed':case 'deco':
      ui.dialog.close()
      choice[action]=arg
      choose(action==='seed'?'sow':'place')
      if(action==='deco'&&!s.decor[arg]) ui.toast('去杂货铺购买'+furnishings[arg].name+'吧')
      break
    case 'shop':ui.shop(arg);break
    case 'bag':ui.bag();break
    case 'tasks':case 'book':ui.help(action==='tasks');break
    case 'settings':save();ui.settings(canSave);break
    case 'sound':s.muted=!s.muted;save();ui.settings(canSave);break
    case 'far':case 'near':case 'normal':
      world.setZoom(action==='normal'?1:world.zoom+(action==='near'?.12:-.12))
      if(action==='normal') world.orbit(0)
      break
    case 'visit':approach({kind:'rabbit',...neighbor});break
    case 'buy': {
      if(!buy(s,arg)) return
      commit()
      chime(739,988)
      ui.shop(crops[arg]?'seeds':'decor','已购买 '+(crops[arg]||furniture[arg]).name+(crops[arg]?'种子':'')+' ×1')
      break
    }
    case 'sell':case 'all': {
      const n=action==='all'?s.bag[arg]:1
      const reward=sell(s,arg,n)
      if(reward===false) return
      commit()
      chime(739,988,1245)
      ui.shop('sell','卖出'+produce[arg].name+' ×'+n+'，获得 '+n*produce[arg].sell+' 金币'+bonus(reward))
      break
    }
    case 'gift': {
      const receipt=gift(s)
      if(!receipt) return
      commit()
      chime(660,880,988,1320)
      ui.talk('好喜欢！送你 3 颗'+crops[receipt.seed].name+'种子，一起种吧。'+bonus(receipt.bonus))
      break
    }
    case 'sleep': {
      nextDay(s)
      plots.forEach((_,i)=>world.updatePlot(i))
      world.island.refresh()
      teleport('farm')
      elapsed=0
      ui.toast(icon('leaf')+'新的一天，体力已恢复！')
      chime(523,659,784,1046)
      break
    }
    default: travel.command(action,arg)
  }
}
function work(i) {
  const r=farmAction(s,i,choice.tool,choice.seed)
  if(r.error){ui.toast(r.error);return}
  const {action,item}=r
  gesture=action
  const {x,z}=plots[i]
  acting=.44
  world.updatePlot(i)
  world.burst(x,.39,z,{sow:0xc3e078,hoe:0xb97045,water:0x61caff,harvest:0xffd94c}[action])
  const msg={sow:'种下'+crops[item].name,hoe:'翻好土了',water:'已浇水',harvest:icon(item)+crops[item].name+' +1'}
  ui.toast(msg[action]+bonus(r.bonus),r.bonus?2600:1150)
  if(action==='harvest') chime(658,880,1175)
  else if(action==='water') chime(440,615,735)
  else chime(330,494)
  commit()
}
function cast(target){
  if(s.energy<4) {ui.toast('还有点累，回小屋睡一觉吧');return}
  choice.tool='rod'
  ocean=target.kind==='sea'
  world.player.rotation.y=ocean?0:pos.x<8.65?1.68:-1.68
  s.energy-=4
  commit()
  fishing='wait'
  fishTimer=1.7+Math.random()*2.3
  $('fishing').textContent='浮漂轻轻晃动… 等鱼咬钩'
  ui.toast('')
  chime(390,294)
}
function endFishing(){
  fishing=''
  $('fishing').textContent=''
  $('fishing').className=''
}
function reel(){
  if(fishing==='bite'){
    const chance=Math.random()
    const id=ocean?(chance<.12?'ray':chance<.48?'tang':'clown'):(chance<.12?'goldfish':chance<.41?'perch':'carp')
    receive(s,id)
    ui.toast(icon(id)+'钓到'+produce[id].name+'！'+bonus(progress(s,'catch')),2600)
    chime(659,830,988,1318)
    world.burst(pos.x,.77,pos.z,0xa8f9ff)
    commit()
  } else ui.toast('收竿太早了，等浮漂下沉再点哦')
  endFishing()
}
function canPlace(x,z) {
  if(z<4.94 || z>6.77 || abs(x)>5.25 || abs(x)<1.28) return false
  return !s.placed.some(p=>abs(x-p.x)<1.59&&abs(z-p.z)<.92)
}
function furnish(target) {
  if(target.kind==='decor') {
    const [item]=s.placed.splice(target.i,1)
    s.decor[item.id]++
    ui.toast('已收回'+furnishings[item.id].name)
  } else {
    const {x,z}=target,id=choice.deco
    if(!s.decor[id]){ui.toast('背包里没有'+furnishings[id].name+'，去杂货铺看看吧');return}
    if(!canPlace(x,z)){ui.toast('这里放不下，试试下方木栅栏外两侧的草地');return}
    s.placed.push({id,x,z})
    s.decor[id]--
    ui.toast('摆好了'+furnishings[id].name+bonus(progress(s,'place')))
    world.burst(x,.55,z,0xffcf39)
  }
  world.updateDecor()
  chime(392,523,784)
  commit()
}
function reach(target) {
  const {kind,i}=target
  if(kind!=='ground') world.player.rotation.y=atan2(target.x-pos.x,target.z-pos.z)
  switch(kind){
    case 'field': work(i);break
    case 'home': ui.rest();break
    case 'shop': ui.shop();break
    case 'rabbit':
      if(!s.talked){s.talked=true;s.friendship++;commit()}
      ui.talk()
      break
    case 'river':case 'sea':cast(target);break
    case 'site':case 'find':case 'friend':
      if(travel.interact(target)){acting=.44;gesture='hand'}
      break
  }
}
function approach(target){
  if(!target) return
  moving=null
  if(target.kind==='decor'||(choice.tool==='place'&&target.kind==='ground')){furnish(target);return}
  if(target.kind==='field'&&(choice.tool==='rod'||choice.tool==='place')){
    ui.toast(choice.tool==='rod'?'去右侧小溪钓鱼吧':'家具要摆在木栅栏外的草地上')
    return
  }
  let dest=target.goal||points[target.kind]||target
  if(target.kind==='river'){
    const z=clamp(target.z,-25.4,21.9)
    const left=pos.x<8.65
    dest={x:left?bank(z)-.39:farBank(z)+.39,z}
  }
  if(target.kind==='sea'){
    const x=clamp(target.x,-29.8,29.8)
    dest=onPier(pos.x,pos.z)||abs(x-21)<1.5?{x:21,z:27.04}:{x,z:22.09}
  }
  const radius={home:.52,shop:.61,rabbit:1.04,field:1.05,river:.04,sea:.04,ground:.035,site:.36,friend:1.12,find:1.03}[target.kind]
  if(distance(dest,pos)<=radius){reach(target);return}
  const route=nav.route(pos,dest)
  if(!route.length){ui.toast('这边过不去，换个位置吧');return}
  moving={target,radius,route}
}
function nearTarget(){
  const facing=world.player.rotation.y
  const candidates=plots.map((p,i)=>({kind:'field',...p,i})).concat(
    Object.entries(points).map(([kind,p])=>({kind,...p})),
    targets.filter(q=>q.obj.visible).map(q=>q.goal?{...q,...q.goal}:q),
    {kind:'river',x:pos.x<8.65?bank(pos.z):farBank(pos.z),z:pos.z})
  if(pos.z>20.7)candidates.push({kind:'sea',x:pos.x,z:pos.z+.55})
  const score=p=>distance(p,pos)-.39*((p.x-pos.x)*sin(facing)+(p.z-pos.z)*cos(facing))
  const best=candidates.filter(p=>distance(p,pos)<1.85).sort((a,b)=>score(a)-score(b))[0]
  return best
}
function nearby(){
  if(choice.tool==='place'){furnish({kind:'ground',x:pos.x,z:pos.z});return}
  const best=nearTarget()
  if(choice.tool==='rod'&&(!best||!['friend','site','find'].includes(best.kind))){
    if(pos.z>17)approach({kind:'sea',x:pos.x,z:23})
    else if(Math.min(abs(pos.x-7),abs(pos.x-10))<6)approach({kind:'river',x:bank(pos.z),z:pos.z})
    else ui.toast('请到溪边或海边钓鱼')
    return
  }
  if(best) approach(best)
  else ui.toast('走近作物或建筑再按 E，也可以直接点击目标')
}
function label(target) {
  if(!target)return ''
  if(target.kind==='find')return goods[target.id].name+(s.island.done[target.key]?' · 明日刷新':' · 收集')
  if(target.kind==='site'||target.kind==='friend')return labels[target.id]
  if(target.kind==='sea')return '海边 · 钓鱼'
  if(target.kind==='field'){
    const p=s.fields[target.i]
    if(!p.tilled)return '草地 · 翻土'
    if(!p.crop)return '空地 · 播种'+crops[choice.seed].name
    const d=crops[p.crop]
    return d.name+(ripe(p)?' · 可收获':' · '+(p.wet?'已浇水':'待浇水')+' · 还需 '+(d.days-p.age)+' 天')
  }
  if(target.kind==='decor') return '收回'+furnishings[target.id].name
  if(choice.tool==='place'&&target.kind==='ground')return canPlace(target.x,target.z)?'摆放'+furnishings[choice.deco].name:'请选择栅栏外两侧草地'
  return {home:'小屋 · 睡觉',shop:'芽芽杂货铺',river:'溪边 · 钓鱼',rabbit:'和绒绒聊天'}[target.kind]||''
}
function clearHover(){
  hover=null
  $('hover').textContent=''
  canvas.style.cursor='default'
}
canvas.addEventListener('pointermove',e=>{
  if(e.buttons===2){
    clearHover()
    if(e.movementX) world.orbit(e.movementX)
    return
  }
  if(fishing||moving||ui.dialog.open||e.pointerType==='touch') return
  hover=world.pick(e.clientX,e.clientY)
  if(choice.tool==='place'&&hover?.kind==='ground') hover.valid=canPlace(hover.x,hover.z)
  const text=label(hover)
  canvas.style.cursor=text?'pointer':'default'
  const tip=$('hover')
  tip.textContent=text
  tip.style.left=clamp(e.clientX,105,innerWidth-105)+'px'
  tip.style.top=max(56,e.clientY-21)+'px'
})
canvas.addEventListener('pointerleave',clearHover)
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('click',e=>{
  clearHover()
  if(fishing) reel()
  else approach(world.pick(e.clientX,e.clientY))
})
canvas.addEventListener('wheel',e=>{
  clearHover()
  world.setZoom(world.zoom-Math.sign(e.deltaY)*.1)
},{passive:true})
window.addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&ui.dialog.open){ui.dialog.close();return}
  if(ui.dialog.open||e.ctrlKey||e.metaKey||e.altKey) return
  const k=e.code
  if(k==='Space'||k.startsWith('Arrow')) e.preventDefault()
  if(e.repeat) return
  if(k==='Escape'){
    moving=null
    endFishing()
    choice.tool='hand'
    ui.refresh()
    clearHover()
    return
  }
  if(fishing) {if(k==='Space'||k==='KeyE') reel();return}
  if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','KeyW','KeyA','KeyS','KeyD'].includes(k)){
    if(choice.tool==='place'){choice.tool='hand';ui.refresh()}
    keys.add(k)
    moving=null
    clearHover()
  }
  if(k==='KeyE'||k==='Space') nearby()
  if(k==='KeyM')command('map')
  if(k==='ShiftLeft'||k==='ShiftRight')keys.add(k)
  if(k==='KeyB') command('bag')
  if(k==='KeyH') command('book')
  if(k==='Home') {world.orbit(0);world.setZoom(1)}
  if(/^Digit[1-6]$/.test(k)) command('tool',Object.keys(tools)[Number(k.at(-1))-1])
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>keys.clear())
window.addEventListener('pagehide',save)

function step(dt) {
  const pressed=(a,b)=>Number(keys.has(a)||keys.has(b))
  let dx=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')
  let dz=pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp')
  if(moving){
    const {route,radius,target}=moving
    while(route.length>1&&distance(route[0],pos)<.009)route.shift()
    const goal=route[0]
    if(route.length===1&&distance(goal,pos)<=radius+.005){
      moving=null
      reach(target)
      return
    }
    dx=goal.x-pos.x
    dz=goal.z-pos.z
  } else {
    const a=world.yaw-.044
    ;[dx,dz]=[dx*cos(a)+dz*sin(a),dz*cos(a)-dx*sin(a)]
  }
  const len=hypot(dx,dz)
  walking+=(Number(len>0)-walking)*min(1,dt*14)
  if(!len) return
  const speed=pressed('ShiftLeft','ShiftRight')?7.65:moving?5.5:4.63
  const stop=moving&&moving.route.length===1?moving.radius:0
  const d=min(speed*dt,len-stop)
  const x=pos.x+d*dx/len,z=pos.z+d*dz/len
  if(moving||nav.free(x,z)){pos.x=x;pos.z=z}
  else if(nav.free(x,pos.z))pos.x=x
  else if(nav.free(pos.x,z))pos.z=z
  updateArea()
  world.player.rotation.y=atan2(dx,dz)
}
function update(dt){
  if(ui.dialog.open){keys.clear();walking=0;return}
  if(fishing){
    walking=0
    fishTimer-=dt
    if(fishTimer<=0){
      if(fishing==='wait'){
        fishing='bite'
        chime(880,1175)
        fishTimer=2.15
        $('fishing').textContent='咬钩啦！点击或按空格收竿'
        $('fishing').className='bite'
        world.burst(pos.x+2*sin(world.player.rotation.y),.014,pos.z+2*cos(world.player.rotation.y),0xd1feff)
      } else {endFishing();ui.toast('鱼溜走了… 再试一次吧')}
    }
    return
  }
  step(dt)
  acting=max(0,acting-dt)
  elapsed+=dt
  if(elapsed>=2.4&&s.time<1320){
    elapsed=0
    s.time+=5
    ui.clock()
    if(s.time===1320) ui.toast('夜深了，点红屋顶小屋休息吧',4200)
    save()
  }
}
let last=performance.now()
function loop(now){
  const dt=clamp((now-last)/1000,0,.08)
  last=now
  t+=dt
  update(dt)
  world.draw(t,dt,walking,sin(acting/.44*Math.PI),ui.dialog.open?null:hover,fishing,acting>0?gesture:choice.tool)
  if(choice.area!=='farm'){
    const hint=$('localHint')
    const best=ui.dialog.open||moving||fishing||label(hover)||walking>.1?null:nearTarget()
    const message=best?'E　'+label(best):''
    if(hint.textContent!==message)hint.textContent=message
  }else if($('localHint').textContent)$('localHint').textContent=''
  const b=world.screen(neighbor.x,1.79,neighbor.z)
  $('bubble').style.left=b.x+'px'
  $('bubble').style.top=b.y+'px'
  requestAnimationFrame(loop)
}
if(!window.farmSave?.island||s.island.visited.length===1)ui.toast(icon('map')+'按 M 打开风铃岛地图，出发探索 9 个地区',6200)
requestAnimationFrame(loop)

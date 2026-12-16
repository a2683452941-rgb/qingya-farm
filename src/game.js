import {goods} from './island.js'

export const crops={
  carrot:{name:'胡萝卜',days:2,buy:5,sell:14},
  tomato:{name:'番茄',days:3,buy:10,sell:28},
  pumpkin:{name:'南瓜',days:4,buy:16,sell:48}
}
export const fish={
  carp:{name:'红鲤鱼',sell:24},
  perch:{name:'花鲈鱼',sell:36},
  goldfish:{name:'金尾鱼',sell:58}
}
export const furniture={
  planter:{name:'雏菊花箱',buy:45},
  bench:{name:'原木长椅',buy:85},
  lamp:{name:'星光路灯',buy:120}
}
export const produce={...crops,...fish,...goods}
export const cropIds=Object.keys(crops)
export const plots=Array.from({length:24},(_,i)=>({
  x:(i<12?-5.24:1.4)+1.28*(i%4), z:0.5+1.28*(Math.floor(i/4)%3)
}))
export const weather=day=>[3,7].includes(day%9)?'雨':'晴'
export const wish=day=>cropIds[(day-1)%3]
export const ripe=plot=>!!plot.crop && plot.age>=crops[plot.crop].days
export const goals=[
  ['第一次采收','收获成熟的作物','harvest',3,25],
  ['播下希望','播种任意作物','sow',3,25],
  ['滋润幼苗','给作物浇水','water',3,20],
  ['农夫的生意','卖出农产品或鱼','sell',1,30],
  ['邻里的心意','送给绒绒一份礼物','gift',1,40],
  ['溪畔垂钓','钓到一条鱼','catch',1,40],
  ['我的小院','摆放一件装饰','place',1,60]
]
export function newGame() {
  const initial=[
    'c2','c2','c2','c1','c2','c2','c1','-','c2','c1','-','',
    't3','t3','t2','t3','t2','t3','p4','p4','-','p1','p3','p4'
  ]
  return {
    day:1,time:480,coins:168,energy:100,friendship:0,gifted:false,talked:false,
    seeds:{carrot:8,tomato:5,pumpkin:3}, bag:{carrot:0,tomato:0,pumpkin:0,carp:0,perch:0,goldfish:0},
    decor:{planter:1,bench:0,lamp:0}, placed:[],goal:0,counts:{},
    fields:initial.map((s,i)=>({
      tilled:!!s,crop:cropIds.find(id=>id.startsWith(s[0]))||null,
      age:Number(s[1])||0,wet:[3,6,16,21,22].includes(i)
    }))
  }
}
export function progress(s,key,n=1) {
  s.counts[key]=(s.counts[key]||0)+n
  let reward=0
  while(s.goal<goals.length) {
    const [,,k,count,bonus]=goals[s.goal]
    if(!(s.counts[k]>=count)) break
    reward+=bonus
    s.goal++
  }
  s.coins+=reward
  return reward
}
export function nextDay(s) {
  s.day++
  s.time=360
  s.energy=100
  s.talked=s.gifted=false
  if(s.island)s.island.done={}
  for(const plot of s.fields) {
    if(plot.crop && plot.wet && !ripe(plot)) plot.age++
    plot.wet=plot.tilled && weather(s.day)==='雨'
  }
}
export function farmAction(s,i,tool,seed) {
  const p=s.fields[i]
  let action=tool
  if(ripe(p)) action='harvest'
  else if(tool==='harvest') return {error:'还没有可以收获的作物'}
  else if(!['hoe','sow','water','hand'].includes(tool)) return {error:'请使用农具'}
  else if(tool==='hand'){
    if (!p.tilled) action='hoe'
    else if(!p.crop) action='sow'
    else if(!p.wet) action='water'
    else return {error:'今天已浇过水，睡一觉就会长大啦'}
  }
  if(action==='hoe'&&p.tilled) return {error:p.crop?'这里已经有作物啦':'已翻好土，可以播种了'}
  if(action==='sow') {
    if(!p.tilled) return {error:'先用锄头翻土吧'}
    if(p.crop) return {error:'这里已经有作物啦'}
    if(!s.seeds[seed]) return {error:'种子用完了，去杂货铺补货吧'}
  }
  if(action==='water') {
    if(!p.tilled) return {error:'这块地还没有翻土'}
    if(p.wet) return {error:'泥土已经很湿润了'}
  }
  const cost={hoe:3,sow:1,water:2,harvest:1}[action]
  if(s.energy<cost) return {error:'体力不够啦，回小屋睡一觉吧'}
  const item=p.crop||seed
  if(action==='harvest') {
    s.bag[p.crop]++
    p.crop=null
    p.age=0
  } else if(action==='hoe') {
    p.tilled=true
    p.wet=weather(s.day)==='雨'
  } else if(action==='sow') {
    s.seeds[seed]--
    p.crop=seed
  } else p.wet=true
  s.energy-=cost
  return {action,item,bonus:progress(s,action)}
}
export function buy(s,id,n=1) {
  if(!Number.isInteger(n)||n<1) return false
  const cost=(crops[id]||furniture[id]).buy*n
  if(s.coins<cost) return false
  s.coins-=cost
  const stock=crops[id]?s.seeds:s.decor
  stock[id]+=n
  return true
}
export function sell(s,id,n=1) {
  if(!Number.isInteger(n)||n<1||s.bag[id]<n) return false
  s.bag[id]-=n
  s.coins+=produce[id].sell*n
  return progress(s,'sell',n)
}
export function gift(s) {
  const id=wish(s.day)
  if(s.gifted || !s.bag[id]) return false
  s.gifted=true
  s.bag[id]--
  s.friendship+=3
  const seed=cropIds[s.day%3]
  s.seeds[seed]+=3
  return {seed,bonus:progress(s,'gift')}
}

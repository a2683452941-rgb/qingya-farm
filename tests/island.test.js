import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,nextDay,sell} from '../src/game.js'
import {areas,areaAt,bank,farBank,bridges,onBridge,nodes,goods,dishes,handmade,contacts,
  expand,collect,receive,make,eat,orders,deliver,meet} from '../src/island.js'
import {navigation} from '../src/routes.js'

const fresh=()=>expand(newGame())
const reload=s=>expand(JSON.parse(JSON.stringify(s)))

test('旧版存档增加岛屿数据，反复读档保留原有和新增进度',()=>{
  const old=newGame()
  Object.assign(old,{day:12,energy:52,friendship:9,goal:4,coins:271,muted:true})
  old.bag.carrot=8
  old.fields[7].wet=true
  old.placed.push({id:'bench',x:4,z:5})
  const s=reload(old)
  for(const k of Object.keys(old)) {
    if(k==='bag'||k==='decor') {
      for(const id in old[k])assert.equal(s[k][id],old[k][id])
    } else assert.deepEqual(s[k],old[k])
  }
  for(const id in {...goods,...dishes})assert.equal(s.bag[id],0)
  for(const id in handmade)assert.equal(s.decor[id],0)
  assert.deepEqual(s.island.visited,['farm'])
  collect(s,nodes[0])
  s.island.visited.push('woods')
  s.island.position={x:-20,z:1}
  assert.deepEqual(reload(s),s)
})

test('采集按地点独立计次，体力不足不扣料，睡醒后资源再生',()=>{
  const s=fresh()
  const [a,b]=nodes.filter(n=>n.id==='crystal')
  s.energy=2
  assert.equal(typeof collect(s,a),'string')
  assert.deepEqual([s.energy,s.bag.crystal,s.island.done],[2,0,{}])
  s.energy=6
  assert.equal(collect(s,a),1)
  assert.equal(typeof collect(s,a),'string')
  assert.equal(collect(s,b),1)
  assert.deepEqual([s.energy,s.bag.crystal,s.island.found],[0,2,['crystal']])
  nextDay(s)
  assert.equal(collect(s,a),1)
  assert.equal(s.bag.crystal,3)
  assert.equal(new Set(nodes.map(n=>n.key)).size,nodes.length)
})

test('岛上物产和海鱼可出售，全部售出也保留发现记录',()=>{
  const s=fresh()
  for(const [id,item] of Object.entries(goods)){
    const coins=s.coins
    receive(s,id,2)
    assert.equal(sell(s,id,3),false)
    assert.equal(sell(s,id,2),0)
    assert.deepEqual([s.bag[id],s.coins],[0,coins+item.sell*2])
  }
  assert.deepEqual(s.island.found,Object.keys(goods))
})

test('全部配方按需扣料，成品进入对应库存，缺一件时不会消耗其他材料',()=>{
  for(const [id,{needs}] of Object.entries({...handmade,...dishes})){
    const s=fresh(), missing=Object.keys(needs).at(-1)
    Object.assign(s.bag,needs)
    s.bag[missing]--
    const before=structuredClone(s)
    assert.equal(make(s,id),false)
    assert.deepEqual(s,before)
    s.bag[missing]++
    assert.equal(make(s,id),true)
    for(const k in needs)assert.equal(s.bag[k],0)
    assert.equal((handmade[id]?s.decor:s.bag)[id],1)
    assert.equal(make(s,id),false)
  }
})

test('料理不能超出体力上限，体力全满不消耗，缺货不能进食',()=>{
  const s=fresh()
  for(const [id,dish] of Object.entries(dishes)){
    s.bag[id]=2
    assert.equal(eat(s,id),0)
    assert.equal(s.bag[id],2)
    s.energy=0
    assert.equal(eat(s,id),dish.energy)
    assert.equal(s.energy,dish.energy)
    s.energy=94
    assert.equal(eat(s,id),6)
    assert.deepEqual([s.energy,s.bag[id]],[100,0])
    s.energy=87
    assert.equal(eat(s,id),0)
    assert.equal(s.energy,87)
    s.energy=100
  }
})

test('每日三份委托分别交付并轮换，重复领赏和材料不足均不扣物品',()=>{
  const s=fresh()
  const today=orders(s.day)
  assert.equal(new Set(today.map(([name])=>name)).size,3)
  for(const [i,[,needs,reward]] of today.entries()){
    const coins=s.coins
    assert.equal(deliver(s,i),0)
    Object.assign(s.bag,needs)
    assert.equal(deliver(s,i),reward)
    assert.equal(s.coins,coins+reward)
    for(const id in needs)assert.equal(s.bag[id],0)
    Object.assign(s.bag,needs)
    const before=structuredClone(s)
    assert.equal(deliver(s,i),0)
    assert.deepEqual(s,before)
  }
  nextDay(s)
  assert.notDeepEqual(orders(s.day),today)
  assert.deepEqual(s.island.done,{})
  assert.equal(s.island.delivered,3)
})

test('三位新居民的聊天与送礼互相独立，跨日保留好感并刷新互动',()=>{
  const s=fresh()
  for(const [id,[,,,item]] of Object.entries(contacts)){
    const coins=s.coins
    assert.equal(meet(s,id,true),false)
    receive(s,item,2)
    assert.equal(meet(s,id),true)
    assert.equal(meet(s,id),false)
    assert.equal(meet(s,id,true),true)
    assert.equal(meet(s,id,true),false)
    assert.deepEqual([s.island.friends[id],s.bag[item],s.coins],[4,1,coins+goods[item].sell+15])
  }
  nextDay(s)
  for(const id in contacts){
    assert.equal(meet(s,id,true),true)
    assert.equal(meet(s,id),true)
    assert.equal(s.island.friends[id],8)
  }
})

const blocks=[{x:0,z:-17,w:2.5,d:2.5}]
const nav=navigation(blocks)

function checkRoute(from,to){
  const path=nav.route(from,to)
  assert.deepEqual(path.at(-1),to)
  let a=from
  for(const b of path){
    assert.ok(nav.free(b.x,b.z))
    const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.04)
    for(let i=0;i<n;i++){
      const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
      if(x>bank(z)&&x<farBank(z))assert.ok(onBridge(x,z),'必须在桥面上过河')
      for(const o of blocks)assert.ok(Math.abs(x-o.x)>=o.w/2||Math.abs(z-o.z)>=o.d/2,'不能穿越实体')
    }
    a=b
  }
  return path
}

test('九个旅行落点均在对应分区内且可从农场步行抵达',()=>{
  assert.equal(Object.keys(areas).length,9)
  for(const [area,[,x,z]] of Object.entries(areas)){
    assert.equal(areaAt(x,z),area)
    assert.ok(nav.free(x,z))
    checkRoute({x:0,z:1.91},{x,z})
  }
})

test('自动行走绕过喷泉，点击障碍物时改走附近空地',()=>{
  assert.equal(nav.free(0,-17),false)
  const from={x:-4,z:-17}
  assert.ok(checkRoute(from,{x:4,z:-17}).length>1)
  const p=nav.route(from,{x:0,z:-17}).at(-1)
  assert.ok(nav.free(p.x,p.z))
  assert.ok(Math.hypot(p.x,p.z+17)<2)
})

test('三座桥都能直行，偏离桥面的跨岸路线绕行，海面只有栈桥可通行',()=>{
  for(const z of bridges)checkRoute({x:5,z},{x:13,z})
  assert.equal(nav.free(8,9),false)
  assert.ok(checkRoute({x:5,z:9},{x:16,z:9}).length>1)
  assert.equal(nav.free(18,25),false)
  assert.equal(nav.free(21,28),false)
  checkRoute({x:21,z:20},{x:21,z:27})
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,plots,weather,ripe,nextDay,farmAction,buy,sell,wish,gift,progress,goals} from '../src/game.js'

test('拒绝非正整数交易和提前采收',()=>{
  const s=newGame()
  s.bag.carrot=2
  const before=structuredClone(s)
  for(const n of [0,-1,.5]){
    assert.equal(buy(s,'carrot',n),false)
    assert.equal(sell(s,'carrot',n),false)
  }
  for(const i of [3,7]) assert.ok(farmAction(s,i,'harvest').error)
  assert.deepEqual(s,before)
})

test('开局资源与地块一一对应，新游戏之间不共享存档',()=>{
  const s=newGame()
  assert.deepEqual([s.day,s.time,s.coins,s.energy,s.friendship,s.goal],[1,480,168,100,0,0])
  assert.deepEqual(s.seeds,{carrot:8,tomato:5,pumpkin:3})
  assert.deepEqual(s.decor,{planter:1,bench:0,lamp:0})
  assert.ok(Object.values(s.bag).every(n=>n===0))
  assert.equal(plots.length,24)
  assert.equal(s.fields.length,plots.length)
  assert.equal(s.fields.filter(ripe).length,13)
  assert.equal(s.fields.filter(p=>!p.tilled).length,1)
  const other=newGame()
  farmAction(other,0,'hand')
  assert.deepEqual(s,newGame())
})

for(const [seed,days] of [['carrot',2],['tomato',3],['pumpkin',4]]) {
  test(seed+' 用手依次翻土、播种、浇水，生长满 '+days+' 天后才收获',()=>{
    const s=newGame(), initial=s.seeds[seed]
    const i=s.fields.findIndex(p=>!p.tilled), p=s.fields[i]
    const use=()=>farmAction(s,i,'hand',seed)
    assert.equal(use().action,'hoe')
    assert.equal(s.energy,97)
    assert.equal(use().action,'sow')
    assert.equal(s.energy,96)
    assert.equal(s.seeds[seed],initial-1)
    for(let day=0;day<days;day++) {
      assert.equal(ripe(p),false)
      assert.equal(p.age,day)
      if(!p.wet) {
        const energy=s.energy
        assert.equal(use().action,'water')
        assert.equal(s.energy,energy-2)
      }
      assert.ok(p.wet)
      assert.ok(use().error)
      nextDay(s)
    }
    assert.ok(ripe(p))
    assert.deepEqual(use(),{action:'harvest',item:seed,bonus:0})
    assert.equal(s.bag[seed],1)
    assert.equal(s.energy,99)
    assert.deepEqual([p.crop,p.age,p.tilled],[null,0,true])
  })
}

test('结算前一天的湿土后才降雨，雨中翻土也会自动浇水',()=>{
  const s=newGame()
  const [dry,wet,mature]=s.fields
  Object.assign(dry,{age:0,wet:false})
  Object.assign(wet,{age:0,wet:true})
  mature.wet=true
  nextDay(s)
  assert.deepEqual([dry.age,wet.age,mature.age],[0,1,2])
  assert.equal(wet.wet,false)
  nextDay(s)
  assert.equal(weather(s.day),'雨')
  assert.equal(dry.age,0)
  assert.ok(s.fields.every(p=>p.wet===p.tilled))
  const i=s.fields.findIndex(p=>!p.tilled)
  assert.equal(farmAction(s,i,'hoe').action,'hoe')
  assert.equal(s.fields[i].wet,true)
  nextDay(s)
  assert.equal(weather(s.day),'晴')
  assert.deepEqual([dry.age,wet.age,mature.age],[1,2,2])
  assert.ok(s.fields.every(p=>!p.wet))
})

test('不符合耕种条件或体力不足时不扣资源，体力刚好时可以完成操作',()=>{
  const s=newGame()
  const i=s.fields.findIndex(p=>!p.tilled)
  function blocked(tool) {
    const before=structuredClone(s)
    assert.ok(farmAction(s,i,tool,'carrot').error)
    assert.deepEqual(s,before)
  }
  blocked('sow')
  blocked('water')
  s.energy=2
  blocked('hoe')
  s.energy=5
  farmAction(s,i,'hoe')
  blocked('hoe')
  s.seeds.carrot=0
  blocked('sow')
  s.seeds.carrot=1
  farmAction(s,i,'sow','carrot')
  blocked('sow')
  blocked('water')
  s.energy=2
  farmAction(s,i,'water')
  assert.equal(s.energy,0)
  blocked('water')
  nextDay(s)
  assert.equal(s.energy,100)
  assert.equal(s.time,360)
})

test('买入种子和家具扣除准确金额，卖出果蔬与鱼，余额和库存不足时拒绝',()=>{
  const s=newGame()
  s.coins=55
  assert.equal(buy(s,'lamp'),false)
  assert.equal(buy(s,'carrot',2),true)
  assert.equal(buy(s,'planter'),true)
  assert.deepEqual([s.coins,s.seeds.carrot,s.decor.planter,s.decor.lamp],[0,10,2,0])
  s.bag.tomato=2
  s.bag.perch=1
  assert.equal(sell(s,'tomato',3),false)
  assert.equal(sell(s,'tomato',2),0)
  assert.equal(sell(s,'perch'),0)
  assert.equal(sell(s,'perch'),false)
  assert.deepEqual([s.bag.tomato,s.bag.perch,s.coins,s.counts.sell],[0,0,92,3])
})

test('心愿轮换，每天仅能送一次，次日保留好感并重置互动次数',()=>{
  const s=newGame()
  assert.deepEqual([1,2,3,4].map(wish),['carrot','tomato','pumpkin','carrot'])
  s.bag.tomato=1
  assert.equal(gift(s),false)
  s.bag.carrot=2
  s.talked=true
  assert.deepEqual(gift(s),{seed:'tomato',bonus:0})
  assert.equal(gift(s),false)
  assert.deepEqual([s.bag.carrot,s.friendship,s.seeds.tomato],[1,3,8])
  nextDay(s)
  assert.deepEqual([s.talked,s.gifted],[false,false])
  assert.deepEqual(gift(s),{seed:'pumpkin',bonus:0})
  assert.deepEqual([s.bag.tomato,s.friendship,s.seeds.pumpkin],[0,6,6])
})

test('提前完成的目标依序累积发奖，通关后不会重复结算',()=>{
  const s=newGame()
  for(const key of ['gift','place','catch','sell']) assert.equal(progress(s,key),0)
  assert.equal(progress(s,'sow',3),0)
  assert.equal(progress(s,'harvest',2),0)
  assert.equal(farmAction(s,0,'hand').bonus,50)
  assert.equal(progress(s,'water',3),190)
  assert.equal(s.goal,goals.length)
  assert.equal(progress(s,'water'),0)
  assert.equal(s.coins,168+240)
})

test('JSON 读档保留当天互动、家具、作物与任务，读档后仍能继续结算',()=>{
  const s=newGame()
  farmAction(s,0,'hand')
  gift(s)
  farmAction(s,0,'sow','tomato')
  farmAction(s,0,'water')
  s.decor.planter--
  s.placed.push({id:'planter',x:3,z:5})
  const restored=JSON.parse(JSON.stringify(s))
  assert.deepEqual(restored,s)
  assert.equal(gift(restored),false)
  nextDay(restored)
  assert.equal(restored.fields[0].age,1)
  assert.equal(restored.counts.harvest,1)
  assert.equal(s.fields[0].age,0)
})

// The same coordinates drive the map, travel and the 3D scene.
export const areas={
  camp:['星眠营地',-21,-16.3,'星砂 · 观星','stardust'],
  square:['铃兰广场',0,-14.1,'委托 · 烘焙 · 工坊','fountain'],
  orchard:['蜜橘园',21,-16.3,'摘橘 · 榨汁','orange'],
  woods:['松露森林',-21,-.4,'蘑菇 · 木材','mushroom'],
  farm:['晴芽农场',0,1.91,'种植 · 商店 · 休息','home'],
  quarry:['蓝晶矿谷',21,-.6,'采矿 · 寻宝','crystal'],
  ranch:['云朵牧场',-21,16.1,'牛奶 · 鸡蛋','milk'],
  shore:['贝壳海滩',0,18.8,'拾贝 · 海钓','shell'],
  port:['灯塔码头',21,18.6,'栈桥 · 海钓','tower']
}
export const bridges=[-17.8,-1.18,15.4]
export const bank=z=>6.94+.43*Math.sin(z*.65)+.32*Math.cos(z*.96)
export const farBank=z=>10.42+.57*Math.sin(.59*z+.32)
export const onBridge=(x,z)=>x>5.96&&x<11.58&&bridges.some(b=>Math.abs(z-b)<1.14)
export const onPier=(x,z)=>Math.abs(x-21)<1.45&&z>=21&&z<=27.5
export function areaAt(x,z){
  const row=z< -9?0:z>9?2:1
  return Object.keys(areas)[row*3+(x< -10.5?0:x>8.65?2:1)]
}

export const goods={
  mushroom:{name:'松露菇',sell:12,from:'松露森林'},
  wood:{name:'香樟木',sell:9,from:'松露森林'},
  stardust:{name:'星砂',sell:32,from:'星眠营地'},
  orange:{name:'蜜橘',sell:10,from:'蜜橘园'},
  crystal:{name:'蓝晶石',sell:24,from:'蓝晶矿谷'},
  milk:{name:'鲜牛奶',sell:17,from:'云朵牧场'},
  egg:{name:'鸡蛋',sell:11,from:'云朵牧场'},
  shell:{name:'彩贝',sell:14,from:'南部海岸'},
  clown:{name:'小丑鱼',sell:28,from:'海钓'},
  tang:{name:'蓝吊鱼',sell:42,from:'海钓'},
  ray:{name:'星点鳐',sell:70,from:'海钓'}
}
export const dishes={
  juice:{name:'蜜橘汽水',needs:{orange:2},energy:20},
  pie:{name:'森林蔬菜派',needs:{carrot:1,mushroom:1},energy:32},
  pudding:{name:'牧场布丁',needs:{milk:1,egg:1},energy:40},
  soup:{name:'奶油南瓜汤',needs:{pumpkin:1,milk:1},energy:52}
}
export const handmade={
  starLamp:{name:'星月落地灯',needs:{crystal:2,stardust:1,wood:1}},
  shellSeat:{name:'珍珠贝贝椅',needs:{shell:3,wood:1}},
  mushroomTable:{name:'蘑菇茶桌',needs:{mushroom:2,wood:2}}
}
export const contacts={
  fox:['栗米','把两颗蜜橘送去风车，就能换一杯冒泡的汽水。','昨晚在帐篷边等到了一颗流星。那一刻，我想起了你的小院。','orange'],
  bear:['麦团','我把委托放在喷泉旁了。缺材料就来找我问路。','我在试做一种星星形状的面包。今天又烤成了小熊掌！','mushroom'],
  cat:['泡芙','蓝吊鱼最爱绕着栈桥游。站在桥头，听见水声再收竿。','海浪会把漂亮的贝壳送给早起的人。','shell']
}
export const labels={
  camp:'观星台',bakery:'麦香烘焙坊',workshop:'风铃工坊',fountain:'广场委托',mill:'蜜橘榨汁坊',
  mushroomHouse:'蘑菇小屋',mine:'蓝晶矿洞',barn:'牧场谷仓',beach:'海风冰饮摊',lighthouse:'灯塔瞭望台',
  fox:'栗米',bear:'麦团',cat:'泡芙'
}
export const nodes=Object.entries({
  mushroom:[[-25,-3],[-18,1],[-22,5]], wood:[[-15,-5],[-27,4],[-16,6]],
  crystal:[[16,-4],[25,-3],[18,3],[24,5],[28,1],[14,5]],
  stardust:[[-25,-18],[-23,-13],[-16,-21]],orange:[[16,-20],[25,-17],[19,-13],[15,-15],[26,-22]],
  milk:[[-24,16],[-18,17]], egg:[[-20,19],[-26,20]],shell:[[-7,21],[-2,20],[4,21],[14,20],[26,21]]
}).flatMap(([id,positions])=>positions.map(([x,z],i)=>({id,x,z,key:id+i})))

const commissions=[
  ['野餐篮',{carrot:2,orange:1},76], ['矿工的晚餐',{tomato:1,mushroom:2},92],
  ['潮汐风铃',{shell:2,crystal:1},98], ['早安牧场',{milk:1,egg:2},72],
  ['营地夜灯',{wood:2,stardust:1},98], ['果园茶会',{orange:3,egg:1},76],
  ['海边的礼物',{shell:1,wood:1,mushroom:1},69], ['南瓜庆典',{pumpkin:1,milk:1},116],
  ['蓝色星河',{crystal:2,stardust:1},145]
]
export function orders(day){
  return [0,3,6].map(offset=>commissions[(day-1+offset)%commissions.length])
}
export function expand(s){
  if(s.island) return s
  s.island={visited:['farm'],found:[],friends:{fox:0,bear:0,cat:0},done:{},position:{x:0,z:1.91}}
  for(const id of Object.keys({...goods,...dishes})) s.bag[id]=0
  for(const id of Object.keys(handmade)) s.decor[id]=0
  return s
}
export function receive(s,id,n=1){
  s.bag[id]+=n
  if(goods[id]&&!s.island.found.includes(id)) s.island.found.push(id)
}
export function collect(s,{id,key}){
  if(s.island.done[key])return '今天已收过，明天再来吧'
  const cost=id==='crystal'?3:1
  if(s.energy<cost)return '体力不够啦，吃点料理或回家睡一觉'
  s.energy-=cost
  s.island.done[key]=true
  const n=['orange','wood','egg'].includes(id)?2:1
  receive(s,id,n)
  return n
}
export const enough=(s,needs)=>Object.entries(needs).every(([id,n])=>s.bag[id]>=n)
function spend(s,needs){
  for(const [id,n] of Object.entries(needs))s.bag[id]-=n
}
export function make(s,id){
  const recipe=dishes[id]||handmade[id]
  if(!enough(s,recipe.needs))return false
  spend(s,recipe.needs)
  if(handmade[id])s.decor[id]++
  else s.bag[id]++
  return true
}
export function eat(s,id){
  if(!s.bag[id]||s.energy>=100)return 0
  s.bag[id]--
  const n=Math.min(100-s.energy,dishes[id].energy)
  s.energy+=n
  return n
}
export function deliver(s,i){
  const [,needs,reward]=orders(s.day)[i]
  if(s.island.done['order'+i]||!enough(s,needs)) return 0
  spend(s,needs)
  s.island.done['order'+i]=true
  s.coins+=reward
  s.island.delivered=(s.island.delivered||0)+1
  return reward
}
export function meet(s,id,give=false){
  const key=(give?'gift':'chat')+id
  if(s.island.done[key])return false
  const item=contacts[id][3]
  if(give){
    if(!s.bag[item])return false
    s.bag[item]--
    s.coins+=goods[item].sell+15
  }
  s.island.friends[id]+=give?3:1
  s.island.done[key]=true
  return true
}

import * as T from '../vendor/build/three.module.min.js'
import {group,box,ball,cyl,torus,beam,batch,mesh} from './shapes.js'
import {tree,bush,flower} from './plants.js'
import {makeLand} from './land.js'
import {north} from './north.js'
import {south} from './south.js'
import {wild,findModel} from './wild.js'
import {bridges,nodes,areas} from './island.js'
import {navigation} from './routes.js'

const {abs,sin,cos,PI,hypot}=Math
function bridge(){
  const g=group()
  for(let i=-7;i<=7;i++){
    const x=.36*i, h=.09+.21*cos(x*.59)
    box(g,i%2?0xe9a862:0xd79554,x,h-.11,0,.355,.22,2.32,.032).rotation.z=-.12*sin(x*.59)
    for(const s of [-1,1])cyl(g,0x764a32,x,h+.006,.87*s,.026,.026,.017,6)
  }
  for(const z of [-1.08,1.08]){
    box(g,0x96512e,0,-.085,z,5.3,.23,.16)
    for(let j=-2;j<=2;j++){
      const x=j*1.22
      cyl(g,0x93553b,x,.17,z,.094,.123,1.48)
      cyl(g,0xffc46a,x,.913,z,.132,.136,.087)
      for(const y of [.69,.755])cyl(g,0xebc68a,x,y,z,.108,.108,.044)
      if(j===2)break
      for(let k=0;k<5;k++){
        const rope=i=>[x+1.22*i/5,.715-.165*sin(PI*i/5),z]
        beam(g,0xfeda92,rope(k),rope(k+1),.032)
      }
    }
  }
  return batch(g)
}

function ocean(scene){
  const ocean=group(scene)
  box(ocean,0x2ca9db,0,-.448,49,139,.14,53)
  box(ocean,0x58d7df,0,-.399,24.03,139,.07,3.13)
  const surf=group(scene)
  const foam=new T.CircleGeometry(1,9)
  const streak=(color,x,y,z,w,h)=>{
    const m=mesh(surf,foam,color,x,y,z)
    m.scale.set(w,h,1)
    m.rotation.x=-PI/2
  }
  for(let i=0;i<470;i++){
    const x=i*.2-47
    streak(0xd9fff6,x,-.349,23+.14*sin(x*2)+.09*cos(x*3),.21,.12+.05*sin(i))
    if(i%2)streak(0xa8f5ef,x,-.346,23.9+sin(i*67)*.53,.142,.052)
    if(i%3===0)streak(0x85dee8,x,-.36,27+cos(i*1476)*1.45,.24,.043)
  }
  batch(surf)
  surf.children.at(-1).castShadow=false
  return surf
}

export function crafted(id){
  const obj=group()
  if(id==='starLamp'){
    cyl(obj,0x616ab8,0,.09,0,.18,.36,.18)
    cyl(obj,0xffbc4a,0,.82,0,.049,.082,1.64)
    torus(obj,0xffd979,0,1.65,0,.412,.059)
    const star=new T.Shape()
    for(let i=0;i<10;i++){
      const a=i*PI/5,r=i%2?.155:.328
      if(!i)star.moveTo(0,r)
      else star.lineTo(sin(a)*r,cos(a)*r)
    }
    star.closePath()
    mesh(obj,new T.ExtrudeGeometry(star,{depth:.078,bevelThickness:.018,bevelSize:.014,bevelSegments:2}),new T.MeshBasicMaterial({color:0xffef88}),0,1.65,-.04)
  }else if(id==='shellSeat'){
    cyl(obj,0xfbb292,0,.2,0,.56,.44,.38)
    for(let i=-3;i<=3;i++)ball(obj,i%2?0xf98fb1:0xffb5c8,i*.14,.71,-.26,.197,.56-abs(i)*.041,.152).rotation.z=-i*.17
    ball(obj,0xfff0df,0,.434,.024,.589,.14,.483)
    for(const x of [-.504,.504])ball(obj,0xffdcad,x,.59,.11,.118,.122,.341)
  }else {
    cyl(obj,0xffe5ad,0,.32,0,.19,.27,.61)
    ball(obj,0xde5443,0,.615,0,.754,.196,.557)
    for(let i=0;i<8;i++)ball(obj,0xffeed9,.565*cos(i*.785),.745,.386*sin(i*.785),.092,.031,.085)
    ball(obj,0xffeed9,0,.801,0,.149,.026,.139)
  }
  return batch(obj)
}

export function buildIsland(scene,s,shadow,sparkle){
  const blocks=[],targets=[],objects=[],canopies=[]
  const plantCache=new Map()
  function prop(obj,x,z,w=0,d=0){
    obj.position.set(x,0,z)
    scene.add(obj)
    objects.push(obj)
    if(w&&d){
      blocks.push({x,z,w,d})
      shadow(obj,0,0,w*1.55,d*1.57,.035)
    }
    return obj
  }
  function add(id,obj,x,z,w,d){
    prop(obj,x,z,w,d)
    targets.push({kind:'site',id,x,z,obj,w,d,goal:{x,z:z+d/2+.73}})
  }
  function addTree(x,z,k,size){
    if(!plantCache.has(k))plantCache.set(k,batch(tree(k)))
    const m=plantCache.get(k).clone()
    m.rotation.y=3*sin(x*28+z)
    m.scale.setScalar(size)
    prop(m,x,z,.51,.51)
    canopies.push({m,size})
  }
  const farm=makeLand(scene,addTree)
  blocks.push({x:-4.23,z:-4.35,w:4.96,d:3.7},{x:3.41,z:-4.34,w:4.11,d:2.44})
  const pref=bridge()
  for(const z of bridges)prop(pref.clone(),8.66,z)
  const surf=ocean(scene)
  const ctx={add,prop}
  const animate=[north(ctx),south(ctx),wild(ctx)]
  for(const [id,x,z] of [['fox',-18,-16],['bear',2,-15],['cat',19,18]]){
    const obj=prop(findModel(id),x,z)
    shadow(obj,0,0,1.34,.86,.04)
    targets.push({kind:'friend',id,x,z,obj})
  }
  const modelCache={}
  function model(id){
    if(!modelCache[id])modelCache[id]=findModel(id)
    return modelCache[id].clone()
  }
  const emptyTree=findModel('orange',false)
  for(const n of nodes){
    const {id,x,z}=n
    const obj=prop(group(),x,z)
    const item=model(id)
    obj.add(item)
    const star=sparkle(obj)
    star.position.set(.24,id==='orange'?2.68:id==='milk'?1.49:1.06,.15)
    const bare=id==='orange'?emptyTree.clone():null
    if(bare){
      blocks.push({x,z,w:.5,d:.5})
      obj.add(bare)
    }
    shadow(obj,0,0,id==='orange'?2.3:1.3,1.03,.026)
    targets.push({kind:'find',...n,obj,item,star,bare})
  }
  function refresh(){
    for(const q of targets)if(q.kind==='find'){
      const done=!!s.island.done[q.key]
      q.star.visible=!done
      q.removed=done&&!['milk','egg','orange'].includes(q.id)
      q.obj.visible=!q.removed&&!q.obj.userData.culled
      q.item.visible=!done||q.id!=='orange'
      if(q.bare)q.bare.visible=done
    }
  }
  refresh()
  const forests=[
    [-29,-8],[-26,-7],[-23,-8],[-18,-8],[-15,-8],[-12,-6],[-29,-3],[-26,2],[-14,2],[-16,4],[-28,7],
    [-12,-20],[-12,-15],[-26,-21],[-28,-16],[-14,-13],[-8,-9],[-5,-9],[5,-10],[12,-9],[28,-6],
    [28,-19],[28.8,-13],[13,-21],[12,-13],[15,-8],[13,2],[27,2],
    [-27,9],[-12,9],[-9,11],[-5,10],[3,10],[13,9],[17,9],[27,9],[29,16],[-29,14],
    [5,13],[-8,16],[12,13]
  ]
  for(let x=-35;x<=36;x+=2.43)if(x<6||x>11)forests.push([x,-27.9+sin(x)*.73],[x+1,-31+sin(x*3)])
  for(const x of [-32,32])for(let z=-26;z<19;z+=2.5)forests.push([x+sin(z),z])
  forests.forEach(([x,z],i)=>addTree(x,z,x< -10&&z<8?(i%3?3:2):[2,1,0,2,3][i%5],.91+.38*abs(sin(i*3.729))))
  const fringe=group(scene)
  for(let i=-6;i<=6;i++){
    ball(fringe,0x86c39e,i*6,1,-36,7,6+3*cos(i),6)
    for(const x of [-38,38])ball(fringe,0x91c472,x,0,i*5-10,5,3+abs(sin(i))*3,7)
  }
  batch(fringe)
  // Small sets of flowers and ground cover share geometry across the island.
  const flora=[0,1,2].map(i=>batch(flower(i)))
  const small=[batch(bush(0)),batch(bush(1))]
  let seed=4721
  const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  for(const [id,[,cx,cz]] of Object.entries(areas)){
    if(id==='farm')continue
    const bed=group()
    for(let i=0;i<116;i++){
      const x=cx+rand()*20-10,z=cz+rand()*16-8
      if(z>18||Math.abs(x)>31||x>6.38&&x<11.3||Math.abs(x-cx)<1.3||bridges.some(y=>abs(y-z)<1.29))continue
      if(id==='square'&&abs(x)<7&&z< -12||targets.some(p=>hypot(x-p.x,z-p.z)<1.38))continue
      const pool=i%5===0?small:flora
      const plant=pool[Math.floor(rand()*pool.length)].clone()
      plant.position.set(x-cx,0,z-cz)
      plant.scale.setScalar(.69+rand()*.55)
      plant.rotation.y=rand()*PI-1.5
      bed.add(plant)
    }
    const sets=new Map()
    for(const plant of bed.children){
      plant.updateMatrix()
      const {geometry}=plant.children.at(-1)
      if(!sets.has(geometry))sets.set(geometry,[])
      sets.get(geometry).push(plant.matrix)
    }
    const grass=group()
    for(const [geometry,matrices] of sets){
      const inst=new T.InstancedMesh(geometry,flora[0].children.at(-1).material,matrices.length)
      matrices.forEach((m,i)=>inst.setMatrixAt(i,m))
      inst.receiveShadow=true
      grass.add(inst)
    }
    prop(grass,cx,cz)
  }
  const nav=navigation(blocks)
  const actors=targets.filter(q=>q.kind==='friend'||q.kind==='find')
  const buildings=[
    ...targets.filter(q=>q.kind==='site'||q.bare),
    {obj:farm.house,w:5,d:4},{obj:farm.stall,w:4,d:2.5}
  ]
  // Keep the player visible when passing behind a tall landmark.
  function cutaway({obj,w=2.4,d=1.2,id},pos,yaw){
    const dx=obj.position.x-pos.x,dz=obj.position.z-pos.z
    const front=dz*cos(yaw)+dx*sin(yaw)
    const blocked=front>.3&&front<d/2+(id==='lighthouse'?8:id==='fountain'?1:4.7)&&abs(dx*cos(yaw)-dz*sin(yaw))<w/2+.31
    if(blocked===!!obj.userData.faded)return
    obj.userData.faded=blocked
    obj.traverse(m=>{
      if(!m.isMesh||m.material.map)return
      if(blocked){
        m.userData.solid=m.material
        m.material=m.material.clone()
        m.material.transparent=true
        m.material.opacity=.17
      }else if(m.userData.solid){
        m.material.dispose()
        m.material=m.userData.solid
      }
    })
  }
  function tick(t,dusk,pos,yaw,dt) {
    for(const f of animate)f(t,dusk)
    surf.position.z=sin(t*1.42)*.22
    for(const building of buildings)cutaway(building,pos,yaw)
    for(const o of objects) {
      const off=abs(o.position.x-pos.x)>24||abs(o.position.z-pos.z)>22
      if(off!==!!o.userData.culled){o.visible=!off;o.userData.culled=off}
    }
    for(const {m,size} of canopies) {
      if(!m.visible)continue
      const dx=m.position.x-pos.x,dz=m.position.z-pos.z
      const front=dz*cos(yaw)+dx*sin(yaw)
      const hide=front>0&&front<5.6*size&&abs(dx*cos(yaw)-dz*sin(yaw))<1.54*size
      m.scale.y+=((hide?.17:1)*size-m.scale.y)*Math.min(1,10*dt)
    }
    for(const q of actors){
      if(q.obj.userData.culled)continue
      if(q.kind==='friend'){
        const dx=pos.x-q.x,dz=pos.z-q.z
        q.obj.rotation.y=hypot(dx,dz)<3?Math.atan2(dx,dz):.19*sin(t)
        q.obj.position.y=.023*(1+sin(t*3))
      }else {
        if(q.removed)q.obj.visible=false
        q.star.scale.setScalar(1.17+.46*sin(t*3+q.x))
        if(q.id==='milk'||q.id==='egg')q.item.rotation.y=sin(t*.86+q.x)*.45
      }
    }
  }
  function pick(ray){
    let best=null,dist=Infinity
    for(const q of targets){
      if(!q.obj.visible)continue
      const hit=ray.intersectObject(q.obj)[0]
      if(hit&&hit.distance<dist){best=q;dist=hit.distance}
    }
    return best
  }
  return {...farm,nav,targets,refresh,tick,pick}
}

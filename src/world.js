import * as T from '../vendor/build/three.module.min.js'
import {group,box,ball,cyl,mesh,beam,batch} from './shapes.js'
import {home,shop,neighbor,decoration} from './land.js'
import {buildIsland,crafted} from './places.js'
import {bank,farBank,handmade,onBridge,onPier} from './island.js'
import {windowLight} from './houses.js'
import {plots,ripe,weather,crops} from './game.js'
import {crop} from './plants.js'
import {farmer,bunny,chick} from './characters.js'

const {sin,cos,PI,min,max,abs}=Math
const clamp=T.MathUtils.clamp
const outline=new T.MeshBasicMaterial({color:0xfff3a1})
const dark=new T.Color(0x8585c5),light=new T.Color(0xfff3d9)
const sky=new T.Color(0xfffcf1),night=new T.Color(0x7791d7)
function shadeMap() {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d'), fade=ctx.createRadialGradient(64,64,0,64,64,64)
  fade.addColorStop(0,'rgba(46,24,18,0.48)')
  fade.addColorStop(.49,'rgba(56,34,24,0.24)')
  fade.addColorStop(1,'rgba(60,42,16,0)')
  ctx.fillStyle=fade
  ctx.fillRect(0,0,128,128)
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})
}
const shade=shadeMap()
const patch=new T.PlaneGeometry(1,1)
function shadow(p,x,z,w,d,y=.012) {
  const m=new T.Mesh(patch,shade)
  m.rotation.x=-PI/2
  m.position.set(x,y,z)
  m.scale.set(w,d,1)
  p.add(m)
  return m
}

function fieldTile(wet,tilled) {
  const g=group()
  if(!tilled) {
    box(g,0x98c549,0,.023,0,1.27,.092,1.27,.046)
    for(let i=0;i<18;i++) {
      const x=.91*Math.random()-.45,z=.91*Math.random()-.45
      ball(g,0xc3e355,x,.11,z,.045,.083,.03).rotation.z=sin(i)*.64
    }
    return batch(g)
  }
  box(g,wet?0x74432e:0xb36738,0,.04,0,1.267,.21,1.267,.105)
  box(g,wet?0x83503a:0xcb8050,0,.093,0,1.194,.142,1.194,.07)
  for(let j=0;j<25;j++){
    const r=.013+Math.random()*.042
    const x=Math.random()*1.09-.545,z=Math.random()*1.09-.545
    ball(g,(wet?[0x633b2b,0xb67854]:[0xb56539,0xe4a66e])[j%2],x,.164,z,r*1.24,r*.57,r*.85)
  }
  return batch(g)
}
function plotCursor(scene) {
  const g=group(scene)
  for(const x of [-1,1]) for(const z of [-1,1]) {
    box(g,outline,.46*x,0,.603*z,.345,.044,.063,.017)
    box(g,outline,.603*x,0,.46*z,.063,.044,.345,.017)
  }
  g.visible=false
  return g
}

function sparkle(scene) {
  const g=group(scene)
  const mat=new T.MeshBasicMaterial({color:0xfffbc2})
  for(const scale of [[.042,.145,.039],[.11,.037,.037]]) {
    const jewel=mesh(g,new T.OctahedronGeometry(),mat)
    jewel.scale.set(...scale)
    jewel.castShadow=false
  }
  return g
}

function springBreeze(scene) {
  const flock=[]
  for(let j=0;j<3;j++){
    const g=group(scene)
    const wings=[-1,1].map(d=>{
      const w=group(g)
      ball(w,0x633b2d,d*.108,0,0,.114,.025,.157)
      ball(w,[0xffde44,0x88ddff,0xff9fae][j],d*.107,.012,0,.096,.023,.132)
      ball(w,0xfff7e1,d*.15,.029,.04,.026)
      return batch(w)
    })
    flock.push({g,wings})
  }
  const petals=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:0xffb8cc}),48)
  const item=new T.Object3D()
  scene.add(petals)
  return t=>{
    flock.forEach(({g,wings},i)=>{
      const a=t*.76+2*i
      g.position.set([-6,5,-1.2][i]+1.14*cos(a),1.42+.39*sin(2.3*a),[-1.37,1.49,4.96][i]+.73*sin(a))
      g.rotation.y=-a
      wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*(.32+.87*sin(17*t+i)))
    })
    for(let i=0;i<petals.count;i++){
      const f=(i*.117+t*.097)%1
      item.position.set((i%2===0?-8:5.45)+4*f+1.12*sin(t+i*8.3),4.1-4*f,(i*7.59%14)-8+sin(t+i))
      item.rotation.set(i+t*2,t*.94+i,i+t*.7)
      const size=.075*min(1,10-10*f)
      item.scale.set(size,size*.24,size*.57)
      item.updateMatrix()
      petals.setMatrixAt(i,item.matrix)
    }
    petals.instanceMatrix.needsUpdate=true
  }
}

export function createWorld(canvas,s) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene()
  scene.background=new T.Color(0xffefbb)
  scene.fog=new T.Fog(0xfff2ca,26,39)
  const camera=new T.PerspectiveCamera(31,1,.5,65)
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
    renderer.setSize(innerWidth,innerHeight,false)
    camera.aspect=innerWidth/innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize',resize)
  const hemi=new T.HemisphereLight(0xfffbf3,0xffcfbd,1.63)
  const sun=new T.DirectionalLight(0xfff3d9,2.06)
  sun.position.set(-8,13,6)
  sun.castShadow=true
  const sh=sun.shadow
  sh.mapSize.set(2048,2048)
  Object.assign(sh.camera,{left:-13,right:13,top:12,bottom:-12,near:.3,far:37})
  sh.normalBias=.026
  sh.bias=-.00022
  const rim=new T.DirectionalLight(0xffedc0,.48)
  rim.position.set(1,4,-6)
  const porch=new T.PointLight(0xffab49,0,5.9)
  porch.position.set(home.x-.43,1.72,home.z+2.84)
  const counter=new T.PointLight(0xffc865,0,5)
  counter.position.set(shop.x,2.08,shop.z+1.86)
  scene.add(hemi,sun,rim,porch,counter)
  const island=buildIsland(scene,s,shadow,sparkle)
  const {house,stall,foam}=island
  scene.add(sun.target)
  const breeze=springBreeze(scene)
  shadow(scene,home.x,home.z,7.5,6.1)
  shadow(scene,shop.x,shop.z,5.65,4.7)
  shadow(scene,home.x,-2.59,6.87,1.19)
  shadow(scene,shop.x,-3.21,5.23,1.07)
  for(const x of [-3.36,3.3]) {
    for(const z of [-.14,3.7,4.34])shadow(scene,x,z,6.5,.41)
  }
  const player=farmer(),rabbit=bunny(),birds=[chick(),chick(),chick()]
  scene.add(player,rabbit,...birds)
  const start=s.island.position
  player.position.set(start.x,0,start.z)
  player.scale.setScalar(1.07)
  rabbit.position.set(neighbor.x,0,neighbor.z)
  rabbit.rotation.y=-.29
  shadow(player,0,0,1.25,.88)
  shadow(rabbit,0,0,1.02,.84)
  birds.forEach(b=>shadow(b,0,0,.7,.5))
  const tiles=[fieldTile(false,false),fieldTile(false,true),fieldTile(true,true)]
  const plants={}
  const beds=plots.map(({x,z})=>{
    const bed=group(scene,x,0,z)
    const star=sparkle(scene)
    return {bed,star}
  })
  function updatePlot(i){
    const p=s.fields[i],entry=beds[i],{bed,star}=entry
    bed.clear()
    const soil=tiles[!p.tilled?0:p.wet?2:1].clone()
    soil.rotation.y=i*PI/2
    bed.add(soil)
    star.visible=ripe(p)
    entry.plant=null
    if(!p.crop) return
    const stage=ripe(p)?3:p.age===0?0:Math.ceil(p.age/crops[p.crop].days*2)
    const key=p.crop+stage
    if(!plants[key]) plants[key]=batch(crop(p.crop,stage))
    const plant=entry.plant=plants[key].clone()
    plant.position.y=.167
    plant.rotation.y=sin(i*36.91)*.38
    bed.add(plant)
    shadow(bed,0,.03,1.08,.86,.174)
    star.position.set(bed.position.x+.33,.95,bed.position.z+.02)
  }
  plots.forEach((_,i)=>updatePlot(i))
  const cursor=plotCursor(scene)
  const decor=group(scene)
  const buildZone=group(scene)
  const grassOverlay=new T.MeshBasicMaterial({color:0xe2ffa0,transparent:true,opacity:.32,depthWrite:false})
  for(const x of [-3.265,3.265]){
    const m=mesh(buildZone,patch,grassOverlay,x,.017,5.855)
    m.rotation.x=-PI/2
    m.scale.set(3.97,1.83,1)
    m.castShadow=false
    for(const z of [4.94,6.77]) {
      for(let i=0;i<12;i++) box(buildZone,outline,x-1.85+i*.337,.028,z,.19,.022,.042)
    }
  }
  const decoModels={}
  const lights=[]
  function updateDecor() {
    decor.clear()
    lights.length=0
    s.placed.forEach(({id,x,z})=>{
      if(!decoModels[id]) decoModels[id]=handmade[id]?crafted(id):decoration(id)
      const piece=decoModels[id].clone()
      piece.position.set(x,0,z)
      if(id==='lamp'||id==='starLamp'){
        const l=new T.PointLight(0xffc65c,0,4)
        l.position.set(0,2,.1)
        lights.push(l)
        piece.add(l)
      }
      shadow(piece,0,0,1.67,.87)
      decor.add(piece)
    })
  }
  updateDecor()
  const mist=new T.MeshBasicMaterial({color:0xfffaf1,transparent:true,opacity:.35,depthWrite:false})
  const smoke=Array.from({length:5},()=>new T.Mesh(new T.SphereGeometry(1,9,6),mist))
  scene.add(...smoke)
  const drops=group(scene)
  for(let i=0;i<560;i++) {
    const x=Math.random()*23-11.5, z=Math.random()*22-11,y=Math.random()*12
    beam(drops,0xb7e8ff,[x,y,z],[x+.036,y+.21,z],.011,3)
  }
  batch(drops)
  drops.children.at(-1).castShadow=false
  const bobber=group(scene)
  ball(bobber,0xee483a,0,.065,0,.101,.083,.103)
  cyl(bobber,0xfff5da,0,.03,0,.109,.1,.066)
  const rod=group(player)
  beam(rod,0x975534,[.19,.48,.19],[.42,1.54,1.22],.034)
  beam(rod,0xe3ba70,[.42,1.54,1.22],[.42,1.71,1.62],.021)
  rod.visible=bobber.visible=false
  const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xfff4d2}))
  line.frustumCulled=false
  line.visible=false
  scene.add(line)
  const particles=[]
  const dropGeo=new T.OctahedronGeometry(.078)
  function burst(x,y,z,color) {
    for(let i=0;i<12;i++){
      const m=mesh(scene,dropGeo,color,x,y,z)
      m.castShadow=false
      const a=i*2.4,v=.47+Math.random()
      particles.push({m,vx:sin(a)*v,vz:cos(a)*v,vy:1.1+Math.random()*1.75,age:0})
    }
  }
  const ray=new T.Raycaster()
  const ground=new T.Plane(new T.Vector3(0,1,0),0)
  function pick(cx,cy) {
    ray.setFromCamera({x:cx/innerWidth*2-1,y:1-cy/innerHeight*2},camera)
    const pt=ray.ray.intersectPlane(ground,new T.Vector3())
    if(!pt) return null
    const {x,z}=pt
    const poi=island.pick(ray)
    if(poi)return poi
    if(ray.intersectObject(rabbit).length) return {kind:'rabbit',...neighbor}
    for(let i=0;i<decor.children.length;i++){
      if(ray.intersectObject(decor.children[i]).length) return {kind:'decor',i,...s.placed[i]}
    }
    if(ray.intersectObject(house).length) return {kind:'home',...home}
    if(ray.intersectObject(stall).length) return {kind:'shop',...shop}
    let index=plots.findIndex(p=>Math.abs(p.x-x)<.64 && Math.abs(p.z-z)<.64)
    for(let i=beds.length-1;i>=0;i--) {
      const plant=beds[i].plant
      if(plant && ray.intersectObject(plant).length){ index=i; break }
    }
    if(index!==-1) return {kind:'field',i:index,...plots[index]}
    if(z>22.6&&!onPier(x,z))return {kind:'sea',x,z}
    if(x>bank(z)-.12&&x<farBank(z)+.12&&!onBridge(x,z))return {kind:'river',x,z}
    return {kind:'ground',x,z}
  }
  const screen=(x,y,z)=>{
    const v=new T.Vector3(x,y,z).project(camera)
    return {x:(.5+.5*v.x)*innerWidth,y:(.5-.5*v.y)*innerHeight}
  }
  const focus=new T.Vector3(start.x,.78,start.z-1.91)
  function center(){focus.set(player.position.x,.78,player.position.z-1.91)}
  let distance=21,zoom=1,yaw=.044,rotation=.044
  function setZoom(n){ zoom=clamp(n,.9,1.65) }
  function orbit(dx){rotation=dx===0 ? .044 : clamp(rotation-dx*.004,-.54,.54)}
  function draw(t,dt,walking,action,target,fishing,tool) {
    const pos=player.position
    const placing=tool==='place'
    buildZone.visible=placing
    const away=clamp((Math.max(abs(pos.x),abs(pos.z))-6)/6,0,1)
    const lead=(1.91+.56*away)/zoom
    const desired=new T.Vector3(pos.x-lead*sin(yaw-.044),.78,pos.z-lead*cos(yaw-.044))
    if(placing) desired.set(camera.aspect<1?pos.x:0,.73,3.89)
    focus.lerp(desired,1-Math.exp(-dt*6))
    distance=T.MathUtils.lerp(distance,placing?21.4:(21.4+1.84*away)/zoom,1-Math.exp(-dt*6))
    const tilt=.634
    yaw=T.MathUtils.lerp(yaw,placing?.044:rotation,1-Math.exp(-dt*11))
    camera.position.set(focus.x+distance*sin(yaw)*cos(tilt),focus.y+distance*sin(tilt),focus.z+distance*cos(yaw)*cos(tilt))
    camera.lookAt(focus)
    const rain=weather(s.day)==='雨'
    const dayLight=clamp((1190-s.time)/170,0,1)
    const dusk=1-dayLight
    island.tick(t,dusk,pos,yaw,dt)
    windowLight(1.65*dusk)
    porch.intensity=9*dusk
    counter.intensity=6*dusk
    rim.intensity=.2+.28*dayLight
    sun.target.position.set(focus.x,0,focus.z)
    sun.position.set(focus.x+clamp((s.time-780)/37.5,-9,10),13,focus.z+6)
    sun.color.copy(dark).lerp(light,dayLight)
    sun.intensity=.29+1.96*dayLight*(rain?.34:1)
    hemi.color.copy(night).lerp(sky,dayLight)
    hemi.intensity=1.24+.44*dayLight+(rain?.21:0)
    lights.forEach(l=>l.intensity=dusk*4)
    drops.visible=rain
    drops.position.set(pos.x,-(t*7%4),pos.z)
    player.position.y=absPlot(pos.x,pos.z)?.17:0
    if(onPier(pos.x,pos.z))player.position.y=.15
    if(onBridge(pos.x,pos.z)) player.position.y=.09+.21*cos((pos.x-8.66)*.59)
    const fenceDist=abs(pos.x)>1.05&&abs(pos.x)<6.34?abs(pos.z-4.34):4
    const railDist=pos.z>0&&pos.z<4.5?abs(pos.x+6.18):4
    player.position.y+=max(0,1-(min(railDist,fenceDist)/.72)**2)*.9
    player.userData.animate(t,walking,action,tool)
    rabbit.userData.animate(t,0,0)
    birds.forEach((b,i)=>{
      const phase=.64*t+i*3.5
      const x=[-2.94,-3.51,-2.19][i]+.49*sin(phase)
      b.position.set(x,0,[5.63,5.37,5.56][i]+sin(phase*1.4)*.35)
      b.rotation.y=cos(phase)*1.36
      b.userData.animate(t,Math.abs(cos(phase)),max(0,sin(phase*2.6))**7)
    })
    smoke.forEach((m,i)=>{
      const f=(t*.23+i*.2)%1
      m.position.set(home.x-1.77+f*.62+sin(f*8)*.14,4.57+f*2.23,home.z-.06)
      m.scale.setScalar(.06+.24*sin(PI*f))
    })
    foam.position.z=sin(.95*t)*.19
    breeze(t)
    beds.forEach(({star},i)=>{
      if(star.visible) {
        const a=sin(t*3.4+i*1.31)
        star.scale.setScalar(max(0,a))
        star.position.y=.96+.09*a
        star.rotation.z=a*.21
      }
    })
    cursor.visible=placing?!!target?.valid:target?.kind==='field'
    if(cursor.visible) cursor.position.set(target.x,placing?.062:.207,target.z)
    line.visible=bobber.visible=rod.visible=!!fishing
    if(fishing) {
      bobber.position.set(pos.x+2.01*sin(player.rotation.y),-.34+.045*sin(5*t)-(fishing==='bite'?.047:0),pos.z+2.01*cos(player.rotation.y))
      const v=rod.localToWorld(new T.Vector3(.42,1.71,1.62))
      const b=bobber.position
      const attr=line.geometry.attributes.position
      attr.setXYZ(0,v.x,v.y,v.z)
      attr.setXYZ(1,b.x,b.y,b.z)
      attr.needsUpdate=true
    }
    for(let i=particles.length-1;i>=0;i--) {
      const p=particles[i]
      p.age+=dt
      p.m.position.x+=p.vx*dt
      p.m.position.z+=p.vz*dt
      p.m.position.y+=p.vy*dt
      p.vy-=7*dt
      p.m.scale.setScalar(max(0,1-p.age*1.38))
      if(p.age>.74){scene.remove(p.m);particles.splice(i,1)}
    }
    renderer.render(scene,camera)
  }
  function absPlot(x,z) {
    return Math.abs(x)>.76&&Math.abs(x)<5.88&&z>-.14&&z<3.7
  }
  return {player,island,center,pick,draw,screen,updatePlot,updateDecor,burst,setZoom,orbit,get yaw(){return yaw},get zoom(){return zoom}}
}

import * as T from '../vendor/build/three.module.min.js'
import {group,box,ball,cyl,beam,mesh,cone,batch} from './shapes.js'
import {flower,bush} from './plants.js'
import {cottage,market} from './houses.js'
import {bank,farBank,bridges} from './island.js'
import {plots} from './game.js'

const {sin,cos,PI}=Math
let seed=18352
const random=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296)
const range=(a,b)=>a+(b-a)*random()
const pick=choices=>choices[Math.floor(random()*choices.length)]
export const home={x:-4.23,z:-4.35}
export const shop={x:3.41,z:-4.34}
export const neighbor={x:1.95,z:-1.98}

function place(parent,item,x,z,size=1,rotation=0,y=0) {
  item.position.set(x,y,z)
  item.rotation.y=rotation
  item.scale.setScalar(size)
  parent.add(item)
  return item
}

function grassMap() {
  const canvas=document.createElement('canvas')
  canvas.width=4096
  canvas.height=3072
  const ctx=canvas.getContext('2d')
  ctx.scale(4096/96,3072/72)
  ctx.translate(48,48)
  ctx.fillStyle='#a9d962'
  ctx.fillRect(-48,-48,96,72)
  function oval(x,z,w,h,color,angle=0) {
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.ellipse(x,z,w,h,angle,0,2*PI)
    ctx.fill()
  }
  for(const [x,z,r,c] of [[-21,-1,16,'#65b56a'],[21,0,13,'#c3b187'],[21,-20,14,'#e5dc6d'],[-21,-19,13,'#78b99e'],[-21,14,12,'#c0de76']]){
    const tint=ctx.createRadialGradient(x,z,r*.52,x,z,r)
    tint.addColorStop(0,c)
    tint.addColorStop(1,c+'00')
    oval(x,z,r,r,tint)
  }
  for(let i=0;i<21500;i++) {
    const s=range(.06,.75)
    oval(range(-37,37),range(-32,25),s,s*.78,pick(['#d9ec6730','#6cb4511c','#72c76728','#e8ef881e']),random())
  }
  function paths(width,col,rough) {
    for(let i=-28;i<28;i+=.08) {
      const jitter=range(-rough,rough)
      const r=(.95+jitter+.06*cos(i*3))*width
      const x=i>4? .7*sin(i*.64-2.56) : i< -2 ? .4*sin((i+2)*.8):0
      if(i>=-21&&i<19)for(const xx of [-21,0,21])oval(xx+x,i,r,r,col)
      for(const z of bridges)oval(i,z+sin(i*1.36)*(Math.abs(i)<11?.1:.35),r*1.15,r*.88,col)
    }
    for(const [x,z,w,h] of [[-4.3,-2.08,2.03,1.31],[3.55,-2.93,2.46,1.66],[0,-1.18,1.58,1.51],[6.3,-1.18,1.45,1.16]]) {
      oval(x,z,w*width,h*width,col)
    }
  }
  paths(1.17,'#c3ce68',.12)
  paths(1.09,'#d3cf6e',.12)
  paths(1.02,'#eac277',.1)
  paths(.92,'#f4d18a',.11)
  for(const [z,color] of [[18.9,'#ded784'],[19.17,'#ffdf9f'],[19.58,'#ffe5ad'],[22.19,'#f3cd93']]){
    ctx.fillStyle=color
    for(let x=-48;x<48;x+=.1){
      const start=z+.31*sin(x*1.5)+.22*cos(x*.92)
      ctx.fillRect(x,start,.13,7)
      oval(x,start,.58,.39+random()*.14,color)
    }
  }
  for(let i=0;i<105000;i++) {
    const x=range(-37,37), z=range(-33,24), s=range(.019,.093)
    oval(x,z,s,s*range(.35,.83),pick(['#ffefa957','#f1ffb24d','#a97e3b20','#4ba45914']),range(-.75,.75))
  }
  for (const {x,z} of plots) {
    ctx.fillStyle='#a67a41'
    ctx.beginPath()
    ctx.roundRect(x-.635,z-.635,1.27,1.27,.14)
    ctx.fill()
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=8
  return texture
}

function groundStrip(scene,l,r,y1,y2,mat,uv=false) {
  const geo=new T.BufferGeometry(), v=[],u=[],idx=[]
  for(let i=0;i<=515;i++) {
    const z=i/515*64.6-42, a=l(z), b=r(z), j=i*2
    v.push(a,y1,z,b,y2,z)
    u.push((a+48)/96,(24-z)/72,(b+48)/96,(24-z)/72)
    if(i<515) idx.push(j,j+2,j+1,j+2,j+3,j+1)
  }
  geo.setIndex(idx)
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  geo.computeVertexNormals()
  const strip=mesh(scene,geo,mat)
  strip.castShadow=false
  if(!uv) strip.material.side=T.DoubleSide
  return strip
}

function river(scene) {
  const grass=new T.MeshStandardMaterial({map:grassMap(),roughness:1})
  grass.map.wrapS=T.MirroredRepeatWrapping
  groundStrip(scene,()=>-68,bank,0,0,grass,true)
  groundStrip(scene,farBank,()=>68,0,0,grass,true)
  for(const [x,w] of [[-30,74],[39,57]])box(scene,0xe9bd81,x,-.257,22.514,w,.51,.162)
  for(const side of [1,-1]) {
    const edge=side===1?bank:farBank
    const rim=z=>edge(z)+.07*side
    const bottom=z=>edge(z)+.12*side
    groundStrip(scene,edge,rim,0,-.14,0x82b542)
    groundStrip(scene,rim,bottom,-.14,-.59,0xbe8854)
    groundStrip(scene,bottom,z=>bottom(z)+side*(.13+sin(z*7)*.05),-.345,-.345,0xb1f6d3)
    groundStrip(scene,z=>bottom(z)+side*.06,z=>bottom(z)+side*(.46+.07*sin(z*4)),-.35,-.35,0x64dace)
  }
  groundStrip(scene,bank,farBank,-.36,-.36,0x3dc4d6)
  const waterPlants=group(scene)
  for(const [x,z] of [[8.51,-3.09],[9.83,1.88],[7.93,2.58],[9,-6.3]]) {
    for(let i=0;i<3;i++) {
      const pad=mesh(waterPlants,new T.CylinderGeometry(.185,.157,.03,14,1,false,i*2,5.86),
        [0x62bb63,0x8bd449,0xaade64][i],x+.317*cos(2.1*i),-.315,z+.297*sin(2.1*i))
      pad.scale.setScalar(1.24-i*.19)
    }
    for(let i=0;i<8;i++) {
      const a=i*PI/4
      ball(waterPlants,i%2?0xff9bba:0xffdae0,x+.075*cos(a),-.258,z+.075*sin(a),.118,.055,.049).rotation.set(0,-a,.37,'YXZ')
    }
    ball(waterPlants,0xffce45,x,-.213,z,.072)
  }
  for(const z of [-2.93,.53,3.04,4.17,6.2,-4.5,-13.2,12.41,18.2,-20.63]) {
    for(let i=0;i<7;i++){
      const zz=z+i*.088, x=bank(zz)+.085
      cone(waterPlants,i%2?0x86be44:0xbada52,x,-.053,zz,.06,.54+.25*sin(i),5).rotation.z=-.44*sin(i*4)
      if(i%4===0) {
        cyl(waterPlants,0x728c2e,x,.068,zz,.016,.019,.69)
        ball(waterPlants,0xad5e2c,x,.46,zz,.048,.141,.048)
      }
    }
  }
  batch(waterPlants)
  const foam=group(scene)
  const ripple=new T.CircleGeometry(1,9)
  for(let i=0;i<326;i++) {
    const z=range(-28,22),x=range(bank(z)+.31,farBank(z)-.32)
    const m=mesh(foam,ripple,pick([0x90eeea,0x66dbdf,0xc0ffff]),x,-.346,z)
    m.rotation.x=-PI/2
    m.scale.set(range(.05,.26),range(.014,.045),1)
    m.castShadow=false
  }
  batch(foam)
  foam.children.at(-1).castShadow=false
  return foam
}

function fence(p,x,z,n,step,rot=0) {
  const f=group(p,x,0,z)
  f.rotation.y=rot
  for(let i=0;i<=n;i++) {
    const xx=step*i, h=range(.73,.84)
    box(f,0xbf7745,xx,h/2,0,.19,h,.19,.035)
    box(f,0xe9a462,xx,h,0,.224,.102,.224,.042)
    for(const y of [.26,.55]){
      if(i<n) box(f,0xdd9650,xx+step/2,y,-.06,step,.135,.108,.026)
      ball(f,0x805336,xx,y,.093,.028,.028,.016)
    }
  }
}
function mailbox(p,x,z) {
  const m=group(p,x,0,z)
  box(m,0x985c3b,0,.5,0,.133,1,.14,.022)
  box(m,0xc67a44,0,.78,0,.59,.1,.54,.02)
  box(m,0xb83830,0,1.03,0,.5,.42,.56,.12)
  box(m,0xf4624d,0,1.03,.263,.465,.376,.067,.033)
  box(m,0x652d32,0,1.08,.30,.302,.065,.015,.007)
  box(m,0xf2ac4e,.289,1.25,0,.043,.49,.048)
  box(m,0xfdebba,.392,1.45,0,.187,.115,.042)
  ball(m,0xffcb5f,0,.96,.309,.048)
}

const rockGeo=new T.DodecahedronGeometry(1,0)
function pebble(p,x,z,r,y=-.025,colors=[0x9d9e89,0xada99a,0xc9bea2]){
  const rock=mesh(p,rockGeo,pick(colors),x,y,z)
  rock.scale.set(r,r*range(.51,.86),r*range(.65,1.04))
  rock.rotation.set(random()*.41,random()*PI,random()*.28)
}
function mushroom(p,x,z,r) {
  cyl(p,0xffefd0,x,.36*r,z,r*.14,r*.21,.68*r,8)
  ball(p,0xf8603c,x,.676*r,z,.46*r,.34*r,.46*r)
  for(let i=0;i<5;i++) ball(p,0xffecd6,x+.31*r*cos(i*1.26),.9*r,z+.31*r*sin(i*1.26),.069*r)
}

function detail(scene) {
  const edging=group(scene)
  fence(edging,-6.14,4.34,4,1.22)
  fence(edging,1.27,4.34,4,1.18)
  fence(edging,-6.18,.13,3,1.4,-PI/2)
  fence(edging,-12,-2.7,4,1.29)
  fence(edging,-7.6,-7.21,5,1.25)
  fence(edging,1.08,-6.8,5,1.2)
  mailbox(edging,-1.67,-2.31)
  for (let i=0;i<13;i++) {
    const z=range(-1.89,-.53), x=range(-6.3,5.2)
    const stone=mesh(edging,rockGeo,pick([0xffdf9a,0xeab876,0xf9d69b]),x,.003,z)
    stone.scale.set(.09+random()*.15,.018,.07+random()*.06)
    stone.rotation.y=range(-.4,.4)
  }
  for(const [x,z,r] of [[-6.98,.64,.51],[-6.54,.89,.31],[-5.16,4.78,.54],[4.98,4.81,.36],[5.36,4.66,.57],[5.89,-3.11,.42],[-1.66,-2.93,.38]]) mushroom(edging,x,z,r)
  for(let i=0;i<87;i++) {
    const z=range(-10,10)
    const x=(i%2===0)?bank(z)-range(-.35,.21):farBank(z)+range(-.25,.25)
    pebble(edging,x,z,range(.11,.44),range(-.31,-.09))
  }
  const small=group(scene)
  for(let i=0;i<1700;i++){
    const x=range(-12,12),z=range(-10,9)
    if(x>bank(z) && x<farBank(z)) continue
    const path=Math.abs(x)<.9 || Math.abs(z+1.18)<.78
    if((Math.abs(x)<5.94 && z>-.17 && z<3.75)|| (path && random()<.89)) continue
    if(path || random()<.15){
      pebble(small,x,z,range(.047,.119),-.017,path?[0xcb9954,0xffe499,0xe6ae63]:[0x9bb656,0xd9ce8a])
    } else {
      const r=range(.06,.165)
      for(let k=-1;k<=1;k++) {
        const grass=cone(small,pick([0x8bc944,0xbfe85b,0x6eb547,0xd1ec61]),x+k*r*.38,.33*r,z+range(-.055,.055),r*.228,r*range(.88,1.53),4)
        grass.rotation.z=-k*.48
      }
    }
  }
  batch(small)
  small.children.at(-1).castShadow=false
  batch(edging)
}

function grove(scene,addTree) {
  const woods=group(scene)
  const trees=[[-8.28,-3.24,1,1.17],[-8.61,.7,0,.99],[-8.27,5.78,2,1.05],[-5.7,7.82,1,1.02],
    [6.09,8.46,0,1.24],[11.8,2.7,1,1.17],[11.76,-2.23,0,1.2],[10.83,-5.81,3,1.18],
    [-1.68,-6.41,0,.93],[.99,-7.54,3,1.14],[5.94,-6.33,1,1.12]]
  for(const [x,z,k,size] of trees) addTree(x,z,k,size)
  const bushes=[[-7.04,-1.98],[-7.29,1.38],[-6.9,3.82],[-6.04,4.95],[-5.57,5.27],[5.98,5.1],[5.35,5.42],[5.86,-4.1],[6.26,-5.11],[-1.32,-4.02],[-1.19,-5.08],[1.14,-5.17],[-7.89,-.34],[11.51,-.42],[11.34,1.38],[-3.58,7.81],[3.73,7.62]]
  for(let i=0;i<22;i++) bushes.push([range(-11,6.36),range(-9,-7)])
  for(const [x,z] of bushes) if(Math.abs(x)>1.3&&Math.abs(z+1.18)>.89) place(woods,bush(pick([0,1,1])),x,z,range(.88,1.32),random()*PI)
  const flowers=group(scene)
  for(const [x,z,n] of [[-6.14,-1.87,11],[-1.95,-2.34,9],[-.96,-3.33,6],[.93,-3.27,8],
    [5.99,-2.27,9],[-6.62,.12,10],[-6.85,2.77,13],[-4.37,4.69,9],[-2,4.7,7],[2.02,4.81,8],
    [5.86,4.7,8],[6.48,.22,6],[6.39,2.91,8],[-3.22,6.98,13],[3.63,6.67,13],[-9.04,2.94,12],[11.69,.11,8],[-8,-1.86,8],[5.02,6.44,9]]) {
    const type=pick([0,1,2])
    for(let j=0;j<n;j++) place(flowers,flower(j%3===0?type:pick([0,0,1,2])),x+range(-.59,.59),z+range(-.41,.39),range(.58,1.18),range(-1.18,1.18))
  }
  batch(woods)
  batch(flowers)
}
export function makeLand(scene,addTree) {
  const foam=river(scene)
  detail(scene)
  grove(scene,addTree)
  const house=place(scene,batch(cottage()),home.x,home.z,1,.09)
  const stall=place(scene,batch(market()),shop.x,shop.z,1,-.145)
  return {house,stall,foam}
}

export function decoration(id) {
  const obj=group()
  if(id==='bench') {
    for(const x of [-.59,.59]) {
      for(const z of [-.21,.21]) box(obj,0x76412a,x,.227,z,.105,.44,.11,.022)
      box(obj,0x713921,x,.73,-.24,.099,.62,.097,.018)
    }
    for(let i=0;i<3;i++) box(obj,0xc77736,0,.46,(i-1)*.2,1.61,.11,.18,.032)
    for(let i=0;i<2;i++) box(obj,0xe09b51,0,.72+i*.209,-.18,1.61,.18,.083,.026)
  } else if(id==='lamp') {
    cyl(obj,0x435947,0,1,0,.056,.07,2)
    cyl(obj,0x495344,0,.13,0,.126,.204,.26)
    cyl(obj,0x4d5b50,0,1.69,0,.264,.126,.131,6)
    cyl(obj,0xffce55,0,1.974,0,.24,.167,.435,6)
    for(let i=0;i<6;i++) {
      const a=i*PI/3
      beam(obj,0x465247,[.171*sin(a),1.75,.171*cos(a)],[.24*sin(a),2.19,.24*cos(a)],.024)
    }
    cone(obj,0x375449,0,2.32,0,.364,.286,6)
    ball(obj,0xffba3a,0,2.47,0,.067)
  } else {
    box(obj,0x934932,0,.21,0,1.18,.38,.53,.052)
    box(obj,0xd67942,0,.38,0,1.25,.111,.586,.046)
    box(obj,0x583426,0,.435,0,1.09,.025,.449)
    for(let i=0;i<10;i++) place(obj,flower(i%3),range(-.49,.49),range(-.18,.18),range(.86,1.39),range(-.7,.7),.44)
  }
  return batch(obj)
}

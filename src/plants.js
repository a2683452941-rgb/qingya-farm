import * as T from '../vendor/build/three.module.min.js'
import {group,mesh,ball,cyl,beam} from './shapes.js'

const {sin,cos,PI}=Math
const turn=2*PI
const petal=new T.SphereGeometry(1,6,4)
const bud=new T.SphereGeometry(1,8,5)

function oval(p,c,x,y,z,w,h=w,d=w,geo=petal) {
  const m=mesh(p,geo,c,x,y,z)
  m.scale.set(w,h,d)
  return m
}

// A folded blade with an arched spine, tapered ends and a softly rounded edge.
const blade=new T.SphereGeometry(1,6,5)
const verts=blade.attributes.position
for(let i=0;i<verts.count;i++) {
  const t=(1-verts.getY(i))/2, x=verts.getX(i)
  verts.setXYZ(i,x*(1.1-t*.35),.16*verts.getZ(i)+.58*sin(PI*t)-.25*Math.abs(x),t)
}
blade.computeVertexNormals()
function leaf(p,c,x,y,z,angle,pitch,length,width) {
  const m=mesh(p,blade,c,x,y,z)
  m.scale.set(width,width,length)
  m.rotation.set(-pitch,angle,0,'YXZ')
  return m
}

function daisy(p,c,x,y,z,size) {
  const head=group(p,x,y,z)
  head.scale.setScalar(size)
  head.rotation.x=.57
  for(let i=0;i<5;i++) {
    const a=i*turn/5
    const l=oval(head,c,sin(a)*.57,.05,cos(a)*.57,.34,.20,.51)
    l.rotation.set(-.21,a,0,'YXZ')
  }
  oval(head,0xffad22,0,.21,0,.39,.26,.39)
  return head
}

export function flower(kind=0) {
  const g=group()
  beam(g,0x4f973f,[0,0,0],[.04,.29,0],.016,5)
  leaf(g,0x6db841,.01,.07,0,-1.35,.44,.18,.055)
  leaf(g,0x94cf3f,.02,.13,0,1.4,.45,.15,.05)
  daisy(g,[0xfffbed,0xffe02c,0xff7794][kind],.04,.295,0,.117)
  return g
}

const summer=[0x388854,0x519d45,0x72b743,0x95cb45,0xb0d849]
const spring=[0xd36e90,0xf886a3,0xff9fb2,0xffb4c4,0xffd0d5]
const lime=[0x438f42,0x6eaa38,0x91c53d,0xb4d945,0xd3e759]

export function bush(kind=0) {
  const g=group()
  oval(g,0x459749,0,.23,0,.61,.29,.47,bud)
  for(let i=0;i<6;i++) {
    const a=turn*i/6
    const x=.35*sin(a), z=.27*cos(a), y=.27+.07*sin(4*i)
    oval(g,summer[1+i%3],x,y,z,.31,.28,.26,bud)
    leaf(g,summer[3+i%2],x,y+.18,z,a+.48,.12,.25,.085)
    leaf(g,summer[2+i%2],x,y+.18,z,a-.5,.44,.23,.09)
    if(kind && i%2===0) daisy(g,0xff809c,x*1.33,y+.19,z*1.37,.11).rotation.y=a
  }
  oval(g,0x83c83b,0,.39,0,.37,.32,.34,bud)
  if(kind) daisy(g,0xffcece,-.08,.66,.16,.1)
  return g
}

function shine(p,r) {
  oval(p,0xffdda8,-r*.35,r*.57,r*.76,.14*r,.19*r,.07*r).rotation.x=-.55
}
function apple(p,x,y,z,a) {
  const g=group(p,x,y,z)
  g.rotation.y=a
  oval(g,0xf83936,0,0,0,.192,.187,.192,bud)
  beam(g,0x724123,[0,.15,0],[.04,.29,0],.022,5)
  leaf(g,0xb8de38,.022,.226,0,-1.47,.17,.186,.071)
  shine(g,.19)
}

function trunk(g) {
  const wood=0x965635
  cyl(g,wood,0,1.07,0,.216,.33,2.14,10)
  cyl(g,wood,0,.22,0,.3,.45,.46,10)
  for(let i=0;i<6;i++) {
    const a=turn*i/6, x=sin(a), z=cos(a)
    oval(g,wood,x*.3,.105,z*.3,.145,.15,.35,bud).rotation.set(.44,a,0,'YXZ')
    beam(g,wood,[0,1.12+i%3*.16,0],[x*.94,2.38,z*.94],.137,8)
    oval(g,0x81452d,x*.289,.68+.19*cos(i*5),z*.289,.042,.26,.019).rotation.set(.05,a,-.12,'YXZ')
  }
}

// Each evergreen skirt has a rounded rim with lobes that dip between shoots.
const skirt=new T.LatheGeometry([[0,.1],[.73,.09],[.92,.11],[1,.2],[.94,.32],[.67,.56],[.28,.88],[.09,.99],[0,1]].map(([r,h])=>new T.Vector2(r,h)),36)
const skirtPos=skirt.attributes.position
for(let i=0;i<skirtPos.count;i++) {
  const x=skirtPos.getX(i), z=skirtPos.getZ(i), y=skirtPos.getY(i)
  const wave=cos(9*Math.atan2(x,z))*(1-y)
  skirtPos.setXYZ(i,x*(1+.075*wave),y-.057*wave*Math.hypot(x,z),z*(1+.075*wave))
}
skirt.computeVertexNormals()

export function tree(kind=0) {
  const g=group()
  if(kind===3) {
    cyl(g,0x925934,0,.76,0,.245,.34,1.52,10)
    for(let i=0;i<4;i++) {
      const r=1.47-i*.205
      const m=mesh(g,skirt,[0x247863,0x308954,0x51a647,0x86bd44][i],0,.69+i*.672,0)
      m.scale.set(r,1.68,r)
      m.rotation.y=i*.41
    }
    return g
  }
  trunk(g)
  if(kind===0) g.scale.set(.91,1,.91)
  const colors=[summer,spring,lime][kind]
  const top=kind===2?3.62:3.52
  ball(g,colors[0],0,2.45,0,1.42,1.02,1.35)
  ball(g,colors[3],-.09,top,0,.98,.83,.91)
  for(let tier=0;tier<2;tier++) {
    const count=tier?6:8
    for(let i=0;i<count;i++) {
      const a=turn*i/count+tier*.35+.16*kind, dx=sin(a), dz=cos(a)
      const r=(tier?.68:1.06)+.084*cos(i*5)
      const x=dx*r,z=dz*r,y=(tier?3.13:2.41)+.122*sin(i*7+kind*2)
      const w=.80+.072*sin(i*4)
      ball(g,colors[1+tier+i%2],x,y,z,w,.72+tier*.09,w*.96)
      oval(g,colors[2+tier+i%2],x+.41*dx,y+.347,z+.41*dz,.449,.38,.448,bud)
      const tuft=group(g,x+.57*dx,y+.485,z+.57*dz)
      tuft.rotation.y=a
      leaf(tuft,colors[4],0,0,0,.77,.25,.364,.122)
      leaf(tuft,colors[3],0,0,0,-.79,.42,.307,.108)
      if(kind===0 && (tier===0 || i%3!==1))
        apple(g,x+dx*(w+.043),y-.085+.115*cos(i*4),z+dz*(w+.043),a)
      if(kind===1) {
        const flowers=group(g,x+.726*dx,y+.12,z+.726*dz)
        flowers.rotation.y=a
        daisy(flowers,0xffedf1,.089,0,.046,.164).rotation.x=1.04
        oval(flowers,0xfff1ea,-.138,.121,.06,.074)
      }
    }
  }
  for(let i=0;i<5;i++) {
    const a=i*turn/5
    leaf(g,colors[4],sin(a)*.3,top+.738,cos(a)*.3,a,.064,.42,.141)
  }
  return g
}

function leaves(p,count,height,reach,pitch,offset=0) {
  for(let i=0;i<count;i++) {
    const a=turn*i/count+offset
    leaf(p,summer[1+i%3],0,height,0,a,pitch+.14*sin(i*3.7),reach,.26*reach)
  }
}

const carrotBody=new T.LatheGeometry([[0,-.29],[.084,-.23],[.25,.10],[.273,.275],[.244,.363],[.174,.417],[.074,.429],[0,.414]].map(([r,h])=>new T.Vector2(r,h)),16)
function carrot(p,ripe) {
  mesh(p,carrotBody,ripe?0xff771d:0xffaf36)
  for(const [x,y,z,w] of [[-.1,.157,.24,.076],[.06,.253,.258,.117],[-.115,.333,.23,.065]]) {
    oval(p,0xd95319,x,y,z,w,.017,.023).rotation.y=x*4
  }
  for(let i=0;i<6;i++) {
    const g=group(p,0,.4,0)
    g.rotation.set(.32+.66*(i%2),i*turn/6+.23,0,'YXZ')
    const col=summer[1+i%3]
    cyl(g,col,0,.186,0,.017,.032,.38,6)
    for(let j=0;j<2;j++) {
      for(const side of [-1,1]) {
        oval(g,col,side*(.067-j*.015),.238+j*.127,0,.071,.116,.048,bud).rotation.z=-side*.73
      }
    }
    oval(g,summer[2+i%3],0,.478,0,.075,.14,.045,bud)
  }
}

function tomato(p,ripe) {
  cyl(p,0x995932,.014,.587,-.096,.034,.041,1.174,8)
  beam(p,0x418034,[0,0,0],[-.062,1.04,0],.043,7)
  leaves(p,6,.153,.495,.31)
  leaves(p,5,.58,.456,.27,.56)
  leaves(p,5,1.02,.316,.31)
  for(const [x,y,z,r] of [[-.217,.327,.215,.192],[.22,.365,.213,.209],[-.266,.693,-.053,.177],[.253,.796,-.053,.156],[-.044,.721,.231,.18]]) {
    beam(p,0x518a2f,[-.04,y+r+.067,0],[x,y+.63*r,z],.023,6)
    const g=group(p,x,y,z)
    if(!ripe) g.scale.setScalar(.73)
    ball(g,ripe?0xff3a22:0xaace39,0,0,0,r,r*.95,r)
    shine(g,r)
    for(let i=0;i<5;i++) leaf(g,0x498831,0,r*.98,0,i*turn/5,-.26,.74*r,.24*r)
  }
}

function pumpkin(p,ripe) {
  const vine=0x638a32
  cyl(p,vine,0,.06,0,.071,.061,.12,7)
  leaves(p,7,.079,.58,.22,.14)
  for(const side of [-1,1]) {
    leaf(p,0x579837,0,.08,0,side*2.23,.71,.614,.215)
  }
  const fruit=group(p,0,.31,.058)
  for(let i=0;i<9;i++) {
    const a=turn*i/9
    const color=ripe?(i%2?0xff9818:0xffab17):(i%2?0x7da93b:0x93bb40)
    const l=ball(fruit,color,.198*sin(a),0,.198*cos(a),.171,.293,.244)
    l.rotation.y=a
  }
  beam(fruit,vine,[0,.204,0],[.012,.371,0],.074,8)
  beam(fruit,vine,[.012,.344,0],[.127,.449,-.029],.058,8)
  leaf(fruit,0x63a437,.056,.392,0,-1.84,.17,.302,.115)
  daisy(p,0xffdc3e,.333,.265,.287,.091)
}

export function crop(id,stage) {
  const g=group()
  if(stage===0) {
    beam(g,0x76b33b,[0,0,0],[0,.153,0],.025,6)
    leaf(g,0xb8df36,0,.122,0,-1.373,.412,.223,.084)
    leaf(g,0x82ce30,0,.122,0,1.753,.578,.181,.078)
  } else if(stage===1) {
    cyl(g,0x5fa036,0,.053,0,.029,.037,.106,6)
    leaves(g,5,.041,.349,.55)
    leaves(g,3,.062,.386,1.12,.35)
  } else {
    const fruit=group(g)
    const ripe=stage===3
    if(!ripe) fruit.scale.setScalar(.697)
    if(id==='carrot') carrot(fruit,ripe)
    if(id==='tomato') tomato(fruit,ripe)
    if(id==='pumpkin') pumpkin(fruit,ripe)
  }
  return g
}

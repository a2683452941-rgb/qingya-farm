import * as T from '../vendor/build/three.module.min.js'
import {group,box,ball,cyl,beam,cone,torus,mesh} from './shapes.js'

const wood=0xa46240, timber=0x79422f, pine=0xe9a060, butter=0xffe6ad, trim=0xfff2cf
const teal=0x319e90, green=0x76b539, gold=0xffbe36, slate=0x503c41
const glass=new T.MeshStandardMaterial({color:0x70b9cd,emissive:0xffa02e,emissiveIntensity:0})
const lowerPane=new T.MeshStandardMaterial({color:0xbcecf1,emissive:0xffb442,emissiveIntensity:0})
export function windowLight(brightness) {
  glass.emissiveIntensity=lowerPane.emissiveIntensity=brightness
}
const both=[-1,1]

function disc(p,color,x,y,z,r,h) {
  return cyl(p,color,x,y,z,r,r,h,24).rotateX(Math.PI/2)
}

function lamp(p,x,y,z) {
  const l=group(p,x,y,z)
  beam(l,slate,[0,.32,-.24],[0,.32,0],.036)
  torus(l,slate,0,.22,0,.08,.025)
  cyl(l,0xffdf72,0,-.05,0,.13,.10,.29,6)
  cone(l,slate,0,.15,0,.19,.17,6)
  cyl(l,slate,0,-.205,0,.135,.09,.07,6)
  for (const s of both) beam(l,slate,[s*.083,-.19,.05],[s*.11,.1,.06],.014)
}

function windowBox(p,x,y,z) {
  const w=group(p,x,y,z)
  box(w,timber,0,0,0,1.04,1.16,.12,.05)
  box(w,glass,0,0,.066,.86,.94,.04)
  box(w,lowerPane,0,-.20,.087,.84,.42,.015)
  for(const side of both) {
    box(w,butter,side*.41,0,.1,.07,.98,.11)
    box(w,butter,0,side*.456,.1,.84,.07,.11)
    const shutter=group(w,.62*side,0,.06)
    shutter.rotation.y=-side*.26
    box(shutter,teal,0,0,0,.23,.99,.08,.03)
    for(const s of both) box(shutter,0x67c9ac,0,s*.31,.044,.23,.074,.048)
  }
  box(w,trim,0,0,.117,.056,.92,.06)
  box(w,trim,0,.03,.117,.86,.06,.06)
  box(w,wood,0,.56,.08,1.21,.13,.24,.035)
  box(w,wood,0,-.59,.19,1.16,.26,.37,.038)
  box(w,pine,0,-.49,.196,1.23,.105,.43,.026)
  for(let i=-2;i<=2;i++) {
    const cx=i*.208, cy=-.34+.051*Math.cos(4*i)
    ball(w,i%2?0x529744:green,cx,-.423,.22,.17,.148,.147)
    const sprig=group(w,cx,cy,.335)
    sprig.rotation.x=-.38
    const color=[0xffcc21,0xff8790,0xfffaf0,0xff6760,0xffcf3b][i+2]
    for(let j=0;j<5;j++) {
      const a=j*Math.PI*2/5
      ball(sprig,color,Math.cos(a)*.069,Math.sin(a)*.069,0,.053,.053,.041)
    }
    ball(sprig,0xfba22b,0,0,.032,.049)
  }
}

function triangularWall(p,x,y,z,w,h,d) {
  const outline=new T.Shape()
  outline.moveTo(-w/2,0)
  outline.lineTo(0,h)
  outline.lineTo(w/2,0)
  outline.closePath()
  const geo=new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:false})
  return mesh(p,geo,butter,x,y,z)
}

// Each row laps over the next. The lower end of each tile curls out slightly.
function tiledRoof(p,y,z,span,rise,depth,cols,rows,angle) {
  const top=group(p,0,y,z)
  top.rotation.y=angle
  const length=Math.hypot(depth,rise)
  const slope=group(top)
  slope.rotation.x=Math.atan2(rise,depth)
  box(slope,timber,0,-.078,length/2,span,.17,length,.048)
  box(slope,wood,0,-.126,length-.038,span+.04,.16,.15,.045)
  const colors=[0xe55a36,0xd94930,0xfa7541,0xe9552e,0xef643b,0xf26434]
  const w=span/cols-.046,step=length/rows
  const tile=new T.Shape()
  tile.moveTo(-w/2,-step*.54)
  tile.lineTo(w/2,-step*.54)
  tile.lineTo(w/2,step*.45)
  tile.bezierCurveTo(w/2,step*.83,-w/2,step*.83,-w/2,step*.45)
  tile.closePath()
  const geo=new T.ExtrudeGeometry(tile,{depth:.042,bevelEnabled:true,bevelThickness:.032,bevelSize:.021,bevelSegments:2,curveSegments:6})
  geo.rotateX(Math.PI/2)
  for(let i=0;i<rows;i++) {
    for(let j=0;j<cols;j++){
      const color=colors[(i*13+j*7+i*j*2+j*j*3+Math.floor(j/3))%colors.length]
      const shingle=mesh(slope,geo,color,(j-(cols-1)/2)*span/cols,.095,step*(i+.42))
      shingle.rotation.x=-.159
    }
  }
  for (const side of both) {
    box(slope,wood,side*span/2,0,length/2,.119,.21,length+.09,.034)
    box(slope,pine,side*(span/2+.06),-.041,length/2,.042,.092,length+.11,.02)
  }
}

export function cottage() {
  const home=group()
  box(home,0xba8d79,0,.21,0,4.86,.4,3.54,.08)
  for(let i=0;i<9;i++) box(home,i%2?0xd4aa8e:0xe3bea2,(i-4)*.539,.21,1.753,.52,.32,.11,.04)
  box(home,butter,0,1.44,0,4.7,2.15,3.42,.04)
  triangularWall(home,-2.35,2.45,0,3.42,1.67,4.7).rotation.y=Math.PI/2
  for(const s of both) {
    box(home,timber,0,.434,1.71*s,4.78,.146,.154)
    box(home,wood,0,2.325,1.71*s,4.79,.18,.185,.032)
    box(home,wood,2.35*s,.434,0,.16,.146,3.46)
    box(home,wood,2.35*s,2.325,0,.16,.18,3.46)
    box(home,timber,.79*s,1.43,1.71,.13,2.03,.13)
    for(const z of both) box(home,wood,2.318*s,1.39,1.668*z,.21,2.4,.21,.027)
    windowBox(home,1.549*s,1.447,1.723)
    const wall=group(home,2.355*s,1.44,0)
    wall.rotation.y=s*Math.PI/2
    windowBox(wall,0,0,0)
    disc(wall,timber,0,1.548,0,.43,.115)
    disc(wall,glass,0,1.548,.07,.339,.049)
    box(wall,trim,0,1.548,.117,.68,.063,.083)
    box(wall,trim,0,1.548,.117,.063,.68,.083)
  }

  const porch=group(home,0,0,1.72)
  for(let i=0;i<2;i++) {
    box(porch,timber,0,.078+i*.152,.549-i*.353,1.85-.19*i,.141,.386,.032)
    box(porch,pine,0,.149+i*.153,.553-i*.353,1.91-.18*i,.072,.413,.03)
  }
  for(const [r,c,d] of [[.75,timber,.08],[.682,pine,.137],[.612,0x197370,.175],[.55,teal,.208]]) {
    box(porch,c,0,.92,d,2*r,1.18,.07)
    disc(porch,c,0,1.5,d,r,.07)
  }
  for(let i=-2;i<=2;i++) box(porch,0x258d80,i*.202,.837,.247,.019,.978,.009)
  box(porch,0x166e69,0,.527,.249,1.135,.089,.04)
  disc(porch,timber,0,1.57,.244,.332,.056)
  disc(porch,0xa7ebed,0,1.57,.276,.277,.035)
  torus(porch,butter,0,1.57,.29,.286,.035)
  for(const s of both) box(porch,trim,0,1.57,.299,.047,.528,.027).rotation.z=s*Math.PI/4
  disc(porch,timber,.39,1.007,.268,.113,.039)
  ball(porch,gold,.39,1.007,.337,.086)
  lamp(porch,-.783,1.78,.231)

  for(const a of [0,Math.PI]) tiledRoof(home,4.18,0,5.34,1.76,2.02,12,6,a)
  for(let i=-5;i<=5;i++) beam(home,0xc84630,[i*.49-.252,4.245,0],[i*.49+.252,4.245,0],.158)
  // Projecting gable with a round attic window.
  triangularWall(home,0,2.364,.809,2.12,1.52,1.2)
  for (const s of both) {
    tiledRoof(home,3.942,1.30,1.97,1.59,1.225,4,4,s*Math.PI/2)
    beam(home,wood,[0,3.89,2.24],[s*1.21,2.289,2.24],.108)
    beam(home,pine,[0,3.88,2.329],[s*1.21,2.278,2.329],.036)
  }
  beam(home,0xd94b2e,[0,4,.31],[0,4,2.37],.118)
  box(home,wood,0,2.41,2.031,2.022,.148,.143,.025)
  disc(home,wood,0,2.951,2.031,.457,.148)
  torus(home,pine,0,2.951,2.124,.388,.048)
  disc(home,glass,0,2.951,2.116,.344,.035)
  box(home,trim,0,2.951,2.159,.69,.071,.051)
  box(home,trim,0,2.951,2.159,.071,.69,.051)

  const chimney=group(home,-1.78,0,-.22)
  box(chimney,0xf7c693,0,4.058,0,.633,1.024,.61,.036)
  for(let i=0;i<3;i++) {
    const x=i%2?-.16:.14
    box(chimney,0xb76547,x,4.174+.134*i,.31,.26,.102,.027,.012)
    box(chimney,0xc16f4a,.314,4.103+.146*i,-x,.027,.098,.253,.012)
  }
  box(chimney,timber,0,4.589,0,.797,.163,.767,.043)
  box(chimney,slate,0,4.673,0,.479,.02,.466)
  return home
}

// A row of small, tilted produce crates.
function crate(p,x,color,type) {
  const tray=group(p,x,.925,.721)
  tray.rotation.x=.18
  box(tray,timber,0,0,0,1,.097,.82)
  for(const s of both) {
    box(tray,pine,0,.087,.395*s,1.024,.195,.071,.013)
    box(tray,pine,.47*s,.087,0,.079,.196,.74)
    disc(tray,timber,.418*s,.088,.433,.027,.009)
  }
  for(let i=-1;i<=1;i++) {
    for(let j=0;j<2;j++) {
      const fruit=group(tray,i*.284,.199+.027*Math.sin(2*i+j),j*.309-.166)
      fruit.rotation.z=.28*Math.sin(2*i+j)
      if(type==='carrot') {
        fruit.rotation.x=-1.13
        cyl(fruit,color,0,0,0,.096,.024,.394,9)
      } else {
        ball(fruit,color,0,0,0,.162,.152,.16)
      }
      beam(fruit,timber,[0,.106,0],[.031,.217,0],.018,6)
      ball(fruit,green,.075,.186,0,.101,.038,.052).rotation.z=.49
      if(type==='carrot') ball(fruit,0x519842,-.04,.214,0,.091,.043,.051).rotation.z=-.68
    }
  }
}

export function market() {
  const stall=group()
  box(stall,timber,0,.111,0,3.72,.209,2.268,.066)
  for(const side of both) {
    for(const z of [-.87,.635]) {
      box(stall,wood,side*1.72,1.256,z,.164,2.49,.164,.031)
      box(stall,pine,side*1.72,.292,z,.243,.347,.241,.023)
      for (let i=0;i<3;i++) cyl(stall,butter,side*1.72,1.44+.055*i,z,.136,.136,.043)
    }
    box(stall,wood,1.72*side,2.371,-.06,.193,.161,2.06,.023)
  }
  // Back wall and preserves.
  for(let i=0;i<10;i++) box(stall,wood,(i-4.5)*.341,1.275,-.921,.33,2.29,.099)
  for(const level of [1.051,1.63]) {
    box(stall,pine,0,level,-.649,3.5,.102,.456,.024)
    for(let i=-3;i<=3;i++) {
      const jar=group(stall,i*.431,level+.225,-.595)
      cyl(jar,[0xbc4b5a,0xffad2b,0x90bc4d][(i+3)%3],0,0,0,.126,.14,.324)
      box(jar,butter,0,0,.123,.175,.124,.029,.011)
      cyl(jar,trim,0,.168,0,.102,.157,.103)
      cyl(jar,wood,0,.214,0,.122,.122,.04)
    }
  }

  for(let i=-5;i<=5;i++) box(stall,i%2?0xd88846:0xe8a055,i*.319,.506,1,.311,.761,.177,.036)
  for(const s of both) {
    box(stall,wood,0,.493+s*.288,1.108,3.575,.114,.09,.022)
    box(stall,wood,1.76*s,.46,.66,.137,.853,.788)
  }
  box(stall,timber,0,.824,.708,3.711,.17,.993,.035)
  crate(stall,-1.089,0xe0322c,'apple')
  crate(stall,0,0xffc42f,'lemon')
  crate(stall,1.089,0xff7720,'carrot')
  lamp(stall,-1.711,1.89,.836)

  // Canvas awning, with rolled seams and a scalloped valance.
  const mint=0x40bfa2
  for(let i=-4;i<=4;i++){
    const x=i*.457, c=i%2?trim:mint
    box(stall,c,x,2.761,-.703,.465,.162,1.152,.064).rotation.x=-.47
    box(stall,c,x,2.706,.399,.465,.163,1.487,.067).rotation.x=.441
    box(stall,c,x,2.311,1.054,.465,.267,.143,.034)
    disc(stall,c,x,2.216,1.053,.232,.137)
  }
  beam(stall,0x238e7c,[-2.068,3.046,-.217],[2.068,3.046,-.217],.061)
  // Carrot medallion.
  const badge=group(stall,0,2.786,.977)
  badge.rotation.x=-.29
  disc(badge,timber,0,0,0,.557,.152)
  disc(badge,butter,0,0,.085,.475,.056)
  torus(badge,pine,0,0,.104,.471,.039)
  const carrot=group(badge,0,0,.132)
  carrot.rotation.z=-.58
  cyl(carrot,0xff7c26,0,-.112,0,.168,.019,.493,12)
  ball(carrot,0xff7c26,0,.128,0,.165,.06,.159)
  for(let i=-1;i<=1;i++) ball(carrot,i?0x55a442:green,i*.078,.244,0,.061,.141,.052).rotation.z=-i*.648
  return stall
}


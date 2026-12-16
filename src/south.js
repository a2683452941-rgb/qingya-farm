import * as T from '../vendor/build/three.module.min.js'
import {group,box,ball,cyl,beam,cone,torus,mesh,batch} from './shapes.js'
import {flower} from './plants.js'

const {sin,cos,PI}=Math, tau=2*PI, both=[-1,1]
const milk=0xfff4d9, cream=0xffdf99, pine=0xe69c57, wood=0xa86438, roast=0x693d2f
const red=0xe74a39, rose=0xff7163, navy=0x344f6a, blue=0x38a4c4, mint=0x39b9a5, gold=0xffbc2f
const disc=(g,c,x,y,z,r,h)=>cyl(g,c,x,y,z,r,r,h,24).rotateX(PI/2)
const rim=(g,c,y,r,t)=>torus(g,c,0,y,0,r,t).rotateX(PI/2)

function barn(){
  const g=group()
  const wall=new T.Shape()
  wall.moveTo(-2.5,.12)
  for(const [x,y] of [[-2.5,2.04],[-1.64,3.63],[0,4.24],[1.64,3.63],[2.5,2.04],[2.5,.12]]) wall.lineTo(x,y)
  mesh(g,new T.ExtrudeGeometry(wall,{depth:3,bevelEnabled:false}),0xbe352c,0,0,-1.5)
  box(g,0xab7762,0,.14,0,5.13,.28,3.15,.065)
  for(let i=-8;i<=8;i++){
    const x=i*.29, h=Math.min(3.99-.372*Math.abs(x),6.42-1.89*Math.abs(x))
    box(g,i%2?red:0xf2543a,x,.21+h/2,1.492,.274,h,.076)
  }
  for(const s of both){
    for(let i=-4;i<=4;i++) box(g,i%2?red:0xd13a2e,2.5*s,1.19,i*.32,.06,1.94,.301)
    for(const z of [-1.5,1.51]) box(g,milk,2.47*s,1.18,z,.184,2,.19,.019)
    for(const y of [.33,2.09]) box(g,cream,2.51*s,y,0,.09,.112,3.07)
    const wing=group(g,1.82*s,1.34,1.54)
    box(wing,roast,0,0,0,.953,.95,.134,.051)
    box(wing,0x74bacc,0,0,.071,.83,.81,.035)
    for(const k of [-1,0,1]){
      box(wing,milk,k*.433,0,.113,k?.092:.048,.93,.072)
      box(wing,milk,0,k*.417,.113,.87,k?.086:.049,.072)
    }
    box(wing,pine,0,-.49,.13,1.06,.11,.31,.03)
    const door=group(g,s*.544,1.116,1.574)
    box(door,0xb52d28,0,0,0,1.074,2.12,.091)
    for(let i=-2;i<=2;i++) box(door,red,i*.211,0,.05,.193,2.01,.062)
    for(const k of both){
      box(door,milk,k*.49,0,.106,.094,2.1,.075)
      box(door,milk,0,k*.976,.106,.961,.105,.087)
      box(door,cream,0,0,.101,2.115,.107,.079).rotation.z=k*1.107
      box(door,navy,s*.45,k*.76,.157,.25,.084,.049)
    }
    box(door,roast,-s*.379,0,.163,.079,.28,.087,.032)
    for(const [x,y,dx,dy] of [[.84,3.99,1.7,-.633],[2.18,2.818,1.06,-1.782]]){
      const panel=group(g,x*s,y,0)
      panel.rotation.z=s*Math.atan2(dy,dx)
      const w=Math.hypot(dx,dy)
      box(panel,0x2f5262,0,0,0,w+.13,.18,3.73,.044)
      for(let i=-5;i<=5;i++) {
        box(panel,i%2?0x407587:0x457f88,0,.101,.334*i,w+.103,.071,.325)
        box(panel,0x649499,0,.144,.334*i+.158,w+.061,.071,.029)
      }
      for(const k of both) box(panel,milk,0,.04,1.858*k,w+.09,.235,.135,.028)
    }
  }
  beam(g,0x295565,[0,4.4,-1.91],[0,4.4,1.91],.133)
  box(g,milk,0,2.232,1.585,4.85,.173,.155,.035)
  box(g,roast,0,2.082,1.7,2.78,.087,.095)
  box(g,pine,0,.072,1.686,2.29,.13,.38,.042)
  // The sign over the loft is a low relief calf in a honey-coloured frame.
  const crest=group(g,0,3.143,1.655)
  disc(crest,roast,0,0,0,.74,.13)
  disc(crest,0x51c8b1,0,0,.069,.698,.118)
  torus(crest,cream,0,0,.122,.64,.061)
  ball(crest,milk,0,0,.155,.406,.428,.154)
  for(const s of both){
    cone(crest,gold,s*.29,.353,.214,.092,.228).rotation.z=-.52*s
    ball(crest,roast,s*.423,.153,.206,.164,.101,.075).rotation.z=.42*s
    if(s===1) ball(crest,0xaa593d,.131,.094,.269,.161,.229,.044)
    ball(crest,0x402a28,.158*s,.063,.312,.043,.068,.035)
  }
  ball(crest,0xffac96,0,-.172,.277,.297,.161,.1)
  for(const s of both) ball(crest,roast,s*.103,-.16,.371,.029,.044,.021)
  const loft=group(g,0,4.517,-.46)
  box(loft,milk,0,0,0,.882,.95,.87,.039)
  for(let i=-1;i<=1;i++) box(loft,navy,0,.143*i+.082,.432,.623,.086,.063)
  cone(loft,navy,0,.657,0,.858,.542,4).rotation.y=PI/4
  cyl(loft,roast,0,1.035,0,.024,.036,.378)
  ball(loft,gold,0,1.228,0,.087)
  return batch(g)
}

function bales(){
  const g=group()
  for(const [x,y] of [[-.583,.381],[.583,.381],[0,1.102]]){
    box(g,0xf1b13c,x,y,0,1.163,.744,.897,.131)
    for(const s of both){
      box(g,0xb16b2d,x+.308*s,y,0,.073,.755,.924,.034)
      for(let i=0;i<9;i++){
        box(g,i%2?0xffcc51:0xe99a22,x+.398*sin(2*i),y+.257*sin(3.7*i),s*.449,.268,.044,.025).rotation.z=.14*cos(i)
      }
    }
  }
  return batch(g)
}

function paddock(){
  const g=group()
  for(let i=-2;i<=2;i++){
    const x=1.354*i
    box(g,milk,x,.428,0,.166,.86,.166,.027)
    box(g,cream,x,.879,0,.212,.113,.211,.031)
    for(const y of [.294,.627]){
      if(i!==2) box(g,milk,x+.677,y,-.052,1.36,.147,.115)
      ball(g,wood,x,y,.088,.029,.03,.018)
    }
    if(i%2){
      for(const s of both){
        const f=flower(s>0?1:0)
        f.position.set(x+.2*s,0,.251)
        f.scale.setScalar(1.23)
        g.add(f)
      }
    }
  }
  return batch(g)
}

function parasol(g,y,r,color){
  cyl(g,wood,0,y/2,0,.049,.068,y)
  for(let i=0;i<10;i++){
    const segment=group(g,0,y,0)
    segment.rotation.y=i*tau/10
    const cloth=i%2?milk:color
    const panel=new T.LatheGeometry([[0,.423],[.302,.356],[.718,.187],[1,0],[1,-.063],[.712,.103],[0,.363]].map(
      ([x,h])=>new T.Vector2(x*r,h*r)).reverse(),4,-PI/10,PI/5)
    mesh(segment,panel,cloth)
    ball(segment,cloth,0,-.058*r,.958*r,.313*r,.121*r,.058*r)
    beam(segment,cream,[0,.428*r,0],[.31*r,0,.95*r],.012,5)
  }
  ball(g,gold,0,y+.435*r,0,.098)
}

function juiceStand(){
  const g=group()
  parasol(g,2.328,1.56,0xff8045)
  box(g,wood,0,.47,0,2.362,.912,1.451,.09)
  for(let i=-5;i<=5;i++) box(g,i%2?mint:0x53cebb,.209*i,.479,.724,.202,.77,.066)
  for(const y of [.106,.859]) box(g,cream,0,y,.762,2.41,.119,.101,.02)
  box(g,pine,0,.957,0,2.564,.139,1.62,.047)
  for(const s of both) {
    disc(g,0xd98d3e,s,0.661,.784,.369,.082)
    disc(g,navy,s,.662,.83,.289,.058)
    disc(g,mint,s,.662,.86,.17,.053)
    for(let k=-1;k<=1;k++) {
      const x=s*(.666+.286*k), z=.379-k%2*.218
      cyl(g,[rose,0xffbb31,0x93d760][k+1],x,1.186,z,.136,.098,.353)
      cyl(g,milk,x,1.363,z,.141,.141,.058)
      beam(g,red,[x,1.37,z],[x+.062,1.615,z],.019)
      disc(g,gold,x-.093,1.408,z+.035,.091,.02)
    }
  }
  disc(g,wood,0,.566,.83,.524,.127)
  disc(g,milk,0,.566,.915,.463,.077)
  disc(g,0xff9b1f,0,.566,.96,.381,.047)
  for(let i=0;i<8;i++) {
    const a=i*PI/4
    beam(g,milk,[0,.565,.987],[.391*cos(a),.565+.391*sin(a),.987],.017)
  }
  ball(g,0x7cbf38,.226,1.01,.995,.213,.092,.055).rotation.z=.418
  const badge=group(g,0,2.547,1.495)
  badge.rotation.x=-.386
  disc(badge,wood,0,0,0,.494,.112)
  disc(badge,milk,0,0,.065,.443,.053)
  cone(badge,pine,0,-.146,.154,.164,.373).rotation.z=PI
  ball(badge,rose,0,.139,.136,.197,.172,.115)
  ball(badge,red,.085,.298,.136,.065)
  return batch(g)
}

function sunbed(color){
  const g=group()
  parasol(g,1.87,1.295,color)
  for(const side of both){
    const frame=group(g,side*.647,0,.547)
    frame.rotation.y=side*.19
    for(const k of both){
      const x=k*.42
      beam(frame,pine,[x,0,-.58],[x,.48,.47],.048)
      beam(frame,wood,[x,0,.63],[x,1.04,-.73],.05)
      beam(frame,pine,[x,.356,-.083],[x,.36,.876],.045)
    }
    for(let i=-2;i<=2;i++) {
      const c=i%2?milk:color
      box(frame,c,.162*i,.37,.4,.164,.056,.927)
      box(frame,c,.162*i,.691,-.382,.164,.058,.904).rotation.x=.802
    }
    box(frame,milk,0,.898,-.515,.604,.178,.16,.074).rotation.x=.802
  }
  return batch(g)
}

function palm(){
  const g=group()
  for(let i=0;i<11;i++) cyl(g,i%2?0xaa603a:0xb36a39,.004*i*i,.154+i*.285,0,.19-.005*i,.25-.006*i,.318,10).rotation.z=-.028*i
  const crown=group(g,.444,3.122,0)
  for(let i=0;i<10;i++){
    const frond=group(crown)
    frond.rotation.set(i%2?-.27:.28,i*tau/10,.09*sin(i),'YXZ')
    const geo=new T.SphereGeometry(1,8,14)
    const a=geo.attributes.position
    for(let j=0;j<a.count;j++) {
      const f=(1-a.getY(j))*.5,x=a.getX(j), ridge=sin(PI*f)
      const notch=f>.34&&f<.99&&Math.abs(x)>.26&&Math.round(Math.acos(1-2*f)/PI*14)%3===1
      a.setXYZ(j,x*(notch?.17:.382),.53*ridge-.402*f+.065*a.getZ(j)-.142*Math.abs(x),1.78*f)
    }
    geo.computeVertexNormals()
    mesh(frond,geo,[0x389864,0x71bd41,0x3eaa69,0x9bce45,0x58b64b][i%5])
  }
  for(let i=0;i<3;i++) ball(crown,wood,.27*cos(i*2.1),-.184,.27*sin(i*2.1),.22,.264,.22)
  return batch(g)
}

function lifebuoy(g,x,y,z){
  torus(g,milk,x,y,z,.299,.092)
  for(let i=0;i<4;i++) mesh(g,new T.TorusGeometry(.299,.096,7,5,.584),red,x,y,z).rotation.z=i*PI/2+.49
}

function lighthouse(){
  const tower=group()
  cyl(tower,navy,0,.174,0,1.62,1.715,.35,32)
  for(let i=0;i<4;i++) cyl(tower,i%2?red:milk,0,.861+i*1.053,0,1.42-.14*i,1.56-.14*i,1.056,32)
  rim(tower,cream,.392,1.539,.071)
  for(let i=0;i<6;i++){
    const w=group(tower)
    w.rotation.y=.79+i*1.08
    const y=2.17+i*.334,r=1.56-(y-.33)*.133
    disc(w,navy,0,y,r,.239,.091)
    disc(w,0x58b5d5,0,y,r+.051,.192,.057)
    torus(w,cream,0,y,r+.072,.219,.038)
    box(w,milk,0,y,r+.093,.338,.043,.025)
  }
  for(const [r,c,z] of [[.574,roast,1.424],[.515,cream,1.497],[.429,blue,1.547]]){
    disc(tower,c,0,1.317,z,r,.173)
    box(tower,c,0,.828,z,2*r,1.025,.172)
  }
  torus(tower,milk,0,1.32,1.645,.203,.044)
  disc(tower,navy,0,1.32,1.639,.187,.052)
  ball(tower,gold,.284,.823,1.65,.063)
  box(tower,wood,0,.127,1.761,1.39,.26,.462,.049)
  cyl(tower,navy,0,4.461,0,1.37,1.076,.248,32)
  cyl(tower,milk,0,4.612,0,1.392,1.392,.089,32)
  rim(tower,navy,5.127,1.306,.046)
  for(let i=0;i<16;i++){
    const a=i*tau/16
    cyl(tower,navy,1.304*cos(a),4.883,1.304*sin(a),.033,.033,.493,6)
    if(i%2===0) cyl(tower,navy,.763*cos(a),5.168,.763*sin(a),.045,.046,1.103)
  }
  cyl(tower,navy,0,4.732,0,.85,.916,.168,24)
  cyl(tower,navy,0,5.622,0,.881,.881,.138,24)
  cone(tower,red,0,6.015,0,1.016,.735,24)
  ball(tower,gold,0,6.409,0,.147)
  cyl(tower,navy,0,6.715,0,.024,.039,.553)
  cone(tower,rose,.31,6.87,0,.152,.61,4).rotation.z=-PI/2
  lifebuoy(tower,-1.057,.918,1.151)
  batch(tower)
  const light=new T.MeshStandardMaterial({color:0xffdf72,emissive:0xffb446})
  cyl(tower,light,0,5.19,0,.632,.632,.747,24)
  const rotor=group(tower,0,5.215,0)
  disc(rotor,cream,0,0,.615,.319,.072)
  disc(rotor,new T.MeshBasicMaterial({color:0xfffee2}),0,0,.651,.252,.066)
  return {tower,rotor,light}
}

function mooring(){
  const dock=group()
  for(let i=0;i<17;i++) {
    const z=(i-8)*.382
    box(dock,[0xc78048,0xd99051,0xde9d58][i%3],0,.075,z,3,.15,.367,.022)
    for(const s of both){
      cyl(dock,roast,s*1.23,.154,z,.027,.027,.017,8)
      box(dock,wood,.843*sin(i+s),.15,z+s*.081,.56,.003,.012)
    }
  }
  for(const s of both){
    const x=1.37*s
    box(dock,roast,x,-.091,0,.17,.252,6.483)
    for(let i=-2;i<=2;i++){
      const post=group(dock,x,0,i*1.514)
      cyl(post,wood,0,.12,0,.131,.135,1.406)
      cyl(post,pine,0,.839,0,.14,.14,.051)
      for(let k=0;k<3;k++) rim(post,cream,.556+k*.068,.127,.032)
      if(i===2) continue
      const points=[[0,.659,0],[0,.424,.757],[0,.659,1.514]].map(v=>new T.Vector3(...v))
      mesh(post,new T.TubeGeometry(new T.CatmullRomCurve3(points),10,.034,6),cream)
    }
  }
  lifebuoy(dock,1.372,.477,3.171)
  return batch(dock)
}

function sailboat(){
  const boat=group()
  const hull=new T.Shape()
  hull.moveTo(-1.62,-.421)
  hull.quadraticCurveTo(.562,-.986,1.962,0)
  hull.quadraticCurveTo(.562,.986,-1.62,.421)
  hull.closePath()
  const geo=new T.ExtrudeGeometry(hull,{depth:1,bevelEnabled:false,curveSegments:13}).rotateX(-PI/2)
  for(const [y,w,h,c] of [[-.403,.913,.518,0x2e719b],[.058,.968,.207,milk],[.254,1,.093,red],[.345,.9,.02,pine]]){
    mesh(boat,geo,c,0,y,0).scale.set(w,h,w)
  }
  cyl(boat,wood,-.206,1.692,0,.032,.064,2.71)
  for(const s of both){
    const sail=group(boat,-.206,.592,0)
    const cloth=new T.Shape()
    cloth.moveTo(.095,0)
    cloth.lineTo(.095,s>0?2.125:1.783)
    cloth.quadraticCurveTo(1.055,1.116,1.746,.11)
    cloth.lineTo(.095,0)
    const sheet=new T.ExtrudeGeometry(cloth,{depth:.05,bevelEnabled:false,curveSegments:14})
    const a=sheet.attributes.position
    for(let i=0;i<a.count;i++){
      const x=a.getX(i)
      a.setXYZ(i,x,a.getY(i),a.getZ(i)+.189*sin((x-.095)*PI/1.65))
    }
    sheet.computeVertexNormals()
    mesh(sail,sheet,s>0?milk:0xffb736).scale.x=s>0?1:-.71
    beam(sail,wood,[0,0,.02],[s>0?1.766:-1.269,.099,.02],.033)
  }
  const sun=group(boat,.43,1.323,.192)
  for(let i=0;i<8;i++) {
    const a=i*PI/4
    beam(sun,gold,[.214*cos(a),.214*sin(a),.047],[.305*cos(a),.305*sin(a),.047],.026,7)
  }
  disc(sun,gold,0,0,.031,.186,.059)
  for(const s of both){
    ball(sun,roast,.062*s,.025,.065,.019,.029,.011)
    ball(sun,rose,.11*s,-.018,.065,.026,.017,.013)
  }
  cone(boat,red,-.536,2.922,0,.143,.66,4).rotation.z=PI/2
  lifebuoy(boat,-.914,.265,.549)
  return batch(boat)
}

function sandcastle(){
  const g=group()
  const sand=0xecaf60
  ball(g,0xfbc678,0,.025,0,.986,.141,.66)
  box(g,sand,0,.247,0,1.07,.402,.41,.057)
  for(const x of [-.426,0,.426]){
    const h=x?.515:.942
    cyl(g,0xffcf7a,x,h/2,0,.177,.277,h)
    cyl(g,sand,x,h,0,.218,.218,.114)
    for(let i=0;i<6;i++) {
      const a=i*PI/3
      box(g,0xffd182,x+.161*cos(a),h+.094,.161*sin(a),.097,.104,.087).rotation.y=-a
    }
  }
  cyl(g,wood,0,1.313,0,.016,.016,.61)
  cone(g,red,.211,1.518,0,.114,.402,4).rotation.z=-PI/2
  disc(g,0xb77039,0,.326,.237,.103,.043)
  box(g,0xb77039,0,.226,.25,.202,.221,.058)
  return batch(g)
}

function fishCrates(){
  const g=group()
  for(let i=0;i<2;i++){
    const tray=group(g,i?.331:-.331,0,i?-.287:.29)
    tray.rotation.y=i?-.31:.21
    box(tray,wood,0,.05,0,1.281,.092,.814)
    for(const s of both){
      for(const y of [.184,.38]){
        box(tray,pine,0,y,s*.405,1.374,.17,.084,.031)
        box(tray,pine,s*.604,y,0,.085,.17,.776,.031)
      }
      for(const k of both) box(tray,wood,.556*s,.283,.314*k,.092,.503,.089)
    }
    for(let j=-1;j<=1;j++){
      const fish=group(tray,j*.33,.381,0)
      fish.rotation.y=.223*j
      ball(fish,i?0x54b7d7:0xff8163,0,0,.059,.128,.169,.278)
      cone(fish,i?navy:red,0,0,-.214,.134,.229,5).rotation.x=PI/2
      for(const s of both) ball(fish,navy,s*.087,.092,.189,.024)
    }
  }
  return batch(g)
}

export function south({add,prop}){
  add('barn',barn(),-21,12,5,3)
  const hay=bales(), rail=paddock()
  prop(hay,-25.21,12.737,2.32,.94)
  prop(hay.clone(),-15.56,17.626,2.32,.94)
  for(const x of [-26.49,-15.51]) prop(rail.clone(),x,11.49,5.58,.19)
  prop(rail,-23.348,18.16,5.58,.19)
  add('beach',juiceStand(),-3.9,16.3,2.5,1.8)
  prop(sandcastle(),-5.4,19.8,1.44,.87)
  prop(sunbed(blue),2.871,18.66,2.31,2)
  prop(sunbed(rose),-10.913,18.947,2.31,2)
  const coconut=palm()
  for(const [x,z,a,h] of [[-12.15,16.7,2.24,.948],[-8.46,17.95,2.74,1.14],[-6.91,15.832,.31,.87],[5.15,17.561,-.568,.901],[12.85,18.41,.268,1.07],[28.3,18.41,2.21,1.169]]){
    const tree=coconut.clone()
    tree.rotation.y=a
    tree.scale.setScalar(h)
    prop(tree,x,z,.83,.83)
  }
  const {tower,rotor,light}=lighthouse()
  add('lighthouse',tower,24.4,12.3,3.3,3.3)
  const crates=fishCrates()
  prop(crates,16,18,1.97,1.27)
  prop(crates.clone(),27.35,13,1.97,1.27)
  prop(mooring(),21,24.25)
  const boat=sailboat()
  prop(boat,25.193,25.04)
  return (t,dusk)=>{
    light.emissiveIntensity=.23+dusk*1.29
    rotor.rotation.y=t*1.093
    boat.position.y=-.36+.049*sin(t*1.77)
    boat.rotation.set(.04*cos(1.82*t),-.295+.05*sin(.521*t),.031*sin(1.29*t))
  }
}

import * as T from '../vendor/build/three.module.min.js'
import {group,box,ball,cyl,beam,cone,torus,mesh,batch} from './shapes.js'
import {tree,flower} from './plants.js'

const {sin,cos,PI}=Math
const tau=2*PI,sides=[-1,1]
const ink=0x382435,cream=0xfff2d6,gold=0xffbf31,peach=0xff958a
const bark=0x774333,pine=0xd78946,heartwood=0xffc678,steel=0x48566f
const lamp=new T.MeshStandardMaterial({color:0xffd982,emissive:0xff9326,emissiveIntensity:.24})
const stone=new T.DodecahedronGeometry(1)
const pupil=new T.SphereGeometry(1,18,12)
const angledDisc=(p,c,x,y,z,r,d)=>cyl(p,c,x,y,z,r,r,d,24).rotateX(PI/2)

function rock(g,x,y,z,r,h,d,c) {
  const b=mesh(g,stone,c,x,y,z)
  b.scale.set(r,h,d)
  b.rotation.y=x*5.4
}

function cap(g,x,y,z,r,c,count=8) {
  const top=group(g,x,y,z)
  top.scale.setScalar(r)
  const dome=mesh(top,new T.SphereGeometry(1,32,14,0,tau,0,PI*.545),c)
  dome.scale.y=.81
  ball(top,0xecc28f,0,-.106,0,.991,.135,.991)
  for(let i=0;i<count;i++) {
    const a=tau*i/count, b=i%3===0?1.23:.95, size=.115+.045*sin(7*i)
    if(!i&&count>10)continue
    const spot=group(top,sin(a)*sin(b),.81*cos(b),cos(a)*sin(b))
    spot.rotation.set(Math.atan(.81*Math.tan(b)),a,0,'YXZ')
    ball(spot,cream,0,0,0,size,.026,size)
  }
  for(const a of [0,2,4]) {
    const spot=group(top,.43*sin(a),.73,.43*cos(a))
    spot.rotation.set(.38,a,0,'YXZ')
    ball(spot,cream,0,0,0,.106,.024,.1)
  }
  return top
}

function fungus(p,x,z,r,color) {
  cyl(p,cream,x,r*.42,z,.27*r,.4*r,.84*r)
  cap(p,x,r*.94,z,r,color,6).rotation.z=x*.31
}
function log(g,x,y,z,r,length) {
  const l=group(g,x,y,z)
  cyl(l,0xa45630,0,0,0,r,r,length).rotation.x=PI/2
  for(const s of sides) {
    angledDisc(l,heartwood,0,0,s*length/2,r*.81,.018)
    torus(l,pine,0,0,s*(length/2+.01),r*.47,r*.055)
    angledDisc(l,pine,0,0,s*(length/2+.01),r*.17,.02)
    box(l,bark,r*s*.84,r*.49,0,r*.11,r*.09,length*.78)
  }
  return l
}

function crystal(g,x,y,z,r,h,angle=0,c=0x22bdf3) {
  const gem=group(g,x,y,z)
  gem.rotation.z=angle
  cyl(gem,c,0,h*.36,0,r,r*.83,h*.72,6)
  cone(gem,0x82ecff,0,h*.86,0,r,h*.28,6)
  beam(gem,0xcafaff,[0,h*.37,.92*r],[0,h*.707,r],r*.04,5)
  beam(gem,0xe6ffff,[0,h*.707,r],[0,h,0],r*.04,5)
}
function geode(g) {
  rock(g,0,.111,0,.62,.25,.43,0x5c628c)
  crystal(g,-.24,.123,0,.163,.68,.42,0x3881ef)
  crystal(g,.03,.12,-.037,.212,1.12,-.11)
  crystal(g,.265,.099,.064,.129,.7,-.54,0x4b8ff5)
  crystal(g,-.07,.069,.258,.105,.47,.255,0x50dbda)
  for(const s of sides) rock(g,.35*s,.09,.232,.181,.143,.141,0x8d99b5)
}
function citrus(g,fruit) {
  const canopy=tree(2)
  canopy.scale.set(.694,.731,.694)
  g.add(canopy)
  if(!fruit) return
  for(let i=0;i<13;i++){
    const a=i<8?i*PI/4:(i-8)*tau/5+.314
    const r=i<8?1.286:1.015
    const pivot=group(g,r*sin(a),(i<8?1.657:2.358)+.118*cos(i*5),r*cos(a))
    pivot.rotation.y=a
    ball(pivot,i%2?0xff9124:0xffb219,0,0,0,.19,.177,.19)
    ball(pivot,0xffde86,-.057,.077,.152,.041,.032,.024)
    beam(pivot,0x744839,[0,.15,0],[.029,.23,0],.019,5)
    ball(pivot,0x5f952d,.11,.222,0,.118,.039,.078).rotation.z=.32
  }
}

function twinkle(g) {
  const shape=new T.Shape()
  for(let i=0;i<10;i++) {
    const a=tau*i/10,r=i%2?.193:.367
    if(i) shape.lineTo(r*sin(a),r*cos(a))
    else shape.moveTo(0,r)
  }
  shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth:.078,bevelThickness:.036,bevelSize:.042,bevelSegments:3})
  mesh(g,geo,0xffb81b,0,.423,0).rotation.set(-.43,0,.24)
  const inner=mesh(g,geo,0xffea75,0,.438,.064)
  inner.scale.setScalar(.77)
  inner.rotation.set(-.43,0,.24)
  for(let i=0;i<8;i++){
    const m=mesh(g,new T.OctahedronGeometry(.088),i%2?gold:0xffebae,.343*sin(i*.83),.09,.215*cos(i*.83))
    m.rotation.y=i*.48
  }
}
function seashell(g) {
  const shell=group(g,0,.12,.19)
  shell.rotation.x=-.97
  for(let i=-4;i<=4;i++) {
    const ray=group(shell)
    ray.rotation.z=i*.257
    ball(ray,i%2?0xf88782:0xffb796,0,.33,0,.105,.34,.082)
    ball(ray,cream,0,.599,.042,.074,.09,.04)
  }
  ball(shell,0xff766f,0,.008,-.016,.227,.109,.089)
  ball(shell,0xfff1f8,0,.175,.127,.115)
  ball(shell,0xffffff,-.025,.212,.233,.033)
}

function eyes(face,x,y,z,r) {
  for(const s of sides){
    mesh(face,pupil,ink,x*s,y,z).scale.set(r,r*1.26,r*.777)
    ball(face,0xffffff,x*s-r*.21,y+r*.43,z+r*.66,r*.309)
    ball(face,0xffbc85,x*s+r*.28,y-r*.41,z+r*.665,r*.131)
  }
}

function calf(g) {
  const spots=0x473949
  const body=group(g,0,0,-.17)
  ball(body,cream,0,.557,0,.504,.445,.596)
  for(const s of sides) {
    ball(body,spots,s*.407,.666,-.08,.115,.238,.253)
    ball(body,spots,s*.334,.728,.169,.115,.136,.127)
    for(const d of sides) {
      cyl(body,cream,s*.272,.229,d*.339,.124,.093,.298)
      cyl(body,spots,s*.272,.07,d*.339,.104,.127,.14)
    }
  }
  ball(body,spots,-.064,.944,-.104,.25,.07,.255)
  beam(body,cream,[0,.67,-.52],[.12,.296,-.689],.031)
  ball(body,spots,.105,.261,-.683,.059,.106,.051)
  const h=group(g,0,.889,.424)
  h.rotation.x=-.335
  mesh(h,pupil,cream).scale.set(.514,.464,.419)
  ball(h,spots,-.232,.083,.283,.21,.239,.09).rotation.y=-.49
  for(const s of sides) {
    const ear=group(h,s*.482,.163,0)
    ear.rotation.z=s*.29
    ball(ear,spots,s*.06,0,0,.184,.107,.104)
    ball(ear,peach,s*.077,0,.067,.118,.058,.052)
    cone(h,0xf6ba55,s*.24,.439,-.067,.099,.251,10).rotation.z=-.384*s
    ball(h,peach,s*.326,-.081,.305,.084,.045,.043)
  }
  eyes(h,.206,.044,.392,.061)
  ball(h,0xffbbae,0,-.157,.348,.299,.158,.121)
  for(const s of sides) ball(h,0x90444c,s*.092,-.13,.463,.024,.029,.012)
  cyl(g,0xd74432,0,.563,.462,.336,.312,.097)
  ball(g,gold,0,.426,.798,.104)
  box(g,0xb66022,0,.393,.893,.12,.016,.011)
}
function hen(g) {
  ball(g,cream,0,.397,-.071,.366,.344,.448)
  for(const s of sides){
    ball(g,0xf6b964,s*.287,.405,-.1,.126,.183,.275).rotation.x=.31
    ball(g,gold,s*.134,.052,.081,.091,.053,.137)
  }
  for(let i=-1;i<=1;i++) ball(g,0xdf8f49,i*.127,.589,-.386,.089,.246,.068).rotation.x=-.618
  const h=group(g,0,.68,.211)
  h.rotation.x=-.37
  ball(h,cream,0,0,0,.31,.301,.272)
  eyes(h,.135,.017,.246,.041)
  for(let i=-1;i<=1;i++) ball(h,0xf14c3a,0,.315-.03*Math.abs(i),i*.093,.049,.106,.07)
  for(const s of sides) ball(h,peach,s*.19,-.066,.201,.054,.035,.02)
  ball(h,0xeb4234,0,-.141,.22,.068,.078,.045)
  cone(h,0xff9b24,0,-.058,.314,.092,.168,9).rotation.x=PI/2
  const basket=group(g,-.494,0,.07)
  cyl(basket,0xad6333,0,.081,0,.247,.18,.147)
  torus(basket,0xe5aa56,0,.136,0,.232,.04).rotation.x=PI/2
  for(const s of sides) ball(basket,0xfff8d5,s*.082,.189,s*.048,.095,.127,.086).rotation.z=s*.31
}

function villager(g,id) {
  const fox=id==='fox',bear=id==='bear'
  const fur=fox?0xeb783a:bear?0xb86534:0xfdf0d9
  const dark=fox?0x713635:bear?0x753a28:0x597c92
  const shirt=fox?0x1ca88c:bear?0x4082aa:0x315fa9
  const trim=fox?0xffdb4a:bear?0xdb4635:cream
  const head=group(g,0,.962,0)
  head.rotation.set(-.338,0,fox?.064:-.036)
  mesh(head,pupil,fur).scale.set(.486,.421,.411)
  ball(g,shirt,0,.422,0,.329,.304,.26)
  cyl(g,shirt,0,.389,0,.298,.33,.293,20)
  for(const s of sides) {
    ball(g,fur,s*.142,.127,.027,.113,.128,.132)
    ball(g,dark,s*.142,.07,.076,.123,.071,.147)
    ball(g,shirt,s*.297,.474,0,.104,.164,.112).rotation.z=s*.46
    ball(g,fur,s*.355,.363,.027,.089,.11,.092)
    const ear=group(head,s*.299,.27,-.068)
    ear.rotation.z=-s*(fox?.4:.54)
    if(bear) {
      ball(ear,fur,0,.049,0,.164,.174,.104)
      ball(ear,0xffb58a,0,.069,.065,.111,.097,.059)
    } else {
      const size=fox?.48:.334
      cyl(ear,fox?fur:dark,0,.099,0,.029,.182,size,9)
      cone(ear,peach,0,.071,.065,.117,size*.74,8)
      if(fox) cone(ear,dark,0,.307,0,.064,.145,9)
    }
    if(fox) {
      ball(head,cream,s*.231,-.105,.253,.253,.144,.114).rotation.z=s*.31
      ball(head,dark,s*.196,.119,.366,.061,.018,.019).rotation.z=-s*.25
    }
    if(!fox&&!bear) {
      ball(head,dark,s*.278,.174,.177,.17,.215,.11).rotation.y=s*.7
      for(let i=0;i<2;i++) beam(head,ink,[s*.323,-.094,.282],[s*.52,-.064-i*.083,.291],.011)
    }
    ball(head,peach,s*.304,-.092,fox?.361:.32,.074,.037,.026).rotation.y=s*.46
  }
  eyes(head,.181,.014,.391,.057)
  ball(head,bear?0xffce86:cream,0,-.106,.369,bear?.199:.142,.113,.077)
  ball(head,fox||bear?ink:0xdd6962,0,-.063,.451,.048,.033,.024)
  beam(head,ink,[0,-.09,.448],[0,-.13,.443],.009,6)
  for(const s of sides) beam(head,ink,[0,-.13,.443],[.05*s,-.111,.438],.009,6)
  cyl(g,trim,0,.591,0,.327,.321,.092,24)
  if(fox) {
    ball(g,fur,.367,.421,-.274,.179,.382,.179).rotation.z=-.76
    ball(g,cream,.57,.619,-.258,.129,.173,.125).rotation.z=-.68
    box(g,0x8e4625,.02,.425,.254,.371,.062,.024).rotation.z=-.72
    box(g,0xd98234,.224,.326,.227,.246,.188,.107,.031)
    box(g,0xf5b057,.224,.366,.287,.254,.084,.036,.016)
    ball(g,gold,.224,.337,.311,.027)
    ball(head,0x59b53f,-.113,.404,.115,.159,.032,.085).rotation.z=-.38
  } else if(bear) {
    for(const s of sides){
      box(g,0x255c7c,s*.129,.438,.243,.069,.223,.037,.018)
      ball(g,gold,s*.129,.466,.27,.028)
      ball(g,trim,s*.069,.553,.305,.113,.063,.036).rotation.z=s*.534
    }
    box(g,0x58a2c7,0,.342,.266,.205,.111,.027,.012)
    const cap=group(head,0,.359,.048)
    cap.rotation.z=.064
    ball(cap,0xffaf2a,0,.037,0,.269,.117,.225)
    ball(cap,0xe98418,0,.012,.15,.247,.031,.183)
    ball(cap,dark,0,.154,0,.042)
  } else {
    for(const y of [.31,.422]) cyl(g,cream,0,y,0,.331,.335,.046,22).scale.z*=.926
    ball(g,0xea4741,0,.498,.306,.044,.112,.033)
    const hat=group(head,-.08,.369,.044)
    hat.rotation.z=.174
    cyl(hat,shirt,0,0,0,.244,.248,.073,24)
    cyl(hat,cream,0,.082,0,.275,.239,.12,24)
    ball(hat,cream,0,.142,0,.276,.051,.267)
    ball(hat,gold,0,.052,.239,.05)
    beam(g,dark,[-.237,.24,-.165],[-.421,.372,-.278],.063)
    beam(g,dark,[-.42,.362,-.278],[-.486,.597,-.196],.069)
    ball(g,cream,-.486,.61,-.192,.071,.103,.071)
  }
}

export function findModel(id,fruit=true) {
  const g=group()
  switch(id) {
    case 'mushroom':
      fungus(g,.056,-.058,.405,0xed3f36)
      fungus(g,-.317,.172,.227,0xff9329)
      fungus(g,.35,.23,.177,0xe35538)
      break
    case 'wood':
      for(const s of sides) log(g,.185*s,.182,0,.182,.841)
      log(g,0,.481,.041,.161,.814)
      for(const z of [-.248,.243]) torus(g,0xffc574,0,.305,z,.339,.024).scale.y*=.88
      g.rotation.y=.653
      break
    case 'crystal': geode(g);break
    case 'orange': citrus(g,fruit);break
    case 'shell': seashell(g);break
    case 'stardust': twinkle(g);break
    case 'milk': calf(g);break
    case 'egg': hen(g);break
    case 'fox':case 'bear':case 'cat':villager(g,id);break
  }
  return batch(g)
}

function lantern(g,x,y,z){
  const l=group(g,x,y,z)
  torus(l,steel,0,.291,0,.077,.018)
  cone(l,steel,0,.194,0,.196,.163,8)
  cyl(l,lamp,0,-.025,0,.136,.119,.291,8)
  cyl(l,steel,0,-.181,0,.151,.124,.055,8)
  for(const s of sides) beam(l,steel,[s*.098,.127,.093],[s*.081,-.182,.093],.014)
}
function oculus(p,x,y,z,r){
  const g=group(p,x,y,z)
  g.scale.setScalar(r)
  angledDisc(g,bark,0,0,0,1.19,.27)
  angledDisc(g,lamp,0,0,.169,.946,.127)
  torus(g,pine,0,0,.19,1.046,.116)
  for(const a of [0,PI/2]) box(g,cream,0,0,.236,1.88,.14,.134).rotation.z=a
  return g
}
function cottage(){
  const p=group()
  const profile=[[0,0],[1.92,0],[1.973,.201],[1.844,.52],[1.78,1.31],[1.906,2.23],[1.96,2.55],[0,2.55]]
  mesh(p,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),44),0xffe2aa).scale.z=.85
  for(let i=0;i<23;i++){
    const a=tau*i/23
    box(p,i%2?0xc57b51:0xe69a5e,1.877*sin(a),.176,1.614*cos(a),.552,.348,.299,.086).rotation.y=a
  }
  const roof=cap(p,0,2.69,0,2.653,0xdb3935,14)
  roof.scale.z*=.878
  for(let i=0;i<26;i++){
    const a=i*tau/26
    ball(p,0xffbc76,2.19*sin(a),2.273,1.9*cos(a),.335,.169,.316)
  }
  const attic=oculus(p,0,3.387,2.197,.439)
  attic.rotation.x=-.396
  cap(p,0,3.975,1.841,.747,0xee5639)
  const stack=group(p,-1.33,4.33,-.426)
  stack.rotation.z=.177
  cyl(stack,bark,0,0,0,.289,.334,1.34)
  cyl(stack,pine,0,.64,0,.394,.369,.229)
  cyl(stack,ink,0,.758,0,.265,.253,.026)
  for(const s of sides) {
    ball(p,s===1?0x67a746:0x92c941,s*.253,4.945,.056,.394,.116,.184).rotation.z=s*.48
    const w=group(p)
    w.scale.z=.866
    const pane=group(w)
    pane.rotation.y=s*.835
    oculus(pane,0,1.32,1.779,.412)
    box(pane,bark,0,.753,1.92,1.112,.279,.435,.064)
    box(pane,pine,0,.846,1.934,1.184,.129,.474,.043)
    for(let i=-2;i<=2;i++) {
      ball(pane,0x68a52d,i*.191,.907,1.994,.157,.144,.156)
      const f=flower(i%2?1:2)
      f.position.set(i*.191,.804,2.13)
      pane.add(f)
    }
    oculus(pane,1.489*s,1.289,-1.034,.417).rotation.y=s*2.173
  }
  const arch=group(p,0,0,1.49)
  for(const [r,z,c] of [[.803,.041,bark],[.713,.138,heartwood],[.603,.215,0x287673],[.549,.278,0x349c83]]){
    box(arch,c,0,.712,z,r*2,1.037,.153)
    angledDisc(arch,c,0,1.226,z,r,.153)
  }
  for(let i=-2;i<=2;i++)box(arch,0x297562,.2*i,.782,.36,.018,1.108,.021)
  oculus(arch,0,1.346,.365,.241)
  ball(arch,gold,.383,.821,.436,.074)
  for(let i=0;i<2;i++) {
    const step=cyl(arch,i?pine:bark,0,.067+.107*i,.426-i*.156,.91-i*.067,.948-i*.067,.134,24)
    step.scale.z=.497
  }
  beam(p,bark,[-.838,1.997,1.382],[-.838,1.997,1.724],.046)
  lantern(p,-.838,1.645,1.71)
  return batch(p)
}

function forestDetails(prop){
  const trunk=group()
  log(trunk,0,.386,0,.399,2.41).rotation.y=1.272
  const shell=group(trunk,.083,.921,0)
  ball(shell,0xff9f32,0,.193,0,.396,.385,.256)
  torus(shell,0xae573e,0,.198,.194,.227,.038)
  ball(shell,0xb75635,0,.198,.266,.073,.079,.028)
  ball(shell,0xb3ce48,.143,-.058,.012,.651,.164,.233)
  ball(shell,0xcce15a,.575,.094,.061,.244,.221,.197)
  for(const s of sides) {
    const x=.57+s*.099
    beam(shell,0x84a538,[x,.234,.124],[x+s*.043,.478,.127],.027)
    ball(shell,ink,x+s*.043,.478,.127,.064)
  }
  prop(batch(trunk),-26.21,1.24,2.32,.952)
  for(const [x,z,scale] of [[-24.14,-5.96,1.32],[-17.76,-4.98,1.01],[-27.21,-5.31,.83],[-23.72,3.37,.79],[-14.1,2.61,.9]]){
    const bed=group()
    bed.scale.setScalar(scale)
    for(let i=0;i<4;i++) {
      const a=tau*i/4, stem=group(bed,.433*sin(a),0,.45*cos(a))
      stem.rotation.y=a+.6
      const y=1.066+.247*sin(5*i)
      beam(stem,0x437a54,[0,0,0],[0,y*.851,0],.032)
      beam(stem,0x437a54,[0,y*.842,0],[0,y,.212],.034)
      for(const s of sides) ball(stem,0x63ae45,s*.157,.269,.05,.102,.329,.093).rotation.z=-s*.56
      const bud=group(stem,0,y-.077,.256)
      bud.rotation.x=-.61
      const color=[0x7aa6ff,0x9580e8,0xf27aa5,0x92cbea][i]
      cyl(bud,color,0,-.061,0,.077,.211,.329)
      for(let j=0;j<6;j++) ball(bud,color,.153*sin(tau*j/6),-.207,.151*cos(tau*j/6),.089,.081,.084)
      ball(bud,0xffcd5a,0,-.248,0,.091)
    }
    prop(batch(bed),x,z)
  }
}

function quarry(){
  const g=group()
  for(const s of sides){
    for(let i=0;i<4;i++){
      const side=group(g,s*(1.381+i*.234),0,-.861+i*.578)
      const h=3.83-.644*i+.135*s
      cyl(side,[0x676b8f,0x818bad,0x9ca4be,0x777ca0][i],0,h*.447,0,.848,1.029,h,6)
      rock(side,0,h*.921,0,.917,.457,.847,0xadbad2)
    }
    rock(g,s*2.187,.47,1.027,.998,.87,.883,0x858fb4)
    rock(g,s*1.825,.22,1.575,.655,.457,.503,0xadb3c9)
    crystal(g,s*2.009,.558,1.792,.232,1.368+.13*s,-s*.224)
    crystal(g,s*2.373,.588,1.674,.203,.949,-s*.494,0x567bfd)
  }
  rock(g,0,2.386,-.703,2.088,2.216,1.84,0x8088ac)
  rock(g,0,1.918,.683,2.061,1.781,.684,0x6a728f)
  rock(g,.443,3.365,.145,1.53,.716,1.026,0xa3abc8)
  for(const [x,y,h,a] of [[-1.123,3.54,1.586,.49],[-.72,3.876,1.826,.148],[-.411,3.887,1.484,-.335],[1.371,3.281,1.088,-.49]]){
    crystal(g,x,y,-.18,.29,h,a)
  }
  for(const [color,r,y,z] of [[0x3b3c60,1.432,1.4,1.224],[0x242140,1.192,1.391,1.343],[0x16142a,.932,1.34,1.426]]) {
    box(g,color,0,y/2,z,2*r,y,.146)
    angledDisc(g,color,0,y,z,r,.146)
  }
  for(const s of sides) {
    const post=group(g,s*1.385,1.304,1.582)
    post.rotation.z=s*.051
    box(post,0xa66639,0,0,0,.383,2.761,.383,.052)
    for(const y of [-1.113,.988]) {
      box(post,steel,0,y,0,.417,.233,.412,.028)
      ball(post,0xa8bcca,0,y,.205,.046)
    }
    beam(g,pine,[s*1.396,1.734,1.538],[s*.717,2.62,1.538],.131,6)
    crystal(g,s*.853,.017,1.613,.087,.396,.323*s,0x2a6fdf)
    rock(g,s*.936,.089,1.744,.183,.147,.16,steel)
    box(g,0x363349,s*.748,.641,1.506,.091,1.291,.087)
    box(g,0x363349,s*.532,1.524,1.506,.093,.663,.087).rotation.z=s*.781
    lantern(g,s*1.425,2.039,1.969)
    beam(g,bark,[s*1.425,2.388,1.691],[s*1.425,2.388,1.969],.047)
  }
  box(g,bark,0,2.713,1.648,3.904,.436,.513,.061)
  box(g,0x363349,0,1.762,1.506,.647,.094,.092)
  box(g,pine,0,2.924,1.678,4.047,.138,.54,.047)
  for(const s of sides) {
    box(g,steel,s*1.425,2.776,1.675,.248,.581,.601,.031)
    ball(g,0xa8bcca,s*1.425,2.716,1.971,.063)
  }
  const badge=group(g,0,2.881,1.924)
  badge.rotation.x=-.264
  angledDisc(badge,bark,0,0,0,.615,.173)
  angledDisc(badge,0x385572,0,0,.074,.53,.092)
  torus(badge,heartwood,0,0,.098,.51,.058)
  for(const s of sides){
    const facet=cone(badge,s===1?0xb6faff:0x24cfff,0,.177*s,.204,.255,.354,4)
    if(s<0) facet.rotation.x=PI
  }
  return batch(g)
}

function tracks(prop) {
  const g=group()
  const path=[[0,1.513],[0,1.833],[-.037,2.119],[-.216,2.347],[-.59,2.451],[-1.046,2.475],[-1.573,2.46],[-2.133,2.414],[-2.634,2.284],[-3.083,2.054],[-3.443,1.739],[-3.671,1.307],[-3.741,.841],[-3.757,.318],[-3.769,-.244],[-3.77,-.728]]
  for(const s of sides){
    let prev
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i],[a,b]=path[Math.max(i-1,0)],[c,d]=path[Math.min(i+1,path.length-1)]
      const angle=Math.atan2(c-a,d-b)
      const pt=[x+.281*s*cos(angle),.096,z-.281*s*sin(angle)]
      if(prev)beam(g,steel,prev,pt,.048,6)
      prev=pt
      if(s>0)box(g,i%2?bark:pine,x,.046,z,.939,.088,.164).rotation.y=angle
    }
  }
  prop(batch(g),21,-5)
  const wagon=group()
  wagon.rotation.y=.151
  for(const s of sides) {
    box(wagon,steel,0,.42*s+.76,0,1.032,.136,1.238,.026)
    for(const z of sides) {
      const wheel=group(wagon,.345*s,.338,.37*z)
      wheel.rotation.y=s*PI/2
      angledDisc(wheel,steel,0,0,0,.207,.133)
      angledDisc(wheel,0xa0afc8,0,0,.077,.129,.042)
      ball(wheel,steel,0,0,.091,.071)
    }
    box(wagon,0xab6635,s*.443,.794,0,.104,.714,1.203)
    box(wagon,0xc38144,0,.794,s*.545,.891,.714,.104)
    for(const z of sides)box(wagon,steel,.444*s,.781,.562*z,.139,.754,.138)
    for(const y of [.553,.776,.999])box(wagon,bark,0,y,s*.59,.828,.029,.031)
  }
  geode(group(wagon,0,.993,0))
  prop(batch(wagon),17.287,-4.14,1.061,1.303)
}

export function wild({add,prop}) {
  add('mushroomHouse',cottage(),-21,-5,4.2,3.4)
  forestDetails(prop)
  add('mine',quarry(),21,-5,5,3.5)
  tracks(prop)
  for(const [x,z,size] of [[14,-6,2],[17.5,-7.11,2.8],[25.2,-6.316,2.9],[27.6,-5.28,2.31],[28.77,-3.69,1.16],[14.62,2.234,1.13],[26.92,4.407,1.36],[20.1,6.302,.83]]){
    const b=group()
    rock(b,0,.24*size,0,size*.648,size*.789,size*.573,0x8c93ad)
    rock(b,-.38*size,.101,-.1,.435*size,size*.451,.52*size,0x6d7296)
    rock(b,.51*size,.056,.31*size,.393*size,.363*size,.332*size,0xb1bbcb)
    prop(batch(b),x,z,1.32*size,size)
  }
  return (t,dusk)=>{lamp.emissiveIntensity=.21+dusk*(1+.095*sin(t*4.6))}
}

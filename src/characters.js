import * as T from '../vendor/build/three.module.min.js'
import {group, box, ball, cyl, beam, mesh, batch} from './shapes.js'

const ink=0x371c25, milk=0xfff5d6, gold=0xffb631, berry=0xe64235
const shine=new T.MeshBasicMaterial({color:0xffffff})
const leftRight=[-1,1]
const roundFace=new T.SphereGeometry(1,28,18)

function daisy(parent,x,y,z,r) {
  const flower=group(parent,x,y,z)
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3
    ball(flower,milk,Math.sin(a)*r*.62,Math.cos(a)*r*.62,0,r*.32,r*.47,r*.23).rotation.z=-a
  }
  ball(flower,gold,0,0,r*.2,r*.45,r*.45,r*.29)
}

function eyes(head,x,y,z,r) {
  const pair=group(head,0,y,z)
  for(const s of leftRight) {
    const eye=group(pair,x*s)
    eye.rotation.y=s*.32
    ball(eye,ink,0,0,0,r,r*1.34,r*.69)
    ball(eye,shine,-r*.24,r*.49,r*.6,r*.31)
    ball(eye,0xffcfab,r*.33,-r*.58,r*.56,r*.13)
  }
  return batch(pair)
}

function strawHat(head) {
  const hat=group(head,0,.299,-.026)
  hat.rotation.z=.042
  hat.scale.z=.94
  const profile=[
    [.35,-.016],[.62,-.046],[.739,-.061],[.76,-.044],[.745,-.023],
    [.49,.038],[.469,.198],[.424,.264],[.35,.291],[0,.296]
  ].map(([x,y])=>new T.Vector2(x,y))
  mesh(hat,new T.LatheGeometry(profile,36),0xf1b748)
  for(const [r,y,t,color] of [[.748,-.04,.02,0xd68a28],[.69,-.006,.007,0xffe08c],
    [.626,.009,.007,0xffe08c],[.458,.216,.008,0xffe08c],[.374,.283,.007,0xffe08c]]) {
    mesh(hat,new T.TorusGeometry(r,t,6,36),color,0,y,0).rotation.x=Math.PI/2
  }
  cyl(hat,berry,0,.105,0,.483,.504,.126,32)
  cyl(hat,0xff8d50,0,.058,0,.505,.505,.018,32)
  const bow=group(hat,.412,.11,.293)
  bow.rotation.y=.95
  for(const s of leftRight) {
    ball(bow,berry,.09*s,0,0,.102,.078,.049).rotation.z=s*.31
  }
  daisy(bow,0,.01,.052,.09)
  beam(hat,0x6c9b2e,[0,.287,0],[.03,.415,0],.019)
  ball(hat,0x8bd946,.129,.476,0,.146,.057,.07).rotation.z=.59
  ball(hat,0x6cba32,-.061,.448,0,.117,.054,.065).rotation.z=-.46
}

function wateringCan(parent) {
  const can=group(parent)
  const blue=0x1b9ae4, rim=0x65d9fc
  const handle=mesh(can,new T.TorusGeometry(.113,.024,8,22),rim,0,0,.099)
  handle.rotation.y=Math.PI/2
  cyl(can,blue,0,-.059,.24,.158,.176,.266,24)
  cyl(can,rim,0,-.186,.24,.18,.18,.035,24)
  cyl(can,rim,0,.071,.24,.167,.167,.028,24)
  cyl(can,0x185482,0,.085,.24,.116,.116,.006,24)
  cyl(can,0x48c9fa,0,.089,.24,.093,.093,.005,24)
  const motif=group(can,.169,-.056,.24)
  motif.rotation.y=Math.PI/2
  daisy(motif,0,0,0,.093)
  beam(can,blue,[0,-.137,.35],[0,.036,.615],.048,14)
  const nozzle=group(can,0,.036,.615)
  nozzle.rotation.x=1
  cyl(nozzle,gold,0,0,0,.106,.048,.1,18)
  cyl(nozzle,0xffdb73,0,.055,0,.109,.109,.022,18)
  for(let i=0;i<7;i++) {
    const a=i*Math.PI/3, r=i ? .066 : 0
    cyl(nozzle,0x995022,Math.sin(a)*r,.067,Math.cos(a)*r,.012,.012,.006,8)
  }
  return batch(can)
}

function gardenHoe(parent) {
  const hoe=group(parent)
  beam(hoe,0xcf8134,[0,0,-.21],[0,0,.762],.048)
  beam(hoe,0x98402a,[0,0,-.208],[0,0,.105],.052)
  for(const z of [-.203,.104,.619,.662]) {
    beam(hoe,gold,[0,0,z],[0,0,z+.027],.056)
  }
  box(hoe,0x45556b,0,0,.742,.176,.145,.139,.036)
  box(hoe,0x667992,0,-.114,.74,.32,.181,.083,.028)
  box(hoe,0xc3d8e1,0,-.204,.737,.322,.054,.065,.016)
  for(const s of leftRight) ball(hoe,gold,.087*s,0,.74,.012,.028,.028)
  return batch(hoe)
}

export function farmer() {
  const root=group(), body=group(root), head=group(body,0,1.115,-.055)
  const skin=0xffc18c, hair=0x763b29, denim=0x277f9f, leather=0x995022
  const arms=[], legs=[]
  ball(body,milk,0,.532,0,.296,.245,.21)
  ball(body,denim,0,.385,0,.32,.175,.23)
  box(body,denim,0,.489,.139,.38,.25,.165,.066)
  box(body,0x4da5b4,0,.448,.218,.193,.11,.03,.014)
  box(body,leather,0,.525,-.243,.46,.43,.258,.093)
  box(body,0xe9963a,0,.586,-.342,.42,.216,.13,.058)
  box(body,0x743f29,0,.5,-.399,.098,.14,.031,.015)
  ball(body,gold,0,.489,-.414,.035)
  ball(body,berry,0,.691,.047,.295,.078,.214)
  ball(body,berry,-.106,.645,.197,.063,.112,.04).rotation.z=-.73
  mesh(head,roundFace,skin,0,0,.012).scale.set(.496,.439,.443)
  mesh(head,roundFace,hair,0,.038,-.085).scale.set(.547,.486,.47)
  for(const s of leftRight) {
    const leg=group(body,.153*s,.33,0)
    cyl(leg,denim,0,-.083,0,.119,.117,.166)
    ball(leg,0x703727,0,-.26,.039,.138,.069,.177)
    ball(leg,0xbd522d,0,-.22,.037,.14,.1,.176)
    cyl(leg,0xe57939,0,-.143,0,.139,.126,.077)
    legs.push(batch(leg))
    const arm=group(body,.261*s,.614,0)
    ball(arm,milk,.049*s,-.077,0,.112,.139,.115)
    ball(arm,skin,.09*s,-.209,.029,.096,.121,.104)
    arms.push(batch(arm))
    box(body,denim,.153*s,.608,.153,.085,.21,.077,.027).rotation.z=-s*.194
    ball(body,gold,.144*s,.568,.219,.034,.034,.022)
    ball(head,skin,.468*s,-.048,.04,.093,.105,.076)
    ball(head,0xf38b66,.485*s,-.056,.095,.043,.052,.027)
    // Low bunches are visible from either side of the brim.
    ball(head,hair,.48*s,-.27,-.129,.15,.171,.145)
    ball(head,berry,.458*s,-.172,-.087,.115,.058,.114)
    ball(head,hair,.428*s,.073,.174,.109,.227,.14).rotation.z=s*.19
    ball(head,0x894329,.271*s,.213,.299,.15,.096,.08).rotation.z=-s*.66
    ball(head,0xff826a,.272*s,-.094,.365,.084,.044,.022).rotation.y=s*.57
    ball(head,hair,.182*s,.099,.417,.05,.012,.012).rotation.y=s*.4
  }
  ball(head,0x894329,-.072,.238,.352,.213,.083,.083).rotation.z=.26
  ball(head,hair,.138,.244,.353,.128,.076,.089).rotation.z=-.45
  ball(head,ink,0,-.111,.44,.061,.047,.013)
  ball(head,skin,0,-.083,.449,.075,.019,.009)
  ball(head,0xff8178,0,-.135,.449,.04,.017,.007)
  strawHat(head)
  batch(head)
  const gaze=eyes(head,.174,-.014,.431,.057)
  batch(body)
  const can=wateringCan(body), hoe=gardenHoe(body)
  const spray=group(body)
  for(let i=0;i<9;i++){
    const f=i/9
    ball(spray,0x66ddff,.044*Math.sin(i*4),-.25*f,.21*f,.021,.037,.021)
  }
  const grip=new T.Vector3(-.09,-.209,.029)
  can.visible=hoe.visible=false
  head.rotation.x=-.405
  root.userData.animate=(t,walk,action,tool)=>{
    const step=Math.sin(t*12)*walk
    body.position.y=.012*Math.sin(t*3)+.061*Math.abs(step)
    body.rotation.x=.063*walk+.204*action
    head.position.y=1.115-.043*action
    head.rotation.x=-.405+.026*Math.sin(t*3)-.055*action
    head.rotation.z=.038*step+.021*Math.sin(t*1.63)
    gaze.scale.y=blink(t+.91)
    for(let i=0;i<2;i++) {
      legs[i].rotation.x=leftRight[i]*step*.69
      arms[i].rotation.x=-leftRight[i]*step*.64-1.62*action
      arms[i].rotation.z=leftRight[i]*(.091+.19*action)
    }
    can.visible=tool==='water'
    hoe.visible=tool==='hoe'
    spray.visible=can.visible&&action>.8
    if(spray.visible) spray.position.set(-.18-(1-action)*.72,.24+(1-action)*.41,.8)
    if(can.visible || hoe.visible) {
      const arm=arms[0], held=can.visible?can:hoe
      arm.rotation.x=(can.visible?-1.14-.94*action:-.85-.58*action)+step*.13
      arm.rotation.z=-.569+.419*action
      held.position.copy(grip).applyQuaternion(arm.quaternion).add(arm.position)
      const pitch=can.visible ? .635*action : -1.09+1.34*action
      const yaw=can.visible ? -.864+1.21*action : -.928+1.308*action
      held.rotation.set(pitch+step*.053,yaw,0,'YXZ')
    }
  }
  return root
}

function blink(t) {
  return Math.min(1,.079+Math.abs(Math.sin(t*.816))*14)
}

export function bunny() {
  const root=group(), body=group(root), head=group(body,0,.814,-.019)
  const cream=0xfff3dd, rose=0xf27a85, coral=0xe95366
  const ears=[], feet=[]
  ball(body,cream,0,.261,-.265,.147)
  ball(body,rose,0,.442,0,.235,.199,.18)
  cyl(body,rose,0,.321,0,.192,.31,.267,24)
  cyl(body,coral,0,.215,0,.307,.321,.045,24)
  for(let i=0;i<16;i++) {
    const a=i*Math.PI/8
    ball(body,cream,.254*Math.sin(a),.198,.254*Math.cos(a),.073,.042,.072)
  }
  ball(body,cream,0,.458,.123,.199,.07,.068)
  daisy(body,0,.407,.202,.071)
  mesh(head,roundFace,cream).scale.set(.433,.374,.367)
  for(const s of leftRight) {
    const ear=group(head,.166*s,.213,-.046)
    ball(ear,cream,0,.257,0,.12,.346,.089)
    ball(ear,0xffabba,0,.295,.05,.078,.265,.052)
    ears.push(batch(ear))
    const foot=group(body,.138*s,.218,0)
    ball(foot,cream,0,-.121,.047,.098,.097,.139)
    feet.push(batch(foot))
    ball(body,cream,.241*s,.352,.079,.088,.144,.091).rotation.z=s*.349
    ball(head,0xff9899,.245*s,-.091,.294,.075,.039,.022).rotation.y=s*.655
    ball(head,ink,.029*s,-.089,.356,.032,.024,.012)
    ball(head,cream,.029*s,-.078,.363,.032,.024,.012)
  }
  ball(head,0x993f42,0,-.057,.367,.034,.022,.018)
  const hairpin=group(head,-.254,.247,.212)
  hairpin.rotation.set(-.42,-.368,0)
  daisy(hairpin,0,0,0,.125)
  ball(hairpin,0x8db637,-.1,-.053,-.017,.074,.039,.025).rotation.z=-.65
  batch(head)
  const gaze=eyes(head,.165,-.019,.339,.045)
  batch(body)
  head.rotation.x=-.35
  root.userData.animate=(t,walk,action)=>{
    const hop=Math.sin(t*11)*walk
    body.position.y=Math.sin(t*3.15)*.009+Math.abs(hop)*.088+action*.116
    head.rotation.z=Math.sin(t*1.56)*.086
    head.rotation.x=-.35+.039*Math.sin(t*3.15)+.187*action
    gaze.scale.y=blink(t+1.58)
    for(let i=0;i<2;i++) {
      ears[i].rotation.z=-leftRight[i]*(.231+.07*Math.cos(t*3+i)+.264*action)
      feet[i].rotation.x=leftRight[i]*hop*.48
    }
  }
  root.userData.animate(0,0,0)
  return root
}

export function chick() {
  const root=group(), body=group(root,0,.256,0)
  ball(body,0xffdc4a,0,0,0,.226,.217,.215)
  for(const s of leftRight) {
    ball(body,0xffb728,s*.201,-.046,-.023,.056,.094,.117)
    ball(body,ink,s*.094,.022,.191,.026,.036,.017)
    ball(body,0xff9471,s*.132,-.022,.167,.035,.019,.018)
    ball(root,0xef7822,s*.086,.04,.02,.057,.04,.087)
  }
  ball(body,0xff8124,0,-.018,.214,.057,.032,.05)
  ball(body,gold,-.018,.219,-.014,.044,.073,.037).rotation.z=.52
  body.rotation.x=-.307
  batch(body)
  batch(root)
  root.userData.animate=(t,walk,action)=>{
    body.position.y=.256+.027*Math.abs(Math.sin(t*14))*walk
    body.rotation.z=Math.sin(t*14)*walk*.17
    body.rotation.x=-.307+.096*Math.cos(t*3.7)+action*1.41
  }
  return root
}

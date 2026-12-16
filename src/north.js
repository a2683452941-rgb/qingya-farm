import * as T from '../vendor/build/three.module.min.js'
import {group,mesh,box,cyl,cone,beam,torus,batch} from './shapes.js'
import {flower} from './plants.js'

const {PI,cos,sin}=Math
const sides=[-1,1], tau=2*PI
const cream=0xfff2ca, oak=0xa95e36, dark=0x6f3729, honey=0xf3ae5c, gold=0xffc335
const teal=0x268a8a, berry=0xdf4752, ink=0x363050, glass=0x80dbe7
const sphere=new T.SphereGeometry(1,9,6)

function oval(p,c,x,y,z,w,h=w,d=w) {
  const o=mesh(p,sphere,c,x,y,z)
  o.scale.set(w,h,d)
  return o
}
function disk(p,c,x,y,z,r,d){
  return cyl(p,c,x,y,z,r,r,d,24).rotateX(PI/2)
}
function cutout(points,d,b=.018) {
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  return new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1})
}
const starShape=cutout(Array.from({length:10},(_,i)=>{
  const r=i%2?.52:1
  return [r*sin(i*PI/5),r*cos(i*PI/5)]
}),.22,.063)
function star(p,x,y,z,size,c=gold) {
  const m=mesh(p,starShape,c,x,y,z)
  m.scale.setScalar(size)
  return m
}
function planter(p,x,y,z) {
  const pot=group(p,x,y,z)
  cyl(pot,0xe58149,0,.192,0,.34,.239,.386)
  cyl(pot,0xffb46c,0,.356,0,.38,.38,.12)
  cyl(pot,dark,0,.409,0,.301,.301,.024)
  for(let i=0;i<7;i++){
    const a=i*tau/7
    const f=flower(i%3)
    f.position.set(.225*sin(a),.415,.225*cos(a))
    f.rotation.y=a
    pot.add(f)
    oval(pot,i%2?0x7dbc37:0x50a34a,.245*sin(a),.454,.245*cos(a),.133,.087,.202).rotation.y=a
  }
  return pot
}

function arch(p,x,y,z,r,h,color) {
  box(p,color,x,y+h/2,z,2*r,h+.01,.098)
  disk(p,color,x,y+h,z,r,.098)
}
function windowPane(p,x,y,z) {
  const g=group(p,x,y,z)
  arch(g,0,0,0,.48,.67,dark)
  arch(g,0,.067,.04,.403,.6,cream)
  arch(g,0,.123,.072,.335,.547,glass)
  box(g,cream,0,.68,.139,.74,.063,.042)
  box(g,cream,0,.545,.14,.057,.97,.053)
  box(g,oak,0,.014,.108,1.09,.103,.28,.025)
  return g
}

function door(p,x,y,z,c) {
  const g=group(p,x,y,z)
  for(const [radius,d,col] of [[.703,0,dark],[.63,.054,honey],[.562,.11,dark],[.516,.156,c]]) arch(g,0,0,d,radius,1.26,col)
  for(let i=-2;i<=2;i++) box(g,dark,.217*i,.566,.206,.011,1.072,.006)
  disk(g,dark,0,1.322,.206,.314,.056)
  disk(g,glass,0,1.322,.237,.266,.047)
  torus(g,cream,0,1.322,.252,.257,.024)
  for(const s of sides) box(g,cream,0,1.322,.271,.04,.481,.033).rotation.z=s*.785
  disk(g,dark,.359,.747,.221,.102,.057)
  oval(g,gold,.359,.747,.286,.071)
  box(g,oak,0,-.072,.252,1.687,.147,.566,.046)
  box(g,honey,0,-.01,.273,1.7,.085,.529,.033)
}

function roof(p,width,workshop) {
  const cols=workshop?8:12, span=workshop?3.77:5.35
  const reach=workshop?width/2+.38:1.861
  const rise=workshop?1.699:1.34
  const slope=Math.hypot(reach,rise), count=workshop?6:5
  const w=span/cols, d=slope/count
  const colors=workshop?[0x27878c,0x4ca8a0,0x3ea28e,0x408999]:[0xe8495c,0xf0727b,0xe35861,0xff8f87]
  const top=group(p,0,2.43,0)
  top.rotation.y=workshop?PI/2:0
  const breadth=span-.69, depth=reach-.39
  mesh(top,cutout([[-depth,0],[depth,0],[0,rise]],breadth,0),workshop?0xffd787:cream,-breadth/2,-.012,0).rotation.y=PI/2
  const tile=cutout([[-w*.464,-d*.55],[w*.464,-d*.55],[w*.464,d*.36],[w*.32,d*.566],[0,d*.644],[-w*.32,d*.566],[-w*.464,d*.36]],.043,.016)
  tile.rotateX(PI/2)
  for(const s of sides){
    const g=group(top,0,rise,0)
    g.rotation.set(Math.atan2(rise,reach),s===1?0:PI,0,'YXZ')
    box(g,dark,0,-.07,slope/2,span,.16,slope,.045)
    box(g,oak,0,-.09,slope,span+.12,.184,.177,.048)
    for(let i=0;i<cols;i++) for(let j=0;j<count;j++){
      mesh(g,tile,colors[(i*i+3*j+j*i+Math.floor(i/2))%4],(i-cols/2+.5)*w,.087,(j+.444)*d).rotation.x=-.185
    }
    for(const k of sides){
      box(g,oak,span*k/2,0,slope*.5,.117,.222,slope+.1,.032)
      box(g,honey,(span*.5+.057)*k,-.015,slope*.5,.034,.091,slope+.08)
    }
  }
  beam(top,colors[0],[-span/2-.073,rise+.04,0],[span/2+.073,rise+.04,0],.143)
  const chimney=group(p,-1.47,3.446,-.54)
  box(chimney,0xb75b48,0,0,0,.502,1.555,.472,.043)
  for(let i=0;i<4;i++){
    box(chimney,i%2?0xe48156:0xda735b,i%2?.126:-.133,.547-i*.19,.242,.226,.126,.032)
  }
  box(chimney,dark,0,.74,0,.662,.192,.58,.044)
  box(chimney,ink,0,.843,0,.442,.023,.364)
}

function buns(p) {
  for(let i=0;i<3;i++){
    const g=group(p,.241+.59*i,.936,.011)
    box(g,honey,0,-.127,0,.544,.067,.53,.025)
    if(i===0) {
      for(const k of sides) {
        oval(g,0xef9f33,.081*k,0,0,.089,.081,.292).rotation.y=.12*k
        for(let j=-1;j<=1;j++) box(g,cream,.081*k,.064,j*.105,.089,.021,.029).rotation.y=-.4
      }
    } else if(i===1){
      cyl(g,berry,0,0,0,.233,.23,.187,16)
      cyl(g,cream,0,.099,0,.246,.244,.083,16)
      for(let j=0;j<6;j++) oval(g,berry,.148*sin(j*PI/3),.155,.148*cos(j*PI/3),.05,.067,.054)
    } else {
      for(let j=0;j<3;j++){
        oval(g,0xdf8130,j===2?0:.114*(2*j-1),j===2?.153:0,-.06,.139,.102,.138)
        oval(g,cream,j===2?0:.114*(2*j-1),j===2?.245:.091,-.038,.079,.014,.02)
      }
    }
  }
}

// A bunny-shaped loaf on the ridge identifies the bakery from across the square.
function loafSign(p) {
  const sign=group(p,0,3.041,1.268)
  sign.rotation.x=-.46
  oval(sign,dark,0,0,0,1.078,.613,.234)
  oval(sign,cream,0,0,.087,1.021,.559,.21)
  const bread=group(sign,0,0,.316)
  for(const s of sides) {
    oval(bread,0xcc7629,s*.371,.453,-.116,.144,.302,.142).rotation.z=-s*.291
    oval(bread,0xf4a945,s*.371,.446,-.04,.108,.246,.096).rotation.z=-s*.291
  }
  oval(bread,0xe89132,0,0,0,.758,.418,.263)
  oval(bread,0xffc360,0,-.041,.066,.718,.342,.223)
  for(const s of sides) {
    oval(bread,ink,s*.245,-.042,.276,.043,.065,.03)
    oval(bread,0xff8661,s*.413,-.097,.242,.083,.041,.021)
  }
  oval(bread,dark,0,-.101,.29,.06,.038,.016)
  for(let i=-1;i<=1;i++) oval(bread,cream,.256*i,.205,.214,.057,.107,.027).rotation.z=-.46
}

function cog(p,x,y,z,r,c) {
  const g=group(p,x,y,z)
  torus(g,c,0,0,0,.73*r,.197*r)
  for(let i=0;i<10;i++){
    const a=i*PI/5
    box(g,c,r*.963*sin(a),r*.963*cos(a),0,r*.302,r*.327,r*.22).rotation.z=-a
  }
  for(let i=0;i<3;i++) box(g,c,0,0,0,r*.16,r*1.41,r*.16).rotation.z=i*PI/3
  disk(g,dark,0,0,.058,r*.311,.135)
  disk(g,honey,0,0,.129,r*.192,.071)
  return g
}
function shopHouse(workshop) {
  const p=group(), width=workshop?4.259:4.8
  const fill=workshop?0xffd787:0xffe3bd, z=1.53
  box(p,0xac6c50,0,.195,0,width+.17,.38,3.17,.086)
  box(p,fill,0,1.338,0,width,2.228,3.04,.051)
  for(const s of sides){
    for(const j of sides) box(p,oak,width*.49*s,1.371,z*j,.181,2.22,.175,.03)
    box(p,dark,0,.343,s*z,width,.134,.11)
    box(p,oak,0,2.368,s*z,width+.16,.163,.147)
    box(p,dark,width*.5*s,.335,0,.132,.136,3.13)
    windowPane(p,width*.5*s,.815,0).rotation.y=s*PI/2
  }
  roof(p,width,workshop)
  const front=group(p,0,.16,z)
  box(front,oak,-.334,1.111,.04,.101,2.14,.126)
  door(front,-1.164,0,0,workshop?0x347889:berry)
  if(workshop) {
    windowPane(front,.906,.749,0)
    disk(front,dark,0,2.875,.275,.632,.131)
    disk(front,0x275462,0,2.875,.343,.552,.058)
    cog(front,0,2.875,.403,.47,gold)
    box(front,oak,.853,.528,.317,1.996,.132,.621,.026)
    for(const s of sides) box(front,dark,.865+s*.784,.206,.325,.139,.717,.164)
    for(let i=0;i<3;i++){
      const crate=group(front,.251+i*.574,.63,.343)
      cyl(crate,[0xdc5047,teal,0xfac930][i],0,.127,0,.148,.156,.277)
      cyl(crate,cream,0,.269,0,.165,.161,.065)
      beam(crate,oak,[0,.249,0],[.13,.569+i*.05,-.038],.028)
    }
    for(let i=0;i<5;i++){
      const x=-2.032+.191*i
      const z=.254+sin(i)*.055
      box(front,i%2?oak:honey,x,.199,z,.137,.721+.13*i,.152).rotation.z=.27
    }
  } else {
    box(front,dark,.861,1.122,0,2.254,1.708,.148,.05)
    box(front,0x80503c,.861,1.125,.091,2.099,1.54,.132)
    box(front,glass,.861,1.489,.162,2.061,.785,.042)
    for(let i=0;i<3;i++) box(front,cream,.172+i*.682,1.5,.196,.056,.844,.062)
    box(front,oak,.862,.399,.25,2.231,.839,.671,.042)
    box(front,dark,.862,.78,.279,2.347,.099,.701,.038)
    buns(group(front,0,0,.434))
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.468,c=i%2?cream:0xff7380
      box(front,c,x,2.178,.425,.466,.117,1.001,.049).rotation.x=.347
      disk(front,c,x,1.968,.871,.23,.133)
    }
    loafSign(p)
  }
  return batch(p)
}

function square(prop) {
  const base=group(), colors=[0xdba985,0xf2c296,0xf3ccaa,0xf6d5b5,0xebbd94]
  for(let i=-8;i<=8;i++) for(let j=-9;j<=9;j++){
    const x=j*.682+(i%2)*.336, z=i*.555
    if((x/6.61)**2+(z/4.59)**2>1||x>5.93) continue
    box(base,colors[Math.abs(j*7+2*i+i*j)%5],x,.005,z,.666,.022,.535)
  }
  for(let i=0;i<36;i++){
    const a=tau*i/36
    box(base,i%2?0xe49c76:cream,2.46*sin(a),.024,2.46*cos(a),.412,.031,.317).rotation.y=a
  }
  batch(base)
  base.children.at(-1).castShadow=false
  prop(base,-.086,-17)
  for(const s of sides){
    const seat=group()
    for(let j=-1;j<=1;j++)box(seat,oak,0,.481,j*.189,1.98,.111,.172,.034)
    for(let j=0;j<2;j++)box(seat,honey,0,.758+j*.215,-.218,2.053,.176,.118,.035)
    for(const u of sides){
      box(seat,dark,u*.816,.523,-.248,.114,1.047,.114)
      box(seat,dark,u*.816,.283,.218,.114,.556,.114)
      box(seat,oak,u*.816,.684,0,.137,.107,.602,.035)
      oval(seat,gold,u*.816,.961,-.15,.045)
      planter(seat,u*1.463,0,0).scale.setScalar(1.1)
    }
    batch(seat)
    seat.rotation.y=-s*.351
    prop(seat,s*4.33,-14.22,3.2,.96)
  }
  const festoon=group()
  for(const s of sides){
    const x=s*3.607
    cyl(festoon,oak,x,1.392,0,.061,.088,2.794)
    cyl(festoon,dark,x,.172,0,.142,.188,.351)
    oval(festoon,gold,x,2.796,0,.134)
    star(festoon,x,2.99,0,.194)
    planter(festoon,x+s*.442,0,0)
  }
  const y=i=>2.732-.499*sin(i*PI/16)
  for(let i=0;i<16;i++){
    const x=(i-8)*.451
    beam(festoon,dark,[x,y(i),0],[x+.451,y(i+1),0],.016,5)
    if(i%2===0){
      mesh(festoon,cutout([[-.201,0],[.201,0],[0,-.357]],.02,0),[berry,0x4bbfab,gold,0xff958b][i/2%4],x+.226,y(i+.5),0).rotation.z=(y(i+1)-y(i))/.451
    }else{
      oval(festoon,cream,x+.226,y(i+.5)-.075,0,.076,.102,.076)
    }
  }
  prop(batch(festoon),0,-10.9)
}

function fountain(){
  const p=group(), blue=0x40c9e2
  cyl(p,0xaf735e,0,.142,0,1.398,1.492,.223,32)
  cyl(p,0xf3c893,0,.331,0,1.346,1.318,.294,32)
  cyl(p,blue,0,.472,0,1.229,1.229,.081,36)
  for(let i=0;i<20;i++){
    const a=i*PI/10
    box(p,i%2?0xf7d7ab:cream,1.288*sin(a),.49,1.288*cos(a),.415,.154,.255,.033).rotation.y=a
  }
  for(const [y,r1,r2,h,c] of [[.591,.329,.548,.176,cream],[.906,.229,.291,.496,0xf6c085],[1.149,.706,.244,.29,cream],[1.336,.697,.697,.098,0xffd097],[1.378,.608,.608,.036,blue],[1.555,.136,.251,.359,cream]]){
    cyl(p,c,0,y,0,r1,r2,h,24)
  }
  oval(p,gold,0,1.776,0,.165)
  star(p,0,2.109,-.03,.362)
  for(let j=0;j<8;j++){
    const a=j*PI/4
    const arc=new T.QuadraticBezierCurve3(
      new T.Vector3(.612*sin(a),1.394,.612*cos(a)),
      new T.Vector3(1.083*sin(a),1.508,1.083*cos(a)),
      new T.Vector3(1.092*sin(a),.496,1.092*cos(a))
    )
    mesh(p,new T.TubeGeometry(arc,13,.034,6,false),0x9bf4fc)
    oval(p,0xd8ffff,1.087*sin(a),.532,1.087*cos(a),.096,.046,.091)
  }
  batch(p)
  const drops=group(p)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    oval(drops,0xe7fffd,sin(a),0,cos(a),.049,.081,.049)
  }
  batch(drops)
  return {p,drops}
}

function windmill(){
  const p=group()
  cyl(p,0xae714f,0,.329,0,1.664,1.793,.652,24)
  cyl(p,cream,0,2.071,0,1.115,1.664,3.087,24)
  for(const [r,y,c,h] of [[1.699,.656,0xde8649,.137],[1.434,2.107,0xe59450,.143],[1.303,3.465,dark,.16],[1.524,3.59,oak,.131]]){
    cyl(p,c,0,y,0,r,r+.016,h,24)
  }
  for(let i=0;i<18;i++){
    const a=i*tau/18
    box(p,i%2?0xd58a5d:0xe89d61,1.697*sin(a),.323,1.697*cos(a),.554,.372,.114,.036).rotation.y=a
    if(i%3===0){
      const g=group(p)
      g.rotation.y=a
      windowPane(g,0,2.23,1.343).rotation.x=-.175
      if(i!==0)windowPane(g,0,.816,1.588).rotation.x=-.175
    }
  }
  door(p,0,.154,1.619,0x59a757)
  for(let i=0;i<4;i++){
    const r=1.588-i*.343
    cyl(p,[0xe85b2c,0xf37a36,0xf78a35,0xfdb636][i],0,3.786+i*.33,0,r-.434,r,.417,24)
  }
  cyl(p,oak,0,5.233,0,.04,.052,.598)
  mesh(p,cutout([[0,0],[.737,-.123],[0,-.328]],.03,0),teal,0,5.512,0)
  oval(p,gold,0,5.513,0,.077)
  beam(p,dark,[0,3.453,.83],[0,3.453,1.893],.183)
  for(const s of sides) planter(p,s*1.259,0,1.328)
  batch(p)
  const wheel=group(p,0,3.453,1.972)
  for(let i=0;i<4;i++){
    const arm=group(wheel)
    arm.rotation.z=i*PI/2
    box(arm,oak,0,1.378,0,.126,2.783,.117,.032)
    mesh(arm,cutout([[.042,.719],[.35,.719],[.719,2.687],[.046,2.687]],.051),cream,0,0,-.031)
    beam(arm,oak,[.358,.691,.029],[.732,2.732,.029],.04)
    for(let j=0;j<6;j++){
      const w=.438+.075*j
      box(arm,j===5?oak:honey,w/2-.044,.746+j*.393,.032,w,.066,.09)
    }
    box(arm,0xf99f31,.363,2.467,.046,.607,.141,.023)
  }
  disk(wheel,dark,0,0,.063,.387,.263)
  disk(wheel,gold,0,0,.22,.302,.114)
  oval(wheel,0xff9216,0,0,.293,.198,.192,.127)
  oval(wheel,0x659e25,.118,.183,.334,.101,.05,.043).rotation.z=.478
  batch(wheel)
  return {p,wheel}
}

function orchard(prop){
  const cart=group()
  for(const s of sides){
    const rim=group(cart,s*1.042,.397,0)
    rim.rotation.y=PI/2
    torus(rim,dark,0,0,0,.337,.061)
    for(let i=0;i<4;i++)box(rim,oak,0,0,0,.059,.644,.052).rotation.z=i*PI/4
    disk(rim,honey,0,0,0,.104,.18)
    box(cart,oak,0,.736,s*.392,1.982,.435,.073,.029)
    box(cart,honey,0,.947,s*.392,2.039,.086,.099,.025)
    box(cart,oak,.946*s,.73,0,.093,.446,.831)
    box(cart,dark,s*.769,1.31,-.27,.077,1.6,.092)
    beam(cart,oak,[s*.66,.521,.295],[s*.66,.144,1.332],.054)
  }
  box(cart,dark,0,.542,0,1.923,.111,.779)
  for(let i=-3;i<=3;i++) {
    const c=i%2?cream:0xffa523
    box(cart,c,i*.339,2.004,0,.34,.11,1.175,.046).rotation.x=.24
    disk(cart,c,i*.339,1.85,.545,.171,.097)
    for(const j of sides){
      const x=i*.245+.039*j
      oval(cart,i%2?0xff8914:0xffb211,x,.975,.166*j,.151,.142,.146)
      oval(cart,0x60ac30,x+.052,1.102,.166*j,.087,.032,.049).rotation.z=.41
    }
  }
  batch(cart)
  cart.rotation.y=-.48
  prop(cart,24.5,-14.35,2.2,1.1)
  for(const s of sides){
    const row=group()
    for(let i=0;i<5;i++){
      const x=1.21*(i-2)
      box(row,cream,x,.406,0,.15,.83,.15,.039)
      cone(row,honey,x,.863,0,.137,.173,4)
      for(let j=0;j<3;j++) {
        const f=flower(j%2)
        f.position.set(x+(j-1)*.25,0,.292+.15*cos(i+j))
        f.scale.setScalar(1+.62*sin(i*j)**2)
        row.add(f)
      }
    }
    for(const y of [.249,.58])box(row,cream,0,y,-.064,4.89,.133,.076)
    prop(batch(row),21+5.694*s,-11.52,5,.17)
  }
}

function tent(){
  const p=group()
  for(let i=-7;i<=7;i++) box(p,i%2?0xb9764c:0xcf8955,i*.343,.127,0,.334,.224,3.183,.015)
  for(const z of sides) box(p,dark,0,.098,1.571*z,5.246,.149,.14)
  const tarp=group(p,-.683,.247,-.37)
  const blue=0x4846a5
  mesh(tarp,cutout([[-1.709,0],[0,2.759],[1.709,0]],2.478),0x7665cb,0,0,-1.239)
  mesh(tarp,cutout([[-1.035,0],[0,2.117],[1.035,0]],.053),ink,0,0,1.253)
  oval(tarp,0xf48746,0,.045,1.364,.78,.081,.364)
  for(const s of sides){
    const slope=group(tarp)
    slope.rotation.z=s*.554
    box(slope,blue,-s*.031,1.629,0,.15,3.326,2.89,.069)
    slope.position.set(s*1.732,0,0)
    for(let i=0;i<5;i++){
      const band=group(slope,s*.106,2.751-.513*i,-.841+.531*(i%4))
      band.rotation.y=s*PI/2
      star(band,0,0,0,i%2?.093:.164,i%2?cream:gold)
    }
    for(const z of sides){
      beam(tarp,honey,[s*1.815,0,z*1.487],[-s*.19,3.091,z*1.487],.064)
      beam(tarp,cream,[s*.173,2.58,z*1.411],[s*2.091,-.137,z*1.762],.016)
    }
    beam(tarp,cream,[s*1.133,.046,1.336],[0,2.168,1.336],.076)
    beam(tarp,0x574799,[s*1.28,.044,1.393],[s*.067,2.179,1.393],.105)
    star(tarp,s*1.3,.369,1.274,.138)
  }
  beam(tarp,blue,[0,2.79,-1.61],[0,2.79,1.61],.126)
  star(tarp,0,2.518,1.607,.297)
  const palette=[gold,0x74ebff,0xf785a8]
  const height=i=>3.209-.43*sin(i*PI/9)
  for(let i=0;i<9;i++){
    const x=i*.571-2.57
    beam(p,dark,[x,height(i),1.701],[x+.571,height(i+1),1.701],.021)
    oval(p,palette[i%3],x+.29,height(i+.5)-.109,1.701,.086,.109,.086)
  }
  for(const s of sides) {
    cyl(p,oak,2.57*s,1.621,1.693,.06,.076,3.241)
    star(p,2.57*s,3.336,1.693,.171)
  }
  // Brass telescope on a three legged stand.
  const scope=group(p,1.741,.245,.282)
  for(let i=0;i<3;i++) {
    const a=i*tau/3
    beam(scope,oak,[.613*sin(a),0,.613*cos(a)],[0,1.103,0],.066)
    beam(scope,gold,[.61*sin(a),.028,.61*cos(a)],[.52*sin(a),.21,.52*cos(a)],.08)
  }
  oval(scope,gold,0,1.087,0,.214)
  const barrel=group(scope,0,1.272,0)
  barrel.rotation.set(1.037,.94,0,'YXZ')
  for(const [y,r,d,c] of [[-.622,.112,.553,ink],[-.375,.171,.151,gold],[-.178,.194,.416,blue],[.127,.231,.35,ink],[.474,.268,.374,blue],[.716,.329,.163,gold],[.805,.257,.026,glass],[-.859,.148,.079,gold],[0,.23,.077,gold]]){
    cyl(barrel,c,0,y,0,r,r,d,18)
  }
  oval(barrel,cream,.108,.827,.038,.065,.013,.086)
  return batch(p)
}

function bonfire(prop){
  const pit=group()
  for(let i=0;i<12;i++){
    const a=i*PI/6
    oval(pit,i%2?0x9f827d:0xbea092,.697*sin(a),.097,.697*cos(a),.221,.169,.161).rotation.y=a
    if(i%2)beam(pit,oak,[.489*sin(a),.081,.489*cos(a)],[0,.701,0],.096)
  }
  batch(pit)
  const flames=group(pit,0,.19,0)
  for(let i=0;i<7;i++){
    const a=i*tau/7
    cone(flames,i%2?0xffc22f:0xff6514,.268*sin(a),.373,.268*cos(a),.174,.814+.214*cos(i*3.44),8).rotation.z=.17*sin(a)
  }
  cone(flames,0xffd53d,0,.592,0,.295,1.239)
  batch(flames)
  const ember=flames.children.at(-1)
  ember.material=ember.material.clone()
  ember.material.emissive.setHex(0xff5008)
  prop(pit,-23.6,-15.35,1.64,1.64)
  for(const s of sides){
    const log=group()
    beam(log,oak,[-.96,.238,0],[.96,.238,0],.248)
    for(const side of sides) {
      for(const [r,c,x] of [[.213,honey,.96],[.135,oak,.966],[.098,0xffbf69,.978]]){
        cyl(log,c,x*side,.24,0,r,r,.017).rotation.z=PI/2
      }
    }
    batch(log)
    log.rotation.y=-.86*s
    prop(log,-23.6+s*1.72,-14.083,1.416,.974)
  }
  return flames
}

export function north({add,prop}) {
  square(prop)
  add('bakery',shopHouse(false),-4.2,-21.2,5.1,3.3)
  add('workshop',shopHouse(true),3.4,-21,4.5,3.1)
  const fountainModel=fountain()
  add('fountain',fountainModel.p,0,-17,2.5,2.5)
  add('camp',tent(),-21,-21,5,3)
  const flames=bonfire(prop)
  const mill=windmill()
  add('mill',mill.p,21,-21,4,3)
  orchard(prop)
  return (t,dusk)=>{
    mill.wheel.rotation.z=.505-t*.39
    const phase=(t*1.54)%1
    fountainModel.drops.scale.set(.611+.474*(2*phase-phase*phase),1,.611+.474*(2*phase-phase*phase))
    fountainModel.drops.position.y=1.419+.251*phase-1.142*phase*phase
    flames.scale.y=1+.134*sin(t*11)+.077*sin(t*19)
    flames.rotation.y=t*.886
    flames.children.at(-1).material.emissiveIntensity=.55+dusk*.57
  }
}

import * as T from '../vendor/build/three.module.min.js'

const materials = new Map()
const geometries = new Map()
function geometry(key, create) {
  if (!geometries.has(key)) geometries.set(key,create())
  return geometries.get(key)
}

export function material(color) {
  if (color.isMaterial) return color
  if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color, roughness:0.86}))
  return materials.get(color)
}

export function group(parent,x=0,y=0,z=0) {
  const g=new T.Group()
  if(parent) parent.add(g)
  g.position.set(x,y,z)
  return g
}
export function mesh(parent,geo,color,x=0,y=0,z=0) {
  const m=new T.Mesh(geo,material(color))
  if(parent) parent.add(m)
  m.position.set(x,y,z)
  m.castShadow=true
  m.receiveShadow=true
  return m
}

function roundedBox(w,h,d,r) {
  const geo=new T.BoxGeometry(w,h,d,5,5,5)
  const pos=geo.attributes.position, norm=geo.attributes.normal
  const v=new T.Vector3(), n=new T.Vector3(), inner=new T.Vector3(w/2-r,h/2-r,d/2-r)
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i)
    for (const axis of ['x','y','z']) {
      const a=v[axis], c=inner[axis]
      const f=(Math.abs(a)/(c+r)-0.2)*1.25
      n[axis]=Math.sign(a)*Math.max(0,f)
      v[axis]=Math.sign(a)*c
    }
    n.normalize()
    v.addScaledVector(n,r)
    pos.setXYZ(i,v.x,v.y,v.z)
    norm.setXYZ(i,n.x,n.y,n.z)
  }
  return geo
}

const cube=new T.BoxGeometry()
const sphere=new T.SphereGeometry(1,12,8)
export function box(p,c,x,y,z,w,h,d,r=0) {
  if(r>0) {
    r=Math.min(r,w/2,h/2,d/2)
    return mesh(p,geometry([w,h,d,r].join(':'),()=>roundedBox(w,h,d,r)),c,x,y,z)
  }
  const o=mesh(p,cube,c,x,y,z)
  o.scale.set(w,h,d)
  return o
}

export function ball(p,c,x,y,z,rx,ry=rx,rz=rx) {
  const o=mesh(p,sphere,c,x,y,z)
  o.scale.set(rx,ry,rz)
  return o
}

export function cyl(p,c,x,y,z,rt,rb,h,sides=12) {
  const r=Math.max(rt,rb)
  const o=mesh(p,geometry('c'+[rt/r,rb/r,sides].join(':'),()=>new T.CylinderGeometry(rt/r,rb/r,1,sides)),c,x,y,z)
  o.scale.set(r,h,r)
  return o
}

export function cone(p,c,x,y,z,r,h,sides=12) {
  return cyl(p,c,x,y,z,0,r,h,sides)
}

const up=new T.Vector3(0,1,0)
export function beam(p,c,a,b,r,sides=10) {
  const diff=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  const o=cyl(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,diff.length(),sides)
  o.quaternion.setFromUnitVectors(up,diff.normalize())
  return o
}

export function torus(p,c,x,y,z,r,tube) {
  const o=mesh(p,geometry('t'+tube/r,()=>new T.TorusGeometry(1,tube/r,7,22)),c,x,y,z)
  o.scale.setScalar(r)
  return o
}

// Bake each fixed group into a single vertex-colored draw call. Keep special materials separate.
const opaque=new T.MeshStandardMaterial({vertexColors:true,roughness:0.88})
export function batch(root) {
  const parts=[]
  let count=0,indices=0
  root.updateWorldMatrix(true,true)
  const inverse=new T.Matrix4().copy(root.matrixWorld).invert()
  root.traverse(m=>{
    if(!m.isMesh || !m.material.isMeshStandardMaterial || m.material.transparent || m.material.map ||
      m.material.vertexColors || m.material.emissive.getHex() || m.material.side!==T.FrontSide) return
    const g=m.geometry
    if(!g.attributes.normal) return
    parts.push(m)
    count+=g.attributes.position.count
    indices+=g.index?g.index.count:g.attributes.position.count
  })
  if(!parts.length) return root
  const pos=new T.BufferAttribute(new Float32Array(count*3),3)
  const norm=new T.BufferAttribute(new Float32Array(count*3),3)
  const colors=new T.BufferAttribute(new Float32Array(count*3),3)
  const idx=new T.BufferAttribute(count>65535 ? new Uint32Array(indices) : new Uint16Array(indices),1)
  const v=new T.Vector3(), transform=new T.Matrix4(), normalMatrix=new T.Matrix3()
  let offset=0, index=0
  for (const m of parts) {
    const g=m.geometry, c=m.material.color, a=g.attributes
    transform.multiplyMatrices(inverse,m.matrixWorld)
    normalMatrix.getNormalMatrix(transform)
    for(let i=0;i<a.position.count;i++) {
      v.fromBufferAttribute(a.position,i).applyMatrix4(transform)
      pos.setXYZ(offset+i,v.x,v.y,v.z)
      v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normalMatrix)
      norm.setXYZ(offset+i,v.x,v.y,v.z)
      colors.setXYZ(offset+i,c.r,c.g,c.b)
    }
    const n=g.index?g.index.count:a.position.count, flip=transform.determinant()<0
    for(let i=0;i<n;i++) {
      const j=flip?[0,2,1][i%3]+i-i%3:i
      idx.setX(index++,offset+(g.index?g.index.getX(j):j))
    }
    offset+=a.position.count
    m.removeFromParent()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',pos)
  geo.setAttribute('normal',norm)
  geo.setAttribute('color',colors)
  geo.setIndex(idx)
  mesh(root,geo,opaque)
  return root
}

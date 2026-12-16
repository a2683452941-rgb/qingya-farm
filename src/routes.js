import {bank,farBank,onBridge,onPier} from './island.js'

const {abs,round,hypot}=Math
const step=.32, columns=193, rows=173
const point=i=>({x:(i%columns-96)*step,z:(Math.floor(i/columns)-84)*step})
const index=(x,z)=>(round(z/step)+84)*columns+round(x/step)+96
export function navigation(blocks){
  const water=(x,z)=>(z>22.25&&!onPier(x,z))||
    (x>bank(z)-.26&&x<farBank(z)+.26&&!onBridge(x,z))
  function free(x,z) {
    if(abs(x)>30||z< -26||z>27.26||water(x,z))return false
    return !blocks.some(b=>abs(x-b.x)<b.w/2+.21&&abs(z-b.z)<b.d/2+.21)
  }
  const grid=Array.from({length:columns*rows},(_,i)=>{
    const p=point(i)
    return free(p.x,p.z)?p:null
  })
  function clear(a,b) {
    const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(hypot(dx,dz)/.04)
    for(let i=1;i<=n;i++)if(!free(a.x+dx*i/n,a.z+dz*i/n))return false
    return true
  }
  function nearest({x,z}){
    let best,dist=Infinity
    for(const p of grid) if(p){
      const d=(x-p.x)**2+(z-p.z)**2
      if(d<dist){best=p;dist=d}
    }
    return best
  }
  // Search the walkable lattice, then straighten only segments with an unobstructed line.
  function route(a,b){
    const dest=free(b.x,b.z)?b:nearest(b)
    if(clear(a,dest))return [dest]
    const start=nearest(a),end=nearest(dest)
    const src=index(start.x,start.z),goal=index(end.x,end.z)
    const prev=new Int32Array(grid.length).fill(-1),queue=[src]
    prev[src]=src
    for(let j=0;j<queue.length&&prev[goal]<0;j++){
      const i=queue[j]
      for(const k of [i-1,i+1,i-columns,i+columns]){
        if(grid[k]&&prev[k]<0){
          prev[k]=i
          queue.push(k)
        }
      }
    }
    if(prev[goal]<0)return []
    const reverse=[dest]
    for(let i=goal;i!==src;i=prev[i])reverse.push(grid[i])
    reverse.push(start)
    const path=[]
    let last=a
    for(let i=reverse.length-1;i>=0;i--){
      if(i&&clear(last,reverse[i-1]))continue
      path.push(reverse[i])
      last=reverse[i]
    }
    return path
  }
  return {route,free,nearest}
}

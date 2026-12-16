import {areas,goods,dishes,handmade} from './island.js'
import {icon} from './icons.js'
import {crops,produce,furniture,goals,wish,weather,ripe} from './game.js'
export const tools={hand:'巧手',hoe:'锄头',sow:'播种',water:'浇水壶',rod:'钓竿',place:'布置'}
export const $=id=>document.getElementById(id)
const each=(dict,fn)=>Object.keys(dict).map(k=>fn(k,dict[k])).join('')
export const via=(cmd,body,css='action',disabled=false)=>`<button class="${css}" data-cmd="${cmd}" ${disabled?'disabled':''}>${body}</button>`
const price=n=>icon('coin')+n
const balance=s=>`<span class="balance">${price(s.coins)}</span>`
const dayText=s=>'星期'+'一二三四五六日'[(s.day-1)%7]
const pad=n=>String(n).padStart(2,'0')
export const row=(id,name,detail,action)=>`<div class="item">${icon(id)}<div><b>${name}</b><small>${detail}</small></div>${action}</div>`

export function createUI(s,choice,onCommand) {
  const dialog=$('dialog')
  $('leaf').innerHTML=icon('leaf')
  $('menu').innerHTML=`<div class="paper money">${icon('coin')}<span id="coins"></span></div>`+
    each({bag:'背包 B',book:'手册 H',settings:'设置'},(id,title)=>`<button class="round" aria-label="${title}" data-cmd="${id}" data-tip="${title}">${icon(id)}</button>`)
  $('toolbar').innerHTML='<div class="tray">'+each(tools,(k,title)=>`<button aria-label="${title}" data-tip="${title}" class="slot" id="slot-${k}" data-cmd="tool ${k}"><kbd>${Object.keys(tools).indexOf(k)+1}</kbd>${icon(k)}</button>`)+'</div>'
  $('hud').insertAdjacentHTML('beforeend','<button id="location" class="paper" data-cmd="map">'+icon('map')+'<b></b><kbd>M</kbd></button><div id="localHint"></div>')
  $('task').dataset.cmd='tasks'
  $('bubble').innerHTML=`<button aria-label="与绒绒聊天" data-cmd="visit">${icon('heart')}</button>`
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-cmd]')
    if(b) onCommand(...b.dataset.cmd.split(' '))
    else if(e.target===dialog && (e.offsetX<0 || e.offsetX>dialog.clientWidth || e.offsetY<0 || e.offsetY>dialog.clientHeight)) dialog.close()
  })
  function location(area){
    $('location').querySelector('b').textContent=areas[area][0]
    $('bubble').hidden=area!=='farm'||s.gifted
    $('task').hidden=area!=='farm'||!goals[s.goal]
  }
  function clock(){
    $('clock').textContent=pad(Math.floor(s.time/60))+':'+pad(Math.floor(s.time%60))
  }
  function refresh(){
    $('coins').textContent=s.coins
    $('date').innerHTML=`<span>春 ${s.day} 日</span> ${dayText(s)}`
    $('weather').innerHTML=icon(weather(s.day)==='雨'?'rain':'sun')
    $('weather').title=weather(s.day)+'天'
    clock()
    $('points').textContent=s.energy+'/100'
    $('energy').style.width=s.energy+'%'
    $('energy').style.filter=s.energy<22?'hue-rotate(-55deg)':''
    const g=goals[s.goal]
    location(choice.area)
    if(g) $('task').innerHTML=`<b>${icon('task')}${g[0]}</b><small>${g[1]}<em>${s.counts[g[2]]||0} / ${g[3]}</em></small>`
    for(const k in tools){
      const button=$('slot-'+k)
      button.classList.toggle('active',k===choice.tool)
      button.setAttribute('aria-pressed',k===choice.tool)
    }
    const seed=$('slot-sow')
    seed.innerHTML='<kbd>3</kbd>'+icon('sow',choice.seed)+`<i>${s.seeds[choice.seed]}</i>`
    seed.dataset.tip='播种 · '+crops[choice.seed].name
    if(choice.tool==='sow'||choice.tool==='place'){
      const sow=choice.tool==='sow'
      $('options').innerHTML=each(sow?crops:{...furniture,...handmade},(id,d)=>via((sow?'seed ':'deco ')+id,
        icon(id)+d.name+' ×'+(sow?s.seeds:s.decor)[id],'paper '+(id===(sow?choice.seed:choice.deco)?'chosen':'')))
    } else $('options').innerHTML=''
  }
  function open(id,title,content,coins=false){
    dialog.classList.remove('wide')
    dialog.innerHTML=`<header>${icon(id)}<b>${title}</b>${coins?balance(s):''}${via('close','×','close')}</header>${content}<div class="dialogStatus" role="status"></div>`
    if(!dialog.open) dialog.showModal()
    dialog.scrollTop=0
    $('hover').textContent=''
  }
  function shop(tab='seeds',feedback=''){
    let html='<div class="tabs">'+each({seeds:'种子',decor:'家具',sell:'出售'},(k,label)=>via('shop '+k,label,k===tab?'on':''))+'</div>'
    if(tab==='sell'){
      const goods=each(produce,(id,d)=>s.bag[id]?row(id,d.name+' ×'+s.bag[id],'每个 '+d.sell+' 金币',via('sell '+id,'出售 1 个')+(s.bag[id]>1?via('all '+id,'全部') :'')):'')
      html+=goods||'<p class="note">背包里还没有可以出售的东西。去菜地摘些成熟的蔬菜，或者到小溪钓条鱼吧。</p>'
    } else {
      const seed=tab==='seeds'
      html+=each(seed?crops:furniture,(id,d)=>{
        const desc=seed?`${d.days} 天成熟 · 售价 ${d.sell} · 已有 ${s.seeds[id]}`:`背包中有 ${s.decor[id]} 件`
        return row(id,d.name+(seed?'种子':''),desc,via('buy '+id,price(d.buy)+' 购买','action',s.coins<d.buy))
      })
    }
    html+='<div class="hint">'+(tab==='sell'?'售出后金币直接入账':tab==='seeds'?'每天浇一次水，睡醒就能看到变化。':'选中布置工具，在院子里摆放家具。')+'</div>'
    open('shop','芽芽杂货铺',html,true)
    dialog.querySelector('.dialogStatus').innerHTML=feedback
  }
  function bag(){
    const grid=(dict,stock,cmd)=>'<div class="grid">'+each(dict,(id,d)=>{
      const body=icon(id)+d.name+`<span>× ${stock[id]}</span>`
      return cmd?via(cmd+' '+id,body,'cell',!stock[id]):`<div class="cell">${body}</div>`
    })+'</div>'
    open('bag','我的背包','<h3>种子</h3>'+grid(crops,s.seeds,'seed')+'<h3>收成与鱼获</h3>'+grid({...crops,carp:produce.carp,perch:produce.perch,goldfish:produce.goldfish},s.bag)+
      '<h3>随身料理 · 点击食用</h3>'+grid(dishes,s.bag,'eat')+
      '<h3>岛上物产</h3>'+grid(goods,s.bag)+
      '<h3>庭院家具</h3>'+grid({...furniture,...handmade},s.decor,'deco')+'<div class="hint">点击种子或家具就能使用。到杂货铺出售收成。</div>',true)
  }
  function talk(receipt=''){
    const id=wish(s.day)
    const greeting=['刚出土的胡萝卜最甜了，我想烤一盘小饼干。','今天想做一碗番茄汤，再加一点点盐。','听说南瓜煮熟以后，比蜂蜜还甜呢。'][(s.day-1)%3]
    const words=receipt||(s.gifted?'谢谢你的礼物！明天也要来找我玩呀。':greeting)
    const ask=s.gifted?'':row(id,'今日心愿 · '+crops[id].name,'背包中有 '+s.bag[id]+' 个',via('gift','送给绒绒','action',!s.bag[id]))
    open('heart','绒绒',`<h3>好感度  ${s.friendship}</h3><p class="note">“${words}”</p>${ask}`+via('close','明天见','primary'))
  }
  function rest(){
    const growing=s.fields.filter(p=>p.crop&&p.wet&&!ripe(p)).length
    const dry=s.fields.filter(p=>p.crop&&!p.wet&&!ripe(p)).length
    open('home','回家休息',`<p>明天是春 ${s.day+1} 日，${weather(s.day+1)==='雨'?'有雨，菜地会自动浇水。':'天气晴朗。'}</p>
      <p class="note">已有 <strong>${growing}</strong> 株作物会在夜里生长。${dry?'还有 '+dry+' 株没浇水，今晚会暂停生长。':''}睡醒后体力将恢复至 100。</p>`+via('sleep','睡到明天早上','primary'))
  }
  function help(tasks=false){
    const list=goals.map(([name,detail,key,n,bonus],i)=>row(i<s.goal?'leaf':'task',name,detail+'  '+Math.min(n,s.counts[key]||0)+' / '+n,i<s.goal?'已完成':`<span class="balance">${price(bonus)}</span>`)).join('')
    const guide=`<p><strong>风铃岛旅行</strong>　按 M 或点上方地图选择目的地，Shift 加速跑。过桥去矿谷，走上栈桥海钓，或去森林采集。野外物产每天刷新。</p>
    <p><strong>镇上的新鲜事</strong>　北边喷泉可交委托，左侧烘焙坊能烹饪，右侧工坊能制作家具。背包里点料理恢复体力。星眠营地和蓝晶矿洞有每日挑战。</p>
    <p><strong>出门走走</strong>　点地面自动走近，或用 WASD / 方向键移动。滚轮缩放，右键左右拖动转动镜头，Home 恢复视角。E 或空格与附近目标互动，B 打开背包，Esc 取消。</p>
    <p><strong>种下第一粒种子</strong>　用巧手点田地，自动完成翻土、播种、浇水或采收。数字 1 到 6 切换工具。用第 3 格更换种子。</p>
    <p><strong>过夜与交易</strong>　点红屋顶小屋睡觉。浇水后每晚生长一次，雨天自动浇水。在薄荷绿摊位买种子和家具，出售收成。每天找绒绒聊天、送礼能增加好感。</p>
    <p><strong>钓鱼与装饰</strong>　点右边小溪抛竿，等鱼咬钩时再点击或按空格。第 6 格选家具，点击小院空地摆放，再点家具即可收回。</p>`
    open('book','晴芽农场',`<div class="tabs">${via('book','游玩手册',tasks?'':'on')}${via('tasks','农场心愿',tasks?'on':'')}</div>`+(tasks?list+'<div class="hint">按顺序自动领奖，提前完成的进度也会保留。</div>':guide))
  }
  function settings(saved){
    open('settings','游戏设置',
      row('leaf','游戏音效','操作提示与轻快音符',via('sound',s.muted?'已关闭':'已开启'))+
      row('home','镜头距离','滚轮也可缩放',via('far','－')+via('normal','默认')+via('near','＋'))+
      `<p class="note">${saved?'进度会自动保存在游戏目录下的「存档」文件夹。下次启动将继续游戏。':'无法写入存档。请检查游戏目录的写入权限和磁盘空间。'}</p>`+
      via('close','继续游戏','primary'))
  }
  let timer
  function toast(message,ms=1800) {
    clearTimeout(timer)
    $('toast').innerHTML=message
    timer=setTimeout(()=>$('toast').textContent='',ms)
  }
  refresh()
  return {dialog,location,refresh,clock,toast,open,shop,bag,talk,rest,help,settings}
}

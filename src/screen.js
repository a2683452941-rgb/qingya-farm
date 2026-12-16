import style from '../style.css'

const css=document.createElement('style')
css.textContent=style
document.head.append(css)
document.documentElement.lang='zh-CN'
document.body.innerHTML=`
<canvas id="world" aria-label="晴芽农场"></canvas>
<div id="hud">
  <section id="today">
    <div class="paper calendar"><div id="weather"></div><div><div id="date"></div><strong id="clock"></strong></div></div>
    <div class="paper stamina"><div id="leaf"></div><div class="track"><div id="energy"></div></div><b id="points"></b></div>
  </section>
  <nav id="menu"></nav>
  <button id="task"></button>
  <div id="bubble"></div>
  <div id="hover"></div>
  <div id="toolbar"></div>
  <div id="options"></div>
  <div id="toast" role="status"></div>
  <div id="fishing"></div>
</div>
<dialog id="dialog"></dialog>`

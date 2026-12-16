const ink='#68412e', brown='#af6234', wood='#efa854', gold='#ffd23a', mint='#62caa4', green='#85ce42', cream='#fffbea', blue='#6ecdf3'
const p=(c,d,s=ink)=>'<path fill="'+c+'" d="'+d+'" stroke="'+s+'"/>'
const shade=(c,d)=>p(c,d,'none')
const line=(d,c=ink)=>p('none',d,c)
const dot=(x,y,r,c,s=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'"/>'
const move=(t,art)=>'<g transform="'+t+'">'+art+'</g>'
const sprout=p(green,'M32 24Q15 24 14 8Q30 5 32 24Q31 4 51 4Q49 23 32 24Z')
const star=p('#fff6a6','M32 14L37 25L50 27L40 36L42 49L32 43L21 49L23 36L14 27L27 25Z','#bc671e')
const carrot=sprout+p('#ff942c','M32 16Q50 16 45 30L35 56Q32 63 28 56L19 30Q14 16 32 16Z')+
  shade('#f36824','M42 21Q48 27 32 57L28 46Q43 33 42 21')+
  line('M26 29L21 29M37 36H41M26 43H31')+line('M25 24Q27 21 31 22',cream)
const flower=[0,72,144,216,288].map(a=>move('rotate('+a+' 32 32)',dot(32,16,11,cream))).join('')+dot(32,32,10,gold)
const cloud=p(cream,'M19 48C5 49 5 30 17 30C19 13 46 12 49 28C65 26 66 48 52 48Z')+
  shade('#bce6f6','M12 39Q38 44 59 37Q60 46 49 46H20Q13 46 12 39')
function fish(c,fin) {
  return move('rotate(-20 32 32)',p(fin,'M46 32Q50 21 60 20Q56 32 60 45Q49 43 46 32M16 21Q24 7 38 12L35 22M20 43Q26 57 34 50L33 42')+
    p(c,'M3 32Q15 6 39 21L51 32Q39 48 21 47Q8 46 3 32Z')+
    shade(cream,'M7 35Q28 43 46 34Q22 55 7 35')+line('M24 25Q30 33 23 39')+
    p(fin,'M29 32Q40 26 40 36L29 35')+dot(15,29,2.3,ink)+line('M11 25L16 22',cream))
}
const orange=dot(32,36,23,'#ffab24')+shade('#f58420','M14 46Q41 64 52 29Q56 56 30 57Q18 55 14 46')+
  p(green,'M32 18Q29 5 13 7Q17 20 32 18Q41 2 53 8Q49 19 32 18Z')+
  line('M17 35Q17 29 22 26',cream)+dot(43,41,1.5,brown,'none')+dot(39,46,1.5,brown,'none')
const mushroom=p('#ffefcb','M24 26H41Q49 43 44 53Q40 61 26 59Q12 56 24 26Z')+
  shade('#e59a52','M22 38Q34 44 41 38L43 48Q35 44 20 48Z')+
  p('#f05a44','M5 27C13 -3 52 -2 59 27Q63 40 32 40Q0 40 5 27Z')+
  shade('#cf4239','M6 31Q46 42 55 22Q66 38 32 38Q8 38 6 31')+
  dot(20,23,6,cream,'none')+dot(35,14,5,cream,'none')+dot(44,29,5,cream,'none')
const shell=p('#ffbdba','M23 49L7 35Q1 28 10 19Q12 10 23 11Q32 1 41 11Q52 10 54 19Q63 28 57 35L41 49L44 55Q43 60 32 56Q21 60 20 55Z')+
  shade('#ff828d','M12 36Q32 44 54 36L39 49H25Z')+
  line('M11 21L27 44M23 12L30 43M41 12L34 43M53 21L37 44','#cd6658')+
  dot(32,46,7,'#fff5db')+dot(30,44,2,'white','none')
const sparkle=p(gold,'M32 8Q34 28 49 32Q34 36 32 56Q30 36 15 32Q30 28 32 8Z')
const cheeks=dot(15,43,4,'#ff9d99','none')+dot(49,43,4,'#ff9d99','none')
const eyes=dot(21,35,2.2,ink)+dot(43,35,2.2,ink)+line('M17 30L21 29M43 29L47 30',cream)
const nose=p(ink,'M29 41H35L32 44Z')+line('M32 44Q29 49 26 46M32 44Q35 49 38 46')
const islandArt={
  stardust:move('translate(-8 -4) scale(1.25)',star)+
    move('translate(-9 -6) scale(.45)',sparkle)+move('translate(36 0) scale(.47)',sparkle)+
    dot(51,45,4,'#f7976e')+line('M17 38L12 37',cream),
  fountain:p('#74ccff','M32 26Q20 4 10 26Q15 3 32 16Q49 3 54 26Q44 4 32 26')+
    p('#ffc98b','M27 26H37L40 46H24Z')+p('#f4b484','M5 41H59Q57 57 32 57Q7 57 5 41Z')+
    p(blue,'M5 41Q32 33 59 41Q32 50 5 41')+p(cream,'M14 24H50Q47 34 32 34Q17 34 14 24Z')+
    dot(10,32,2.5,blue)+dot(54,32,2.5,blue)+move('translate(14 -5) scale(.56)',star),
  orange,mushroom,
  wood:move('rotate(-28 32 32)',p('#b46e3b','M13 15H50Q59 15 59 32Q59 49 50 49H13Z')+
    line('M19 21H47M36 28H55M27 40H44','#763f23')+
    p('#ffc875','M4 32Q4 15 14 15Q25 15 25 32Q25 49 14 49Q4 49 4 32Z')+
    p('none','M10 32Q10 23 14 23Q19 23 19 32Q19 41 14 41Q10 41 10 32Z',brown)),
  crystal:p('#6d8afd','M34 54L10 52L4 31L10 21L24 27L24 14L38 4L47 17L44 36L57 23L61 31L54 51Z')+
    shade('#a4fbff','M26 16L37 7L33 25L25 47ZM7 30L11 24L16 32L12 43ZM45 38L56 28L54 38L42 49Z')+
    shade('#419edb','M34 26L45 19L41 36L33 49Z')+
    line('M7 32L16 34L23 30M24 27L23 50M25 17L34 25L46 17M34 25L32 51M44 36L40 50','#47568f')+line('M39 12L42 16',cream),
  milk:p('#a4def1','M19 13H45V21Q53 27 53 34V51Q53 59 45 59H19Q11 59 11 51V34Q11 27 19 21Z')+
    p(cream,'M14 31Q23 27 32 31Q42 35 50 31V51Q50 56 44 56H20Q14 56 14 51Z','none')+
    p('#ec7664','M16 6H48V15H16Z')+line('M21 10H34',cream)+
    p('#62caff','M32 34C23 42 23 52 32 52C41 52 41 42 32 34'),
  egg:move('rotate(16 32 32)',p('#fff2d5','M32 5C12 5 -3 59 32 59C67 59 52 5 32 5Z')+
    shade('#f1b67a','M16 45Q40 65 48 26C62 61 22 66 16 45')+line('M24 27L27 20','white')+
    dot(37,42,2,brown,'none')+dot(43,37,1.5,brown,'none')),
  shell,
  tower:p(cream,'M21 24H44L50 57H14Z')+
    p('#f16a52','M21 26H44L45 32L17 43L19 34L36 26ZM47 42L48 50L30 57H14L15 54Z')+
    p(gold,'M21 22V12H43V22')+p('#5193a8','M15 13L32 4L49 13ZM16 21H48V26H16Z')+
    line('M32 15V20M13 17L6 14M51 17L58 14')+line('M27 57V52Q32 45 37 52V57'),
  clown:move('rotate(-16 32 32)',p('#ff8d3c','M45 29L59 22L58 42L45 35Q27 57 5 35Q1 28 14 22Q28 12 45 29Z')+
    p(cream,'M18 20Q25 32 17 43L25 46Q33 34 27 19ZM36 22L41 25V40L34 44Q40 33 36 22Z')+dot(13,30,2,ink)),
  tang:move('rotate(-20 32 32)',p(gold,'M44 32L59 20V44Z')+
    p('#5ca1f9','M5 32Q17 2 50 32Q22 65 5 32Z')+
    shade('#23498c','M11 25Q27 10 47 32L22 39Q32 32 23 27Z')+dot(26,27,4,blue,'none')+dot(14,31,2,ink)+p(gold,'M26 34L36 34L30 42Z')),
  ray:move('rotate(-19 32 32)',line('M33 32Q29 57 54 52')+
    p('#8cadcf','M4 36Q8 8 29 15H35Q56 8 60 36L43 33L32 45L21 33Z')+
    dot(24,24,2,ink)+dot(40,24,2,ink)+dot(14,26,2,cream,'none')+dot(50,26,2,cream,'none')+
    move('translate(17 17) scale(.47)',star)),
  juice:p('#ffb727','M9 20H51L45 57H15Z')+shade('#ff8620','M18 45L46 34L43 55H17Z')+
    p('#fff6ca','M6 17H54V24H6Z')+line('M21 30L23 46',cream)+line('M26 17L21 6H10')+
    dot(48,19,11,'#ffa32e')+line('M48 12V26M42 15L54 23M42 23L54 15',cream),
  pie:p('#cf763b','M7 32H57L52 51Q30 59 12 51Z')+
    p(wood,'M6 31Q5 20 18 18Q32 9 46 18Q59 20 58 31Q57 46 32 46Q7 46 6 31Z')+
    line('M13 25L43 40M24 19L53 32M15 36L46 20M27 41L54 26','#8d4626')+
    line('M14 21Q24 13 39 17','#ffdf8e'),
  pudding:p(cream,'M4 47Q4 38 32 38Q60 38 60 47Q60 56 32 56Q4 56 4 47Z')+
    p('#ffd85b','M18 20H46L52 44Q50 50 32 50Q14 50 12 44Z')+
    p('#e47928','M18 19Q32 12 46 19L48 27Q42 22 38 32Q33 36 31 27Q27 22 16 27Z')+
    line('M22 32L20 40',cream)+dot(32,12,7,'#f85952'),
  soup:p(mint,'M5 29H59Q56 56 32 56Q8 56 5 29Z')+
    p('#ff943d','M5 29Q5 19 32 19Q59 19 59 29Q59 39 32 39Q5 39 5 29Z')+
    line('M21 29C19 23 44 23 43 29C42 33 29 33 29 29L35 29',cream)+
    line('M22 14Q18 10 22 6M34 14Q30 10 34 6')+line('M15 41L19 46','#c2fedd'),
  starLamp:p('#6477a2','M29 30H35V50H43L48 58H16L21 50H29Z')+
    p('#ffe280','M42 6A20 20 0 1 0 54 32Q32 36 42 6Z')+move('translate(25 2) scale(.72)',star)+line('M17 24L21 15',cream),
  shellSeat:p(brown,'M14 42H20V57H14ZM44 42H50V57H44Z')+
    move('translate(1 -1) scale(.97)',shell)+p('#f88db4','M9 35H55L56 47Q32 54 8 47Z')+
    p('#fff3e5','M10 37Q16 28 32 30Q48 28 54 37Q49 43 32 43Q15 43 10 37Z'),
  mushroomTable:move('scale(1 .87)',mushroom)+
    p('#ffd593','M21 36H43L41 50H47L51 57H13L17 50H23Z')+line('M29 40L30 49',cream),
  map:p('#fee7a6','M6 16L23 10L41 18L58 12V51L41 57L23 50L6 56Z')+
    shade('#82d7bc','M8 18L22 13V48L8 53ZM42 20L56 15V49L42 54Z')+
    line('M23 11V49M41 19V56','#b57e44')+
    line('M8 43Q16 32 25 37T39 37T56 34','#fff4d7')+
    line('M13 25L19 19M13 19L19 25M30 41L32 41M37 43L39 43M47 40L49 39','#9b5d39')+
    line('M34 5V32')+p('#f65146','M34 5Q45 3 54 7L49 12L54 17Q43 15 34 18Z'),
  fox:p('#f38c43','M10 27L7 6Q20 8 25 17Q32 14 39 17Q44 8 57 6L54 27L60 41Q53 55 32 57Q11 55 4 41Z')+
    shade(cream,'M7 41Q18 34 32 42Q46 34 57 41Q47 56 32 55Q16 56 7 41')+
    line('M13 13L15 21M51 13L49 21','#ffe4c4')+cheeks+eyes+nose,
  bear:dot(15,17,11,'#c7814a')+dot(49,17,11,'#c7814a')+dot(15,17,6,'#f8bb89','none')+dot(49,17,6,'#f8bb89','none')+
    p('#cc894f','M32 12C66 12 67 57 32 57C-3 57 -2 12 32 12Z')+cheeks+eyes+dot(32,44,10,cream,'none')+nose,
  cat:p('#fff4dc','M9 27L11 6Q18 6 25 16Q34 13 39 16Q49 6 55 7L55 27C69 65 -6 65 9 27Z')+
    shade('#f4b274','M11 27L13 8L26 18L24 25Z M54 27L53 9L38 18L40 25Z')+
    line('M27 17L28 23M36 17L35 23','#d8894d')+cheeks+eyes+nose+line('M11 40H4M12 45L5 48M53 40H60M52 45L59 48')
}
const art={
  ...islandArt,
  hand:move('rotate(16 32 32)',
    p(cream,'M20 49L6 31C2 24 9 19 14 24L19 29V12C19 6 27 6 27 12V23V7C27 1 36 1 36 7V22V10C36 4 45 4 45 10V24V17C45 10 54 11 54 18V30Q54 39 47 48Z')+
    shade('#edd4aa','M51 17L52 29Q52 38 46 46H23L17 41Q47 45 51 17')+
    p(green,'M30 40Q25 28 42 27Q43 42 30 40Z')+line('M28 42L35 35','#4e842b')+
    p('#ff994a','M19 46H47Q51 46 51 50V54Q51 58 47 58H19Q15 58 15 54V50Q15 46 19 46')+line('M20 50H37','#ffd57b')),
  hoe:p(wood,'M6 51L43 7Q48 1 53 6Q57 10 51 16L14 58Q9 63 5 59Q2 56 6 51Z')+
    line('M10 52L34 24','#ffda89')+p(brown,'M5 51L14 40L23 47L14 58Q9 63 5 59Q2 56 5 51Z')+
    line('M11 46L18 52','#f8b257')+p('#859bab','M14 9Q32 6 42 11Q57 19 61 31L50 40Q45 20 12 20L6 17Z')+
    p('#d3edf3','M6 17L14 9Q35 4 54 23L50 28Q30 15 6 17')+
    p('#6d8793','M39 9L48 16L42 25L32 17Z')+line('M17 12H25',cream),
  sow:move('rotate(-10 32 32)',sprout+
    p('#f2ad55','M11 21H52Q46 28 53 41L57 53Q59 59 50 59H14Q6 59 8 53L12 41Q17 28 11 21Z')+
    shade('#d67e38','M10 54Q34 58 49 40L55 54Q56 57 51 57H14Z')+
    p('#f8cd7c','M11 15H52L55 23H9Z')+line('M16 19H45',cream)+
    dot(32,40,15,cream,'#b77838')+move('translate(16.5 24.5) scale(.48) rotate(22 32 32)',carrot)),
  water:move('rotate(-8 32 32)',
    p(blue,'M22 36L6 23L4 29L21 50M24 31C16 2 56 2 49 31H43C48 10 24 11 30 31Z')+
    p('#4299ca','M41 31Q62 19 60 36Q59 50 42 49V43Q55 42 55 35Q55 30 42 38Z')+
    p(blue,'M17 27Q33 22 49 27V52Q48 59 33 59T17 52Z')+
    shade('#3ea3d8','M19 50Q40 56 47 32V53Q44 57 33 57T19 53')+
    p('#c4f0ff','M17 26Q32 21 49 26Q54 29 49 31Q31 35 17 31Q13 28 17 26')+
    p(gold,'M5 18L13 24L7 34L2 30Z')+line('M22 36V44',cream)+move('translate(24 32) scale(.34)',flower)),
  rod:p(wood,'M5 54Q15 22 48 5Q56 2 52 9Q25 26 14 58Q9 63 5 54Z')+
    line('M50 8Q58 17 50 40')+p(brown,'M5 51L12 36L22 41L14 58Q4 62 5 51Z')+
    dot(23,39,9,mint)+dot(23,39,3,gold)+line('M33 16L37 22M41 10L45 16')+
    move('rotate(17 50 43)',p('#f65046','M47 34V28H53V34A11 11 0 1 1 47 34')+
      p(cream,'M39 44H61Q61 55 50 55T39 44')+line('M50 56V60')+line('M44 40L47 38',cream)),
  place:p(brown,'M4 24L59 21V31L4 34ZM4 42L59 39V49L4 52Z')+
    p(wood,'M11 54V16L20 7L29 16V54ZM38 51V13L47 4L56 13V51Z')+
    line('M16 35V19L21 14M43 31V16L47 12','#ffda8b')+
    dot(20,26,1.7,ink)+dot(47,23,1.7,ink)+p(green,'M6 57L3 44Q14 44 15 52Q18 39 27 38Q27 49 21 57ZM42 57L32 47Q44 46 47 50Q50 37 60 39L58 57Z')+
    move('translate(31 25) scale(.45)',flower),
  carrot:move('rotate(36 32 32)',carrot),
  tomato:p('#fe5948','M32 15C69 3 68 59 32 58C-6 59 -4 5 32 15')+
    shade('#d93b2b','M9 41Q41 64 54 25Q63 43 42 54Q20 62 9 41')+
    p(green,'M28 13L24 5L32 4L35 13L50 10L42 17L50 23L35 20L30 27L26 20L14 21L22 16L16 10Z')+
    line('M14 31Q14 27 19 25',cream),
  pumpkin:p(green,'M28 19Q29 11 22 7L32 4L37 18Z')+
    p('#ff871d','M32 18C-2 0 -9 58 23 53Q32 58 41 53C75 58 65 1 32 18')+
    p('#ffaf20','M32 17C11 4 3 57 27 55H37C61 57 53 4 32 17Z')+
    p('#ff9420','M32 16C20 15 20 57 32 57C44 57 44 15 32 16')+line('M18 24L15 30',cream),
  carp:fish('#ff795f','#ee402e'),perch:fish('#a5ddca','#5a9ab7'),goldfish:fish('#ffcc32','#ff8329'),
  planter:p(green,'M10 40L3 23L19 27L28 17L37 24L61 18L54 39Z')+
    move('translate(2 10) scale(.44)',flower)+move('translate(32 11) scale(.46)',flower)+move('translate(15 1) scale(.53)',flower)+
    p(wood,'M7 34H57L53 56H11Z')+line('M22 39V55M41 39V55')+p('#ffc979','M4 32H60V40H4Z'),
  bench:p(brown,'M9 17H16V54H9ZM48 17H55V54H48Z')+p(wood,'M6 11H58V28H6ZM12 34H52L60 42H4Z')+
    p(brown,'M4 42H60V47H4Z')+line('M9 16H54','#ffdc8a')+dot(13,21,1,ink)+dot(51,21,1,ink),
  lamp:p('#506175','M28 28H36V51H41L44 59H20L23 51H28Z')+p(gold,'M15 14H49L44 39H20Z')+move('translate(13 8) scale(.6)',star)+p('#476673','M11 16L27 7V4H37V7L53 16Z'),
  bag:line('M22 16V10Q22 4 32 4T42 10V16')+
    p(brown,'M13 29Q4 27 4 38V48Q4 54 15 54H49Q60 54 60 48V38Q60 27 51 29Z')+
    p('#e58440','M12 24Q12 12 32 12T52 24V51Q52 59 45 59H19Q12 59 12 51Z')+
    p(wood,'M11 25Q11 11 32 11T53 25V31Q32 43 11 31Z')+p('#ffc873','M19 41H45V53H19Z')+
    p(brown,'M27 27H37V40H27Z')+dot(32,33,3,gold)+line('M18 23Q18 18 26 17',cream),
  book:move('rotate(-12 32 32)',p(cream,'M12 15H53V56H17Q12 56 12 49Z')+
    p('#63bf87','M12 49V14Q12 8 18 8H52V45H19Q12 45 12 49')+
    line('M20 9V43')+p('#ee6c49','M33 45H44V59L38 55L33 59Z')+move('translate(17 8) scale(.59)',star)),
  settings:p('#a0bbc0','M26 5H38L40 12L46 15L53 13L59 23L53 29V35L59 41L53 51L46 49L40 52L38 59H26L24 52L18 49L11 51L5 41L11 35V29L5 23L11 13L18 15L24 12Z')+dot(32,32,10,cream),
  sun:move('translate(2 0) scale(.84)',Array.from({length:8},(_,i)=>move('rotate('+45*i+' 32 32)',line('M32 3V9'))).join('')+dot(32,32,18,gold)+line('M21 26Q23 21 28 20',cream))+
    move('translate(19 21) scale(.71)',cloud),
  rain:move('translate(-2 -7)',cloud)+line('M17 47L13 53M33 47L28 56M49 47L45 53','#3389bc'),
  coin:dot(32,32,28,'#ef9a1f')+dot(32,29,25,gold,'#be7419')+line('M13 24Q16 12 30 10',cream)+star,
  leaf:p(green,'M12 51Q-4 11 55 7Q61 61 12 51Z')+shade('#54aa42','M16 50Q45 53 53 13Q40 33 16 50')+line('M6 58L40 25M24 40L23 28'),
  heart:p('#ff716e','M32 57Q-5 31 7 15Q18 2 32 17Q46 2 57 15Q69 31 32 57Z')+line('M13 24Q13 17 19 17',cream),
  task:p(wood,'M9 10H55V58H9Z')+p(cream,'M15 15H49V52H15Z')+p(gold,'M21 18V9H26Q32 -2 38 9H43V18Z')+line('M21 32L29 40L43 26','#4da463'),
  shop:p(wood,'M9 26H55V55H9Z')+p(brown,'M17 32H47V44H17Z')+
    p(mint,'M11 10H53L60 24Q60 36 46 28Q32 36 32 27Q24 36 18 28Q4 36 4 24Z')+p(cream,'M23 10H32V27Q24 36 18 28Z M41 10H49L56 30Q48 33 46 28Z'),
  home:p('#ffe1a4','M10 28L32 10L54 28V56H10Z')+p('#f47545','M4 26L32 4L60 26L55 33L32 15L9 33Z')+p(mint,'M23 56V40C23 28 41 28 41 40V56Z')+dot(35,45,1,gold)
}
export function icon(name,seed) {
  const drawing=name==='sow'&&seed?art.sow.replace(carrot,art[seed]):art[name]
  return '<svg class="icon" viewBox="0 0 64 64" aria-hidden="true" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+drawing+'</svg>'
}

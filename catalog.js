/* Original reusable print artwork, inspired by researched Y2K / McBling / coquette directions. */
const photoBackgrounds = {'彩雾冥想': 'aura-mist.jpg', '莲叶漩涡': 'lotus-spiral.jpg', '莲花佛像': 'lotus-buddha.png'};
const photoBackgroundImages = new Map();
function paintPhotoBackground(g, size, design) {
  if (!Object.hasOwn(photoBackgrounds, design.bg)) return false;
  const image = photoBackgroundImages.get(design.bg);
  g.save();
  if (design.bg === '莲花佛像') {
    const mist = g.createRadialGradient(size*.53,size*.41,0,size*.5,size*.5,size*.73);
    mist.addColorStop(0,'#fffdf5');
    mist.addColorStop(.57,'#f5dbe7');
    mist.addColorStop(1,'#cbe8de');
    g.fillStyle = mist;
  } else g.fillStyle = '#f5e7ee';
  g.fillRect(0, 0, size, size);
  if (image) {
    if (design.bg === '莲花佛像') g.drawImage(image, size*.04, size*.09, size*.92, size*.92);
    else g.drawImage(image, 0, 0, size, size);
  }
  if (design.photoTintStrength > 0) {
    g.globalCompositeOperation = 'color';
    g.globalAlpha = design.photoTintStrength / 100;
    g.fillStyle = design.photoTint || '#f4aed2';
    g.fillRect(0, 0, size, size);
  }
  g.restore();
  return true;
}
const fillCatalog=['无','波点','大波点','微波点','豹纹','雪豹纹','斑马纹','虎纹','蕾丝','蕾丝花边','棋盘格','细棋盘','菱格','千鸟格','苏格兰格','维希格','条纹','细条纹','斜纹','星星','四角星','爱心','蝴蝶结','蝴蝶','扶桑花','莲花','樱桃','雏菊','铁丝网','数码网格','火焰','流动曲线','闪粉'];
const backgroundCatalog=['纯色','渐变','莲花柔光','莲花夜色','莲花水影','扶桑花海','蝴蝶光晕','海豚之梦','月光星轨','冰蓝光晕','粉色光晕','酸性流光','全息银光','珍珠光泽','梦幻云朵','霞光','水波光影','霓虹格网','星星','四角星','波点','大波点','微波点','豹纹','雪豹纹','斑马纹','蕾丝','蕾丝花边','棋盘格','菱格','苏格兰格','维希格','蝴蝶结','爱心','樱桃','雏菊','铁丝网','火焰','<333','KAWAii','Zen'];
const stickerCatalog=[['butterfly','蝴蝶'],['bow','蝴蝶结'],['heart','爱心'],['star','五角星'],['spark','四角星'],['saturn','土星'],['moon','月牙'],['sun','太阳'],['cherries','樱桃'],['clover','四叶草'],['daisy','雏菊'],['flame','火焰'],['tribal','部落纹'],['tribalheart','荆棘爱心'],['lips','唇印'],['yin','阴阳'],['cloud','祥云'],['halo','光环'],['startrail','星轨'],['bolt','闪电'],['pixelheart','像素爱心'],['cursor','像素光标'],['8ball','八号球'],['ribbon','飘带'],['cross','十字饰纹'],['spiral','旋涡'],['diamond','菱形光芒'],['chain','链条'],['heartlock','爱心锁'],['safety','安全别针']];
backgroundCatalog.splice(2, 0, ...Object.keys(photoBackgrounds));
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function drawMotif(g,id,x,y,r,color='#f1278f',metal=false){g.save();g.translate(x,y);g.scale(r/100,r/100);g.lineJoin='round';g.lineCap='round';g.lineWidth=3;let ink=color;if(metal){const q=g.createLinearGradient(-80,-60,80,80);q.addColorStop(0,'#343b48');q.addColorStop(.2,'#e7f1fa');q.addColorStop(.42,color);q.addColorStop(.52,'#ffffff');q.addColorStop(.66,'#697a8a');q.addColorStop(1,'#e9f2fb');ink=q}g.fillStyle=ink;g.strokeStyle=ink;const path=(d,stroke=false)=>{const p=new Path2D(d);stroke?g.stroke(p):g.fill(p)};const heart='M0 75C-15 45-95 0-78-49C-63-91-12-77 0-43C20-82 74-82 83-37C91 7 22 58 0 75Z';
if(id==='heart'||id==='tribalheart'||id==='heartlock'){path(heart);if(id==='tribalheart'){g.lineWidth=5;for(let a=0;a<7;a++){g.save();g.rotate(a*Math.PI*2/7);path('M-10-83Q-28-115 12-98L-2-113',true);g.restore()}}if(id==='heartlock'){g.lineWidth=10;path('M-40-63V-90C-40-130 40-130 40-90V-60',true);g.fillStyle='#fff';g.beginPath();g.arc(0,-5,8,0,7);g.fill();g.fillRect(-4,0,8,25)}}
else if(id==='star'||id==='spark'||id==='diamond'){const n=id==='star'?5:4;g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2;const rr=i%2?(id==='spark'?18:40):95;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill()}
else if(id==='bow'){path('M-6 0C-28-63-97-65-92-23C-87 12-29 35-6 0ZM6 0C28-63 97-65 92-23C87 12 29 35 6 0ZM-9 8L-57 89L-33 76L-13 91L3 16ZM9 8L57 89L33 76L13 91L-3 16Z');g.fillRect(-12,-13,24,30)}
else if(id==='butterfly'){for(const side of [-1,1]){g.save();g.scale(side,1);path('M5 10C15-75 78-107 89-67C110-17 59 17 25 17C85-1 90 47 62 75C36 101 10 44 5 10Z');g.strokeStyle='#ffffff';g.globalAlpha=.8;g.lineWidth=1.4;for(let i=0;i<5;i++)path(`M12 8Q${30+i*10} ${-50-i*6} ${70+i*3} ${-75+i*16}`,true);for(let i=0;i<4;i++)path(`M13 15Q${40+i*8} ${20+i*9} ${49+i*6} 65`,true);g.restore()}g.lineWidth=5;path('M0-32Q-6 7 0 57',true);g.lineWidth=2;path('M0-30Q-15-55-25-48M0-30Q15-55 25-48',true)}
else if(id==='moon'){g.beginPath();g.arc(0,0,85,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(36,-26,76,0,7);g.fill()}
else if(id==='saturn'){g.beginPath();g.arc(0,0,52,0,7);g.fill();g.lineWidth=9;g.beginPath();g.ellipse(0,7,108,26,-.35,0,7);g.stroke()}
else if(id==='sun'||id==='daisy'||id==='clover'){const n=id==='clover'?4:id==='daisy'?10:14;for(let i=0;i<n;i++){g.save();g.rotate(i*Math.PI*2/n);if(id==='sun'){g.beginPath();g.moveTo(-7,-56);g.lineTo(0,-98);g.lineTo(7,-56);g.fill()}else{g.beginPath();g.ellipse(0,-48,id==='clover'?35:17,40,0,0,7);g.fill()}g.restore()}g.beginPath();g.arc(0,0,id==='sun'?45:20,0,7);g.fill()}
else if(id==='cherries'){g.lineWidth=5;path('M-25 27Q-45-33 24-80Q29-21 52 27M24-80Q76-108 78-61Q43-54 24-80',true);for(const p of [[-32,43],[49,43]]){g.beginPath();g.arc(...p,35,0,7);g.fill();g.save();g.globalAlpha=.55;g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(p[0]-2,p[1],21,3.6,4.7);g.stroke();g.restore()}}
else if(id==='flame'){path('M0-105C24-46 72-29 58 3C95-15 109 38 63 80C14 116-87 85-83 28C-81-2-46-34-35-63C-31-12-4-10 0-105Z');g.globalCompositeOperation='destination-out';path('M2-28C18 15 54 41 17 76C-29 100-54 40-23 4C-17 45 3 27 2-28Z')}
else if(id==='lips'){path('M-98 0C-62-19-39-65-6-28C9-65 62-24 98 0C40 17-40 17-98 0ZM-98 7C-29 115 40 86 98 7C36 38-35 37-98 7Z');g.globalAlpha=.25;g.strokeStyle='#fff';g.lineWidth=2;for(let i=-65;i<80;i+=12)path(`M${i} -15L${i+6} 57`,true)}
else if(id==='tribal'){path('M-10 12C-60-20-43-60-99-82C-24-76-12-39 0-26C16-74 71-70 98-91C85-39 41-48 24-6C65-29 74-12 101-28C82 17 35 9 20 30L47 78L0 46L-47 78L-20 30C-46 5-87 24-101-28C-67-14-47-36-10 12Z')}
else if(id==='yin'){g.beginPath();g.arc(0,0,89,0,7);g.stroke();g.beginPath();g.arc(0,0,89,-Math.PI/2,Math.PI/2);g.arc(0,44.5,44.5,Math.PI/2,-Math.PI/2,true);g.arc(0,-44.5,44.5,Math.PI/2,-Math.PI/2);g.fill();g.beginPath();g.arc(0,-44.5,10,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,44.5,10,0,7);g.fill()}
else if(id==='cloud'){path('M-96 34C-115 7-82-19-58-7C-66-53-12-61 0-36C33-81 79-47 69-18C113-25 118 37 87 40L-96 40Z');g.strokeStyle='#fff';g.lineWidth=3;path('M-58 4Q-21-12-25 12Q-55 40-3 24Q40 8 45 24',true)}
else if(id==='halo'||id==='ribbon'||id==='startrail'){g.lineWidth=6;g.beginPath();g.ellipse(0,0,95,25,-.2,0,7);g.stroke();if(id==='startrail')drawMotif(g,'spark',70,-15,23,color);if(id==='ribbon')path('M-81 0Q-120 56-50 83M81 0Q120 56 50 83',true)}
else if(id==='bolt'){path('M16-105L-78 22H-8L-24 110L80-26H11Z')}
else if(id==='pixelheart'){const rows=['01100110','11111111','11111111','01111110','00111100','00011000'];for(let j=0;j<rows.length;j++)for(let i=0;i<8;i++)if(rows[j][i]==='1')g.fillRect(i*22-88,j*22-66,22,22)}
else if(id==='cursor'){path('M-65-95L67 25H6L-14 98L-39 86L-15 20H-65Z')}
else if(id==='8ball'){g.beginPath();g.arc(0,0,90,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,-10,44,0,7);g.fill();g.fillStyle='#151318';g.font='64px Georgia';g.textAlign='center';g.fillText('8',0,12)}
else if(id==='cross'){path('M-20-100H20V-25H78V15H20V100H-20V15H-78V-25H-20Z')}
else if(id==='spiral'){g.lineWidth=8;g.beginPath();for(let i=0;i<260;i++){const a=i*.08,rr=i*.32;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.stroke()}
else if(id==='chain'){g.lineWidth=11;for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(i*61,0,46,25,i%2?.35:-.35,0,7);g.stroke()}}
else if(id==='safety'){g.lineWidth=7;path('M-72 20L58-58C104-84 119-21 81-3L-42 70C-91 96-108 35-72 20ZM-72 20L67-35',true)}
g.restore()}
function makeSticker(id,color='#ed328e',metal=false){const c=canvas(360);drawMotif(c.getContext('2d'),id,180,180,135,color,metal);return trim(c)}
function laceUnit(g,x,y,r,color){g.save();g.translate(x,y);g.strokeStyle=color;g.fillStyle=color;g.lineWidth=r*.026;for(let i=0;i<8;i++){const a=i*Math.PI/4;g.save();g.rotate(a);g.beginPath();g.ellipse(0,-r*.35,r*.12,r*.37,0,0,7);g.stroke();g.restore()}for(const k of [.1,.62,.75]){g.beginPath();g.arc(0,0,r*k,0,7);g.stroke()}for(let i=0;i<24;i++){const a=i*Math.PI/12;g.beginPath();g.arc(Math.cos(a)*r*.77,Math.sin(a)*r*.77,r*.065,0,7);g.stroke()}g.restore()}
const editorialDecals = [
  ['s-butterfly', '蓝闪蝶'], ['s-bow', '缎带蝴蝶结'], ['s-heart', '切面玻璃爱心'],
  ['s-lips', '口红唇印'], ['crystal-star-brooch', '水晶星星胸针'],
  ['wings', '白羽背饰翅膀'], ['organza-wings', '薄纱背饰翅膀'], ['dolphin', '海豚'],
  ['hibiscus', '扶桑花'], ['s-lotus', '粉莲花'],
  ['s-cherries', '玻璃串珠樱桃'], ['s-starfish', '珠光海星'], ['s-shell', '旋纹螺壳'],
  ['s-hydrangea', '绣球压花'], ['s-orchid', '树脂兰花'],
  ['clip-claw', '玳瑁发抓'], ['clip-pearl', '珍珠边夹'], ['s-silver-bow', '银色蝴蝶结胸针'],
  ['clip-jelly', '果冻星星边夹'], ['clip-nacre', '贝母蝴蝶发夹'],
  ['s-heartlock', '爱心锁链'], ['s-moon', '银色月牙吊坠'], ['s-compact', '镶钻粉盒'],
  ['crystal-flourish', '水钻藤蔓'], ['s-wax', '车厘子红蜡封']
];
const editorialPrints = ['丝绒豹纹', '绣线花蕾丝', '猫眼闪粉', '缎面细条纹', '维希织格', '贝母晕彩'];
const editorialBackdrops = ['冰蓝磨砂玻璃', '梅子色丝绒', '莲花投影'];
const editorialSurfaces = [...editorialPrints, ...editorialBackdrops];
const wordsOnBackground = ['<333', 'KAWAii', 'Zen'];
for (const collection of [fillCatalog, backgroundCatalog]) {
  const legacyDaisy = collection.indexOf('雏菊');
  if (legacyDaisy >= 0) collection.splice(legacyDaisy, 1);
}
fillCatalog.push(...editorialPrints);
backgroundCatalog.push(...editorialSurfaces, '猫眼波点');
fillCatalog.push('猫眼波点');

function loadEditorialAssets(decals, textures) {
  function cell(sheet, count, index) {
    const x = index % count;
    const y = Math.floor(index / count);
    const left = Math.round(x * sheet.width / count);
    const top = Math.round(y * sheet.height / count);
    const width = Math.round((x + 1) * sheet.width / count) - left;
    const height = Math.round((y + 1) * sheet.height / count) - top;
    return [left, top, width, height];
  }

  editorialDecals.forEach(([id, name], index) => {
    assets[id] = crop(decals, ...cell(decals, 5, index), 'white');
    const collection = id.startsWith('clip-') ? accessoryDefs : assetDefs;
    const oldIndex = collection.findIndex(item => item[0] === id);
    if (oldIndex >= 0) collection[oldIndex] = [id, name];
    else collection.push([id, name]);
  });
  editorialSurfaces.forEach((name, index) => {
    const [left, top, width, height] = cell(textures, 3, index);
    const tile = canvas(width - 4, height - 4);
    tile.getContext('2d').drawImage(textures, left + 2, top + 2, width - 4, height - 4, 0, 0, tile.width, tile.height);
    assets['surface-' + name] = tile;
  });
}

function paintEditorialSurface(g, size, name, color, scale, background = false) {
  const tile = assets['surface-' + (name === '猫眼波点' ? '猫眼闪粉' : name)];
  if (!tile) return false;
  const side = background && editorialBackdrops.includes(name)
    ? size * (1 + Math.max(0, scale - 40) / 100)
    : size * (.45 + scale * .008);
  g.save();
  if (background) g.globalAlpha = .87;
  for (let y = 0; y < size; y += side) {
    for (let x = 0; x < size; x += side) {
      g.drawImage(tile, x, y, side + 1, side + 1);
    }
  }
  if (name === '猫眼波点') {
    g.fillStyle = color;
    const gap = size * (.055 + scale * .001);
    for (let y = gap / 2, row = 0; y < size; y += gap, row++) {
      for (let x = (row % 2) * gap / 2 + gap / 4; x < size; x += gap) {
        g.beginPath();
        g.arc(x, y, gap * .13, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else {
    g.globalCompositeOperation = 'color';
    g.globalAlpha = background ? .22 : .42;
    g.fillStyle = color;
    g.fillRect(0, 0, size, size);
  }
  g.restore();
  return true;
}

function drawPrint(g,size,name,color,scale=40){if(paintEditorialSurface(g,size,name,color,scale))return;if(['无','纯色','渐变'].includes(name))return;const unit=size*(.055+scale*.0017);const rand=seeded(94571);g.save();g.fillStyle=color;g.strokeStyle=color;const printDecal = {'扶桑花':'hibiscus','莲花':'s-lotus','蝴蝶':'s-butterfly','蝴蝶结':'s-bow','爱心':'s-heart','樱桃':'s-cherries'}[name];
const tileAsset = assets[printDecal]?colorize(assets[printDecal],color):null;
const bitmap={'豹纹':'leopard','雪豹纹':'leopard','蕾丝':'lace','蕾丝花边':'laceBorder','斑马纹':'zebra','虎纹':'zebra'}[name];if(bitmap&&assets['print_'+bitmap]){const tile=printTexture(bitmap,color),factor=name.includes('蕾丝')?.5+scale*.005:.3+scale*.004,w=size*factor,h=w*tile.height/tile.width;for(let y=0;y<size;y+=h)for(let x=0;x<size;x+=w)g.drawImage(tile,x,y,w,h);g.restore();return}
if(name==='闪粉'){for(let i=0;i<5500;i++){g.globalAlpha=.18+rand()*.8;g.fillRect(rand()*size,rand()*size,size/750*(.5+rand()),size/750)}g.restore();return}
if(['豹纹','雪豹纹'].includes(name)){const step=unit*.85;for(let row=-1;row<size/step+1;row++)for(let col=-1;col<size/step+1;col++){const x=(col+(row%2)*.45)*step+(rand()-.5)*step*.4,y=row*step+(rand()-.5)*step*.45;const r=step*(.18+rand()*.18),a=rand()*6;g.save();g.translate(x,y);g.rotate(a);const points=11;g.lineWidth=r*(.32+rand()*.22);g.lineCap='round';for(let seg=0;seg<3;seg++){g.beginPath();for(let k=0;k<=5;k++){const ang=seg*2.1+k*.23;const rr=r*(.86+rand()*.3);const px=Math.cos(ang)*rr,py=Math.sin(ang)*rr*.76;k?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}g.globalAlpha=.35;g.beginPath();g.ellipse(0,0,r*.5,r*.35,0,0,7);g.fill();g.globalAlpha=1;g.beginPath();g.ellipse(r*1.65,r*.9,r*.17,r*.3,0,0,7);g.fill();g.restore()}g.restore();return}
if(['斑马纹','虎纹'].includes(name)){g.scale(size/800,size/800);for(let y=-50;y<880;y+=48){g.save();g.translate(0,y);g.beginPath();g.moveTo(-20,0);for(let x=0;x<850;x+=20)g.lineTo(x,Math.sin(x*.012+y)*18+Math.sin(x*.027+y)*8);for(let x=850;x>=-20;x-=20)g.lineTo(x,Math.sin(x*.012+y)*18+Math.sin(x*.027+y)*8+13+(Math.sin(x*.009+y)+1)*12);g.fill();g.restore()}g.restore();return}
if(name==='蕾丝花边'){for(let row=0;row<2;row++){const y=row?size-unit*.35:unit*.35;for(let x=-unit;x<size+unit;x+=unit*.9)laceUnit(g,x,y,unit*.62,color)}g.restore();return}
if(['条纹','细条纹','斜纹','数码网格','铁丝网','流动曲线'].includes(name)){g.lineWidth=name==='细条纹'?size/600:unit*.1;for(let n=-size;n<size*2;n+=unit*.6){g.beginPath();if(name==='数码网格'){g.moveTo(n,0);g.lineTo(n,size);g.moveTo(0,n);g.lineTo(size,n)}else if(name==='铁丝网'){g.lineWidth=size/700;g.moveTo(n-size,0);g.lineTo(n+size,size);g.moveTo(n+size,0);g.lineTo(n-size,size)}else if(name==='流动曲线'){for(let x=0;x<=size;x+=5)g.lineTo(x,n+Math.sin(x/size*8)*unit)}else{g.moveTo(n,0);g.lineTo(n+(name==='斜纹'?size:0),size)}g.stroke()}g.restore();return}
if(['苏格兰格','维希格'].includes(name)){for(let n=0;n<size;n+=unit){g.globalAlpha=.38;g.fillRect(n,0,unit*.4,size);g.fillRect(0,n,size,unit*.4);if(name==='苏格兰格'){g.globalAlpha=.8;g.fillRect(n+unit*.55,0,unit*.035,size);g.fillRect(0,n+unit*.55,size,unit*.035)}}g.restore();return}
const small=name==='微波点'?.3:name==='大波点'?1.6:1;const step=unit*small;for(let y=-step;y<size+step;y+=step)for(let x=-step;x<size+step;x+=step){const xx=x+((Math.round(y/step)%2)*step*.5);if(['波点','大波点','微波点'].includes(name)){g.beginPath();g.arc(xx,y,step*(name==='大波点'?.3:.16),0,7);g.fill()}else if(name==='蕾丝'){laceUnit(g,xx,y,step*.56,color);g.lineWidth=size/1200;g.beginPath();g.moveTo(xx,y+step*.4);g.lineTo(xx+step*.5,y+step*.5);g.stroke()}else if(['棋盘格','细棋盘'].includes(name)){const u=name==='细棋盘'?step/2:step;g.fillRect(x,y,u/2,u/2);g.fillRect(x+u/2,y+u/2,u/2,u/2)}else if(name==='菱格'){g.beginPath();g.moveTo(xx,y-step*.48);g.lineTo(xx+step*.26,y);g.lineTo(xx,y+step*.48);g.lineTo(xx-step*.26,y);g.fill()}else if(name==='千鸟格'){g.save();g.translate(x,y);g.scale(step/10,step/10);g.fill(new Path2D('M0 0H5V3H8V5H5V8H3V5H0V3H-2L0 1Z'));g.restore()}else if(tileAsset){const w=step*.72,h=w*tileAsset.height/tileAsset.width;g.drawImage(tileAsset,xx-w/2,y-h/2,w,h)}else{const ids={'星星':'star','四角星':'spark','爱心':'heart','蝴蝶结':'bow','蝴蝶':'butterfly','樱桃':'cherries','雏菊':'daisy','火焰':'flame'};if(ids[name])drawMotif(g,ids[name],xx,y,step*.25,color)}}g.restore()}
const backgroundPalettes={'莲花柔光':['#fbe6f2','#f4a9ca','#acdec9'],'莲花夜色':['#211a45','#b18dce','#f6b8d7'],'莲花水影':['#ddf9f4','#8ccbcf','#f0adca'],'扶桑花海':['#ffe6f1','#f1338c','#d8f35c'],'蝴蝶光晕':['#eee0fa','#b2a4e1','#e9a6d1'],'海豚之梦':['#e4f8fa','#8ab9df','#d3caea'],'月光星轨':['#171831','#9b9ed1','#f6e2fa'],'冰蓝光晕':['#daf6ff','#83c8ec','#e0e2ff'],'粉色光晕':['#fff0f7','#f498c6','#dbb1f2'],'酸性流光':['#dfff43','#ff7ac6','#55e2dc'],'全息银光':['#dce8ed','#95bfcf','#d6a9d9'],'珍珠光泽':['#fff8ef','#e1d4ed','#cadfe0'],'梦幻云朵':['#d2e5f8','#fce0ed','#fffaf4'],'霞光':['#fff0dd','#eea7cf','#929ad4'],'水波光影':['#d7fafa','#4fbac6','#eaf4ff'],'霓虹格网':['#151d3a','#ec48d3','#5addf0']};
function paintBackground(g,size,s){if(paintPhotoBackground(g,size,s))return;if(s.bg===customBackgroundType){paintCustomBackground(g,size,s);return}g.save();const pal=backgroundPalettes[s.bg]?(s.bgPaletteFor===s.bg?[s.bgColor,s.bgEnd,s.bgAccent]:backgroundPalettes[s.bg]):null;const base=pal?.[0]||s.bgColor,end=pal?.[1]||s.bgEnd,ink=s.bgPatternColor;if(pal||s.bg==='渐变'){const gr=g.createLinearGradient(0,0,size*.5,size);gr.addColorStop(0,base);gr.addColorStop(1,end);g.fillStyle=gr}else g.fillStyle=base;g.fillRect(0,0,size,size);
if(pal){for(let i=0;i<3;i++){const x=size*[.23,.8,.5][i],y=size*[.25,.5,.9][i],r=size*.65;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,(pal[(i+1)%3]||end)+'b0');gr.addColorStop(1,(pal[(i+1)%3]||end)+'00');g.fillStyle=gr;g.fillRect(0,0,size,size)}if(s.bg.includes('莲花')){const a=assets.lotus;g.globalAlpha=s.bg==='莲花夜色'?.55:.38;const w=size*.88,h=w*a.height/a.width;g.drawImage(a,size*.5-w/2,size*.52-h/2,w,h)}if(s.bg==='扶桑花海'){g.globalAlpha=.4;drawPrint(g,size,'扶桑花',pal[2],50)}if(s.bg==='蝴蝶光晕'){g.globalAlpha=.36;const a=colorize(assets['s-butterfly'],pal[2]);const w=size*.7,h=w*a.height/a.width;g.drawImage(a,(size-w)/2,(size-h)/2,w,h)}if(s.bg==='海豚之梦'){g.globalAlpha=.3;const a=assets.dolphin;g.drawImage(a,size*.15,size*.2,size*.7,size*.7*a.height/a.width)}if(s.bg==='月光星轨'){g.globalAlpha=.65;drawPrint(g,size,'四角星',pal[2],65);drawMotif(g,'halo',size*.5,size*.5,size*.4,pal[2])}if(s.bg==='霓虹格网'){g.globalAlpha=.35;drawPrint(g,size,'数码网格',pal[2],35)}if(s.bg==='水波光影'){g.globalAlpha=.18;drawPrint(g,size,'流动曲线',pal[2],60)}}else if(paintEditorialSurface(g,size,s.bg,ink,s.patternSize,true)){}else if(['<333','KAWAii','Zen'].includes(s.bg)){g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font=`${size*(s.bg==='<333'?.52:s.bg==='Zen'?.56:.33)}px ${s.bg==='<333'?'VT323':'Impact'},sans-serif`;g.fillText(s.bg,size*.5,size*.5,size*.92)}else drawPrint(g,size,s.bg,ink,s.patternSize);g.restore()}
function makeRhinestones(id){const shape=makeSticker(id,'#111111'),w=shape.width,h=shape.height;const d=shape.getContext('2d').getImageData(0,0,w,h).data,c=canvas(w+20,h+20),g=c.getContext('2d'),points=[];const alpha=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[(y*w+x)*4+3];for(let y=2;y<h-2;y+=3)for(let x=2;x<w-2;x+=3){if(alpha(x,y)<100||[alpha(x+3,y),alpha(x-3,y),alpha(x,y+3),alpha(x,y-3)].every(a=>a>100))continue;if(points.some(p=>(p[0]-x)**2+(p[1]-y)**2<100))continue;points.push([x,y]);const r=3.2+Math.sin(x*.11+y*.1)*.5,gr=g.createRadialGradient(x+9,y+9,0,x+10,y+10,r);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,'#f9f8ff');gr.addColorStop(.75,'#d5d3de');gr.addColorStop(1,'#6e6b78');g.fillStyle=gr;g.beginPath();g.arc(x+10,y+10,r,0,7);g.fill()}return trim(c)}
function makeWearable(id){const c=canvas(480,250),g=c.getContext('2d');const metal=g.createLinearGradient(0,40,0,220);metal.addColorStop(0,'#fafbff');metal.addColorStop(.25,'#777c88');metal.addColorStop(.4,'#f1f5fa');metal.addColorStop(.7,'#969fac');metal.addColorStop(1,'#f9faff');g.strokeStyle=metal;g.fillStyle=metal;g.lineWidth=10;if(id==='headband'){g.beginPath();g.ellipse(240,160,180,110,0,Math.PI,Math.PI*2);g.stroke();for(let i=0;i<19;i++){const a=Math.PI+i*Math.PI/18,x=240+180*Math.cos(a),y=160+110*Math.sin(a),p=g.createRadialGradient(x-2,y-3,1,x,y,9);p.addColorStop(0,'#fff');p.addColorStop(1,'#aaa6b5');g.fillStyle=p;g.beginPath();g.arc(x,y,9,0,7);g.fill()}}else if(id==='choker'){g.fillStyle='#202129';g.fillRect(45,88,390,46);g.fillStyle=metal;g.beginPath();g.arc(240,123,28,0,7);g.fill();g.fillStyle='#16171d';g.beginPath();g.arc(240,123,17,0,7);g.fill()}else if(id==='hoops'){for(const x of [90,390]){g.beginPath();g.ellipse(x,122,46,83,0,0,7);g.stroke()}}else if(id==='crown'){g.lineWidth=5;g.beginPath();g.ellipse(240,170,170,35,0,Math.PI,Math.PI*2);g.stroke();for(let i=0;i<5;i++)drawMotif(g,'star',100+i*70,105-Math.sin(i*Math.PI/4)*38,33,'#b7c0cb',true)}else if(id==='necklace'){for(let i=0;i<25;i++){const a=.25+i*(Math.PI-.5)/24,x=240+184*Math.cos(a),y=50+150*Math.sin(a);g.beginPath();g.ellipse(x,y,10,7,-a,0,7);g.stroke()}drawMotif(g,'heartlock',240,194,24,'#b3bdc8',true)}return trim(c)}

const printCache=new Map();function printTexture(name,color){const key=name+color;if(printCache.has(key))return printCache.get(key);const a=assets['print_'+name],c=canvas(a.width,a.height),g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(a,0,0);if(printCache.size>40)printCache.delete(printCache.keys().next().value);printCache.set(key,c);return c}

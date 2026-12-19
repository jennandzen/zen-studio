const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const canvas=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let mask,texture,mode='text',tab='人物',lang='zh',chosen=null,selected=-1,ready=false,drag=null,history=[],assets={},homeState,checkpoint,libraryGroup='全部';
const defaults=()=>({font:'DM Serif Display',base:'#8e93a1',textColor:'#303435',gradient:'#e9a6ce',fill:'纯色',pattern:'无',patternColor:'#ff2892',patternSize:40,bg:'纯色',bgColor:'#ffffff',bgPatternColor:'#ff2892',bgEnd:'#f1adcd',glitter:0,layers:[],logo:'lotus',logoColor:null,logoGlitter:0,logoSpark:'#ffffff'});
let states={text:defaults(),person:defaults()};const state=()=>states[mode];
const glossary={'人物':['人物','Person'],'配饰':['配飾','Accessories'],'纹样':['紋樣','Patterns'],'背景':['背景','Background'],'文字':['文字','Type'],'字体选择':['字體選擇','Typeface'],'图案选择':['圖案選擇','Motifs'],'填充方式':['填充方式','Fill'],'独立配色':['獨立配色','Colors'],'人物底色':['人物底色','Body color'],'文字颜色':['文字顏色','Type color'],'渐变颜色':['漸變顏色','Gradient color'],'图案颜色':['圖案顏色','Pattern color'],'背景底色':['背景底色','Background color'],'背景图案色':['背景圖案色','Background pattern'],'渐变终点':['漸變終點','Gradient end'],'纯色':['純色','Solid'],'渐变':['漸變','Gradient'],'图案':['圖案','Pattern'],'无':['無','None'],'波点':['波點','Dots'],'豹纹':['豹紋','Leopard'],'蕾丝':['蕾絲','Lace'],'星星':['星星','Stars'],'扶桑花':['扶桑花','Hibiscus'],'翅膀':['翅膀','Wings'],'海豚':['海豚','Dolphin'],'莲花':['蓮花','Lotus'],'水钻卷纹':['水鑽卷紋','Crystal scroll'],'水钻翅膀':['水鑽翅膀','Crystal wings'],'水钻花朵':['水鑽花朵','Crystal flower'],'水钻海豚':['水鑽海豚','Crystal dolphin'],'水钻星芒':['水鑽星芒','Crystal star'],'黑色墨镜':['黑色墨鏡','Black sunglasses'],'粉色墨镜':['粉色墨鏡','Pink sunglasses'],'银色墨镜':['銀色墨鏡','Silver sunglasses'],'翅膀发夹':['翅膀髮夾','Wing barrette'],'星星发夹':['星星髮夾','Star barrette'],'羽翼发夹':['羽翼髮夾','Feather barrette'],'确认':['確認','Confirm'],'返回':['返回','Back'],'复制':['複製','Duplicate'],'翻转':['翻轉','Flip'],'移除':['移除','Remove'],'前移':['前移','Bring forward'],'大小':['大小','Size'],'旋转':['旋轉','Rotation'],'透明度':['透明度','Opacity'],'闪粉密度':['閃粉密度','Glitter density'],'闪粉颜色':['閃粉顏色','Glitter color'],'图案大小':['圖案大小','Pattern size'],'翼片':['翼片','Wing plate'],'夹体':['夾體','Metal clip'],'小钻':['小鑽','Crystals'],'镜片':['鏡片','Lenses'],'镜框':['鏡框','Frame'],'颜色':['顏色','Color'],'选择配饰':['選擇配飾','Choose accessory'],'贴花与水钻':['貼花與水鑽','Motifs & crystals'],'已添加的装饰':['已添加的裝飾','Added decorations'],'导出 PNG':['匯出 PNG','Export PNG'],'选择左边或右边，开始创作':['選擇左邊或右邊，開始創作','Choose an avatar, then START'],'已选：字样头像':['已選：字樣頭像','Selected: type avatar'],'已选：人物头像':['已選：人物頭像','Selected: person avatar'],'点击装饰即可选中，拖动调整位置':['點擊裝飾即可選中，拖曳調整位置','Select a decoration, then drag to position']};
function t(s){return lang==='zh'?s:glossary[s]?.[lang==='en'?1:0]||s}
Object.assign(glossary, {
  '彩雾冥想': ['彩霧冥想', 'Aura Mist'],
  '莲叶漩涡': ['蓮葉漩渦', 'Lotus Spiral'],
  '色调': ['色調', 'Tint'],
  '色调强度': ['色調強度', 'Tint strength'],
  '人物设置': ['人物設定', 'Figure settings'],
  '人物缩放': ['人物縮放', 'Figure size'],
  '人物透明度': ['人物透明度', 'Figure opacity'],
  '原始剪影': ['原始剪影', 'Original silhouette'],
  '点阵像素': ['點陣像素', 'Pixel halftone'],
  '点阵大小': ['點陣大小', 'Pixel size'],
  '禅': ['禪', 'Zen calligraphy'],
  '莲花佛像': ['蓮花佛像', 'Lotus Buddha']
});
function notify(s){$('#status').textContent=s;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('#status').textContent='',2600)}
function remember(){history.push({mode,data:structuredClone(state())});if(history.length>60)history.shift()}
function save(){try{localStorage.setItem('zen-studio-v2',JSON.stringify(states));return true}catch{return false}}
try{const v=JSON.parse(localStorage.getItem('zen-studio-v2'));if(v&&v.text&&v.person&&Array.isArray(v.text.layers)&&Array.isArray(v.person.layers))states=v}catch{}
function updated(rebuild=false){save();draw();if(rebuild)controls()}
function makeImage(c){const i=new Image();i.src=c.toDataURL();return i}
function trim(c){const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height);let l=c.width,r=0,u=c.height,b=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){if(d.data[(y*c.width+x)*4+3]>40){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)}}if(r<l)return c;const out=canvas(r-l+5,b-u+5);out.getContext('2d').drawImage(c,l,u,r-l+1,b-u+1,2,2,r-l+1,b-u+1);return out}
function crop(img,x,y,w,h,remove){const c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,x,y,w,h,0,0,w,h);if(remove){const d=g.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const r=d.data[i],gg=d.data[i+1],b=d.data[i+2];if(remove==='black'){const mx=Math.max(r,gg,b);const alpha=mx<18?0:Math.pow(mx/255,1.35);d.data[i+3]=Math.round(alpha*255);if(alpha)for(let k=0;k<3;k++)d.data[i+k]=Math.min(255,d.data[i+k]/alpha)}else{const lo=Math.min(r,gg,b),hi=Math.max(r,gg,b);const alpha=lo>242&&hi-lo<20?0:Math.min(1,(250-lo)/32);d.data[i+3]=Math.round(alpha*255);if(alpha&&alpha<1)for(let k=0;k<3;k++)d.data[i+k]=Math.max(0,Math.min(255,(d.data[i+k]-255*(1-alpha))/alpha))}}g.putImageData(d,0,0)}return trim(c)}
const assetDefs=[['lotus','莲花'],['hibiscus','扶桑花'],['wings','翅膀'],['dolphin','海豚'],['r0','水钻卷纹'],['r2','水钻翅膀'],['r3','水钻花朵'],['r4','水钻海豚'],['r5','水钻星芒']];
const accessoryDefs=[['a0','黑色墨镜'],['a1','粉色墨镜'],['a2','银色墨镜'],['a3','翅膀发夹'],['a4','星星发夹'],['a5','羽翼发夹']];
const loadImage=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error(src));im.src=src});
async function loadZenAdditions() {
  const images = [...Object.entries(photoBackgrounds), ['禅','zen-brush.png']];
  const results = await Promise.allSettled(images.map(async ([name,file])=>[name,await loadImage('assets/'+file)]));
  const loaded = new Map(results.filter(item=>item.status==='fulfilled').map(item=>item.value));
  for(const name of Object.keys(photoBackgrounds)) if(loaded.has(name)) photoBackgroundImages.set(name,loaded.get(name));
  const available = [];
  for(const [id,name] of [['zen-brush','禅'],['lotus-buddha','莲花佛像']]) {
    const image=loaded.get(name);
    if(!image) continue;
    const draft=canvas(image.naturalWidth,image.naturalHeight);
    draft.getContext('2d').drawImage(image,0,0);
    assets[id]=trim(draft);
    available.push([id,name]);
  }
  assetDefs.splice(1,0,...available);
}
function colorize(source,color,glitter=0,sparkColor='#ffffff',parts=null,id=''){const c=canvas(source.width,source.height),g=c.getContext('2d');g.drawImage(source,0,0);if(id==='zen-brush'&&color){g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';color=null}if(color||parts){const d=g.getImageData(0,0,c.width,c.height);for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;if(!d.data[i+3])continue;let chosenColor=color;if(parts){const [r,gg,b]=[d.data[i],d.data[i+1],d.data[i+2]],lum=(r+gg+b)/3;if(isGlasses(id)){const xx=x/c.width,yy=y/c.height;chosenColor=parts[yy>.28&&yy<.78&&xx>.08&&xx<.92?0:1]}else{const xx=x/c.width,yy=y/c.height;const stone=id==='a3'&&xx>.35&&xx<.85&&yy>.2&&yy<.65&&Math.max(r,gg,b)-Math.min(r,gg,b)<12&&lum<210;const metal=xx<.32||(gg>b*1.06&&r>gg*1.02);chosenColor=parts[stone?2:metal?1:0]}}if(chosenColor){const rgb=[1,3,5].map(n=>parseInt(chosenColor.slice(n,n+2),16));const lum=(d.data[i]*.3+d.data[i+1]*.59+d.data[i+2]*.11)/255;for(let k=0;k<3;k++)d.data[i+k]=Math.min(255,rgb[k]*(.38+.75*lum))}}g.putImageData(d,0,0)}if(glitter){g.globalCompositeOperation='source-atop';g.fillStyle=sparkColor;let seed=31;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};for(let i=0;i<glitter*12;i++){const x=rand()*c.width,y=rand()*c.height;g.globalAlpha=.25+rand()*.7;g.fillRect(x,y,1+rand()*2,1+rand()*2)}g.globalAlpha=1}return c}
function pathStar(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2;g.lineTo(x+Math.cos(a)*r*(i%2?.42:1),y+Math.sin(a)*r*(i%2?.42:1))}g.closePath();g.fill()}
function pattern(g,size,name,color,scale=40){drawPrint(g,size,name,color,scale)}
const figureScale = s => (s.bodyScale ?? 100) / 100;
const figurePoint = (value, scale) => .5 + (value - .5) * scale;
let figureCache;
function figureArtwork(size, s) {
  const key = JSON.stringify([size,s.fill,s.base,s.gradient,s.pattern,s.patternColor,s.patternSize,s.glitter,s.bodySpark,s.bodyStyle,s.bodyPixelSize]);
  if (figureCache?.key === key) return figureCache.image;
  const layer = canvas(size), b = layer.getContext('2d');
  if (s.fill === '渐变') {
    const gradient = b.createLinearGradient(size*.2,0,size*.8,size);
    gradient.addColorStop(0,s.base);
    gradient.addColorStop(.5,s.gradient);
    gradient.addColorStop(1,s.base);
    b.fillStyle = gradient;
  } else b.fillStyle = s.base;
  b.fillRect(0,0,size,size);
  pattern(b,size,s.pattern,s.patternColor,s.patternSize);
  if (s.glitter) {
    const painted = colorize(layer,null,s.glitter,s.bodySpark || '#ffffff');
    b.clearRect(0,0,size,size);
    b.drawImage(painted,0,0);
  }
  b.globalCompositeOperation = 'destination-in';
  b.drawImage(mask,size*.05,size*.05,size*.9,size*.9);
  if (s.bodyStyle === '点阵像素') {
    const count = Math.round(340 / (s.bodyPixelSize ?? 3));
    const sampled = canvas(count), sampler = sampled.getContext('2d',{willReadFrequently:true});
    sampler.drawImage(layer,0,0,count,count);
    const dots = sampler.getImageData(0,0,count,count).data;
    const step = size / count;
    b.globalCompositeOperation = 'source-over';
    b.clearRect(0,0,size,size);
    for (let y=0;y<count;y++) for (let x=0;x<count;x++) {
      const i = (y*count+x)*4;
      if (dots[i+3] < 72) continue;
      b.fillStyle = `rgb(${dots[i]},${dots[i+1]},${dots[i+2]})`;
      b.globalAlpha = dots[i+3]/255;
      const left = Math.round(x*step), top = Math.round(y*step);
      b.fillRect(left,top,Math.max(1,Math.round((x+1)*step)-left-1),Math.max(1,Math.round((y+1)*step)-top-1));
    }
  }
  figureCache = {key,image:layer};
  return layer;
}
function body(g,size,s) {
  const ratio = figureScale(s), extent = ratio*size, offset = (size-extent)/2;
  g.save();
  g.globalAlpha = (s.bodyOpacity ?? 100)/100;
  g.drawImage(figureArtwork(size,s),offset,offset,extent,extent);
  g.restore();
}
const attachedToFigure = (id, which) => which === 'person' && (accessoryDefs.some(([accessory])=>id===accessory) || isBackWing(id));
function layerView(layer, s, which = mode) {
  if (!attachedToFigure(layer.id,which)) return layer;
  const scale = figureScale(s);
  return {...layer,x:figurePoint(layer.x,scale),y:figurePoint(layer.y,scale),w:layer.w*scale};
}
function figureFrame(s) {
  const edge = Math.min(.973,.5 + .425*figureScale(s));
  return [.5-(edge-.5), edge];
}
function figureHandle(p,s) {
  return figureFrame(s).some(x => figureFrame(s).some(y => Math.hypot(p.x-x,p.y-y)<.038));
}
function drawFigureHandles(g,size,s) {
  const [a,b] = figureFrame(s).map(x=>x*size);
  g.save();
  g.lineWidth = size*.002;
  g.strokeStyle = '#d94b9b';
  g.fillStyle = '#fff8fd';
  g.setLineDash([size*.009,size*.008]);
  g.strokeRect(a,a,b-a,b-a);
  g.setLineDash([]);
  const r = size*.010;
  for(const x of [a,b]) for(const y of [a,b]) {
    g.fillRect(x-r,y-r,r*2,r*2);
    g.strokeRect(x-r,y-r,r*2,r*2);
  }
  g.restore();
}
function figureControls(s) {
  s.bodyScale ??= 100;
  s.bodyOpacity ??= 100;
  s.bodyStyle ??= '原始剪影';
  s.bodyPixelSize ??= 3;
  const el = section('人物设置');
  options(el,['原始剪影','点阵像素'],'bodyStyle');
  range(el,'人物缩放','bodyScale',35,160);
  range(el,'人物透明度','bodyOpacity',0,100);
  if(s.bodyStyle === '点阵像素') range(el,'点阵大小','bodyPixelSize',2,7);
  const note = document.createElement('p');
  note.className = 'notice';
  note.textContent = {zh:'也可以直接拖动预览四角缩放人物。',tw:'也可以直接拖動預覽四角縮放人物。',en:'Drag a corner on the preview to resize the figure.'}[lang];
  el.append(note);
}
Object.assign(glossary, {
  '图案缩放': ['圖案縮放', 'Motif size'],
  '图案左右位置': ['圖案左右位置', 'Motif horizontal position'],
  '图案上下位置': ['圖案上下位置', 'Motif vertical position'],
  '恢复图案位置': ['恢復圖案位置', 'Reset motif position']
});
function logoLayer(s) {
  return {id:assets[s.logo]?s.logo:'lotus',x:(s.logoX??59)/100,y:(s.logoY??32)/100,w:(s.logoSize??36)/100,
    angle:0,opacity:1,flip:false,color:s.logoColor,glitter:s.logoGlitter??0,sparkColor:s.logoSpark||'#ffffff'};
}
function logo(g,size,s){
  g.save();g.textAlign='center';g.textBaseline='middle';g.fillStyle=s.textColor;
  g.font=`${size*.29}px "${s.font}",serif`;g.fillText('I',size*.29,size*.32);
  paintLayer(g,size,logoLayer(s));
  g.font=`${size*.34}px "${s.font}",serif`;g.fillText('ZEN',size*.5,size*.68,size*.84);g.restore();
}
const processedLayers=new Map();
function layerImage(l){
  const isText=l.id===customTextId, photo=l.id===customPhotoId?accessoryPhoto(l.image):null;
  if(photo && !photo.bitmap) return null;
  const key=JSON.stringify([l.id,l.color,l.glitter,l.sparkColor,l.parts,l.text,l.font,photo?.key]);
  if(processedLayers.has(key)) return processedLayers.get(key);
  const source=layerSource(l);
  if(!source) return null;
  const c=colorize(source,isText?null:l.color,l.glitter,l.sparkColor,l.parts,l.id);
  if(processedLayers.size>40)processedLayers.delete(processedLayers.keys().next().value);
  processedLayers.set(key,c);
  return c;
}
function isBackWing(id) {
  return ['wings', 'organza-wings', 'r2'].includes(id);
}

function layerOrder(s, which) {
  const indices = s.layers.map((_, index) => index);
  if (which !== 'person') return { back: [], front: indices };
  return {
    back: indices.filter(index => isBackWing(s.layers[index].id)),
    front: indices.filter(index => !isBackWing(s.layers[index].id))
  };
}

function paintLayer(g, size, layer, handles = false, rotation = true) {
  const image = layerImage(layer);
  if (!image) return;
  const width = layer.w * size;
  const height = width * image.height / image.width;
  g.save();
  g.translate(layer.x * size, layer.y * size);
  g.rotate(layer.angle * Math.PI / 180);
  g.scale(layer.flip ? -1 : 1, 1);
  if (!handles) {
    g.globalAlpha = layer.opacity;
    if (assetGroup(layer.id) === '水钻') {
      g.shadowColor = '#62586f';
      g.shadowBlur = size / 650;
      g.shadowOffsetY = size / 1100;
    }
    g.drawImage(image, -width / 2, -height / 2, width, height);
  } else {
    g.strokeStyle = '#df2687';
    g.lineWidth = size / 450;
    g.strokeRect(-width / 2, -height / 2, width, height);
    const radius = size * .009;
    g.fillStyle = '#fff6fb';
    for (const x of [-width / 2, width / 2]) {
      for (const y of [-height / 2, height / 2]) {
        g.beginPath();
        g.arc(x, y, radius, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    }
    if (rotation) {
      const top = -height / 2 - size * .055;
      g.beginPath();
      g.moveTo(0, -height / 2);
      g.lineTo(0, top);
      g.stroke();
      g.beginPath();
      g.arc(0, top, radius, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  }
  g.restore();
}

function rendered(target, size, s = state(), which = mode, selection = true) {
  target.width = target.height = size;
  const g = target.getContext('2d');
  paintBackground(g, size, s);
  const { back, front } = layerOrder(s, which);
  back.forEach(index => paintLayer(g, size, layerView(s.layers[index],s,which)));
  if (which === 'person') {
    body(g, size, s);
  } else {
    const letterCanvas = canvas(size);
    const letters = letterCanvas.getContext('2d');
    logo(letters, size, s);
    if (s.pattern !== '无') {
      letters.globalCompositeOperation = 'source-atop';
      pattern(letters, size, s.pattern, s.patternColor, s.patternSize);
    }
    g.drawImage(letterCanvas, 0, 0);
  }
  front.forEach(index => paintLayer(g, size, layerView(s.layers[index],s,which)));
  if (selection && s.layers[selected]) paintLayer(g, size, layerView(s.layers[selected],s,which), true);
  else if (selection && which === 'person' && tab === '人物') drawFigureHandles(g,size,s);
  else if (selection && which === 'text' && tab === '文字') paintLayer(g,size,logoLayer(s),true,false);
  return target;
}
function draw(){if(!ready)return;rendered($('#art'),900);$('#undo').disabled=!history.length}
function button(text,fn,active=false,cls=''){const b=document.createElement('button');b.type='button';b.textContent=t(text);b.className=cls+(active?' active':'');b.onclick=fn;return b}
function section(title){const el=document.createElement('section');el.className='section';const h=document.createElement('h2');h.textContent=t(title);el.append(h);$('#controls').append(el);return el}
function options(el,items,key){const row=document.createElement('div');row.className=['pattern','bg'].includes(key)?'grid':'actions';for(const item of items){const pick=()=>{remember();state()[key]=item;updated(true)};const b=button(['pattern','bg'].includes(key)?'':item,pick,state()[key]===item,['pattern','bg'].includes(key)?'tile':'');if(['pattern','bg'].includes(key)){b.setAttribute('aria-label',t(item));b.title=t(item);const c=canvas(100),g=c.getContext('2d');g.fillStyle=item==='星星'&&key==='bg'?'#c9f044':key==='bg'?'#ffffff':'#ffe1ed';if(item==='渐变'){const gr=g.createLinearGradient(0,0,0,100);gr.addColorStop(0,'#fff5fa');gr.addColorStop(1,'#ed9fca');g.fillStyle=gr}g.fillRect(0,0,100,100);pattern(g,100,item,item==='星星'?'#f63c92':item==='<333'?'#73e4e3':'#e45b9b',5);b.append(c)}row.append(b)}el.append(row)}
function color(el,label,key,obj=state()){const row=document.createElement('label');row.className='color-row';row.append(document.createTextNode(t(label)));const input=document.createElement('input');input.type='color';input.value=obj[key]||'#ffffff';input.setAttribute('aria-label',t(label));input.onfocus=()=>remember();input.oninput=()=>{obj[key]=input.value;updated();if(selected>=0&&$('.large-accessory'))refreshLayerPreview($('.large-accessory'),state().layers[selected])};row.append(input);el.append(row)}
function range(el,label,key,min,max,obj=state(),step=1){const row=document.createElement('label');row.className='range-row';const name=document.createElement('span');name.textContent=t(label);const input=document.createElement('input');input.type='range';input.min=min;input.max=max;input.step=step;input.value=obj[key];input.setAttribute('aria-label',t(label));const out=document.createElement('output');out.textContent=typeof obj[key]==='number'?Number(obj[key].toFixed(2)):obj[key];input.onpointerdown=()=>remember();input.onkeydown=e=>{if(e.key.startsWith('Arrow'))remember()};input.oninput=()=>{obj[key]=+input.value;out.textContent=input.value;updated()};row.append(name,input,out);el.append(row)}
const thumbnailCache=new Map();function assetThumbnail(id){if(thumbnailCache.has(id))return thumbnailCache.get(id);const a=assets[id],c=canvas(170,130),g=c.getContext('2d'),k=Math.min(160/a.width,120/a.height);g.drawImage(a,(170-a.width*k)/2,(130-a.height*k)/2,a.width*k,a.height*k);const url=c.toDataURL('image/webp',.86);thumbnailCache.set(id,url);return url}
function assetTile(id,name,fn,active=false){const b=button('',fn,active,'tile');b.setAttribute('aria-label',t(name));const im=document.createElement('img');im.alt=t(name);im.src=assetThumbnail(id);b.classList.add('with-label');if(id.startsWith('r')||id.startsWith('crystal-'))b.classList.add('rhinestone');const label=document.createElement('span');label.className='asset-label';label.textContent=t(name);b.append(im,label);return b}
function grid(el,defs,fn,active='',cls=''){const row=document.createElement('div');row.className='grid '+cls;for(const [id,name]of defs)row.append(assetTile(id,name,()=>fn(id),active===id));el.append(row)}
function isGlasses(id){return ['a0','a1','a2','a6','a7','a8'].includes(id)}
function addLayer(id){remember();const accessory=accessoryDefs.some(d=>d[0]===id),glasses=isGlasses(id);const obj={id,name:[...assetDefs,...accessoryDefs].find(d=>d[0]===id)?.[1]||id,x:accessory?.5:.5,y:accessory?(glasses?.25:.16):.5,w:accessory?(glasses?.26:.2):.35,angle:0,opacity:1,flip:false,color:null,parts:id.startsWith('a')?[null,null,null]:null,glitter:0,sparkColor:'#ffffff'};if(id==='wear-choker'||id==='wear-necklace'){obj.y=.39;obj.w=.28}if(id==='wear-hoops'){obj.y=.29;obj.w=.32}if(id==='wear-headband'||id==='wear-crown'){obj.y=.14;obj.w=.3}if(mode==='person'&&isBackWing(id)){obj.y=.43;obj.w=.74}state().layers.push(obj);selected=state().layers.length-1;updated(true);$('#controls').scrollTop=0}
function applyBackground(name){remember();const s=state();s.bg=name;const p=backgroundPalettes[name];s.bgPaletteFor=name;if(p){[s.bgColor,s.bgEnd,s.bgAccent]=p}else{const presets={'豹纹':['#f3c2d5','#68515d'],'雪豹纹':['#f9f6f5','#342d36'],'斑马纹':['#ffeaf5','#44303e'],'蕾丝':['#e6c3d6','#ffffff'],'蕾丝花边':['#a8cad4','#ffffff'],'星星':['#c9f044','#ed3c91'],'<333':['#f495c3','#7ce8e3'],'KAWAii':['#fff4f9','#f10b95'],'Zen':['#f8c4db','#a63b77']};if(presets[name])[s.bgColor,s.bgPatternColor]=presets[name]}updated(true)}
function swatchGrid(el,names,key){const row=document.createElement('div');row.className='grid';for(const name of names){const b=button('',()=>{if(key==='bg')applyBackground(name);else{remember();state()[key]=name;const palettes={'豹纹':['#edb7d0','#59404e'],'雪豹纹':['#f5eff3','#413640'],'蕾丝':['#bc91ae','#fff9fd'],'蕾丝花边':['#a78aab','#fff8fe'],'斑马纹':['#f7ecf3','#3f313f'],'虎纹':['#d9a269','#3d2b31']};if(palettes[name]){[state()[mode==='text'?'textColor':'base'],state().patternColor]=palettes[name]}updated(true)}},state()[key]===name,'tile with-label swatch');b.setAttribute('aria-label',t(name));b.title=t(name);const c=canvas(140),g=c.getContext('2d');if(key==='bg'){const s={...defaults(),bg:name,patternSize:85};if(name==='豹纹'){s.bgColor='#f5bfd9';s.bgPatternColor='#503942'}if(name==='蕾丝'||name==='蕾丝花边'){s.bgColor='#94758b';s.bgPatternColor='#fff8fc'}if(name==='星星'){s.bgColor='#c9f044'}if(name==='<333'){s.bgColor='#f68fbd';s.bgPatternColor='#7ee9e3'}if(name==='KAWAii'){s.bgPatternColor='#f011a1'}paintBackground(g,140,s)}else{g.fillStyle=name==='蕾丝'||name==='蕾丝花边'?'#8a687d':name==='雪豹纹'?'#f6f2ef':'#f8c4dc';g.fillRect(0,0,140,140);drawPrint(g,140,name,name==='蕾丝'||name==='蕾丝花边'?'#fff5fb':'#503b4d',85)}const label=document.createElement('span');label.className='asset-label';label.textContent=t(name);b.append(c,label);row.append(b)}el.append(row)}
function groupBar(el,items){const row=document.createElement('div');row.className='catalog-tabs';for(const name of items)row.append(button(name,()=>{libraryGroup=name;controls()},libraryGroup===name));el.append(row)}
function assetGroup(id){if(isGlasses(id))return '墨镜';if(accessoryDefs.some(d=>d[0]===id))return id.startsWith('wear-')?'首饰':'发夹';return id.startsWith('r')||id.startsWith('crystal-')?'水钻':'贴花'}
function logoTransformControls(el,s) {
  s.logoX ??= 59;
  s.logoY ??= 32;
  s.logoSize ??= 36;
  range(el,'图案缩放','logoSize',8,95);
  range(el,'图案左右位置','logoX',0,100);
  range(el,'图案上下位置','logoY',0,100);
  const note=document.createElement('p');
  note.className='notice';
  note.textContent={zh:'在画布上拖动图案，拉四角缩放。',tw:'在畫布上拖動圖案，拉四角縮放。',en:'Drag the motif to move it; drag a corner to resize it.'}[lang];
  el.append(note,button('恢复图案位置',()=>{
    remember();Object.assign(s,{logoX:59,logoY:32,logoSize:36});updated(true);
  }));
}
function selectedEditor(s,l) {
  const sub=document.createElement('section');sub.className='sub-editor';
  const top=document.createElement('div');top.className='sub-editor-toolbar';
  const h=document.createElement('h3');h.textContent=t(l.name);
  top.append(h,button('返回素材库',()=>{selected=-1;controls();draw()}));sub.append(top);
  const im=document.createElement('img');im.className='large-accessory'+(assetGroup(l.id)==='水钻'?' rhinestone':'');
  im.alt=t(l.name);sub.append(im);refreshLayerPreview(im,l);
  const tip=document.createElement('p');tip.className='instructions';
  tip.textContent=lang==='en'?'Drag a corner to resize; drag the top handle to rotate.':'直接拖动四角缩放，拖动上方圆点旋转。';
  sub.append(tip);
  if(l.id===customTextId) customTextSettings(sub,l,im);
  if(l.parts){
    const names=isGlasses(l.id)?['镜片','镜框']:['a3','a5','a11'].includes(l.id)?['翼片','夹体','小钻']:['主体','夹体','小钻'];
    names.forEach((name,i)=>{
      const row=document.createElement('label');row.className='color-row';row.append(document.createTextNode(t(name)));
      const input=document.createElement('input');input.type='color';
      input.value=l.parts[i]||(isGlasses(l.id)?'#50515a':['#f1c8d7','#d8bc83','#ffffff'][i]);
      input.setAttribute('aria-label',t(name));input.onfocus=()=>remember();
      input.oninput=()=>{l.parts[i]=input.value;updated();refreshLayerPreview(im,l)};
      row.append(input);sub.append(row);
    });
  } else {
    color(sub,'颜色','color',l);range(sub,'闪粉密度','glitter',0,100,l);color(sub,'闪粉颜色','sparkColor',l);
  }
  range(sub,'大小','w',.04,1.4,l,.01);range(sub,'旋转','angle',-180,180,l);range(sub,'透明度','opacity',.05,1,l,.05);
  const actions=document.createElement('div');actions.className='actions';
  actions.append(button('复制',()=>{
    if(l.id===customPhotoId) {
      addCustomAccessory(s,customPhotoId,{...structuredClone(l),x:Math.min(.9,l.x+.05),y:Math.min(.9,l.y+.05)});
      return;
    }
    remember();const next=structuredClone(l);next.x=Math.min(.9,l.x+.05);next.y=Math.min(.9,l.y+.05);
    s.layers.push(next);selected=s.layers.length-1;updated(true);
  }),button('翻转',()=>{remember();l.flip=!l.flip;updated()}),
  button('前移',()=>{remember();s.layers.splice(selected,1);s.layers.push(l);selected=s.layers.length-1;updated(true)}),
  button('移除',()=>{remember();s.layers.splice(selected,1);selected=-1;updated(true)}));
  sub.append(actions);$('#controls').append(sub);
}
function visibleDecal([id]) {
  return !id.startsWith('s-') || editorialDecals.some(([editorialId]) => editorialId === id);
}

function controls(){const s=state();s.logoGlitter??=0;s.logoSpark??='#ffffff';$('#tabs').replaceChildren();const tabs=mode==='text'?['文字','图案','纹样','背景']:['人物','配饰','纹样','背景'];if(!tabs.includes(tab))tab=tabs[0];for(const name of tabs)$('#tabs').append(button(name,()=>{tab=name;selected=-1;libraryGroup=name==='背景'&&s.bg===customBackgroundType?customBackgroundType:'全部';controls();draw()},tab===name));$('#controls').replaceChildren();if(tab==='文字'){const el=section('字体选择'),row=document.createElement('div');row.className='grid';for(const f of ['DM Serif Display','Silkscreen','VT323','Pixelify Sans','Georgia','Impact','Courier New','Arial Black']){const b=button('ZEN',()=>{remember();s.font=f;document.fonts.load(`30px "${f}"`).then(()=>updated());updated(true)},s.font===f,'tile font');b.style.fontFamily=`"${f}"`;row.append(b)}el.append(row);color(el,'文字颜色','textColor');const icons=section('图案选择');grid(icons,assetDefs.filter(d=>visibleDecal(d)&&assetGroup(d[0])==='贴花'),id=>{remember();s.logo=id;updated(true)},s.logo);color(icons,'图案颜色','logoColor');range(icons,'闪粉密度','logoGlitter',0,100);color(icons,'闪粉颜色','logoSpark');logoTransformControls(icons,s)}else if(tab==='人物'){figureControls(s);const el=section('填充方式');options(el,['纯色','渐变'],'fill');color(el,'人物底色','base');if(s.fill==='渐变')color(el,'渐变颜色','gradient');range(el,'闪粉密度','glitter',0,100);const note=document.createElement('p');note.className='notice';note.textContent='在“纹样”中选择填充，在“配饰”中添加装饰。';el.append(note)}else if(tab==='配饰'||tab==='图案'){const l=s.layers[selected];if(l){selectedEditor(s,l)}else{if(mode==='person')customAccessoryControls(s);const all=mode==='person'?[...accessoryDefs,...assetDefs.slice(1)]:assetDefs.slice(1);const choices=mode==='person'?['全部','墨镜','发夹','首饰','贴花','水钻']:['全部','贴花','水钻'];if(!choices.includes(libraryGroup))libraryGroup='全部';groupBar($('#controls'),choices);const list=all.filter(d=>visibleDecal(d)&&(libraryGroup==='全部'||assetGroup(d[0])===libraryGroup));const el=section(`${t(libraryGroup)} · ${list.length}`);grid(el,list,addLayer,'','large')}}else if(tab==='纹样'){groupBar($('#controls'),['全部','动物纹','蕾丝与织物','符号印花']);let list=fillCatalog;if(libraryGroup==='动物纹')list=fillCatalog.filter(x=>['豹纹','雪豹纹','斑马纹','虎纹','丝绒豹纹'].includes(x));else if(libraryGroup==='蕾丝与织物')list=fillCatalog.filter(x=>['蕾丝','蕾丝花边','苏格兰格','维希格','菱格','千鸟格','条纹','细条纹','斜纹',...editorialPrints.slice(1)].includes(x));else if(libraryGroup==='符号印花')list=fillCatalog.filter((name,index)=>index>=19&&!editorialPrints.includes(name));const el=section(`填充纹样 · ${fillCatalog.length}`);swatchGrid(el,list,'pattern');color(el,mode==='text'?'文字颜色':'人物底色',mode==='text'?'textColor':'base');color(el,'图案颜色','patternColor');range(el,'图案大小','patternSize',5,100)}else if(tab==='背景'){backgroundControls(s)}
if(s.layers.length&&selected<0){const el=section('已添加的装饰');s.layers.forEach((l,i)=>{const row=document.createElement('div');row.className='layer-row';row.append(button(l.name,()=>{selected=i;tab=mode==='person'?'配饰':'图案';controls();draw()}));el.append(row)})}$('#cancel').textContent=t('返回');$('#confirm').textContent=t('确认');$('#export').textContent=t('导出 PNG');$('#stage-hint').textContent=lang==='en'?'Drag to move · corners to resize · top handle to rotate':'拖动移动 · 拉四角缩放 · 拉顶端圆点旋转'}
function showHome(){save();$('#home').hidden=false;$('#editor').hidden=true;selected=-1;renderHome()}
function renderHome(){if(!ready)return;const lc=canvas(700);logo(lc.getContext('2d'),700,defaults());$('#home-text').getContext('2d').clearRect(0,0,700,700);$('#home-text').getContext('2d').drawImage(lc,0,0);const c=$('#home-person');c.width=700;const g=c.getContext('2d'),b=canvas(700),bg=b.getContext('2d'),gr=bg.createLinearGradient(0,0,0,700);for(const [p,col]of [[0,'#c4a6c2'],[.25,'#83cbd2'],[.47,'#f4d15d'],[.65,'#e9a8bf'],[1,'#b6b1d7']])gr.addColorStop(p,col);bg.fillStyle=gr;bg.fillRect(0,0,700,700);bg.fillStyle='#ffffff';for(let i=0;i<150;i++){const x=(Math.sin(i*73)+1)*350,y=(Math.cos(i*59)+1)*350;bg.beginPath();bg.arc(x,y,i%5===0?1.8:.8,0,7);bg.fill()}bg.globalCompositeOperation='destination-in';bg.drawImage(mask,35,35,630,630);g.drawImage(b,0,0);$('#choose-hint').textContent=t(chosen===null?'选择左边或右边，开始创作':chosen==='text'?'已选：字样头像':'已选：人物头像')}
$$('[data-mode]').forEach(b=>b.onclick=()=>{chosen=b.dataset.mode;$$('[data-mode]').forEach(x=>x.classList.toggle('selected',x===b));renderHome()});$('#start').onclick=()=>{if(!ready)return;if(!chosen){notify(t('选择左边或右边，开始创作'));return}mode=chosen;tab=mode==='text'?'文字':'人物';checkpoint=structuredClone(state());selected=-1;history=[];$('#home').hidden=true;$('#editor').hidden=false;controls();draw()};$('#go-home').onclick=showHome;$('#cancel').onclick=()=>{if(selected>=0){selected=-1;controls();draw()}else showHome()};$('#confirm').onclick=()=>{checkpoint=structuredClone(state());selected=-1;save();controls();draw();notify(lang==='en'?'Saved':'已确认当前设计')};$('#undo').onclick=()=>{const prev=history.pop();if(prev){states[prev.mode]=prev.data;selected=-1;updated(true)}};
$('#globe').innerHTML='<svg width="36" height="36" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="20" cy="20" r="17"/><ellipse cx="20" cy="20" rx="8" ry="17"/><path d="M3 20h34M6 11h28M6 29h28"/></svg>';$('#globe').onclick=()=>$('#languages').hidden=!$('#languages').hidden;$$('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;document.documentElement.lang=lang==='en'?'en':lang==='tw'?'zh-Hant':'zh-CN';$('#languages').hidden=true;if($('#editor').hidden)renderHome();else controls()});document.addEventListener('click',e=>{if(!e.target.closest('.language'))$('#languages').hidden=true});
function pointer(e){const r=$('#art').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}}
function localPoint(p,l){const a=-l.angle*Math.PI/180,dx=p.x-l.x,dy=p.y-l.y;return{x:dx*Math.cos(a)-dy*Math.sin(a),y:dx*Math.sin(a)+dy*Math.cos(a)}}
function layerHit(p,l,box=false){const src=layerImage(l);if(!src)return false;const q=localPoint(p,l),w=l.w,h=w*src.height/src.width;if(Math.abs(q.x)>w/2||Math.abs(q.y)>h/2)return false;if(box||l.id===customTextId)return true;const x=Math.floor((q.x/w+.5)*src.width),y=Math.floor((q.y/h+.5)*src.height);const xx=l.flip?src.width-1-x:x;if(xx<0||y<0||xx>=src.width||y>=src.height)return false;return src.getContext('2d').getImageData(xx,y,1,1).data[3]>28}
function handleAt(p,l,rotation=true) {
  const source = layerImage(l);
  if (!source) return null;
  const q=localPoint(p,l), halfW=l.w/2, halfH=halfW*source.height/source.width;
  if (rotation && Math.hypot(q.x,q.y+halfH+.055)<.034) return 'rotate';
  if (Math.hypot(Math.abs(q.x)-halfW,Math.abs(q.y)-halfH)<.034) return 'resize';
  return null;
}
function hitsFigure(p,s) {
  if (mode !== 'person' || s.bodyOpacity === 0) return false;
  const x=figurePoint(p.x,1/figureScale(s)), y=figurePoint(p.y,1/figureScale(s));
  return x>=.05 && x<.95 && y>=.05 && y<.95 &&
    mask.getContext('2d').getImageData(Math.floor((x-.05)*mask.width/.9),Math.floor((y-.05)*mask.height/.9),1,1).data[3]>128;
}
const artCanvas = $('#art');
function beginLogoGesture(e,p,s,action) {
  const motif=logoLayer(s);
  remember();
  selected=-1;
  drag={action:`logo-${action}`, dx:p.x-motif.x, dy:p.y-motif.y, x:motif.x, y:motif.y,
    size:motif.w*100,distance:Math.hypot(p.x-motif.x,p.y-motif.y)};
  artCanvas.setPointerCapture(e.pointerId);
  if(tab!=='文字'){tab='文字';controls();draw();}
}
artCanvas.onpointerdown = e => {
  if (!ready || e.button !== 0) return;
  const p=pointer(e), s=state();
  if(mode==='text' && tab==='文字' && selected<0) {
    const motif=logoLayer(s), handle=handleAt(p,motif,false);
    if(handle || layerHit(p,motif,true)) {beginLogoGesture(e,p,s,handle || 'move');return;}
  }
  if (mode==='person' && tab==='人物' && selected<0 && figureHandle(p,s)) {
    remember();
    drag={action:'figure-resize',scale:s.bodyScale??100,distance:Math.hypot(p.x-.5,p.y-.5)};
    artCanvas.setPointerCapture(e.pointerId);
    return;
  }
  const picked = s.layers[selected];
  let action = picked && handleAt(p,layerView(picked,s));
  if (!action) {
    selected = -1;
    const {back,front}=layerOrder(s,mode);
    for (const i of [...(hitsFigure(p,s)?[]:back),...front].reverse()) {
      if (layerHit(p,layerView(s.layers[i],s))) {selected=i;break;}
    }
    action = 'move';
  }
  if (selected>=0) {
    remember();
    const raw=s.layers[selected], l=layerView(raw,s);
    drag={action,dx:p.x-l.x,dy:p.y-l.y,w:raw.w,distance:Math.hypot(p.x-l.x,p.y-l.y),pointerAngle:Math.atan2(p.y-l.y,p.x-l.x),angle:l.angle};
    artCanvas.setPointerCapture(e.pointerId);
    tab=mode==='person'?'配饰':'图案';
    controls();
  } else if (mode==='text' && layerHit(p,logoLayer(s))) {
    beginLogoGesture(e,p,s,'move');
    return;
  } else if (hitsFigure(p,s) && tab!=='人物') {
    tab='人物';
    controls();
  }
  draw();
};
artCanvas.onpointermove = e => {
  const p=pointer(e), s=state();
  if(drag?.action==='logo-move' || drag?.action==='logo-resize') {
    const clamp=(min,max,value)=>Math.max(min,Math.min(max,Math.round(value)));
    if(drag.action==='logo-move') {
      s.logoX=clamp(0,100,(p.x-drag.dx)*100);
      s.logoY=clamp(0,100,(p.y-drag.dy)*100);
    } else {
      s.logoSize=clamp(8,95,drag.size*Math.hypot(p.x-drag.x,p.y-drag.y)/Math.max(.001,drag.distance));
    }
    draw();
    return;
  }
  if (drag?.action==='figure-resize') {
    s.bodyScale=Math.max(35,Math.min(160,Math.round(drag.scale*Math.hypot(p.x-.5,p.y-.5)/drag.distance)));
    const slider=[...$('#controls').querySelectorAll('input[type=range]')].find(node=>node.getAttribute('aria-label')===t('人物缩放'));
    if (slider) {slider.value=s.bodyScale;slider.nextElementSibling.textContent=s.bodyScale;}
    draw();
    return;
  }
  const raw=s.layers[selected];
  if (!drag || !raw) {
    artCanvas.style.cursor = '';
    if (mode==='person' && tab==='人物' && !raw && figureHandle(p,s)) artCanvas.style.cursor = 'nwse-resize';
    if (mode==='text' && tab==='文字' && !raw) {
      const motif=logoLayer(s);
      if(handleAt(p,motif,false)) artCanvas.style.cursor='nwse-resize';
      else if(layerHit(p,motif,true)) artCanvas.style.cursor='move';
    }
    if (raw) {
      const l=layerView(raw,s), handle=handleAt(p,l);
      if(handle) artCanvas.style.cursor=handle==='rotate'?'grab':'nwse-resize';
      else if(layerHit(p,l)) artCanvas.style.cursor='move';
    }
    return;
  }
  const l=layerView(raw,s);
  if (drag.action==='resize') {
    raw.w=Math.max(.035,Math.min(1.6,drag.w*Math.hypot(p.x-l.x,p.y-l.y)/Math.max(.001,drag.distance)));
  } else if (drag.action==='rotate') {
    raw.angle=((drag.angle+(Math.atan2(p.y-l.y,p.x-l.x)-drag.pointerAngle)*180/Math.PI+540)%360)-180;
  } else {
    const ratio=attachedToFigure(raw.id,mode)?figureScale(s):1;
    raw.x=figurePoint(Math.max(0,Math.min(1,p.x-drag.dx)),1/ratio);
    raw.y=figurePoint(Math.max(0,Math.min(1,p.y-drag.dy)),1/ratio);
  }
  draw();
};
$('#art').onpointerup=$('#art').onpointercancel=()=>{if(drag){drag=null;save();controls()}};
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return;if((e.key==='Delete'||e.key==='Backspace')&&selected>=0){e.preventDefault();remember();state().layers.splice(selected,1);selected=-1;updated(true)}});
$('#export').onclick=async()=>{const btn=$('#export');btn.disabled=true;try{await document.fonts.ready;const design=structuredClone(state()),exportMode=mode;await Promise.all([prepareCustomBackgroundExport(design),prepareAccessoryExport(design)]);const out=rendered(canvas(2048),2048,design,exportMode,false);const blob=await new Promise(r=>out.toBlob(r,'image/png'));if(!blob)throw Error();const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`ZEN-${exportMode}-2048.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);notify(lang==='en'?'PNG saved':'已保存高清 PNG')}catch{notify(lang==='en'?'Export failed. Try again.':'导出失败，请再试一次')}finally{btn.disabled=false}};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='z'&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)){$('#undo').click();e.preventDefault()}});
(async()=>{try{const additions=loadZenAdditions();const [ref,acc,rhine,summer,lotus,front,atlas,decals,textures]=await Promise.all(['reference.png','accessories.png','rhinestones.png','summer.png','lotus-source.png','accessories-front-v2.png','print-atlas-v2.png','editorial-decals.png','editorial-textures.png'].map(p=>loadImage('assets/'+p)));await additions;createMask(ref);for(const [name,x,y]of [['leopard',0,0],['lace',1,0],['laceBorder',0,1],['zebra',1,1]]){const c=canvas(atlas.width/2,atlas.height/2),g=c.getContext('2d');g.drawImage(atlas,x*atlas.width/2,y*atlas.height/2,atlas.width/2,atlas.height/2,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=255-Math.round(d.data[i]*.3+d.data[i+1]*.59+d.data[i+2]*.11);d.data[i]=d.data[i+1]=d.data[i+2]=255}g.putImageData(d,0,0);assets['print_'+name]=c}for(let i=3;i<6;i++)assets['a'+i]=crop(acc,i%3*acc.width/3,acc.height/2,acc.width/3,acc.height/2);const ids=['a0','a6','a1','a2','a7','a8','a9','a10','a11','a12','a13','a14'];for(let i=0;i<12;i++)assets[ids[i]]=crop(front,(i%3)*front.width/3,Math.floor(i/3)*front.height/4,front.width/3,front.height/4,'white');for(const i of [0,2,3,4,5])assets['r'+i]=crop(rhine,i%3*rhine.width/3,Math.floor(i/3)*rhine.height/2,rhine.width/3,rhine.height/2,'black');const rx=summer.width/1536,ry=summer.height/1024;assets.hibiscus=crop(summer,30*rx,250*ry,487*rx,490*ry,'white');assets.wings=crop(summer,534*rx,240*ry,460*rx,555*ry,'white');assets.dolphin=crop(summer,1000*rx,290*ry,530*rx,470*ry,'white');assets.lotus=crop(lotus,1020,320,270,180,'white');for(const [id,name]of stickerCatalog){assets['s-'+id]=makeSticker(id,id==='8ball'?'#242329':'#e93193',['saturn','startrail','halo','chain','safety','heartlock'].includes(id));assetDefs.push(['s-'+id,name])}for(const [id,name]of [['heart','水钻爱心'],['butterfly','水钻蝴蝶'],['bow','水钻蝴蝶结'],['moon','水钻月牙'],['saturn','水钻土星'],['daisy','水钻雏菊'],['cherries','水钻樱桃'],['tribalheart','水钻荆棘心']]){assets['crystal-'+id]=makeRhinestones(id);assetDefs.push(['crystal-'+id,name])}accessoryDefs.splice(2,1,['a2','紫色无框墨镜']);for(const d of [['a6','猫眼墨镜'],['a7','银色面罩墨镜'],['a8','星星墨镜'],['a9','金属蝴蝶结发夹'],['a10','月牙发夹'],['a11','珠光蝴蝶发夹'],['a12','双心发夹'],['a13','安全别针'],['a14','排钻发夹']])accessoryDefs.push(d);for(const [id,name]of [['headband','珍珠发箍'],['choker','黑色颈链'],['hoops','银色圈耳环'],['crown','星星头冠'],['necklace','爱心锁项链']]){assets['wear-'+id]=makeWearable(id);accessoryDefs.push(['wear-'+id,name])}loadEditorialAssets(decals,textures);$('#brand-lotus').src=assets.lotus.toDataURL();ready=true;$('#start').disabled=false;$('#status').textContent='';renderHome();document.fonts.ready.then(()=>{processedLayers.clear();renderHome();draw()})}catch(e){$('#status').textContent='部分素材未能载入，请刷新重试。';console.error(e)}})();

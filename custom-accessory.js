const customTextId = 'custom-text';
const customPhotoId = 'custom-photo';
const accessoryFonts = ['DM Serif Display', 'Impact', 'ZCOOL QingKe HuangYou', 'Pixelify Sans', 'Georgia', 'Courier New'];
const accessoryPhotos = new Map();
let accessoryPhotoKey = 0;

Object.assign(glossary, {
  '自定义配饰': ['自訂配飾', 'Custom accessories'],
  '配饰文字': ['配飾文字', 'Accessory text'],
  '添加文字': ['新增文字', 'Add text'],
  '自定义文字': ['自訂文字', 'Custom text'],
  '自定义图片': ['自訂圖片', 'Custom image'],
  '图片太多，浏览器没有足够空间保存。请先移除一张自定义图片。': [
    '圖片太多，瀏覽器沒有足夠空間儲存。請先移除一張自訂圖片。',
    'There is not enough space to save another image. Remove a custom image and try again.'
  ]
});

function accessoryTypeface(font) {
  const selectedFont = accessoryFonts.includes(font) ? font : accessoryFonts[0];
  return `"${selectedFont}", "ZCOOL QingKe HuangYou", "PingFang SC", "Microsoft YaHei", sans-serif`;
}

function makeTextAccessory(layer) {
  const text = layer.text?.trim() || '';
  const plate = canvas(720,160), pen = plate.getContext('2d');
  pen.font = `108px ${accessoryTypeface(layer.font)}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillStyle = layer.color || '#50283f';
  pen.fillText(text,360,80,682);
  // Keep an empty draft editable and preserve a predictable hit box for text.
  return text ? trim(plate) : canvas(200,52);
}

function accessoryPhoto(src) {
  if (!accessoryPhotos.has(src)) {
    const record = { bitmap: null, key: ++accessoryPhotoKey };
    record.ready = (async () => {
      if (typeof src !== 'string' || !/^data:image\/(?:webp|png|jpeg);base64,/.test(src)) return null;
      try {
        const image = await loadImage(src);
        const bitmap = canvas(image.naturalWidth,image.naturalHeight);
        bitmap.getContext('2d').drawImage(image,0,0);
        record.bitmap = bitmap;
        if (ready && state().layers.some(layer=>layer.image===src)) draw();
        return bitmap;
      } catch { return null; }
    })();
    if (accessoryPhotos.size >= 12) accessoryPhotos.delete(accessoryPhotos.keys().next().value);
    accessoryPhotos.set(src,record);
  }
  return accessoryPhotos.get(src);
}

function layerSource(layer) {
  if (layer.id === customTextId) return makeTextAccessory(layer);
  if (layer.id === customPhotoId) return accessoryPhoto(layer.image).bitmap;
  return assets[layer.id];
}

async function prepareAccessoryExport(s) {
  await Promise.all(s.layers.map(async layer => {
    if (layer.id === customPhotoId && !await accessoryPhoto(layer.image).ready) throw new Error('Could not render accessory');
    if (layer.id === customTextId) await document.fonts.load(`108px ${accessoryTypeface(layer.font)}`,layer.text || 'ZEN').catch(()=>{});
  }));
}

function accessoryTextField(label,value) {
  const row=document.createElement('label');
  row.className='custom-background-field';
  const input=document.createElement('input');
  input.type='text';
  input.maxLength=64;
  input.value=value;
  input.setAttribute('aria-label',t(label));
  row.append(document.createTextNode(t(label)),input);
  return {row,input};
}

function addCustomAccessory(s, id, extra) {
  if (state()!==s || mode!=='person' || tab!=='配饰') return;
  const previous=history.slice();
  remember();
  const layer={id,name:id===customTextId?'自定义文字':'自定义图片',x:.5,y:.58,w:.4,angle:0,opacity:1,flip:false,color:null,parts:null,glitter:0,sparkColor:'#ffffff',...extra};
  s.layers.push(layer);
  if (!save()) {
    s.layers.pop();
    history=previous;
    notify(t('图片太多，浏览器没有足够空间保存。请先移除一张自定义图片。'));
    return;
  }
  selected=s.layers.length-1;
  updated(true);
  $('#controls').scrollTop=0;
  return layer;
}

function customAccessoryControls(s) {
  const panel=section('自定义配饰');
  panel.classList.add('accessory-draft');
  const form=document.createElement('form');
  const {row,input}=accessoryTextField('配饰文字','');
  input.placeholder='ZEN';
  input.required=true;
  const actions=document.createElement('div');
  actions.className='actions';
  const add=button('添加文字',()=>{});
  add.type='submit';
  const picker=document.createElement('input');
  picker.type='file';picker.accept='image/*';picker.hidden=true;
  picker.setAttribute('aria-label',t('上传图片'));
  const upload=button('上传图片',()=>picker.click());
  actions.append(add,upload,picker);
  form.append(row,actions);
  panel.append(form);
  form.onsubmit=e=>{
    e.preventDefault();
    const value=input.value.trim();
    if (value) addCustomAccessory(s,customTextId,{text:value,font:accessoryFonts[0],color:'#50283f'});
  };
  picker.onchange=async()=>{
    const file=picker.files[0];
    if(!file) return;
    upload.disabled=true;
    upload.textContent=t('正在处理图片…');
    try {
      const image=await prepareCustomPhoto(file, 960, 220000);
      if (!await accessoryPhoto(image).ready) throw new Error('Could not decode image');
      if (panel.isConnected) addCustomAccessory(s,customPhotoId,{image});
    } catch {
      if (panel.isConnected) notify(t('请使用浏览器能打开的图片，例如 JPG、PNG 或 WebP。'));
    } finally {
      picker.value='';upload.disabled=false;upload.textContent=t('上传图片');
    }
  };
}

function refreshLayerPreview(image,layer) {
  const art=layerImage(layer);
  if (art) image.src=art.toDataURL();
  else if (layer.id===customPhotoId) {
    accessoryPhoto(layer.image).ready.then(bitmap=>{
      if(bitmap && image.isConnected) image.src=layerImage(layer).toDataURL();
    });
  }
}

function customTextSettings(container,layer,preview) {
  const {row,input}=accessoryTextField('配饰文字',layer.text || '');
  let editing=false;
  input.onblur=()=>{ editing=false; };
  input.oninput=()=>{
    if(!editing) remember();
    editing=true;
    layer.text=input.value;
    updated();refreshLayerPreview(preview,layer);
  };
  const select=document.createElement('select');
  select.setAttribute('aria-label',t('字体选择'));
  for(const face of accessoryFonts) select.add(new Option(face,face));
  select.value=layer.font;
  const fontRow=document.createElement('label');
  fontRow.className='custom-background-field';
  fontRow.append(document.createTextNode(t('字体选择')),select);
  select.onchange=()=>{
    remember();layer.font=select.value;updated();refreshLayerPreview(preview,layer);
    document.fonts.load(`108px ${accessoryTypeface(layer.font)}`,layer.text || 'ZEN').then(()=>{
      processedLayers.clear();draw();if(preview.isConnected)refreshLayerPreview(preview,layer);
    }).catch(()=>{});
  };
  container.append(row,fontRow);
}

const customBackgroundType = '自定义背景';
const customBackgroundFonts = ['Impact', 'DM Serif Display', 'Silkscreen', 'ZCOOL QingKe HuangYou'];
const customPhotoCache = new Map();

const customBackgroundDefaults = () => ({
  fill: '#f8c4db',
  image: '',
  fit: 'cover',
  text: '',
  font: 'Impact',
  ink: '#6e2c56',
  textSize: 26,
  textPosition: 24
});

Object.assign(glossary, {
  '自定义背景': ['自訂背景', 'Custom background'],
  '上传图片': ['上傳圖片', 'Upload image'],
  '更换图片': ['更換圖片', 'Replace image'],
  '移除图片': ['移除圖片', 'Remove image'],
  '图片摆放': ['圖片擺放', 'Image fit'],
  '铺满画布': ['填滿畫布', 'Fill canvas'],
  '完整显示': ['完整顯示', 'Show full image'],
  '背景文字': ['背景文字', 'Background text'],
  '背景字体': ['背景字體', 'Background typeface'],
  '文字大小': ['文字大小', 'Text size'],
  '文字上下位置': ['文字上下位置', 'Text vertical position'],
  '正在处理图片…': ['正在處理圖片…', 'Preparing image…'],
  '请使用浏览器能打开的图片，例如 JPG、PNG 或 WebP。': [
    '請使用瀏覽器能開啟的圖片，例如 JPG、PNG 或 WebP。',
    'Choose an image your browser supports, such as JPG, PNG or WebP.'
  ]
});

function customPhoto(src) {
  if (!customPhotoCache.has(src)) {
    const photo = { image: null };
    photo.ready = loadImage(src).then(image => {
      photo.image = image;
      if (state().bg === customBackgroundType && state().customBackground?.image === src) draw();
      return image;
    }).catch(() => null);
    if (customPhotoCache.size >= 6) customPhotoCache.delete(customPhotoCache.keys().next().value);
    customPhotoCache.set(src, photo);
  }
  return customPhotoCache.get(src);
}

async function prepareCustomPhoto(file, maxEdge = 1536, maxLength = 1050000) {
  if (!file.type.startsWith('image/')) throw new Error('Expected an image');
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    let edge = maxEdge;
    // Keep two saved designs within the browser's local storage budget.
    while (edge >= Math.min(480, maxEdge)) {
      const ratio = Math.min(1, edge / Math.max(image.width, image.height));
      const resized = canvas(Math.max(1, Math.round(image.width * ratio)), Math.max(1, Math.round(image.height * ratio)));
      resized.getContext('2d').drawImage(image, 0, 0, resized.width, resized.height);
      const data = resized.toDataURL('image/webp', .83);
      if (data.length <= maxLength) return data;
      edge = Math.floor(edge * .8);
    }
    throw new Error('Encoded image is too large');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function customBackgroundFont(size, font) {
  const family = customBackgroundFonts.includes(font) ? font : 'Impact';
  return `${size}px "${family}", "ZCOOL QingKe HuangYou", "PingFang SC", sans-serif`;
}

function paintCustomBackground(g, size, design) {
  const custom = design.customBackground || customBackgroundDefaults();
  g.save();
  g.fillStyle = custom.fill;
  g.fillRect(0, 0, size, size);

  const image = custom.image && customPhoto(custom.image).image;
  if (image) {
    const scale = (custom.fit === 'contain' ? Math.min : Math.max)(size / image.width, size / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    g.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
  }

  const lines = custom.text.trim().split(/\r?\n/);
  if (lines.some(Boolean)) {
    const fontSize = Math.min(size * custom.textSize / 100, size * .81 / lines.length);
    const lineHeight = fontSize * 1.1;
    const edge = lineHeight * lines.length / 2 + size * .024;
    const center = Math.max(edge, Math.min(size - edge, size * custom.textPosition / 100));
    g.font = customBackgroundFont(fontSize, custom.font);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = custom.ink;
    lines.forEach((line, index) => {
      g.fillText(line, size / 2, center + (index - (lines.length - 1) / 2) * lineHeight, size * .92);
    });
  }
  g.restore();
}

async function prepareCustomBackgroundExport(design) {
  if (design.bg !== customBackgroundType || !design.customBackground) return;
  const { image, text, font } = design.customBackground;
  const photo = image ? await customPhoto(image).ready : null;
  if (image && !photo) throw new Error('Could not render the background image');
  if (text) {
    await document.fonts.load(customBackgroundFont(24, font), text).catch(() => {});
  }
}

let pendingCustomPhoto = 0;

function customBackgroundControls(design) {
  const custom = design.customBackground ||= customBackgroundDefaults();
  const panel = section(customBackgroundType);
  panel.classList.add('custom-background-controls');
  color(panel, '背景底色', 'fill', custom);

  const actions = document.createElement('div');
  actions.className = 'actions';
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = 'image/*';
  picker.hidden = true;
  const upload = button(custom.image ? '更换图片' : '上传图片', () => picker.click());
  actions.append(upload, picker);
  if (custom.image) {
    actions.append(button('移除图片', () => {
      pendingCustomPhoto++;
      remember();
      custom.image = '';
      updated(true);
    }));
  }
  panel.append(actions);
  picker.onchange = async () => {
    const file = picker.files[0];
    if (!file) return;
    const request = ++pendingCustomPhoto;
    upload.disabled = true;
    upload.textContent = t('正在处理图片…');
    try {
      const image = await prepareCustomPhoto(file);
      if (request !== pendingCustomPhoto || state() !== design || design.bg !== customBackgroundType) return;
      if (!await customPhoto(image).ready) throw new Error('Could not decode image');
      if (request !== pendingCustomPhoto || state() !== design || design.bg !== customBackgroundType) return;
      remember();
      custom.image = image;
      updated(true);
    } catch {
      if (request === pendingCustomPhoto) {
        notify(t('请使用浏览器能打开的图片，例如 JPG、PNG 或 WebP。'));
      }
    } finally {
      picker.value = '';
      upload.disabled = false;
      upload.textContent = t(custom.image ? '更换图片' : '上传图片');
    }
  };

  function selectControl(label, key, entries, onChange = () => {}) {
    const row = document.createElement('label');
    row.className = 'custom-background-field';
    const input = document.createElement('select');
    entries.forEach(([value, name]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = t(name);
      input.append(option);
    });
    input.value = custom[key];
    input.setAttribute('aria-label', t(label));
    input.onchange = () => {
      remember();
      custom[key] = input.value;
      updated();
      onChange();
    };
    row.append(document.createTextNode(t(label)), input);
    panel.append(row);
  }
  if (custom.image) {
    selectControl('图片摆放', 'fit', [['cover', '铺满画布'], ['contain', '完整显示']]);
  }

  const textRow = document.createElement('label');
  textRow.className = 'custom-background-field';
  const text = document.createElement('textarea');
  text.rows = 3;
  text.setAttribute('aria-label', t('背景文字'));
  text.maxLength = 120;
  text.value = custom.text;
  let editing = false;
  text.onblur = () => { editing = false; };
  text.oninput = () => {
    if (!editing) remember();
    editing = true;
    custom.text = text.value;
    updated();
  };
  textRow.append(document.createTextNode(t('背景文字')), text);
  panel.append(textRow);
  selectControl('背景字体', 'font', customBackgroundFonts.map(font => [font, font]), () => {
    document.fonts.load(customBackgroundFont(24, custom.font), custom.text).then(draw).catch(() => {});
  });
  color(panel, '文字颜色', 'ink', custom);
  range(panel, '文字大小', 'textSize', 8, 58, custom);
  range(panel, '文字上下位置', 'textPosition', 10, 90, custom);
}

function backgroundControls(design) {
  const root = $('#controls');
  const groups = ['全部', '禅意与光晕', '纹样背景', '单字背景', customBackgroundType];
  const navigation = document.createElement('div');
  navigation.className = 'catalog-tabs';
  for (const name of groups) {
    navigation.append(button(name, () => {
      libraryGroup = name;
      if (name === customBackgroundType && design.bg !== customBackgroundType) {
        applyBackground(name);
      } else {
        controls();
      }
    }, libraryGroup === name));
  }
  root.append(navigation);
  if (libraryGroup === customBackgroundType) {
    customBackgroundControls(design);
    return;
  }

  let list = backgroundCatalog;
  if (libraryGroup === '禅意与光晕') list = list.filter(name => backgroundPalettes[name] || Object.hasOwn(photoBackgrounds, name));
  else if (libraryGroup === '纹样背景') list = list.filter(name => !backgroundPalettes[name] && !Object.hasOwn(photoBackgrounds, name) && !['纯色', '渐变', ...wordsOnBackground].includes(name));
  else if (libraryGroup === '单字背景') list = wordsOnBackground;
  const panel = section(`背景选择 · ${backgroundCatalog.length}`);
  swatchGrid(panel, list, 'bg');
  if (design.bg === customBackgroundType) return;
  if (Object.hasOwn(photoBackgrounds, design.bg)) {
    design.photoTint ??= '#f4aed2';
    design.photoTintStrength ??= 0;
    color(panel, '色调', 'photoTint');
    range(panel, '色调强度', 'photoTintStrength', 0, 100);
    return;
  }
  color(panel, '背景底色', 'bgColor');
  if (design.bg === '渐变' || backgroundPalettes[design.bg]) color(panel, '渐变终点', 'bgEnd');
  if (backgroundPalettes[design.bg]) color(panel, '光晕颜色', 'bgAccent');
  else if (!['纯色', '渐变'].includes(design.bg)) color(panel, '背景图案色', 'bgPatternColor');
  range(panel, '图案大小', 'patternSize', 5, 100);
}

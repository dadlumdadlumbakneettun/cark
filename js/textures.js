window._texCache = window._texCache || {};

function addNoise(ctx, w, h, alpha) {
  const imgData = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < imgData.data.length; i += 4) {
    let val = (Math.random() - 0.5) * 255 * alpha;
    imgData.data[i] += val; imgData.data[i + 1] += val; imgData.data[i + 2] += val;
  }
  ctx.putImageData(imgData, 0, 0);
}

function createCeilingTexture() {
  if (window._texCache.ceiling) return window._texCache.ceiling;
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const ctx = c.getContext('2d');
  ctx.fillStyle = '#b0a68a'; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) { ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`; const sz = Math.random() * 2 + 1; ctx.fillRect(Math.random() * 512, Math.random() * 512, sz, sz); }
  addNoise(ctx, 512, 512, 0.05);
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 4);
  window._texCache.ceiling = tex;
  return tex;
}

function createWoodTexture(baseColor, veinColor) {
  const key = `wood|${baseColor}|${veinColor}`;
  if (window._texCache[key]) return window._texCache[key];
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const ctx = c.getContext('2d');
  ctx.fillStyle = baseColor; ctx.fillRect(0, 0, 1024, 1024); ctx.lineWidth = 1.5;
  for (let y = 0; y < 1024; y += 3) {
    ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 20) { let wave = Math.sin(x * 0.01 + y * 0.05) * 10 + Math.sin(x * 0.05) * 5; ctx.lineTo(x, y + wave + (Math.random() * 2)); }
    ctx.strokeStyle = `rgba(${veinColor}, ${Math.random() * 0.15 + 0.05})`; ctx.stroke();
  }
  addNoise(ctx, 1024, 1024, 0.04);
  const tex = new THREE.CanvasTexture(c);
  window._texCache[key] = tex;
  return tex;
}

function createFeltTexture(color) {
  const key = `felt|${color}`;
  if (window._texCache[key]) return window._texCache[key];
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const ctx = c.getContext('2d');
  ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 30000; i++) { ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)'; ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  const tex = new THREE.CanvasTexture(c);
  window._texCache[key] = tex;
  return tex;
}

function createLeatherTexture(baseColor) {
  const key = `leather|${baseColor}`;
  if (window._texCache[key]) return window._texCache[key];
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const ctx = c.getContext('2d');
  ctx.fillStyle = baseColor; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 20000; i++) { ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`; const sz = Math.random() * 2 + 1; ctx.fillRect(Math.random() * 512, Math.random() * 512, sz, sz); }
  addNoise(ctx, 512, 512, 0.06);
  const tex = new THREE.CanvasTexture(c);
  window._texCache[key] = tex;
  return tex;
}

function createCardTexture(text, color) {
  const key = `card|${text}|${color}`;
  if (window._texCache[key]) return window._texCache[key];
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 128, 256); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 4; ctx.strokeRect(4, 4, 120, 248);
  ctx.fillStyle = color; ctx.font = "bold 45px 'Courier New'"; ctx.textAlign = "center"; ctx.fillText(text, 64, 140);
  const tex = new THREE.CanvasTexture(c);
  window._texCache[key] = tex;
  return tex;
}

function createCardBackTexture() {
  if (window._texCache.cardBack) return window._texCache.cardBack;
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const ctx = c.getContext('2d');
  ctx.fillStyle = '#8a0a0a'; ctx.fillRect(0, 0, 128, 256); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, 112, 240);
  ctx.beginPath(); ctx.arc(64, 128, 30, 0, Math.PI * 2); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  window._texCache.cardBack = tex;
  return tex;
}

function createRetroWallTexture(color = '#4c3826') {
  const key = `retroWall|${color}`;
  if (window._texCache[key]) return window._texCache[key];
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 1024; const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(0.5, 0.5);
  ctx.fillStyle = color; ctx.fillRect(0, 0, 2048, 2048); ctx.lineWidth = 4;
  for (let x = 0; x < 2048; x += 128) {
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x, 0, 40, 2048);
    ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(x + 40, 0, 20, 2048);
    ctx.strokeStyle = 'rgba(20,10,5,0.2)';
    for (let y = 0; y < 2048; y += 256) {
      ctx.beginPath(); ctx.moveTo(x + 64, y); ctx.lineTo(x + 128, y + 128); ctx.lineTo(x + 64, y + 256); ctx.lineTo(x, y + 128); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.05)'; ctx.fill();
    }
  }
  for (let i = 0; i < 100; i++) {
    let x = Math.random() * 2048, y = Math.random() * 2048, r = Math.random() * 150 + 50;
    let rgrad = ctx.createRadialGradient(x, y, 0, x, y, r);
    rgrad.addColorStop(0, `rgba(20,10,0,${Math.random() * 0.15})`); rgrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rgrad; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  addNoise(ctx, 1024, 1024, 0.08);
  const tex = new THREE.CanvasTexture(canvas); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 2);
  window._texCache[key] = tex;
  return tex;
}

function createFloorTexture(color1 = '#3a2010', color2 = '#2a1408') {
  const key = `floor|${color1}|${color2}`;
  if (window._texCache[key]) return window._texCache[key];
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 1024; const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(0.5, 0.5);
  ctx.fillStyle = '#050201'; ctx.fillRect(0, 0, 2048, 2048); const w = 256, h = 64;
  for (let y = 0; y < 2048; y += h) {
    const offset = (y / h) % 2 === 0 ? 0 : w / 2;
    for (let x = -w; x < 2048; x += w) {
      let isDark = Math.random() > 0.5; ctx.fillStyle = isDark ? color1 : color2; ctx.fillRect(x + offset + 3, y + 3, w - 6, h - 6); ctx.lineWidth = 1;
      for (let v = 0; v < 5; v++) { ctx.strokeStyle = isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)'; ctx.beginPath(); ctx.moveTo(x + offset + 3, y + 10 + v * 8); ctx.bezierCurveTo(x + offset + w / 3, y + v * 12, x + offset + (w * 2 / 3), y + 20 + v * 5, x + offset + w - 3, y + 10 + v * 8); ctx.stroke(); }
      let g = ctx.createLinearGradient(x + offset, y, x + offset, y + h); g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.4)'); ctx.fillStyle = g; ctx.fillRect(x + offset + 3, y + 3, w - 6, h - 6);
    }
  }
  ctx.restore();
  addNoise(ctx, 1024, 1024, 0.05);
  ctx.save();
  ctx.scale(0.5, 0.5);
  for (let i = 0; i < 300; i++) { ctx.strokeStyle = `rgba(255,255,255,${Math.random() * 0.05})`; ctx.lineWidth = Math.random() * 2; ctx.beginPath(); let sx = Math.random() * 2048, sy = Math.random() * 2048; ctx.moveTo(sx, sy); ctx.lineTo(sx + (Math.random() - 0.5) * 100, sy + (Math.random() - 0.5) * 100); ctx.stroke(); }
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 6);
  window._texCache[key] = tex;
  return tex;
}

function createDoorTexture(isOuter) {
  const key = `door|${isOuter ? 'outer' : 'inner'}`;
  if (window._texCache[key]) return window._texCache[key];
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 2048; const ctx = canvas.getContext('2d');
  const baseC = isOuter ? '#2d1b10' : '#4a2810'; ctx.fillStyle = baseC; ctx.fillRect(0, 0, 1024, 2048);
  for (let i = 0; i < 3000; i++) { ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`; ctx.fillRect(Math.random() * 1024, Math.random() * 2048, Math.random() * 15 + 5, Math.random() * 150 + 50); }
  const panelW = 320;
  const panels = [{ x: 128, y: 128, w: panelW, h: 400 }, { x: 576, y: 128, w: panelW, h: 400 }, { x: 128, y: 656, w: panelW, h: 720 }, { x: 576, y: 656, w: panelW, h: 720 }, { x: 128, y: 1504, w: panelW, h: 400 }, { x: 576, y: 1504, w: panelW, h: 400 }];
  panels.forEach(p => {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(p.x - 5, p.y - 5, p.w + 10, p.h + 10);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.w, p.y); ctx.lineTo(p.x + p.w - 30, p.y + 30); ctx.lineTo(p.x + 30, p.y + 30); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 30, p.y + 30); ctx.lineTo(p.x + 30, p.y + p.h - 30); ctx.lineTo(p.x, p.y + p.h); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.moveTo(p.x, p.y + p.h); ctx.lineTo(p.x + 30, p.y + p.h - 30); ctx.lineTo(p.x + p.w - 30, p.y + p.h - 30); ctx.lineTo(p.x + p.w, p.y + p.h); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(p.x + p.w, p.y); ctx.lineTo(p.x + p.w - 30, p.y + 30); ctx.lineTo(p.x + p.w - 30, p.y + p.h - 30); ctx.lineTo(p.x + p.w, p.y + p.h); ctx.fill();
    ctx.fillStyle = isOuter ? '#25150a' : '#3a1d0b'; ctx.fillRect(p.x + 30, p.y + 30, p.w - 60, p.h - 60);
  });
  const g = ctx.createRadialGradient(512, 1024, 300, 512, 1024, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.7)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 2048);
  ctx.fillStyle = '#8c6b20'; ctx.fillRect(876, 980, 40, 140); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(878, 982, 5, 136); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(911, 982, 5, 136);
  ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(896, 995, 3, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(896, 1105, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(896, 1070, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(893, 1070, 6, 25);
  addNoise(ctx, 1024, 2048, 0.04);
  const tex = new THREE.CanvasTexture(canvas);
  window._texCache[key] = tex;
  return tex;
}

function createPinkPatternDoor() {
  if (window._texCache.pinkDoor) return window._texCache.pinkDoor;
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 2048; const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffb3c6'; ctx.fillRect(0, 0, 1024, 2048);
  for (let y = 0; y < 2048; y += 100) { for (let x = 0; x < 1024; x += 100) { ctx.fillStyle = '#ffc2d1'; ctx.beginPath(); ctx.arc(x + 50, y + 50, 20, 0, Math.PI * 2); ctx.fill(); } }
  const drawMiniFlower = (x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * Math.PI * 2 / 5) * 20, Math.sin(i * Math.PI * 2 / 5) * 20, 16, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
  drawMiniFlower(64, 300, 1.2); drawMiniFlower(960, 300, 1.2); drawMiniFlower(64, 1024, 1.2); drawMiniFlower(960, 1024, 1.2); drawMiniFlower(64, 1748, 1.2); drawMiniFlower(960, 1748, 1.2);
  const panelW = 320;
  const panels = [{ x: 128, y: 128, w: panelW, h: 400 }, { x: 576, y: 128, w: panelW, h: 400 }, { x: 128, y: 656, w: panelW, h: 720 }, { x: 576, y: 656, w: panelW, h: 720 }, { x: 128, y: 1504, w: panelW, h: 400 }, { x: 576, y: 1504, w: panelW, h: 400 }];
  panels.forEach(p => {
    ctx.fillStyle = '#ff9eaa'; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.strokeStyle = '#ff748c'; ctx.lineWidth = 10; ctx.strokeRect(p.x, p.y, p.w, p.h);
    ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip();
    for (let fy = p.y + 40; fy < p.y + p.h + 40; fy += 70) { for (let fx = p.x + 30; fx < p.x + p.w + 30; fx += 80) { let offset = (fy % 140 === 0) ? 40 : 0; drawMiniFlower(fx + offset, fy, 0.5); } }
    ctx.restore();
  });
  ctx.fillStyle = '#ffd700'; ctx.fillRect(876, 980, 40, 140); ctx.fillStyle = '#ffe64d'; ctx.fillRect(878, 982, 5, 136);
  ctx.fillStyle = '#b39700'; ctx.beginPath(); ctx.arc(896, 995, 3, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(896, 1105, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff4d88'; ctx.beginPath(); ctx.arc(896, 1070, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(893, 1070, 6, 25);
  const tex = new THREE.CanvasTexture(canvas);
  window._texCache.pinkDoor = tex;
  return tex;
}

function initChillWallBase() {
  if (chillWallBaseCanvas) return;
  chillWallBaseCanvas = document.createElement('canvas'); chillWallBaseCanvas.width = 1024; chillWallBaseCanvas.height = 1024;
  const ctx = chillWallBaseCanvas.getContext('2d');
  ctx.save();
  ctx.scale(0.5, 0.5);
  ctx.fillStyle = '#ffe4e1'; ctx.fillRect(0, 0, 2048, 2048);
  for (let i = 0; i < 60; i++) {
    let cx = Math.random() * 2048, cy = Math.random() * 2048; ctx.fillStyle = '#ffb6c1';
    for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(cx + Math.cos(j * Math.PI * 2 / 5) * 20, cy + Math.sin(j * Math.PI * 2 / 5) * 20, 15, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function createRainbowTexture() {
  if (window._texCache.rainbow) return window._texCache.rainbow;
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512; const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 1024, 512); ctx.lineWidth = 40; ctx.lineCap = 'round';
  const rc = ['#ff9999', '#ffcc99', '#ffff99', '#99ff99', '#99ccff'];
  for (let i = 0; i < 5; i++) { ctx.strokeStyle = rc[i]; ctx.beginPath(); ctx.arc(512, 512, 400 - i * 45, Math.PI, 0); ctx.stroke(); }
  const drawFlower = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#fff'; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(Math.cos(j * Math.PI * 2 / 5) * 30, Math.sin(j * Math.PI * 2 / 5) * 30, 25, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
  drawFlower(150, 400, 1); drawFlower(850, 450, 0.8); drawFlower(300, 300, 0.6); drawFlower(700, 250, 0.9);
  const tex = new THREE.CanvasTexture(canvas);
  window._texCache.rainbow = tex;
  return tex;
}

function drawDiceCanvas(ctx, val) {
  ctx.fillStyle = '#f0ede1'; ctx.fillRect(0, 0, 256, 256);
  const g = ctx.createRadialGradient(128, 128, 50, 128, 128, 180); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256); addNoise(ctx, 256, 256, 0.05);
  const drawDot = (x, y) => { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x, y, 28, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.arc(x, y - 4, 24, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.arc(x, y + 6, 20, 0, Math.PI * 2); ctx.fill(); };
  const c = 128, l = 64, r = 192;
  if (val === 1) { drawDot(c, c); } else if (val === 2) { drawDot(l, l); drawDot(r, r); } else if (val === 3) { drawDot(l, l); drawDot(c, c); drawDot(r, r); } else if (val === 4) { drawDot(l, l); drawDot(r, r); drawDot(l, r); drawDot(r, l); } else if (val === 5) { drawDot(l, l); drawDot(r, r); drawDot(l, r); drawDot(r, l); drawDot(c, c); } else if (val === 6) { drawDot(l, l); drawDot(r, r); drawDot(l, r); drawDot(r, l); drawDot(l, c); drawDot(r, c); }
}
function createRouletteTexture(list, isChill) {
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 1024; const ctx = canvas.getContext('2d'); const cx = 512, cy = 512;
  let renderList = (!list || list.length === 0) ? [{ name: 'OYUN KALMADI' }] : list;
  const segments = renderList.length; const sliceAngle = (2 * Math.PI) / segments; const chillColors = ['#ff9999', '#ffcc99', '#ffff99', '#99ff99', '#99ccff', '#cc99ff'];
  ctx.fillStyle = '#111'; ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < segments; i++) {
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 500, i * sliceAngle, (i + 1) * sliceAngle);
    if (isChill) {
      ctx.fillStyle = chillColors[i % chillColors.length];
    } else {
      let color = (i % 2 === 0) ? '#b01010' : '#222222';
      let g = ctx.createRadialGradient(cx, cy, 100, cx, cy, 500);
      g.addColorStop(0, (i % 2 === 0) ? '#600000' : '#0a0a0a');
      g.addColorStop(1, color);
      ctx.fillStyle = g;
    }
    ctx.fill(); ctx.strokeStyle = isChill ? '#fff' : '#d4af37'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((i * sliceAngle) + sliceAngle / 2);
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#000"; ctx.font = "bold 17px 'Courier New', monospace";
    ctx.fillText(renderList[i].name, 477, 2);
    if (!isChill) { ctx.fillStyle = "#fff"; ctx.fillText(renderList[i].name, 475, 0); }
    ctx.restore();
  }
  if (!isChill) addNoise(ctx, 1024, 1024, 0.02);
  ctx.beginPath(); ctx.arc(cx, cy, 500, 0, Math.PI * 2); ctx.lineWidth = 12; ctx.strokeStyle = isChill ? '#ff66b2' : '#ffd700'; ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = isChill ? '#fff' : '#aa7000'; ctx.stroke();
  return new THREE.CanvasTexture(canvas);
}

function _drawWrappedLine(ctx, x1, y1, x2, y2) {
  for (const ox of [-1024, 0, 1024]) {
    ctx.beginPath();
    ctx.moveTo(x1 + ox, y1);
    ctx.lineTo(x2 + ox, y2);
    ctx.stroke();
  }
}

function _buildEyeScleraTextures() {
  if (window._texCache.eye && window._texCache.eyeBump) return;

  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 1024; bumpCanvas.height = 1024;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 1024, 1024);

  const bg = ctx.createLinearGradient(0, 110, 0, 1024);
  bg.addColorStop(0.0, '#cfc8be');
  bg.addColorStop(0.06, '#f2ece2');
  bg.addColorStop(0.38, '#efe6da');
  bg.addColorStop(0.65, '#dfb5ab');
  bg.addColorStop(0.85, '#aa4542');
  bg.addColorStop(1.0, '#661416');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 1024;
    const y = 120 + Math.random() * 880;
    const r = 18 + Math.random() * 55;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tint = Math.random() > 0.5 ? 'rgba(180,60,55,0.04)' : 'rgba(215,200,175,0.06)';
    g.addColorStop(0, tint);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    for (const ox of [-1024, 0, 1024]) {
      ctx.beginPath();
      ctx.arc(x + ox, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.lineCap = 'round';
  bCtx.lineCap = 'round';

  function growVein(x, y, angle, segLen, width, depth) {
    if (depth <= 0 || y < 130) return;
    const steps = 4 + Math.floor(Math.random() * 4);
    let cx = x, cy = y, ca = angle;

    for (let s = 0; s < steps; s++) {
      ca += (Math.random() - 0.5) * 0.42;
      const nx = cx + Math.cos(ca) * segLen;
      const ny = cy + Math.sin(ca) * segLen;
      if (ny < 125) break;

      const t = Math.max(0, Math.min(1, (ny - 130) / 850));
      const rCol = Math.round(185 - t * 65);
      const gCol = Math.round(28 - t * 18);
      const bCol = Math.round(28 - t * 15);
      const alpha = 0.22 + depth * 0.16 + t * 0.18;

      ctx.strokeStyle = `rgba(${rCol},${gCol},${bCol},${Math.min(0.85, alpha)})`;
      ctx.lineWidth = width;
      _drawWrappedLine(ctx, cx, cy, nx, ny);

      bCtx.strokeStyle = `rgba(235,235,235,${Math.min(0.7, alpha * 0.85)})`;
      bCtx.lineWidth = width * 1.15;
      _drawWrappedLine(bCtx, cx, cy, nx, ny);

      if (depth > 1 && Math.random() < 0.42) {
        const branchSign = Math.random() > 0.5 ? 1 : -1;
        growVein(nx, ny, ca + branchSign * (0.32 + Math.random() * 0.45), segLen * 0.82, width * 0.62, depth - 1);
      }
      cx = nx; cy = ny;
    }

    if (depth > 1 && cy > 155) {
      growVein(cx, cy, ca + (Math.random() - 0.5) * 0.35, segLen * 0.86, width * 0.72, depth - 1);
    }
  }

  const trunkCount = 28;
  for (let i = 0; i < trunkCount; i++) {
    const startX = (i / trunkCount) * 1024 + (Math.random() - 0.5) * 28;
    const startY = 890 + Math.random() * 120;
    const startAngle = -Math.PI / 2 + (Math.random() - 0.5) * 0.45;
    growVein(startX, startY, startAngle, 22 + Math.random() * 14, 3.2 + Math.random() * 2.2, 4);
  }

  for (let i = 0; i < 45; i++) {
    const sx = Math.random() * 1024;
    const sy = 210 + Math.random() * 140;
    growVein(sx, sy, -Math.PI / 2 + (Math.random() - 0.5) * 0.9, 10, 1.1, 2);
  }

  addNoise(ctx, 1024, 1024, 0.035);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;

  window._texCache.eye = tex;
  window._texCache.eyeBump = bumpTex;
}

function createEyeTexture() {
  _buildEyeScleraTextures();
  return window._texCache.eye;
}

function createEyeBumpTexture() {
  _buildEyeScleraTextures();
  return window._texCache.eyeBump;
}

function createIrisTexture() {
  if (window._texCache.iris) return window._texCache.iris;
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256, cy = 256;

  const grad = ctx.createRadialGradient(cx, cy, 35, cx, cy, 254);
  grad.addColorStop(0.0, '#120702');
  grad.addColorStop(0.28, '#4a2107');
  grad.addColorStop(0.46, '#c77a22');
  grad.addColorStop(0.72, '#783c10');
  grad.addColorStop(0.88, '#2b1307');
  grad.addColorStop(1.0, '#0d0706');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 780; i++) {
    const a = (i / 780) * Math.PI * 2 + (Math.random() - 0.5) * 0.02;
    const r0 = 38 + Math.random() * 25;
    const r1 = 155 + Math.random() * 82;
    const midR = (r0 + r1) * 0.5;
    const wobble = (Math.random() - 0.5) * 0.06;

    const palette = ['#f5be58', '#d48228', '#5e2b09', '#ffd98a', '#8c3f11'];
    ctx.strokeStyle = palette[Math.floor(Math.random() * palette.length)];
    ctx.globalAlpha = 0.14 + Math.random() * 0.28;
    ctx.lineWidth = 0.8 + Math.random() * 1.8;

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.quadraticCurveTo(
      cx + Math.cos(a + wobble) * midR,
      cy + Math.sin(a + wobble) * midR,
      cx + Math.cos(a) * r1,
      cy + Math.sin(a) * r1
    );
    ctx.stroke();
  }
  ctx.globalAlpha = 1.0;

  ctx.strokeStyle = 'rgba(255, 208, 120, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let s = 0; s <= 120; s++) {
    const a = (s / 120) * Math.PI * 2;
    const rr = 108 + Math.sin(a * 11) * 7 + Math.cos(a * 19) * 5;
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr;
    if (s === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  for (let i = 0; i < 42; i++) {
    const a = Math.random() * Math.PI * 2;
    const rr = 112 + Math.random() * 78;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    ctx.rotate(a);
    ctx.fillStyle = 'rgba(18, 6, 2, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12 + Math.random() * 14, 4 + Math.random() * 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const limbus = ctx.createRadialGradient(cx, cy, 195, cx, cy, 256);
  limbus.addColorStop(0, 'rgba(0,0,0,0)');
  limbus.addColorStop(1, 'rgba(8,5,5,0.92)');
  ctx.fillStyle = limbus;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  window._texCache.iris = tex;
  return tex;
}

function createIrisBumpTexture() {
  if (window._texCache.irisBump) return window._texCache.irisBump;
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256, cy = 256;
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 420; i++) {
    const a = (i / 420) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(235,235,235,0.4)' : 'rgba(30,30,30,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 35, cy + Math.sin(a) * 35);
    ctx.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 240);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  window._texCache.irisBump = tex;
  return tex;
}

function createPupilTexture() {
  if (window._texCache.pupil) return window._texCache.pupil;
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 98, 128, 128, 128);
  g.addColorStop(0.0, 'rgba(0,0,0,1)');
  g.addColorStop(0.82, 'rgba(0,0,0,0.98)');
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  window._texCache.pupil = tex;
  return tex;
}
function createEyelidTexture() {
  if (window._texCache.eyelid) return window._texCache.eyelid;
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // 360° dış yuva ve kapaklar için kesintisiz organik et/deri dokusu
  ctx.fillStyle = '#471819';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 220; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, r = 14 + Math.random() * 44;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const col = Math.random() > 0.5 ? 'rgba(115,38,36,0.16)' : 'rgba(26,5,7,0.18)';
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    for (const ox of [-512, 0, 512]) {
      ctx.beginPath(); ctx.arc(x + ox, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  ctx.strokeStyle = 'rgba(155, 22, 28, 0.28)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 45; i++) {
    const sx = Math.random() * 512, sy = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + (Math.random() - 0.5) * 40, sy + (Math.random() - 0.5) * 40, sx + (Math.random() - 0.5) * 70, sy + (Math.random() - 0.5) * 70);
    ctx.stroke();
  }

  addNoise(ctx, 512, 512, 0.05);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  window._texCache.eyelid = tex;
  return tex;
}

function createSmileyTexture() {
  if (window._texCache.smiley) return window._texCache.smiley;
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512; const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.arc(256, 256, 256, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(215, 220, 30, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(297, 220, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(205, 210, 12, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(225, 230, 5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(287, 210, 12, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(307, 230, 5, 0, Math.PI * 2); ctx.fill();
  const drawCheek = (x, y) => { const g = ctx.createRadialGradient(x, y, 0, x, y, 35); g.addColorStop(0, 'rgba(255,100,100,0.7)'); g.addColorStop(1, 'rgba(255,100,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 35, 0, Math.PI * 2); ctx.fill(); };
  drawCheek(190, 265); drawCheek(322, 265); ctx.strokeStyle = '#000'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(256, 250, 40, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  window._texCache.smiley = tex;
  return tex;
}

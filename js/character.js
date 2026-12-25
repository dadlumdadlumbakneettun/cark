(function () {
  function createFaceTexture(THREE) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#e2beb1';
    ctx.fillRect(0, 0, size, size);

    const centerGlow = ctx.createRadialGradient(
      size * 0.5, size * 0.46, size * 0.08,
      size * 0.5, size * 0.5, size * 0.56
    );
    centerGlow.addColorStop(0, 'rgba(252, 226, 214, 0.44)');
    centerGlow.addColorStop(0.62, 'rgba(218, 178, 165, 0.08)');
    centerGlow.addColorStop(1, 'rgba(182, 140, 130, 0.34)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 0, size, size);

    for (const sx of [0.27, 0.73]) {
      const blush = ctx.createRadialGradient(
        size * sx, size * 0.565, 6,
        size * sx, size * 0.565, size * 0.165
      );
      blush.addColorStop(0, 'rgba(214, 136, 126, 0.30)');
      blush.addColorStop(1, 'rgba(214, 136, 126, 0)');
      ctx.fillStyle = blush;
      ctx.fillRect(0, 0, size, size);
    }

    const noseSideL = ctx.createLinearGradient(size * 0.415, 0, size * 0.478, 0);
    noseSideL.addColorStop(0, 'rgba(165, 118, 108, 0)');
    noseSideL.addColorStop(0.65, 'rgba(165, 118, 108, 0.16)');
    noseSideL.addColorStop(1, 'rgba(165, 118, 108, 0)');
    ctx.fillStyle = noseSideL;
    ctx.fillRect(size * 0.41, size * 0.42, size * 0.075, size * 0.18);

    const noseSideR = ctx.createLinearGradient(size * 0.522, 0, size * 0.585, 0);
    noseSideR.addColorStop(0, 'rgba(165, 118, 108, 0)');
    noseSideR.addColorStop(0.35, 'rgba(165, 118, 108, 0.16)');
    noseSideR.addColorStop(1, 'rgba(165, 118, 108, 0)');
    ctx.fillStyle = noseSideR;
    ctx.fillRect(size * 0.515, size * 0.42, size * 0.075, size * 0.18);

    ctx.fillStyle = 'rgba(255, 238, 228, 0.44)';
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.515, size * 0.015, size * 0.072, 0, 0, Math.PI * 2);
    ctx.fill();

    const tipGlow = ctx.createRadialGradient(size * 0.5, size * 0.585, 2, size * 0.5, size * 0.585, 22);
    tipGlow.addColorStop(0, 'rgba(218, 152, 140, 0.28)');
    tipGlow.addColorStop(1, 'rgba(218, 152, 140, 0)');
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.585, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(128, 86, 80, 0.34)';
    ctx.beginPath();
    ctx.ellipse(size * 0.474, size * 0.606, 8, 3.6, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(size * 0.526, size * 0.606, 8, 3.6, -0.25, 0, Math.PI * 2);
    ctx.fill();

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(size * 0.5, 0);
      ctx.scale(side, 1);

      const ex = size * 0.192;
      const ey = size * 0.436;

      const shadow = ctx.createRadialGradient(ex, ey - 10, 6, ex, ey - 4, 62);
      shadow.addColorStop(0, 'rgba(164, 114, 104, 0.34)');
      shadow.addColorStop(0.6, 'rgba(164, 114, 104, 0.12)');
      shadow.addColorStop(1, 'rgba(164, 114, 104, 0)');
      ctx.fillStyle = shadow;
      ctx.fillRect(size * 0.05, ey - 60, size * 0.30, 92);

      const browGrad = ctx.createLinearGradient(size * 0.075, ey - 48, size * 0.325, ey - 48);
      browGrad.addColorStop(0, 'rgba(116, 84, 70, 0.65)');
      browGrad.addColorStop(0.45, 'rgba(98, 70, 58, 0.92)');
      browGrad.addColorStop(1, 'rgba(104, 76, 62, 0.72)');
      ctx.fillStyle = browGrad;
      ctx.beginPath();
      ctx.moveTo(size * 0.072, ey - 42);
      ctx.quadraticCurveTo(size * 0.175, ey - 68, size * 0.312, ey - 46);
      ctx.quadraticCurveTo(size * 0.332, ey - 39, size * 0.338, ey - 34);
      ctx.quadraticCurveTo(size * 0.235, ey - 50, size * 0.170, ey - 50);
      ctx.quadraticCurveTo(size * 0.110, ey - 49, size * 0.070, ey - 33);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#efe7e2';
      ctx.beginPath();
      ctx.moveTo(size * 0.088, ey + 9);
      ctx.quadraticCurveTo(size * 0.184, ey - 26, size * 0.300, ey - 7);
      ctx.quadraticCurveTo(size * 0.194, ey + 30, size * 0.088, ey + 9);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();

      const ix = size * 0.184;
      const iy = ey + 2;
      const irisGrad = ctx.createRadialGradient(ix, iy, 3, ix, iy, 28);
      irisGrad.addColorStop(0, '#181414');
      irisGrad.addColorStop(0.38, '#262020');
      irisGrad.addColorStop(0.66, '#4b4749');
      irisGrad.addColorStop(0.92, '#2d2829');
      irisGrad.addColorStop(1, '#1b1616');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(ix, iy, 27, 23, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 250, 246, 0.85)';
      ctx.beginPath();
      ctx.arc(ix - 8, iy - 6, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 250, 246, 0.42)';
      ctx.beginPath();
      ctx.arc(ix + 7, iy + 6, 2.4, 0, Math.PI * 2);
      ctx.fill();

      const topLidShadow = ctx.createLinearGradient(0, ey - 26, 0, ey - 2);
      topLidShadow.addColorStop(0, 'rgba(30, 20, 18, 0.48)');
      topLidShadow.addColorStop(1, 'rgba(30, 20, 18, 0)');
      ctx.fillStyle = topLidShadow;
      ctx.fillRect(size * 0.08, ey - 28, size * 0.24, 30);

      ctx.restore();

      ctx.fillStyle = '#1e1615';
      ctx.beginPath();
      ctx.moveTo(size * 0.082, ey + 10);
      ctx.quadraticCurveTo(size * 0.184, ey - 31, size * 0.308, ey - 9);
      ctx.lineTo(size * 0.334, ey - 16);
      ctx.quadraticCurveTo(size * 0.312, ey - 2, size * 0.296, ey + 0);
      ctx.quadraticCurveTo(size * 0.184, ey - 19, size * 0.090, ey + 10);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(78, 56, 52, 0.38)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(size * 0.118, ey + 16);
      ctx.quadraticCurveTo(size * 0.206, ey + 24, size * 0.292, ey + 2);
      ctx.stroke();

      ctx.restore();
    }

    const my = size * 0.720;

    const underLip = ctx.createRadialGradient(size * 0.5, my + 40, 4, size * 0.5, my + 40, 46);
    underLip.addColorStop(0, 'rgba(154, 108, 102, 0.26)');
    underLip.addColorStop(1, 'rgba(154, 108, 102, 0)');
    ctx.fillStyle = underLip;
    ctx.fillRect(size * 0.36, my + 24, size * 0.28, 38);

    const lowerLipGrad = ctx.createLinearGradient(0, my, 0, my + 34);
    lowerLipGrad.addColorStop(0, '#a86056');
    lowerLipGrad.addColorStop(0.5, '#c4796c');
    lowerLipGrad.addColorStop(1, '#a65d54');
    ctx.fillStyle = lowerLipGrad;
    ctx.beginPath();
    ctx.moveTo(size * 0.360, my + 2);
    ctx.quadraticCurveTo(size * 0.432, my + 34, size * 0.5, my + 34);
    ctx.quadraticCurveTo(size * 0.568, my + 34, size * 0.640, my + 2);
    ctx.quadraticCurveTo(size * 0.5, my + 7, size * 0.360, my + 2);
    ctx.closePath();
    ctx.fill();

    const upperLipGrad = ctx.createLinearGradient(0, my - 24, 0, my + 6);
    upperLipGrad.addColorStop(0, '#9e564e');
    upperLipGrad.addColorStop(1, '#b6695e');
    ctx.fillStyle = upperLipGrad;
    ctx.beginPath();
    ctx.moveTo(size * 0.354, my + 2);
    ctx.quadraticCurveTo(size * 0.432, my - 19, size * 0.474, my - 18);
    ctx.quadraticCurveTo(size * 0.5, my - 10, size * 0.526, my - 18);
    ctx.quadraticCurveTo(size * 0.568, my - 19, size * 0.646, my + 2);
    ctx.quadraticCurveTo(size * 0.5, my + 7, size * 0.354, my + 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(78, 36, 32, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(size * 0.358, my + 2);
    ctx.quadraticCurveTo(size * 0.445, my + 5, size * 0.5, my + 4);
    ctx.quadraticCurveTo(size * 0.555, my + 5, size * 0.642, my + 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 214, 206, 0.38)';
    ctx.beginPath();
    ctx.ellipse(size * 0.5, my + 19, size * 0.056, size * 0.010, 0, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  function createHairTexture(THREE) {
    const w = 256;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0, '#2e1b13');
    baseGrad.addColorStop(0.16, '#503221');
    baseGrad.addColorStop(0.46, '#6c472e');
    baseGrad.addColorStop(0.76, '#553521');
    baseGrad.addColorStop(1, '#321c12');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 200; i++) {
      const x = (i / 200) * w + Math.sin(i * 11.3) * 2.2;
      const isLight = i % 3 === 0;
      ctx.strokeStyle = isLight
        ? `rgba(164, 116, 76, ${0.15 + (i % 4) * 0.035})`
        : `rgba(32, 16, 10, ${0.14 + (i % 5) * 0.03})`;
      ctx.lineWidth = 1.0 + (i % 3) * 0.65;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(
        x + Math.sin(i * 0.65) * 5, h * 0.34,
        x - Math.sin(i * 0.8) * 6, h * 0.68,
        x + Math.cos(i * 1.1) * 4, h
      );
      ctx.stroke();
    }

    const sheen = ctx.createLinearGradient(0, h * 0.10, 0, h * 0.30);
    sheen.addColorStop(0, 'rgba(215, 164, 118, 0)');
    sheen.addColorStop(0.5, 'rgba(215, 164, 118, 0.24)');
    sheen.addColorStop(1, 'rgba(215, 164, 118, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;
    return texture;
  }

  function createJerseyTexture(THREE) {
    const w = 512;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#3c4824';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 108, 52, 0.11)' : 'rgba(26, 32, 14, 0.12)';
      const x0 = (i * 83) % w;
      const y0 = (i * 47) % h;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + 115, y0 + 28);
      ctx.lineTo(x0 + 48, y0 + 135);
      ctx.closePath();
      ctx.fill();
    }

    const cx = w * 0.5;

    const underBust = ctx.createLinearGradient(0, 224, 0, 290);
    underBust.addColorStop(0, 'rgba(18, 22, 10, 0.22)');
    underBust.addColorStop(0.5, 'rgba(18, 22, 10, 0.06)');
    underBust.addColorStop(1, 'rgba(18, 22, 10, 0)');
    ctx.fillStyle = underBust;
    ctx.fillRect(cx - 120, 224, 240, 66);

    ctx.fillStyle = '#dfb030';
    ctx.fillRect(cx - 82, 244, 164, 9);
    ctx.fillRect(cx - 82, 318, 164, 7);

    ctx.save();
    ctx.fillStyle = '#dfb030';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BRASIL', cx, 285);
    ctx.restore();

    ctx.fillStyle = '#3c4824';
    ctx.fillRect(cx - 88, 283, 176, 3);

    ctx.fillStyle = 'rgba(223, 176, 48, 0.88)';
    ctx.font = 'bold 82px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('10', 0, 248);
    ctx.fillText('10', w, 248);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  function createTattooArmTexture(THREE) {
    const w = 256;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#e0bbb0';
    ctx.fillRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(248, 218, 206, 0.22)');
    grad.addColorStop(1, 'rgba(176, 136, 126, 0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = 'rgba(48, 42, 46, 0.44)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < 6; i++) {
      const px = 30 + ((i * 41) % 196);
      const py = 35 + ((i * 53) % 190);
      const g = ctx.createRadialGradient(px, py, 2, px, py, 32);
      g.addColorStop(0, 'rgba(54, 48, 54, 0.22)');
      g.addColorStop(1, 'rgba(54, 48, 54, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.lineWidth = 2.4;
    for (const offset of [16, 98, 178]) {
      ctx.beginPath();
      ctx.moveTo(offset, 12);
      ctx.bezierCurveTo(offset + 34, 68, offset - 26, 132, offset + 22, 198);
      ctx.bezierCurveTo(offset + 36, 224, offset + 4, 240, offset + 12, 250);
      ctx.stroke();
    }

    const petals = [
      [52, 68, 0.45, 21], [112, 92, -0.5, 20], [170, 62, 0.35, 22],
      [76, 146, -0.45, 22], [192, 138, 0.55, 20], [134, 186, -0.25, 19],
      [42, 184, 0.5, 18], [220, 92, -0.55, 17]
    ];
    ctx.lineWidth = 1.9;
    for (const [lx, ly, rot, len] of petals) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(52, 46, 52, 0.14)';
      ctx.beginPath();
      ctx.moveTo(0, -len);
      ctx.quadraticCurveTo(len * 0.54, 0, 0, len);
      ctx.quadraticCurveTo(-len * 0.54, 0, 0, -len);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -len * 0.72);
      ctx.lineTo(0, len * 0.72);
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = 'rgba(42, 36, 40, 0.48)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(128, 214, 10, 0.2, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(128, 202);
    ctx.lineTo(128, 226);
    ctx.stroke();
    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.needsUpdate = true;
    return texture;
  }

  function buildLoftGeometry(THREE, rings, options = {}) {
    const {
      segments = rings[0].pts.length,
      closed = true,
      planarFrontUV = false,
      uvBounds = null,
      torsoUV = false
    } = options;

    const positions = [];
    const uvs = [];

    const getPos = (ring, j) => {
      const idx = closed ? j % segments : j;
      const p = ring.pts[idx];
      return [p[0], p[2] !== undefined ? p[2] : ring.y, p[1]];
    };

    const getUV = (p, i, j) => {
      if (planarFrontUV && uvBounds) {
        const u = THREE.MathUtils.clamp((p[0] - uvBounds.minX) / (uvBounds.maxX - uvBounds.minX), 0, 1);
        const v = THREE.MathUtils.clamp((p[1] - uvBounds.minY) / (uvBounds.maxY - uvBounds.minY), 0, 1);
        return [u, v];
      }
      if (torsoUV) {
        const angle = Math.atan2(p[0], p[2]);
        const u = 0.5 + angle / (Math.PI * 2);
        const v = i / (rings.length - 1);
        return [u, v];
      }
      return [j / segments, i / (rings.length - 1)];
    };

    const colCount = closed ? segments : segments - 1;

    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i];
      const r1 = rings[i + 1];

      for (let j = 0; j < colCount; j++) {
        const a = getPos(r0, j);
        const b = getPos(r0, j + 1);
        const c = getPos(r1, j + 1);
        const d = getPos(r1, j);

        const uvA = getUV(a, i, j);
        const uvB = getUV(b, i, j + 1);
        const uvC = getUV(c, i + 1, j + 1);
        const uvD = getUV(d, i + 1, j);

        if (torsoUV) {
          const vals = [uvA[0], uvB[0], uvC[0], uvD[0]];
          const minU = Math.min(...vals);
          const maxU = Math.max(...vals);
          if (maxU - minU > 0.5) {
            if (uvA[0] < 0.5) uvA[0] += 1;
            if (uvB[0] < 0.5) uvB[0] += 1;
            if (uvC[0] < 0.5) uvC[0] += 1;
            if (uvD[0] < 0.5) uvD[0] += 1;
          }
        }

        positions.push(
          ...a, ...b, ...c,
          ...a, ...c, ...d
        );
        uvs.push(
          ...uvA, ...uvB, ...uvC,
          ...uvA, ...uvC, ...uvD
        );
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  function createOvalRing(y, rx, rz, segments, modifier) {
    const pts = [];
    for (let j = 0; j < segments; j++) {
      const theta = (j / segments) * Math.PI * 2;
      let x = Math.sin(theta) * rx;
      let z = Math.cos(theta) * rz;
      if (modifier) {
        const out = modifier(theta, x, z);
        x = out[0];
        z = out[1];
      }
      pts.push([x, z]);
    }
    return { y, pts };
  }

  function createHeadGeometry(THREE) {
    const segments = 12;
    const specs = [
      { y: -0.116, rx: 0.028, rz: 0.036, chin: 0.011 },
      { y: -0.092, rx: 0.058, rz: 0.070, chin: 0.015 },
      { y: -0.056, rx: 0.080, rz: 0.086, lip: 0.012 },
      { y: -0.018, rx: 0.090, rz: 0.092, cheek: 0.008, noseBase: 0.006 },
      { y: 0.022, rx: 0.094, rz: 0.094, eyeIndent: 0.004 },
      { y: 0.062, rx: 0.088, rz: 0.090, brow: 0.005 },
      { y: 0.098, rx: 0.074, rz: 0.082 },
      { y: 0.122, rx: 0.044, rz: 0.052 },
      { y: 0.129, rx: 0.008, rz: 0.010 }
    ];

    const rings = specs.map((s) =>
      createOvalRing(s.y, s.rx, s.rz, segments, (theta, x, z) => {
        const front = Math.max(0, Math.cos(theta));
        const side = Math.abs(Math.sin(theta));
        if (front > 0.2) {
          if (s.chin) z += s.chin * Math.pow(front, 2.0);
          if (s.lip) z += s.lip * Math.pow(front, 3.6);
          if (s.noseBase) z += s.noseBase * Math.pow(front, 3.2);
          if (s.brow) z += s.brow * Math.pow(front, 2.2);
          if (s.eyeIndent) z -= s.eyeIndent * Math.pow(Math.sin(Math.min(1, side * 1.4)), 1.6) * front;
          if (s.cheek) {
            x += Math.sign(x) * s.cheek * side * front;
            z += s.cheek * 0.4 * side * front;
          }
        }
        if (Math.cos(theta) < -0.25) {
          z *= 0.94;
        }
        return [x, z];
      })
    );

    return buildLoftGeometry(THREE, rings, {
      segments,
      closed: true,
      planarFrontUV: true,
      uvBounds: { minX: -0.096, maxX: 0.096, minY: -0.120, maxY: 0.128 }
    });
  }

  function createNoseGeometry(THREE) {
    const geo = new THREE.BufferGeometry();
    const top = [0, 0.028, 0.096];
    const tip = [0, -0.016, 0.115];
    const bottom = [0, -0.026, 0.100];
    const left = [-0.016, -0.019, 0.096];
    const right = [0.016, -0.019, 0.096];
    const topL = [-0.010, 0.024, 0.091];
    const topR = [0.010, 0.024, 0.091];

    const verts = [
      ...top, ...left, ...tip,
      ...top, ...tip, ...right,
      ...left, ...bottom, ...tip,
      ...tip, ...bottom, ...right,
      ...top, ...topL, ...left,
      ...top, ...right, ...topR
    ];

    const uvs = [];
    for (let i = 0; i < verts.length / 3; i++) {
      const x = verts[i * 3];
      const y = verts[i * 3 + 1];
      uvs.push(
        THREE.MathUtils.clamp(0.5 + x * 3.6, 0.43, 0.57),
        THREE.MathUtils.clamp(0.49 + y * 3.2, 0.39, 0.57)
      );
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  function createHairCapGeometry(THREE) {
    const segments = 16;
    const rows = 5;
    const rings = [];

    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      const pts = [];

      for (let j = 0; j < segments; j++) {
        const theta = (j / segments) * Math.PI * 2;
        const cosT = Math.cos(theta);
        const absSin = Math.abs(Math.sin(theta));
        const frontFactor = Math.max(0, cosT);

        let yBottom;
        if (cosT > 0.38) {
          const f = (cosT - 0.38) / 0.62;
          yBottom = THREE.MathUtils.lerp(0.044, 0.088, Math.pow(f, 0.65));
        } else if (cosT > -0.35) {
          const f = (cosT + 0.35) / 0.73;
          yBottom = THREE.MathUtils.lerp(-0.072, 0.044, f);
        } else {
          const f = (cosT + 1.0) / 0.65;
          yBottom = THREE.MathUtils.lerp(-0.125, -0.072, f);
        }

        const crownLift = Math.sin(Math.min(1, absSin * 1.65) * Math.PI) * 0.009 * t;
        const yTop = 0.136 + crownLift;

        const arch = Math.sin(t * Math.PI * 0.5);
        let y = THREE.MathUtils.lerp(yBottom, yTop, Math.pow(arch, 0.86));

        if (absSin < 0.20 && frontFactor > 0.05) {
          y -= (1 - absSin / 0.20) * 0.008 * Math.pow(t, 0.7);
        }

        const rx = THREE.MathUtils.lerp(0.100, 0.008, Math.pow(t, 1.85)) * (cosT < 0.35 ? 1.04 : 1.01);
        const rz = THREE.MathUtils.lerp(0.103, 0.010, Math.pow(t, 1.85)) * (cosT < 0.35 ? 1.03 : 1.01);
        const taperBack = yBottom < -0.02 && t < 0.35 ? 0.94 + t * 0.18 : 1.0;

        pts.push([
          Math.sin(theta) * rx * taperBack,
          Math.cos(theta) * rz * taperBack - 0.003,
          y
        ]);
      }
      rings.push({ y: 0, pts });
    }

    return buildLoftGeometry(THREE, rings, { segments, closed: true });
  }

  function createVolumetricLockGeometry(THREE, spinePoints, widths, depths, sideVectors, outwardVectors) {
    const positions = [];
    const uvs = [];
    const count = spinePoints.length;

    const leftPts = [];
    const midPts = [];
    const rightPts = [];

    for (let i = 0; i < count; i++) {
      const p = spinePoints[i];
      const side = sideVectors[i].clone().normalize();
      const out = outwardVectors[i].clone().normalize();
      const halfW = widths[i] * 0.5;
      const d = depths[i];

      leftPts.push(p.clone().addScaledVector(side, -halfW));
      midPts.push(p.clone().addScaledVector(out, d));
      rightPts.push(p.clone().addScaledVector(side, halfW));
    }

    for (let i = 0; i < count - 1; i++) {
      const v0 = 1 - i / (count - 1);
      const v1 = 1 - (i + 1) / (count - 1);

      const l0 = leftPts[i], m0 = midPts[i], r0 = rightPts[i];
      const l1 = leftPts[i + 1], m1 = midPts[i + 1], r1 = rightPts[i + 1];

      positions.push(
        l0.x, l0.y, l0.z, m0.x, m0.y, m0.z, m1.x, m1.y, m1.z,
        l0.x, l0.y, l0.z, m1.x, m1.y, m1.z, l1.x, l1.y, l1.z
      );
      uvs.push(
        0, v0, 0.5, v0, 0.5, v1,
        0, v0, 0.5, v1, 0, v1
      );

      positions.push(
        m0.x, m0.y, m0.z, r0.x, r0.y, r0.z, r1.x, r1.y, r1.z,
        m0.x, m0.y, m0.z, r1.x, r1.y, r1.z, m1.x, m1.y, m1.z
      );
      uvs.push(
        0.5, v0, 1, v0, 1, v1,
        0.5, v0, 1, v1, 0.5, v1
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  function createTorsoGeometry(THREE) {
    const segments = 16;
    const specs = [
      { y: 0.895, rx: 0.146, rz: 0.096, backOut: 0.010 },
      { y: 0.960, rx: 0.122, rz: 0.084, backIn: 0.004 },
      { y: 1.030, rx: 0.106, rz: 0.075, backIn: 0.009 },
      { y: 1.095, rx: 0.114, rz: 0.082, backIn: 0.004 },
      { y: 1.152, rx: 0.126, rz: 0.088, bust: 0.032 },
      { y: 1.202, rx: 0.135, rz: 0.091, bust: 0.048 },
      { y: 1.258, rx: 0.138, rz: 0.085, bust: 0.026 },
      { y: 1.318, rx: 0.142, rz: 0.077, bust: 0.006 },
      { y: 1.368, rx: 0.130, rz: 0.068 },
      { y: 1.404, rx: 0.072, rz: 0.058 }
    ];

    const rings = specs.map((s) =>
      createOvalRing(s.y, s.rx, s.rz, segments, (theta, x, z) => {
        const tSigned = Math.atan2(Math.sin(theta), Math.cos(theta));
        const front = Math.max(0, Math.cos(theta));
        const back = Math.max(0, -Math.cos(theta));

        if (s.bust && front > 0.05) {
          const lobeL = Math.exp(-Math.pow((tSigned - 0.43) / 0.39, 2));
          const lobeR = Math.exp(-Math.pow((tSigned + 0.43) / 0.39, 2));
          const combined = lobeL + lobeR;
          z += s.bust * combined;
          x += Math.sign(x) * s.bust * 0.16 * combined;
        }

        if (s.backIn && back > 0.15) {
          z += s.backIn * Math.pow(back, 1.8);
        }

        if (s.backOut && back > 0.15) {
          z -= s.backOut * Math.pow(back, 1.5);
        }

        return [x, z];
      })
    );

    return buildLoftGeometry(THREE, rings, { segments, closed: true, torsoUV: true });
  }

  function createPelvisGeometry(THREE) {
    const segments = 14;
    const specs = [
      { y: 0.720, rx: 0.142, rz: 0.094, glute: 0.016 },
      { y: 0.775, rx: 0.157, rz: 0.104, glute: 0.028 },
      { y: 0.835, rx: 0.158, rz: 0.100, glute: 0.024 },
      { y: 0.888, rx: 0.145, rz: 0.092, glute: 0.012 },
      { y: 0.930, rx: 0.126, rz: 0.082, glute: 0.004 }
    ];

    const rings = specs.map((s) =>
      createOvalRing(s.y, s.rx, s.rz, segments, (theta, x, z) => {
        const back = Math.max(0, -Math.cos(theta));
        const front = Math.max(0, Math.cos(theta));

        if (s.glute && back > 0.1) {
          const tBack = Math.atan2(Math.sin(theta - Math.PI), Math.cos(theta - Math.PI));
          const gluteL = Math.exp(-Math.pow((tBack - 0.42) / 0.50, 2));
          const gluteR = Math.exp(-Math.pow((tBack + 0.42) / 0.50, 2));
          z -= s.glute * (gluteL + gluteR);
        }

        if (front > 0.2) {
          z *= 0.95;
        }

        return [x, z];
      })
    );

    return buildLoftGeometry(THREE, rings, { segments, closed: true });
  }

  function createThighGeometry(THREE) {
    const segments = 10;
    const specs = [
      { y: -0.392, rx: 0.052, rz: 0.054 },
      { y: -0.295, rx: 0.061, rz: 0.063 },
      { y: -0.175, rx: 0.074, rz: 0.076 },
      { y: -0.065, rx: 0.081, rz: 0.085, back: 0.008 },
      { y: 0.028, rx: 0.076, rz: 0.082, back: 0.006 }
    ];

    const rings = specs.map((s) =>
      createOvalRing(s.y, s.rx, s.rz, segments, (theta, x, z) => {
        if (s.back && Math.cos(theta) < 0) {
          z -= s.back * Math.abs(Math.cos(theta));
        }
        return [x, z];
      })
    );

    return buildLoftGeometry(THREE, rings, { segments, closed: true });
  }

  function createShinGeometry(THREE) {
    const segments = 10;
    const specs = [
      { y: -0.348, rx: 0.038, rz: 0.041 },
      { y: -0.240, rx: 0.046, rz: 0.050, calf: 0.004 },
      { y: -0.135, rx: 0.056, rz: 0.062, calf: 0.011 },
      { y: -0.065, rx: 0.052, rz: 0.054, calf: 0.004 },
      { y: 0.018, rx: 0.050, rz: 0.052 }
    ];

    const rings = specs.map((s) =>
      createOvalRing(s.y, s.rx, s.rz, segments, (theta, x, z) => {
        if (s.calf && Math.cos(theta) < 0) {
          z -= s.calf * Math.pow(-Math.cos(theta), 1.4);
        }
        return [x, z];
      })
    );

    return buildLoftGeometry(THREE, rings, { segments, closed: true });
  }

  function createSculptedHand(THREE, mats, side, castShadow) {
    const hand = new THREE.Group();

    const palmGeo = new THREE.CylinderGeometry(0.019, 0.023, 0.064, 6).toNonIndexed();
    palmGeo.computeVertexNormals();
    const palm = new THREE.Mesh(palmGeo, mats.skin);
    palm.scale.set(0.60, 1.0, 1.16);
    palm.position.set(0, -0.030, 0);
    palm.castShadow = castShadow;
    hand.add(palm);

    const f1Geo = new THREE.CylinderGeometry(0.011, 0.016, 0.058, 5).toNonIndexed();
    f1Geo.computeVertexNormals();
    const f1 = new THREE.Mesh(f1Geo, mats.skin);
    f1.scale.set(0.60, 1.0, 1.04);
    f1.position.set(side * -0.005, -0.082, 0.011);
    f1.rotation.z = side * -0.14;
    f1.rotation.x = 0.08;
    hand.add(f1);

    const f2Geo = new THREE.CylinderGeometry(0.010, 0.015, 0.052, 5).toNonIndexed();
    f2Geo.computeVertexNormals();
    const f2 = new THREE.Mesh(f2Geo, mats.skin);
    f2.scale.set(0.60, 1.0, 0.94);
    f2.position.set(side * -0.004, -0.078, -0.012);
    f2.rotation.z = side * -0.14;
    f2.rotation.x = -0.06;
    hand.add(f2);

    const thumbGeo = new THREE.CylinderGeometry(0.008, 0.011, 0.042, 5).toNonIndexed();
    thumbGeo.computeVertexNormals();
    const thumb = new THREE.Mesh(thumbGeo, mats.skin);
    thumb.position.set(0, -0.036, 0.032);
    thumb.rotation.x = 0.52;
    hand.add(thumb);

    return hand;
  }

  function createSneaker(THREE, mats, castShadow) {
    const shoe = new THREE.Group();

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.026, 0.214), mats.sole);
    sole.position.set(0, 0.013, 0.028);
    sole.castShadow = castShadow;
    sole.receiveShadow = true;
    shoe.add(sole);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.052, 0.172), mats.shoeUpper);
    upper.position.set(0, 0.048, 0.014);
    upper.castShadow = castShadow;
    shoe.add(upper);

    const toe = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.034, 0.064), mats.shoeUpper);
    toe.position.set(0, 0.040, 0.102);
    shoe.add(toe);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.016, 0.102), mats.oliveFlat);
    stripe.position.set(0, 0.044, 0.022);
    shoe.add(stripe);

    const heelTab = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.018, 0.015), mats.yellowTrim);
    heelTab.position.set(0, 0.066, -0.068);
    shoe.add(heelTab);

    return shoe;
  }

  function aimLocalMinusY(THREE, group, targetDir) {
    const dir = targetDir.clone().normalize();
    group.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  }

  window.createCharacter = function createCharacter(THREE, options = {}) {
    const { isPlayer = false, pose = isPlayer ? 'idle' : 'reference' } = options;
    const castMainShadow = !isPlayer;

    const root = new THREE.Group();
    root.name = isPlayer ? 'PlayerCharacter' : 'CloneCharacter';

    const faceTex = createFaceTexture(THREE);
    const hairTex = createHairTexture(THREE);
    const jerseyTex = createJerseyTexture(THREE);
    const tattooTex = createTattooArmTexture(THREE);

    const mats = {
      skin: new THREE.MeshStandardMaterial({
        color: 0xe2beb1,
        emissive: 0x3a2620,
        emissiveIntensity: 0.30,
        roughness: 0.78,
        metalness: 0.02,
        flatShading: true
      }),
      face: new THREE.MeshStandardMaterial({
        map: faceTex,
        emissive: 0x362520,
        emissiveIntensity: 0.26,
        roughness: 0.76,
        metalness: 0.02,
        flatShading: true
      }),
      hair: new THREE.MeshStandardMaterial({
        map: hairTex,
        emissive: 0x26150c,
        emissiveIntensity: 0.36,
        roughness: 0.66,
        metalness: 0.06,
        flatShading: true,
        side: THREE.DoubleSide
      }),
      jersey: new THREE.MeshStandardMaterial({
        map: jerseyTex,
        emissive: 0x101408,
        emissiveIntensity: 0.18,
        roughness: 0.86,
        metalness: 0.02,
        flatShading: true
      }),
      oliveFlat: new THREE.MeshStandardMaterial({
        color: 0x3c4824,
        emissive: 0x101408,
        emissiveIntensity: 0.18,
        roughness: 0.86,
        metalness: 0.02,
        flatShading: true
      }),
      yellowTrim: new THREE.MeshStandardMaterial({
        color: 0xdfb030,
        emissive: 0x2c2004,
        emissiveIntensity: 0.18,
        roughness: 0.72,
        metalness: 0.04,
        flatShading: true
      }),
      pants: new THREE.MeshStandardMaterial({
        color: 0x242830,
        emissive: 0x0b0d11,
        emissiveIntensity: 0.28,
        roughness: 0.88,
        metalness: 0.03,
        flatShading: true
      }),
      sole: new THREE.MeshStandardMaterial({
        color: 0xd8d2c5,
        roughness: 0.85,
        flatShading: true
      }),
      shoeUpper: new THREE.MeshStandardMaterial({
        color: 0x2c3035,
        roughness: 0.82,
        flatShading: true
      }),
      gold: new THREE.MeshStandardMaterial({
        color: 0xe3ca84,
        emissive: 0x3b2c0c,
        emissiveIntensity: 0.25,
        roughness: 0.26,
        metalness: 0.88,
        flatShading: true
      }),
      bracelet: new THREE.MeshStandardMaterial({
        color: 0xc9a89a,
        emissive: 0x2a1c16,
        emissiveIntensity: 0.2,
        roughness: 0.76,
        metalness: 0.04,
        flatShading: true
      }),
      tattooArm: new THREE.MeshStandardMaterial({
        map: tattooTex,
        emissive: 0x36241f,
        emissiveIntensity: 0.26,
        roughness: 0.78,
        metalness: 0.02,
        flatShading: true
      })
    };

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const pelvis = new THREE.Mesh(createPelvisGeometry(THREE), mats.pants);
    pelvis.castShadow = castMainShadow;
    pelvis.receiveShadow = true;
    bodyPivot.add(pelvis);

    // Pivot at waist/hips so crouching leans upper body forward naturally
    const upperBody = new THREE.Group();
    upperBody.position.set(0, 0.90, 0);
    bodyPivot.add(upperBody);

    const upperBodyContent = new THREE.Group();
    upperBodyContent.position.set(0, -0.90, 0);
    upperBody.add(upperBodyContent);

    const torso = new THREE.Mesh(createTorsoGeometry(THREE), mats.jersey);
    torso.castShadow = castMainShadow;
    torso.receiveShadow = true;
    upperBodyContent.add(torso);

    const collarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.066, 1.396, -0.022),
      new THREE.Vector3(-0.068, 1.390, 0.024),
      new THREE.Vector3(-0.038, 1.370, 0.062),
      new THREE.Vector3(0.0, 1.360, 0.072),
      new THREE.Vector3(0.038, 1.370, 0.062),
      new THREE.Vector3(0.068, 1.390, 0.024),
      new THREE.Vector3(0.066, 1.396, -0.022),
      new THREE.Vector3(0.0, 1.402, -0.058)
    ], true);
    const collar = new THREE.Mesh(
      new THREE.TubeGeometry(collarCurve, 22, 0.010, 5, true),
      mats.yellowTrim
    );
    upperBodyContent.add(collar);

    const neckGeo = new THREE.CylinderGeometry(0.040, 0.047, 0.132, 8).toNonIndexed();
    neckGeo.computeVertexNormals();
    const neck = new THREE.Mesh(neckGeo, mats.skin);
    neck.position.set(0, 1.448, 0.004);
    neck.castShadow = castMainShadow;
    upperBodyContent.add(neck);

    const necklaceCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.048, 1.412, -0.010),
      new THREE.Vector3(-0.046, 1.404, 0.032),
      new THREE.Vector3(-0.024, 1.386, 0.062),
      new THREE.Vector3(0.0, 1.379, 0.068),
      new THREE.Vector3(0.024, 1.386, 0.062),
      new THREE.Vector3(0.046, 1.404, 0.032),
      new THREE.Vector3(0.048, 1.412, -0.010)
    ]);
    const necklace = new THREE.Mesh(
      new THREE.TubeGeometry(necklaceCurve, 18, 0.0023, 4, false),
      mats.gold
    );
    upperBodyContent.add(necklace);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.568, 0.010);
    upperBodyContent.add(headGroup);

    const headMesh = new THREE.Mesh(createHeadGeometry(THREE), mats.face);
    headMesh.castShadow = castMainShadow;
    headMesh.receiveShadow = true;
    headGroup.add(headMesh);

    const noseMesh = new THREE.Mesh(createNoseGeometry(THREE), mats.face);
    headGroup.add(noseMesh);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.040, 0.022), mats.skin);
      ear.position.set(side * 0.092, 0.004, -0.008);
      ear.rotation.y = side * -0.18;
      headGroup.add(ear);
    }

    const hairGroup = new THREE.Group();
    headGroup.add(hairGroup);

    const capMesh = new THREE.Mesh(createHairCapGeometry(THREE), mats.hair);
    capMesh.castShadow = castMainShadow;
    hairGroup.add(capMesh);

    const wisp = createVolumetricLockGeometry(
      THREE,
      [
        new THREE.Vector3(-0.012, 0.096, 0.080),
        new THREE.Vector3(-0.048, 0.070, 0.082),
        new THREE.Vector3(-0.076, 0.030, 0.068),
        new THREE.Vector3(-0.094, -0.016, 0.048)
      ],
      [0.018, 0.020, 0.014, 0.005],
      [0.005, 0.006, 0.004, 0.002],
      [
        new THREE.Vector3(0.85, 0.35, -0.30),
        new THREE.Vector3(0.65, 0.35, 0.55),
        new THREE.Vector3(0.45, 0.18, 0.85),
        new THREE.Vector3(0.25, 0.10, 0.96)
      ],
      [
        new THREE.Vector3(-0.3, 0.5, 0.8),
        new THREE.Vector3(-0.6, 0.25, 0.75),
        new THREE.Vector3(-0.85, 0.05, 0.5),
        new THREE.Vector3(-0.92, 0.0, 0.35)
      ]
    );
    hairGroup.add(new THREE.Mesh(wisp, mats.hair));

    const lockSpecs = [];
    for (const side of [-1, 1]) {
      lockSpecs.push({
        pts: [
          new THREE.Vector3(side * 0.016, 0.106, 0.066),
          new THREE.Vector3(side * 0.058, 0.074, 0.070),
          new THREE.Vector3(side * 0.086, 0.016, 0.058),
          new THREE.Vector3(side * 0.102, -0.078, 0.048),
          new THREE.Vector3(side * 0.114, -0.200, 0.084),
          new THREE.Vector3(side * 0.112, -0.340, 0.118),
          new THREE.Vector3(side * 0.118, -0.455, 0.112),
          new THREE.Vector3(side * 0.106, -0.535, 0.094)
        ],
        w: [0.024, 0.050, 0.064, 0.072, 0.074, 0.064, 0.044, 0.018],
        d: [0.010, 0.018, 0.022, 0.024, 0.024, 0.020, 0.014, 0.006],
        sides: [
          new THREE.Vector3(side * 0.55, 0.38, -0.74),
          new THREE.Vector3(side * 0.42, 0.22, -0.88),
          new THREE.Vector3(side * 0.30, 0.08, -0.95),
          new THREE.Vector3(side * 0.48, 0.02, -0.88),
          new THREE.Vector3(side * 0.80, 0.0, -0.60),
          new THREE.Vector3(side * 0.94, 0.0, -0.34),
          new THREE.Vector3(side * 0.96, 0.0, -0.26),
          new THREE.Vector3(side * 0.98, 0.0, -0.18)
        ],
        outs: [
          new THREE.Vector3(side * 0.35, 0.65, 0.68),
          new THREE.Vector3(side * 0.72, 0.22, 0.66),
          new THREE.Vector3(side * 0.92, 0.0, 0.38),
          new THREE.Vector3(side * 0.84, 0.0, 0.54),
          new THREE.Vector3(side * 0.52, 0.0, 0.85),
          new THREE.Vector3(side * 0.32, 0.0, 0.94),
          new THREE.Vector3(side * 0.26, 0.0, 0.96),
          new THREE.Vector3(side * 0.18, 0.0, 0.98)
        ]
      });

      lockSpecs.push({
        pts: [
          new THREE.Vector3(side * 0.048, 0.092, 0.012),
          new THREE.Vector3(side * 0.092, 0.036, 0.012),
          new THREE.Vector3(side * 0.116, -0.062, 0.016),
          new THREE.Vector3(side * 0.132, -0.185, 0.032),
          new THREE.Vector3(side * 0.138, -0.325, 0.056),
          new THREE.Vector3(side * 0.128, -0.460, 0.056),
          new THREE.Vector3(side * 0.114, -0.555, 0.038)
        ],
        w: [0.032, 0.072, 0.092, 0.098, 0.094, 0.068, 0.022],
        d: [0.012, 0.020, 0.024, 0.024, 0.022, 0.014, 0.006],
        sides: [
          new THREE.Vector3(side * 0.20, 0.14, -0.97),
          new THREE.Vector3(side * 0.18, 0.06, -0.98),
          new THREE.Vector3(side * 0.24, 0.02, -0.97),
          new THREE.Vector3(side * 0.48, 0.0, -0.88),
          new THREE.Vector3(side * 0.72, 0.0, -0.69),
          new THREE.Vector3(side * 0.80, 0.0, -0.60),
          new THREE.Vector3(side * 0.84, 0.0, -0.54)
        ],
        outs: [
          new THREE.Vector3(side * 0.88, 0.30, 0.34),
          new THREE.Vector3(side * 0.96, 0.08, 0.24),
          new THREE.Vector3(side * 0.96, 0.0, 0.26),
          new THREE.Vector3(side * 0.88, 0.0, 0.46),
          new THREE.Vector3(side * 0.68, 0.0, 0.72),
          new THREE.Vector3(side * 0.60, 0.0, 0.80),
          new THREE.Vector3(side * 0.54, 0.0, 0.84)
        ]
      });
    }

    for (const lock of lockSpecs) {
      const geo = createVolumetricLockGeometry(
        THREE, lock.pts, lock.w, lock.d, lock.sides, lock.outs
      );
      const mesh = new THREE.Mesh(geo, mats.hair);
      mesh.castShadow = castMainShadow;
      hairGroup.add(mesh);
    }

    for (let i = 0; i < 6; i++) {
      const t = (i / 5) * 2 - 1;
      const xRoot = t * 0.072;
      const zRoot = -0.090 + Math.abs(t) * 0.036;
      const wave = Math.sin(i * 1.6) * 0.012;
      const lenTrim = Math.abs(t) * 0.060;
      const geo = createVolumetricLockGeometry(
        THREE,
        [
          new THREE.Vector3(xRoot, 0.064, zRoot + 0.018),
          new THREE.Vector3(xRoot * 1.30, -0.038, zRoot - 0.008),
          new THREE.Vector3(xRoot * 1.56 + wave, -0.185, zRoot - 0.032),
          new THREE.Vector3(xRoot * 1.66 - wave, -0.345 + lenTrim * 0.5, zRoot - 0.036),
          new THREE.Vector3(xRoot * 1.48 + wave, -0.495 + lenTrim, zRoot - 0.022),
          new THREE.Vector3(xRoot * 1.36, -0.560 + lenTrim, zRoot - 0.012)
        ],
        [0.044, 0.092, 0.112, 0.106, 0.072, 0.026],
        [0.012, 0.020, 0.024, 0.022, 0.014, 0.006],
        [
          new THREE.Vector3(1, 0, t * 0.28),
          new THREE.Vector3(1, 0, t * 0.28),
          new THREE.Vector3(1, 0, t * 0.22),
          new THREE.Vector3(1, 0, t * 0.16),
          new THREE.Vector3(1, 0, t * 0.12),
          new THREE.Vector3(1, 0, t * 0.10)
        ],
        [
          new THREE.Vector3(t * 0.35, 0.12, -0.92),
          new THREE.Vector3(t * 0.32, 0.04, -0.94),
          new THREE.Vector3(t * 0.25, 0.0, -0.96),
          new THREE.Vector3(t * 0.18, 0.0, -0.98),
          new THREE.Vector3(t * 0.12, 0.0, -0.99),
          new THREE.Vector3(t * 0.08, 0.0, -0.99)
        ]
      );
      const mesh = new THREE.Mesh(geo, mats.hair);
      mesh.castShadow = castMainShadow;
      hairGroup.add(mesh);
    }

    function buildArm(side) {
      const isRightArm = side === -1;
      const upperLen = 0.248;
      const foreLen = 0.238;

      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.146, 1.326, 0.002);

      const shoulderCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.049, 7, 5).toNonIndexed(),
        mats.oliveFlat
      );
      shoulderCap.scale.set(0.95, 0.96, 0.92);
      shoulderCap.castShadow = castMainShadow;
      shoulder.add(shoulderCap);

      const sleeveGeo = new THREE.CylinderGeometry(0.047, 0.054, 0.150, 7).toNonIndexed();
      sleeveGeo.computeVertexNormals();
      const sleeve = new THREE.Mesh(sleeveGeo, mats.oliveFlat);
      sleeve.position.set(0, -0.075, 0);
      sleeve.castShadow = castMainShadow;
      shoulder.add(sleeve);

      const cuffGeo = new THREE.CylinderGeometry(0.053, 0.055, 0.020, 7).toNonIndexed();
      cuffGeo.computeVertexNormals();
      const cuff = new THREE.Mesh(cuffGeo, mats.yellowTrim);
      cuff.position.set(0, -0.146, 0);
      shoulder.add(cuff);

      const upperArmGeo = new THREE.CylinderGeometry(0.038, 0.032, upperLen - 0.095, 7).toNonIndexed();
      upperArmGeo.computeVertexNormals();
      const upperArm = new THREE.Mesh(upperArmGeo, mats.skin);
      upperArm.position.set(0, -0.178, 0);
      upperArm.castShadow = castMainShadow;
      shoulder.add(upperArm);

      const elbow = new THREE.Group();
      elbow.position.set(0, -upperLen, 0);
      shoulder.add(elbow);

      const elbowJoint = new THREE.Mesh(
        new THREE.SphereGeometry(0.031, 6, 5).toNonIndexed(),
        isRightArm ? mats.tattooArm : mats.skin
      );
      elbow.add(elbowJoint);

      const forearmGeo = new THREE.CylinderGeometry(0.032, 0.023, foreLen, 7).toNonIndexed();
      forearmGeo.computeVertexNormals();
      const forearm = new THREE.Mesh(forearmGeo, isRightArm ? mats.tattooArm : mats.skin);
      forearm.position.set(0, -foreLen * 0.5, 0);
      forearm.castShadow = castMainShadow;
      elbow.add(forearm);

      if (isRightArm) {
        const braceletGroup = new THREE.Group();
        braceletGroup.position.set(0, -foreLen + 0.032, 0);
        for (const tilt of [0.14, -0.14]) {
          const ringGeo = new THREE.TorusGeometry(0.0255, 0.0050, 5, 12).toNonIndexed();
          ringGeo.computeVertexNormals();
          const ring = new THREE.Mesh(ringGeo, mats.bracelet);
          ring.rotation.x = Math.PI / 2 + tilt;
          braceletGroup.add(ring);
        }
        elbow.add(braceletGroup);
      }

      const hand = createSculptedHand(THREE, mats, side, castMainShadow);
      hand.position.set(0, -foreLen + 0.008, 0);
      elbow.add(hand);

      return { shoulder, elbow, hand, upperLen, foreLen };
    }

    const rightArm = buildArm(-1);
    const leftArm = buildArm(1);
    upperBodyContent.add(rightArm.shoulder);
    upperBodyContent.add(leftArm.shoulder);

    function buildLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.080, 0.785, 0);

      const thigh = new THREE.Mesh(createThighGeometry(THREE), mats.pants);
      thigh.castShadow = castMainShadow;
      thigh.receiveShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.390, 0);
      hip.add(knee);

      const kneeCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.050, 7, 5).toNonIndexed(),
        mats.pants
      );
      knee.add(kneeCap);

      const shin = new THREE.Mesh(createShinGeometry(THREE), mats.pants);
      shin.castShadow = castMainShadow;
      shin.receiveShadow = true;
      knee.add(shin);

      const shoe = createSneaker(THREE, mats, castMainShadow);
      shoe.position.set(0, -0.395, 0);
      knee.add(shoe);

      return { hip, knee, shoe };
    }

    const rightLeg = buildLeg(-1);
    const leftLeg = buildLeg(1);
    bodyPivot.add(rightLeg.hip);
    bodyPivot.add(leftLeg.hip);

    function applyReferenceArmPose() {
      const shoulderWorld = rightArm.shoulder.position.clone();
      const elbowTarget = new THREE.Vector3(-0.352, 1.242, 0.052);
      const wristTarget = new THREE.Vector3(-0.180, 1.448, 0.032);

      const upperDir = new THREE.Vector3().subVectors(elbowTarget, shoulderWorld);
      aimLocalMinusY(THREE, rightArm.shoulder, upperDir);

      const foreWorldDir = new THREE.Vector3().subVectors(wristTarget, elbowTarget).normalize();
      const invShoulderQ = rightArm.shoulder.quaternion.clone().invert();
      const foreLocalDir = foreWorldDir.applyQuaternion(invShoulderQ);
      aimLocalMinusY(THREE, rightArm.elbow, foreLocalDir);

      rightArm.hand.rotation.set(-0.2, 0.15, -0.38);
    }

    function applyBasePose() {
      if (pose === 'reference') {
        applyReferenceArmPose();
        leftArm.shoulder.rotation.set(0.05, 0.0, 0.19);
        leftArm.elbow.rotation.set(-0.18, 0.0, 0.06);
        headGroup.rotation.set(-0.04, 0.08, -0.05);
        rightLeg.hip.rotation.set(-0.02, -0.06, -0.025);
        leftLeg.hip.rotation.set(0.02, 0.06, 0.025);
      } else {
        rightArm.shoulder.rotation.set(0.04, 0, -0.18);
        rightArm.elbow.rotation.set(-0.14, 0, -0.04);
        leftArm.shoulder.rotation.set(0.04, 0, 0.18);
        leftArm.elbow.rotation.set(-0.14, 0, 0.04);
        rightLeg.hip.rotation.z = -0.02;
        leftLeg.hip.rotation.z = 0.02;
      }
    }

    applyBasePose();

    let walkPhase = 0;

    function update(dt, anim = {}) {
      if (pose === 'reference') {
        return;
      }

      const {
        isMoving = false,
        moveSpeed = 0,
        isGrounded = true,
        crouch = 0,
        headPitch = 0
      } = anim;

      const c = THREE.MathUtils.clamp(crouch, 0, 1);

      if (isMoving && isGrounded) {
        walkPhase += dt * (moveSpeed * 2.35);
      } else {
        walkPhase *= Math.max(0, 1 - dt * 8);
      }

      const stride = isMoving && isGrounded ? Math.min(1, moveSpeed / 3.2) : 0;
      const swing = Math.sin(walkPhase) * 0.40 * stride * (1 - c * 0.35);

      const thighCrouchAngle = -0.82 * c;
      const kneeCrouchAngle = 1.56 * c;
      const shinWorldAngle = thighCrouchAngle + kneeCrouchAngle;
      const crouchHipDrop =
        (0.390 + 0.395) -
        (0.390 * Math.cos(thighCrouchAngle) + 0.395 * Math.cos(shinWorldAngle));

      const torsoLean = 0.34 * c;
      upperBody.rotation.x = torsoLean;

      if (!isGrounded) {
        rightLeg.hip.rotation.x = -0.28 + thighCrouchAngle * 0.4;
        rightLeg.knee.rotation.x = 0.45 + kneeCrouchAngle * 0.4;
        leftLeg.hip.rotation.x = 0.14 + thighCrouchAngle * 0.4;
        leftLeg.knee.rotation.x = 0.25 + kneeCrouchAngle * 0.4;
        rightLeg.shoe.rotation.x = 0;
        leftLeg.shoe.rotation.x = 0;
        rightArm.shoulder.rotation.x = -0.35;
        leftArm.shoulder.rotation.x = -0.22;
      } else {
        rightLeg.hip.rotation.x = swing + thighCrouchAngle;
        leftLeg.hip.rotation.x = -swing + thighCrouchAngle;

        rightLeg.knee.rotation.x = Math.max(0, -Math.sin(walkPhase + 0.5)) * 0.45 * stride + kneeCrouchAngle;
        leftLeg.knee.rotation.x = Math.max(0, Math.sin(walkPhase + 0.5)) * 0.45 * stride + kneeCrouchAngle;

        // Keep shoes flat on the floor while crouched
        rightLeg.shoe.rotation.x = -shinWorldAngle;
        leftLeg.shoe.rotation.x = -shinWorldAngle;

        rightArm.shoulder.rotation.x = 0.04 - swing * 0.60 - torsoLean * 0.85;
        leftArm.shoulder.rotation.x = 0.04 + swing * 0.60 - torsoLean * 0.85;
      }

      const walkBob = isMoving && isGrounded ? Math.abs(Math.sin(walkPhase)) * 0.022 * stride : 0;
      bodyPivot.position.y = walkBob - crouchHipDrop;

      // Counter-rotate head against torso lean so player looks forward in the mirror
      headGroup.rotation.x = -headPitch - torsoLean;
    }

    root.userData = {
      isPlayer,
      headGroup,
      hairGroup,
      update
    };

    return root;
  };
})();

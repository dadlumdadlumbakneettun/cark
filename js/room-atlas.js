function buildAtlasRoom() {
    const cx = 0, cz = -100;
    const roomW = 6.4, roomD = 6.4, roomH = 3.8;

    function prepTex(canvas, rx = 1, ry = 1) {
        const tex = new THREE.CanvasTexture(canvas);
        if (rx !== 1 || ry !== 1) {
            tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(rx, ry);
        }
        tex.anisotropy = 4;
        return tex;
    }

    function makeOakParquetTextures() {
        const S = 1024;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const cRgh = document.createElement('canvas'); cRgh.width = S; cRgh.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');
        const ctxR = cRgh.getContext('2d');

        ctxC.fillStyle = '#1b110a'; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#101010'; ctxB.fillRect(0, 0, S, S);
        ctxR.fillStyle = '#f2f2f2'; ctxR.fillRect(0, 0, S, S);

        const plankW = 256, plankH = 64;
        const oakPal = [
            [116, 79, 50], [104, 69, 43], [126, 87, 56],
            [95, 62, 38], [112, 75, 47], [120, 82, 52]
        ];

        for (let row = 0; row < S / plankH; row++) {
            const y = row * plankH;
            const offset = ((row * 97) % plankW);
            for (let x = -plankW; x < S; x += plankW) {
                const px = x + offset;
                const col = oakPal[(row * 7 + Math.abs(Math.floor(x / plankW)) * 3) % oakPal.length];
                const jit = (Math.random() - 0.5) * 10;
                const r = Math.min(255, Math.max(0, col[0] + jit));
                const g = Math.min(255, Math.max(0, col[1] + jit));
                const b = Math.min(255, Math.max(0, col[2] + jit));

                ctxC.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
                ctxC.fillRect(px + 2, y + 2, plankW - 4, plankH - 4);

                ctxB.fillStyle = 'rgb(205,205,205)';
                ctxB.fillRect(px + 2, y + 2, plankW - 4, plankH - 4);

                const roughBase = 95 + Math.floor(Math.random() * 35);
                ctxR.fillStyle = `rgb(${roughBase},${roughBase},${roughBase})`;
                ctxR.fillRect(px + 2, y + 2, plankW - 4, plankH - 4);

                const grainCount = 12;
                for (let l = 0; l < grainCount; l++) {
                    const ly = y + 5 + (l / grainCount) * (plankH - 10) + (Math.random() - 0.5) * 3;
                    const dark = Math.random() > 0.35;
                    ctxC.strokeStyle = dark ? `rgba(35, 18, 8, ${0.12 + Math.random() * 0.16})` : `rgba(205, 165, 120, ${0.06 + Math.random() * 0.08})`;
                    ctxC.lineWidth = 1 + Math.random() * 1.4;
                    ctxC.beginPath();
                    ctxC.moveTo(px + 3, ly);
                    const wave = (Math.random() - 0.5) * 7;
                    ctxC.bezierCurveTo(px + plankW * 0.33, ly + wave, px + plankW * 0.66, ly - wave, px + plankW - 3, ly);
                    ctxC.stroke();

                    ctxB.strokeStyle = dark ? 'rgba(90,90,90,0.35)' : 'rgba(240,240,240,0.25)';
                    ctxB.lineWidth = 1;
                    ctxB.stroke();
                }

                if (Math.random() > 0.72) {
                    const kx = px + 30 + Math.random() * (plankW - 60);
                    const ky = y + 14 + Math.random() * (plankH - 28);
                    const kr = 4 + Math.random() * 5;
                    const kGrad = ctxC.createRadialGradient(kx, ky, 1, kx, ky, kr * 2);
                    kGrad.addColorStop(0, 'rgba(30,15,5,0.65)');
                    kGrad.addColorStop(0.5, 'rgba(65,38,18,0.25)');
                    kGrad.addColorStop(1, 'rgba(0,0,0,0)');
                    ctxC.fillStyle = kGrad;
                    ctxC.beginPath(); ctxC.ellipse(kx, ky, kr * 2, kr, 0, 0, Math.PI * 2); ctxC.fill();
                }

                ctxC.fillStyle = 'rgba(255,235,205,0.06)';
                ctxC.fillRect(px + 2, y + 2, plankW - 4, 2);
            }
        }

        return {
            map: prepTex(cCol, 3.2, 3.2),
            bumpMap: prepTex(cBmp, 3.2, 3.2),
            roughnessMap: prepTex(cRgh, 3.2, 3.2)
        };
    }

    function makePlasterWallTextures(hexColor = '#dfd3b9') {
        const S = 512;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');

        ctxC.fillStyle = hexColor; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#808080'; ctxB.fillRect(0, 0, S, S);

        for (let i = 0; i < 90; i++) {
            const x = Math.random() * S, y = Math.random() * S, rad = 20 + Math.random() * 55;
            const gC = ctxC.createRadialGradient(x, y, 2, x, y, rad);
            const light = Math.random() > 0.5;
            gC.addColorStop(0, light ? 'rgba(255,250,240,0.035)' : 'rgba(60,45,25,0.035)');
            gC.addColorStop(1, 'rgba(0,0,0,0)');
            ctxC.fillStyle = gC; ctxC.beginPath(); ctxC.arc(x, y, rad, 0, Math.PI * 2); ctxC.fill();

            const gB = ctxB.createRadialGradient(x, y, 2, x, y, rad * 0.7);
            gB.addColorStop(0, light ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)');
            gB.addColorStop(1, 'rgba(128,128,128,0)');
            ctxB.fillStyle = gB; ctxB.beginPath(); ctxB.arc(x, y, rad * 0.7, 0, Math.PI * 2); ctxB.fill();
        }

        const imgC = ctxC.getImageData(0, 0, S, S);
        const imgB = ctxB.getImageData(0, 0, S, S);
        for (let i = 0; i < imgC.data.length; i += 4) {
            const n = (Math.random() - 0.5) * 9;
            imgC.data[i]   = Math.min(255, Math.max(0, imgC.data[i] + n));
            imgC.data[i+1] = Math.min(255, Math.max(0, imgC.data[i+1] + n));
            imgC.data[i+2] = Math.min(255, Math.max(0, imgC.data[i+2] + n));

            const nb = 128 + (Math.random() - 0.5) * 32;
            imgB.data[i] = imgB.data[i+1] = imgB.data[i+2] = nb;
        }
        ctxC.putImageData(imgC, 0, 0);
        ctxB.putImageData(imgB, 0, 0);

        const ao = ctxC.createLinearGradient(0, 0, 0, S);
        ao.addColorStop(0, 'rgba(25,18,10,0.14)');
        ao.addColorStop(0.12, 'rgba(0,0,0,0)');
        ao.addColorStop(0.88, 'rgba(0,0,0,0)');
        ao.addColorStop(1, 'rgba(25,18,10,0.18)');
        ctxC.fillStyle = ao; ctxC.fillRect(0, 0, S, S);

        const texC = new THREE.CanvasTexture(cCol);
        texC.wrapS = THREE.RepeatWrapping; texC.wrapT = THREE.ClampToEdgeWrapping;
        texC.repeat.set(2, 1); texC.anisotropy = 4;

        const texB = prepTex(cBmp, 4, 2);
        return { map: texC, bumpMap: texB };
    }

    function makeRugTextures() {
        const S = 1024;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');

        ctxC.fillStyle = '#e4ddd0'; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#909090'; ctxB.fillRect(0, 0, S, S);

        for (let y = 0; y < S; y += 6) {
            ctxC.fillStyle = (y % 12 === 0) ? 'rgba(130,115,95,0.12)' : 'rgba(255,250,240,0.14)';
            ctxC.fillRect(0, y, S, 3);
            ctxB.fillStyle = (y % 12 === 0) ? '#686868' : '#b8b8b8';
            ctxB.fillRect(0, y, S, 3);
        }
        for (let x = 0; x < S; x += 6) {
            ctxC.fillStyle = 'rgba(100,85,70,0.08)';
            ctxC.fillRect(x, 0, 2, S);
            ctxB.fillStyle = 'rgba(200,200,200,0.3)';
            ctxB.fillRect(x, 0, 2, S);
        }

        ctxC.strokeStyle = '#3b3733';
        ctxC.lineWidth = 10;
        ctxC.strokeRect(48, 48, S - 96, S - 96);
        ctxC.lineWidth = 4;
        ctxC.strokeStyle = '#8d755b';
        ctxC.strokeRect(72, 72, S - 144, S - 144);

        ctxB.strokeStyle = '#ececec';
        ctxB.lineWidth = 12;
        ctxB.strokeRect(48, 48, S - 96, S - 96);

        const cols = 3, rows = 4;
        const cellW = (S - 180) / cols, cellH = (S - 180) / rows;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const cxD = 90 + c * cellW + cellW / 2;
                const cyD = 90 + r * cellH + cellH / 2;
                ctxC.strokeStyle = '#433e3a';
                ctxC.lineWidth = 7;
                ctxC.beginPath();
                ctxC.moveTo(cxD, cyD - cellH * 0.42);
                ctxC.lineTo(cxD + cellW * 0.42, cyD);
                ctxC.lineTo(cxD, cyD + cellH * 0.42);
                ctxC.lineTo(cxD - cellW * 0.42, cyD);
                ctxC.closePath();
                ctxC.stroke();

                ctxC.fillStyle = 'rgba(176, 134, 86, 0.22)';
                ctxC.fill();

                ctxB.strokeStyle = '#ffffff';
                ctxB.lineWidth = 9;
                ctxB.stroke();
            }
        }

        const g = ctxC.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S * 0.72);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(30,22,15,0.18)');
        ctxC.fillStyle = g; ctxC.fillRect(0, 0, S, S);

        return { map: prepTex(cCol, 1, 1), bumpMap: prepTex(cBmp, 1, 1) };
    }

    function makeWhiteTuftedHeadboardTextures() {
        const S = 512;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');

        ctxC.fillStyle = '#f5f4f0'; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#c8c8c8'; ctxB.fillRect(0, 0, S, S);

        const imgC = ctxC.getImageData(0, 0, S, S);
        for (let i = 0; i < imgC.data.length; i += 4) {
            const v = (Math.random() - 0.5) * 6;
            imgC.data[i]   = Math.min(255, Math.max(0, imgC.data[i] + v));
            imgC.data[i+1] = Math.min(255, Math.max(0, imgC.data[i+1] + v));
            imgC.data[i+2] = Math.min(255, Math.max(0, imgC.data[i+2] + v));
        }
        ctxC.putImageData(imgC, 0, 0);

        const step = 128;
        ctxC.strokeStyle = 'rgba(180, 175, 168, 0.55)';
        ctxC.lineWidth = 3.5;
        ctxB.strokeStyle = '#383838';
        ctxB.lineWidth = 6;

        for (let i = -S; i < S * 2; i += step) {
            ctxC.beginPath(); ctxC.moveTo(i, 0); ctxC.lineTo(i + S, S); ctxC.stroke();
            ctxC.beginPath(); ctxC.moveTo(i + S, 0); ctxC.lineTo(i, S); ctxC.stroke();
            ctxB.beginPath(); ctxB.moveTo(i, 0); ctxB.lineTo(i + S, S); ctxB.stroke();
            ctxB.beginPath(); ctxB.moveTo(i + S, 0); ctxB.lineTo(i, S); ctxB.stroke();
        }

        for (let y = step / 2; y < S; y += step) {
            for (let x = step / 2; x < S; x += step) {
                const dg = ctxC.createRadialGradient(x, y, 2, x, y, 22);
                dg.addColorStop(0, 'rgba(155,150,145,0.75)');
                dg.addColorStop(0.5, 'rgba(195,190,185,0.35)');
                dg.addColorStop(1, 'rgba(245,244,240,0)');
                ctxC.fillStyle = dg; ctxC.beginPath(); ctxC.arc(x, y, 22, 0, Math.PI * 2); ctxC.fill();

                ctxC.fillStyle = '#ffffff';
                ctxC.beginPath(); ctxC.arc(x, y, 7, 0, Math.PI * 2); ctxC.fill();
                ctxC.strokeStyle = 'rgba(180,175,170,0.6)';
                ctxC.lineWidth = 1.5;
                ctxC.stroke();

                const bg = ctxB.createRadialGradient(x, y, 2, x, y, 22);
                bg.addColorStop(0, '#080808');
                bg.addColorStop(1, 'rgba(200,200,200,0)');
                ctxB.fillStyle = bg; ctxB.beginPath(); ctxB.arc(x, y, 22, 0, Math.PI * 2); ctxB.fill();
            }
        }

        return { map: prepTex(cCol, 2, 1.5), bumpMap: prepTex(cBmp, 2, 1.5) };
    }

    function makePinkSpottedBedTextures() {
        const S = 1024;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');

        ctxC.fillStyle = '#f2a4be'; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#b0b0b0'; ctxB.fillRect(0, 0, S, S);

        ctxC.strokeStyle = 'rgba(255,255,255,0.08)';
        ctxC.lineWidth = 1;
        for (let i = 0; i < S; i += 4) {
            ctxC.beginPath(); ctxC.moveTo(0, i); ctxC.lineTo(S, i); ctxC.stroke();
            ctxC.beginPath(); ctxC.moveTo(i, 0); ctxC.lineTo(i, S); ctxC.stroke();
            ctxB.fillStyle = (i % 8 === 0) ? 'rgba(255,255,255,0.12)' : 'rgba(60,60,60,0.12)';
            ctxB.fillRect(0, i, S, 2);
        }

        for (let k = 0; k < 22; k++) {
            const x1 = Math.random() * S, y1 = Math.random() * S;
            const len = 140 + Math.random() * 240;
            const ang = (Math.random() - 0.5) * 0.8;
            const x2 = x1 + Math.cos(ang) * len, y2 = y1 + Math.sin(ang) * len;
            const lg = ctxC.createLinearGradient(x1, y1, x1 - Math.sin(ang) * 28, y1 + Math.cos(ang) * 28);
            lg.addColorStop(0, 'rgba(0,0,0,0)');
            lg.addColorStop(0.5, 'rgba(170, 80, 110, 0.10)');
            lg.addColorStop(1, 'rgba(0,0,0,0)');
            ctxC.strokeStyle = lg; ctxC.lineWidth = 24;
            ctxC.beginPath(); ctxC.moveTo(x1, y1); ctxC.lineTo(x2, y2); ctxC.stroke();

            ctxB.strokeStyle = 'rgba(70,70,70,0.22)'; ctxB.lineWidth = 18;
            ctxB.beginPath(); ctxB.moveTo(x1, y1); ctxB.lineTo(x2, y2); ctxB.stroke();
        }

        const qStep = 256;
        ctxC.setLineDash([8, 6]);
        ctxC.strokeStyle = 'rgba(185, 105, 130, 0.35)';
        ctxC.lineWidth = 2;
        ctxB.strokeStyle = '#555555';
        ctxB.lineWidth = 4;
        for (let p = 0; p <= S; p += qStep) {
            ctxC.beginPath(); ctxC.moveTo(p, 0); ctxC.lineTo(p, S); ctxC.stroke();
            ctxC.beginPath(); ctxC.moveTo(0, p); ctxC.lineTo(S, p); ctxC.stroke();
            ctxB.beginPath(); ctxB.moveTo(p, 0); ctxB.lineTo(p, S); ctxB.stroke();
            ctxB.beginPath(); ctxB.moveTo(0, p); ctxB.lineTo(S, p); ctxB.stroke();
        }
        ctxC.setLineDash([]);

        for (let y = 20; y < S; y += 38) {
            for (let x = 20; x < S; x += 38) {
                const jX = (Math.random() - 0.5) * 9;
                const jY = (Math.random() - 0.5) * 9;
                const rad = 4.4 + Math.random() * 2.8;
                ctxC.fillStyle = Math.random() > 0.25 ? 'rgba(255, 255, 255, 0.94)' : 'rgba(255, 245, 248, 0.85)';
                ctxC.beginPath(); ctxC.arc(x + jX, y + jY, rad, 0, Math.PI * 2); ctxC.fill();
            }
        }

        return { map: prepTex(cCol, 2, 2), bumpMap: prepTex(cBmp, 2, 2) };
    }

    function makeKnitBlanketTextures() {
        const S = 512;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');

        ctxC.fillStyle = '#f2edf0'; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#707070'; ctxB.fillRect(0, 0, S, S);

        for (let y = 0; y < S; y += 16) {
            for (let x = 0; x < S; x += 16) {
                ctxC.strokeStyle = 'rgba(180,165,172,0.35)';
                ctxC.lineWidth = 3;
                ctxC.beginPath(); ctxC.moveTo(x, y); ctxC.lineTo(x + 8, y + 12); ctxC.lineTo(x + 16, y); ctxC.stroke();

                ctxB.strokeStyle = '#e5e5e5';
                ctxB.lineWidth = 4;
                ctxB.beginPath(); ctxB.moveTo(x, y); ctxB.lineTo(x + 8, y + 12); ctxB.lineTo(x + 16, y); ctxB.stroke();
            }
        }
        return { map: prepTex(cCol, 3, 2), bumpMap: prepTex(cBmp, 3, 2) };
    }

    function makeLacquerTexture(baseHex = '#f7f7f7') {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex; ctx.fillRect(0, 0, S, S);

        const img = ctx.getImageData(0, 0, S, S);
        for (let i = 0; i < img.data.length; i += 4) {
            const n = (Math.random() - 0.5) * 4;
            img.data[i] += n; img.data[i+1] += n; img.data[i+2] += n;
        }
        ctx.putImageData(img, 0, 0);

        ctx.strokeStyle = 'rgba(0,0,0,0.06)';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, S - 4, S - 4);
        return prepTex(c, 1, 1);
    }

    function makeMarbleTexture() {
        const S = 512;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#f2f1ed'; ctx.fillRect(0, 0, S, S);

        for (let v = 0; v < 18; v++) {
            ctx.strokeStyle = `rgba(135, 138, 145, ${0.08 + Math.random() * 0.14})`;
            ctx.lineWidth = 1 + Math.random() * 4;
            ctx.beginPath();
            let x = Math.random() * S, y = 0;
            ctx.moveTo(x, y);
            while (y < S) {
                y += 18 + Math.random() * 20;
                x += (Math.random() - 0.45) * 35;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        return prepTex(c, 1, 1);
    }

    function makeWalnutTextures() {
        const S = 512;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');

        ctxC.fillStyle = '#4a2c18'; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#999999'; ctxB.fillRect(0, 0, S, S);

        for (let y = 0; y < S; y += 3) {
            ctxC.strokeStyle = `rgba(25, 12, 4, ${0.12 + Math.random() * 0.22})`;
            ctxC.lineWidth = 1 + Math.random() * 1.5;
            ctxC.beginPath(); ctxC.moveTo(0, y);
            for (let x = 0; x <= S; x += 32) {
                ctxC.lineTo(x, y + Math.sin(x * 0.02 + y * 0.03) * 6);
            }
            ctxC.stroke();
            ctxB.strokeStyle = 'rgba(50,50,50,0.4)'; ctxB.stroke();
        }
        return { map: prepTex(cCol, 1, 1), bumpMap: prepTex(cBmp, 1, 1) };
    }

    function makeNightWindowTexture() {
        const W = 1024, H = 768;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d');

        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#070c1c');
        sky.addColorStop(0.5, '#122244');
        sky.addColorStop(0.85, '#1e365c');
        sky.addColorStop(1, '#29456b');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

        for (let s = 0; s < 140; s++) {
            const sx = Math.random() * W, sy = Math.random() * (H * 0.65);
            const sr = 0.6 + Math.random() * 1.6;
            ctx.fillStyle = `rgba(235, 245, 255, ${0.3 + Math.random() * 0.7})`;
            ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        }

        const mx = W * 0.74, my = H * 0.26;
        const mGlow = ctx.createRadialGradient(mx, my, 18, mx, my, 160);
        mGlow.addColorStop(0, 'rgba(210, 230, 255, 0.55)');
        mGlow.addColorStop(0.4, 'rgba(130, 175, 235, 0.16)');
        mGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = mGlow; ctx.beginPath(); ctx.arc(mx, my, 160, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#eef4ff';
        ctx.beginPath(); ctx.arc(mx, my, 36, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(180,195,220,0.35)';
        ctx.beginPath(); ctx.arc(mx - 10, my - 8, 8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(mx + 12, my + 10, 11, 0, Math.PI * 2); ctx.fill();

        let bx = 0;
        while (bx < W) {
            const bw = 48 + Math.random() * 68;
            const bh = 120 + Math.random() * 210;
            const by = H - bh;
            ctx.fillStyle = '#0a101d';
            ctx.fillRect(bx, by, bw + 2, bh);

            for (let wy = by + 18; wy < H - 30; wy += 24) {
                for (let wx = bx + 10; wx < bx + bw - 12; wx += 18) {
                    if (Math.random() > 0.68) {
                        ctx.fillStyle = Math.random() > 0.3 ? 'rgba(255, 210, 120, 0.75)' : 'rgba(150, 215, 255, 0.55)';
                        ctx.fillRect(wx, wy, 8, 12);
                    }
                }
            }
            bx += bw;
        }

        ctx.fillStyle = '#04070e';
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let tx = 0; tx <= W; tx += 35) {
            const ty = H - 70 - Math.sin(tx * 0.025) * 35 - Math.random() * 25;
            ctx.lineTo(tx, ty);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        return prepTex(c, 1, 1);
    }

    function makeMirrorGlassTexture(isWardrobe = false) {
        const W = 512, H = 512;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, isWardrobe ? '#7f8c9a' : '#6d8aa6');
        grad.addColorStop(0.3, isWardrobe ? '#b5c2cf' : '#9bb8d4');
        grad.addColorStop(0.55, isWardrobe ? '#6e7a86' : '#5e7891');
        grad.addColorStop(0.8, isWardrobe ? '#9da9b5' : '#89a7c2');
        grad.addColorStop(1, isWardrobe ? '#626d78' : '#516982');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.translate(W * 0.5, H * 0.5);
        ctx.rotate(-0.65);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fillRect(-W, -90, W * 2, 42);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
        ctx.fillRect(-W, -25, W * 2, 18);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(-W, 80, W * 2, 55);
        ctx.restore();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, W - 8, H - 8);

        return prepTex(c, 1, 1);
    }

    function makeLinenTexture(hexCol = '#f2ede2') {
        const S = 256;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');

        ctxC.fillStyle = hexCol; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#999999'; ctxB.fillRect(0, 0, S, S);

        for (let i = 0; i < S; i += 3) {
            ctxC.fillStyle = 'rgba(0,0,0,0.035)';
            ctxC.fillRect(0, i, S, 1);
            ctxC.fillRect(i, 0, 1, S);
            ctxB.fillStyle = (i % 6 === 0) ? '#c8c8c8' : '#707070';
            ctxB.fillRect(0, i, S, 1);
            ctxB.fillRect(i, 0, 1, S);
        }
        return { map: prepTex(cCol, 2, 2), bumpMap: prepTex(cBmp, 2, 2) };
    }

    function makeRopeTextures() {
        const S = 256;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');

        ctxC.fillStyle = '#f2ece0'; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#808080'; ctxB.fillRect(0, 0, S, S);

        for (let i = -S; i < S * 2; i += 14) {
            ctxC.strokeStyle = 'rgba(130, 110, 80, 0.25)';
            ctxC.lineWidth = 4;
            ctxC.beginPath(); ctxC.moveTo(i, 0); ctxC.lineTo(i + S, S); ctxC.stroke();
            ctxB.strokeStyle = '#ffffff';
            ctxB.lineWidth = 5;
            ctxB.beginPath(); ctxB.moveTo(i, 0); ctxB.lineTo(i + S, S); ctxB.stroke();
        }
        return { map: prepTex(cCol, 2, 4), bumpMap: prepTex(cBmp, 2, 4) };
    }

    function makeTabletScreenTexture() {
        const W = 512, H = 340;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d');

        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#0a1426');
        bg.addColorStop(0.5, '#132a4a');
        bg.addColorStop(1, '#0c233a');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = 'rgba(0, 229, 255, 0.14)';
        ctx.beginPath(); ctx.arc(W * 0.8, H * 0.2, 160, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(160, 80, 255, 0.12)';
        ctx.beginPath(); ctx.arc(W * 0.2, H * 0.85, 130, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, 28);
        ctx.fillStyle = '#e0f7fa'; ctx.font = 'bold 14px monospace';
        ctx.fillText('23:42', 14, 19);
        ctx.textAlign = 'right'; ctx.fillText('Wi-Fi  84%', W - 14, 19); ctx.textAlign = 'left';

        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ATLAS TAB OS', W / 2, 92);
        ctx.fillStyle = '#00e5ff'; ctx.font = '14px sans-serif';
        ctx.fillText('Oyun Arşivi & Çark Kontrolü', W / 2, 118);

        const icons = [
            { col: '#b71c1c', lbl: 'KORKU' },
            { col: '#c2185b', lbl: 'CHILL' },
            { col: '#f57f17', lbl: 'FİLTRE' },
            { col: '#00838f', lbl: 'AYAR' }
        ];
        icons.forEach((ic, i) => {
            const ix = 76 + i * 96, iy = 165;
            ctx.fillStyle = ic.col;
            ctx.fillRect(ix, iy, 68, 68);
            ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
            ctx.strokeRect(ix, iy, 68, 68);
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px sans-serif';
            ctx.fillText(ic.lbl, ix + 34, iy + 86);
        });

        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(106, H - 46, W - 212, 32);
        return prepTex(c, 1, 1);
    }

    function makeMonitorTexture(mode) {
        const isPortrait = (mode === 'chat');
        const W = isPortrait ? 512 : 1024;
        const H = isPortrait ? 1024 : 576;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d');

        if (mode === 'chat') {
            ctx.fillStyle = '#0e0e12'; ctx.fillRect(0, 0, W, H);

            ctx.fillStyle = '#18181f'; ctx.fillRect(0, 0, W, 64);
            ctx.strokeStyle = '#2d2d39'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(W, 64); ctx.stroke();

            ctx.fillStyle = '#ff2a55';
            ctx.beginPath(); ctx.arc(28, 32, 8, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#efeff1'; ctx.font = 'bold 24px sans-serif';
            ctx.fillText('YAYIN SOHBETİ', 48, 40);

            const chatMessages = [
                { u: 'sakovata',      c: '#ff5555', m: 'Selamlar herkese iyi yayınlar!' },
                { u: '4zuzi',         c: '#00e5ff', m: 'Oda yenilenmiş çok iyi olmuş' },
                { u: 'MustafaaCann',  c: '#ffd700', m: 'Bugün hangi oyunu oynuyoruz?' },
                { u: 'Elmalicookie',  c: '#ff88cc', m: 'Çark çevirme zamanı geldi mi' },
                { u: 'Btw_Lamour',    c: '#a855f7', m: 'çiş çiş çiş' },
                { u: 'BuseeV2',       c: '#38bdf8', m: 'Korku oyunu gelsin artık ya' },
                { u: 'musirf',        c: '#4ade80', m: 'Atlas sesin net geliyor' },
                { u: 'Bahadirsss',    c: '#fb923c', m: 'GTA 6 çıkmadan bitirelim bunu' },
                { u: 'Muhamed1321',   c: '#facc15', m: 'Hayırlı yayınlar kral' },
                { u: 'Eldorinaa',     c: '#f472b6', m: 'Yatak örtüsü çok tatlıymışş' },
                { u: 'Btw_Lamour',    c: '#a855f7', m: 'çiş çiş' },
                { u: 'sakovata',      c: '#ff5555', m: 'Lamour yine başladı hahah' },
                { u: '4zuzi',         c: '#00e5ff', m: 'Kara tahtaya bişey çizsene' },
                { u: 'Elmalicookie',  c: '#ff88cc', m: 'Hadi çarka gidelim!!' },
                { u: 'Btw_Lamour',    c: '#a855f7', m: 'çiş çiş çiş çiş' }
            ];

            let yPos = 108;
            chatMessages.forEach(item => {
                ctx.fillStyle = item.c;
                ctx.fillRect(18, yPos - 15, 14, 14);

                ctx.font = 'bold 20px sans-serif';
                ctx.fillStyle = item.c;
                ctx.fillText(item.u + ':', 40, yPos);

                const nameW = ctx.measureText(item.u + ': ').width;
                ctx.font = '19px sans-serif';
                ctx.fillStyle = '#e4e4e7';
                const maxLineX = 40 + nameW;

                if (maxLineX + ctx.measureText(item.m).width > W - 18) {
                    const words = item.m.split(' ');
                    let line1 = '', line2 = '';
                    for (let w of words) {
                        if (maxLineX + ctx.measureText(line1 + w + ' ').width <= W - 18) {
                            line1 += w + ' ';
                        } else {
                            line2 += w + ' ';
                        }
                    }
                    ctx.fillText(line1.trim(), maxLineX, yPos);
                    if (line2.trim()) {
                        yPos += 26;
                        ctx.fillText(line2.trim(), 40, yPos);
                    }
                } else {
                    ctx.fillText(item.m, maxLineX, yPos);
                }
                yPos += 48;
            });

            ctx.fillStyle = '#18181f'; ctx.fillRect(0, H - 86, W, 86);
            ctx.fillStyle = '#24242e'; ctx.fillRect(18, H - 68, W - 36, 48);
            ctx.strokeStyle = '#3f3f4e'; ctx.lineWidth = 2; ctx.strokeRect(18, H - 68, W - 36, 48);
            ctx.fillStyle = '#8b8b9e'; ctx.font = '18px sans-serif';
            ctx.fillText('Bir mesaj gönder...', 34, H - 38);
        } else if (mode === 'gta6') {
            const bg = ctx.createLinearGradient(0, 0, W, H);
            bg.addColorStop(0, '#140826');
            bg.addColorStop(0.45, '#591852');
            bg.addColorStop(0.75, '#b8326a');
            bg.addColorStop(1, '#f0785a');
            ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

            const sunG = ctx.createLinearGradient(0, 90, 0, 420);
            sunG.addColorStop(0, '#ffe066');
            sunG.addColorStop(0.6, '#ff6b6b');
            sunG.addColorStop(1, '#c026d3');
            ctx.fillStyle = sunG;
            ctx.beginPath(); ctx.arc(W / 2, H * 0.48, 200, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#11061e';
            function drawPalm(px, py, scale, tilt) {
                ctx.save();
                ctx.translate(px, py);
                ctx.scale(scale, scale);
                ctx.beginPath();
                ctx.moveTo(-12, 0);
                ctx.quadraticCurveTo(tilt * 30, -140, tilt * 60 - 4, -260);
                ctx.lineTo(tilt * 60 + 8, -260);
                ctx.quadraticCurveTo(tilt * 30 + 14, -140, 12, 0);
                ctx.closePath();
                ctx.fill();

                const topX = tilt * 60, topY = -255;
                for (let a = 0; a < 6; a++) {
                    const ang = -Math.PI + (a / 5) * Math.PI * 1.4 - 0.2;
                    ctx.beginPath();
                    ctx.moveTo(topX, topY);
                    ctx.quadraticCurveTo(topX + Math.cos(ang) * 70, topY + Math.sin(ang) * 40 - 30, topX + Math.cos(ang) * 125, topY + Math.sin(ang) * 65 + 25);
                    ctx.quadraticCurveTo(topX + Math.cos(ang) * 60, topY + Math.sin(ang) * 20 - 5, topX, topY);
                    ctx.fill();
                }
                ctx.restore();
            }
            drawPalm(145, H, 1.0, 0.35);
            drawPalm(895, H, 1.1, -0.4);

            const viGrad = ctx.createLinearGradient(0, 140, 0, 440);
            viGrad.addColorStop(0, '#ff80bf');
            viGrad.addColorStop(0.5, '#ff4d94');
            viGrad.addColorStop(1, '#ffb366');

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = 'bold 280px serif';
            ctx.lineWidth = 14;
            ctx.strokeStyle = '#ffffff';
            ctx.strokeText('VI', W / 2, H * 0.50);
            ctx.fillStyle = viGrad;
            ctx.fillText('VI', W / 2, H * 0.50);

            ctx.font = 'bold 64px sans-serif';
            ctx.lineWidth = 12;
            ctx.strokeStyle = '#0a0514';
            ctx.strokeText('grand theft auto', W / 2, H * 0.49);
            ctx.fillStyle = '#ffffff';
            ctx.fillText('grand theft auto', W / 2, H * 0.49);
        } else {
            ctx.fillStyle = '#1a1b20'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#090b10'; ctx.fillRect(160, 28, 704, 340);
            ctx.strokeStyle = '#00ff88'; ctx.lineWidth = 3; ctx.strokeRect(160, 28, 704, 340);

            const pv = ctx.createLinearGradient(160, 28, 864, 368);
            pv.addColorStop(0, '#1e0824'); pv.addColorStop(1, '#092420');
            ctx.fillStyle = pv; ctx.fillRect(164, 32, 696, 332);
            ctx.fillStyle = '#ffd700'; ctx.font = 'bold 44px monospace'; ctx.textAlign = 'center';
            ctx.fillText('STREAM LIVE - OBS', 512, 195);
            ctx.fillStyle = '#ff3344'; ctx.beginPath(); ctx.arc(200, 62, 12, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('REC 01:42:18', 222, 69);

            ctx.fillStyle = '#23252c';
            ctx.fillRect(24, 390, 220, 165);
            ctx.fillRect(264, 390, 220, 165);
            ctx.fillRect(504, 390, 280, 165);
            ctx.fillRect(804, 390, 196, 165);

            ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 16px sans-serif';
            ctx.fillText('Sahneler', 38, 415);
            ctx.fillText('Kaynaklar', 278, 415);
            ctx.fillText('Ses Mikseri', 518, 415);
            ctx.fillText('Kontroller', 818, 415);

            const chs = ['Mikrofon', 'Masaüstü', 'Uyarılar'];
            chs.forEach((ch, idx) => {
                const yy = 445 + idx * 36;
                ctx.fillStyle = '#94a3b8'; ctx.font = '14px sans-serif'; ctx.fillText(ch, 518, yy);
                ctx.fillStyle = '#111'; ctx.fillRect(518, yy + 6, 240, 10);
                const wBar = 140 + (idx === 0 ? 55 : idx === 1 ? 20 : -40);
                const mGrad = ctx.createLinearGradient(518, 0, 758, 0);
                mGrad.addColorStop(0, '#00e676'); mGrad.addColorStop(0.7, '#ffea00'); mGrad.addColorStop(1, '#ff1744');
                ctx.fillStyle = mGrad; ctx.fillRect(518, yy + 6, wBar, 10);
            });

            ctx.fillStyle = '#cc2233'; ctx.fillRect(818, 435, 166, 36);
            ctx.fillStyle = '#2f323c'; ctx.fillRect(818, 482, 166, 36);
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px sans-serif';
            ctx.fillText('Yayını Durdur', 852, 458);
            ctx.fillText('Ayarlar', 874, 505);
        }
        return prepTex(c, 1, 1);
    }

    function makeWhiteKeyboardTextures() {
        const W = 512, H = 256;
        const cCol = document.createElement('canvas'); cCol.width = W; cCol.height = H;
        const cEms = document.createElement('canvas'); cEms.width = W; cEms.height = H;
        const ctxC = cCol.getContext('2d');
        const ctxE = cEms.getContext('2d');

        const rgb = ctxE.createLinearGradient(0, 0, W, 0);
        rgb.addColorStop(0, '#a8e6ff'); rgb.addColorStop(0.5, '#f0d6ff'); rgb.addColorStop(1, '#ffd6ec');
        ctxE.fillStyle = rgb; ctxE.fillRect(0, 0, W, H);

        ctxC.fillStyle = '#d4d6dc'; ctxC.fillRect(0, 0, W, H);

        const rows = 5, cols = 15;
        const pad = 10;
        const kw = (W - pad * 2) / cols, kh = (H - pad * 2) / rows;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (r === 4 && c >= 4 && c <= 9) {
                    if (c === 4) {
                        ctxC.fillStyle = '#ffffff';
                        ctxC.fillRect(pad + c * kw + 2, pad + r * kh + 3, kw * 6 - 4, kh - 6);
                        ctxC.strokeStyle = '#c4c7ce'; ctxC.lineWidth = 1;
                        ctxC.strokeRect(pad + c * kw + 2, pad + r * kh + 3, kw * 6 - 4, kh - 6);
                        ctxE.fillStyle = '#222226';
                        ctxE.fillRect(pad + c * kw + 4, pad + r * kh + 5, kw * 6 - 8, kh - 10);
                    }
                    continue;
                }
                const x = pad + c * kw + 2, y = pad + r * kh + 3;
                ctxC.fillStyle = '#ffffff';
                ctxC.fillRect(x, y, kw - 4, kh - 6);
                ctxC.strokeStyle = '#c4c7ce'; ctxC.lineWidth = 1;
                ctxC.strokeRect(x, y, kw - 4, kh - 6);
                ctxE.fillStyle = '#222226';
                ctxE.fillRect(x + 2, y + 2, kw - 8, kh - 10);
            }
        }
        return { map: prepTex(cCol, 1, 1), emissiveMap: prepTex(cEms, 1, 1) };
    }

    function makeMousepadTexture() {
        const W = 1024, H = 512;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#141519'; ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = 2;
        for (let r = 40; r < 680; r += 34) {
            ctx.beginPath();
            for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.15) {
                const rad = r + Math.sin(a * 4 + r * 0.02) * 28 + Math.cos(a * 3) * 18;
                const x = W * 0.35 + Math.cos(a) * rad * 1.4;
                const y = H * 0.55 + Math.sin(a) * rad * 0.85;
                if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.strokeStyle = '#2d303a'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
        return prepTex(c, 1, 1);
    }

    function makeChairLeatherTextures() {
        const S = 256;
        const cCol = document.createElement('canvas'); cCol.width = S; cCol.height = S;
        const cBmp = document.createElement('canvas'); cBmp.width = S; cBmp.height = S;
        const ctxC = cCol.getContext('2d');
        const ctxB = cBmp.getContext('2d');

        ctxC.fillStyle = '#1b1c20'; ctxC.fillRect(0, 0, S, S);
        ctxB.fillStyle = '#a0a0a0'; ctxB.fillRect(0, 0, S, S);

        for (let y = 8; y < S; y += 12) {
            for (let x = 8; x < S; x += 12) {
                ctxC.fillStyle = '#0d0e11';
                ctxC.beginPath(); ctxC.arc(x, y, 2.2, 0, Math.PI * 2); ctxC.fill();
                ctxB.fillStyle = '#222222';
                ctxB.beginPath(); ctxB.arc(x, y, 2.5, 0, Math.PI * 2); ctxB.fill();
            }
        }
        return { map: prepTex(cCol, 2, 2), bumpMap: prepTex(cBmp, 2, 2) };
    }

    function makeBookSpineTexture(bgHex, stripeHex) {
        const c = document.createElement('canvas'); c.width = 64; c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 64, 256);
        ctx.fillStyle = stripeHex;
        ctx.fillRect(0, 26, 64, 10);
        ctx.fillRect(0, 44, 64, 4);
        ctx.fillRect(0, 212, 64, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(14, 95, 36, 40);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(0, 0, 6, 256);
        ctx.fillRect(58, 0, 6, 256);
        return prepTex(c, 1, 1);
    }

    function makeContactShadowTexture() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S * 0.5);
        g.addColorStop(0, 'rgba(0,0,0,0.62)');
        g.addColorStop(0.65, 'rgba(0,0,0,0.28)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
        return prepTex(c, 1, 1);
    }

    const contactShadowMat = new THREE.MeshBasicMaterial({
        map: makeContactShadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.72
    });
    function addContactShadow(w, d, x, z, y = 0.004) {
        const sh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), contactShadowMat);
        sh.rotation.x = -Math.PI / 2;
        sh.position.set(x, y, z);
        scene.add(sh);
    }

    function createSecurityCamera() {
        const camGrp = new THREE.Group();
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.35, metalness: 0.2 });
        const darkCctvMat = new THREE.MeshStandardMaterial({ color: 0x121318, roughness: 0.4, metalness: 0.4 });
        const armMat = new THREE.MeshStandardMaterial({ color: 0x2a2c32, roughness: 0.4, metalness: 0.7 });

        const mountPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.015), armMat);
        camGrp.add(mountPlate);

        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.10, 12), armMat);
        stem.rotation.x = Math.PI / 2;
        stem.position.set(0, 0, 0.05);
        camGrp.add(stem);

        const joint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), armMat);
        joint.position.set(0, 0, 0.10);
        camGrp.add(joint);

        const headGrp = new THREE.Group();
        headGrp.position.set(0, 0, 0.11);

        const mainBox = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.085, 0.19), bodyMat);
        mainBox.position.set(0, 0, 0.08);
        headGrp.add(mainBox);

        const hood = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.012, 0.22), bodyMat);
        hood.position.set(0, 0.046, 0.095);
        headGrp.add(hood);

        const frontFace = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.072, 0.012), darkCctvMat);
        frontFace.position.set(0, 0, 0.175);
        headGrp.add(frontFace);

        const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.025, 16), darkCctvMat);
        lensRing.rotation.x = Math.PI / 2;
        lensRing.position.set(0, -0.004, 0.186);
        headGrp.add(lensRing);

        const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.019, 16), new THREE.MeshStandardMaterial({ color: 0x0d1f3a, roughness: 0.05, metalness: 0.9 }));
        lensGlass.position.set(0, -0.004, 0.199);
        headGrp.add(lensGlass);

        const recLed = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff1122 }));
        recLed.position.set(0.026, 0.02, 0.183);
        headGrp.add(recLed);

        camGrp.add(headGrp);
        camGrp.userData.head = headGrp;
        return camGrp;
    }

    const parquetTex = makeOakParquetTextures();
    const floorMat = new THREE.MeshStandardMaterial({
        map: parquetTex.map,
        bumpMap: parquetTex.bumpMap,
        bumpScale: 0.018,
        roughnessMap: parquetTex.roughnessMap,
        roughness: 0.52,
        metalness: 0.04
    });

    const wallTex = makePlasterWallTextures('#dfd3b9');
    const wallMat = new THREE.MeshStandardMaterial({
        map: wallTex.map,
        bumpMap: wallTex.bumpMap,
        bumpScale: 0.012,
        roughness: 0.88,
        metalness: 0.0,
        side: THREE.DoubleSide
    });

    const ceilTex = makePlasterWallTextures('#f2eee6');
    const ceilMat = new THREE.MeshStandardMaterial({
        map: ceilTex.map,
        bumpMap: ceilTex.bumpMap,
        bumpScale: 0.008,
        roughness: 0.92
    });

    const lacquerTex = makeLacquerTexture('#f7f7f7');
    const lacquerMat = new THREE.MeshStandardMaterial({ map: lacquerTex, roughness: 0.28, metalness: 0.04 });
    const whiteCarcassMat = new THREE.MeshStandardMaterial({ map: makeLacquerTexture('#ffffff'), roughness: 0.32 });
    const trimWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.42 });
    const handleMat = new THREE.MeshStandardMaterial({ color: 0xcfd3d8, metalness: 0.82, roughness: 0.22 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x16171a, metalness: 0.75, roughness: 0.35 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x18191d, roughness: 0.38, metalness: 0.35 });

    const mirrorGlassTex = makeMirrorGlassTexture(false);
    const mirrorGlassMat = new THREE.MeshStandardMaterial({
        map: mirrorGlassTex,
        roughness: 0.06,
        metalness: 0.82,
        side: THREE.DoubleSide
    });
    const wardrobeMirrorMat = new THREE.MeshStandardMaterial({
        map: makeMirrorGlassTexture(true),
        roughness: 0.08,
        metalness: 0.78,
        side: THREE.DoubleSide
    });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, cz); scene.add(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, roomH, cz); scene.add(ceil);

    const wTop = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
    wTop.position.set(cx, roomH / 2, cz - roomD / 2); scene.add(wTop);

    const wBottom = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
    wBottom.position.set(cx, roomH / 2, cz + roomD / 2); wBottom.rotation.y = Math.PI; scene.add(wBottom);

    const wLeft = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
    wLeft.position.set(cx - roomW / 2, roomH / 2, cz); wLeft.rotation.y = Math.PI / 2; scene.add(wLeft);

    const wRight = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
    wRight.position.set(cx + roomW / 2, roomH / 2, cz); wRight.rotation.y = -Math.PI / 2; scene.add(wRight);

    const sbH = 0.11, sbD = 0.024;
    const sbNorth = new THREE.Mesh(new THREE.BoxGeometry(roomW, sbH, sbD), trimWhiteMat);
    sbNorth.position.set(cx, sbH / 2, cz - roomD / 2 + sbD / 2); scene.add(sbNorth);
    const sbSouth = new THREE.Mesh(new THREE.BoxGeometry(roomW, sbH, sbD), trimWhiteMat);
    sbSouth.position.set(cx, sbH / 2, cz + roomD / 2 - sbD / 2); scene.add(sbSouth);
    const sbWest = new THREE.Mesh(new THREE.BoxGeometry(sbD, sbH, roomD), trimWhiteMat);
    sbWest.position.set(cx - roomW / 2 + sbD / 2, sbH / 2, cz); scene.add(sbWest);
    const sbEast1 = new THREE.Mesh(new THREE.BoxGeometry(sbD, sbH, 4.56), trimWhiteMat);
    sbEast1.position.set(cx + roomW / 2 - sbD / 2, sbH / 2, cz - roomD / 2 + 2.28); scene.add(sbEast1);
    const sbEast2 = new THREE.Mesh(new THREE.BoxGeometry(sbD, sbH, 0.36), trimWhiteMat);
    sbEast2.position.set(cx + roomW / 2 - sbD / 2, sbH / 2, cz + roomD / 2 - 0.18); scene.add(sbEast2);

    [
        { w: roomW, d: 0.07, x: cx, z: cz - roomD / 2 + 0.035 },
        { w: roomW, d: 0.07, x: cx, z: cz + roomD / 2 - 0.035 },
        { w: 0.07, d: roomD, x: cx - roomW / 2 + 0.035, z: cz },
        { w: 0.07, d: roomD, x: cx + roomW / 2 - 0.035, z: cz }
    ].forEach(p => {
        const cm = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.09, p.d), trimWhiteMat);
        cm.position.set(p.x, roomH - 0.045, p.z); scene.add(cm);
    });

    const rugTex = makeRugTextures();
    const rugMat = new THREE.MeshStandardMaterial({
        map: rugTex.map,
        bumpMap: rugTex.bumpMap,
        bumpScale: 0.025,
        roughness: 0.94
    });
    const rugW = 2.45, rugD = 3.05;
    const rugX = cx + 0.12, rugZ = cz + 0.1;
    const rug = new THREE.Mesh(new THREE.BoxGeometry(rugW, 0.014, rugD), rugMat);
    rug.position.set(rugX, 0.007, rugZ); scene.add(rug);

    const fringeMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.95 });
    for (let fx = -rugW / 2 + 0.06; fx <= rugW / 2 - 0.06; fx += 0.08) {
        for (let side of [-1, 1]) {
            const fr = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.006, 0.07), fringeMat);
            fr.position.set(rugX + fx, 0.003, rugZ + side * (rugD / 2 + 0.035));
            scene.add(fr);
        }
    }

    const chandelierGroup = new THREE.Group();
    const ropeTex = makeRopeTextures();
    const macrameRopeMat = new THREE.MeshStandardMaterial({
        map: ropeTex.map,
        bumpMap: ropeTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.92
    });
    const ceilingCapMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.45 });
    const beadMat = new THREE.MeshStandardMaterial({ color: 0x9c724b, roughness: 0.55 });

    const rosetteOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.02, 32), trimWhiteMat);
    rosetteOuter.position.set(0, roomH - 0.01, 0); chandelierGroup.add(rosetteOuter);
    const rosetteRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 12, 32), trimWhiteMat);
    rosetteRing.rotation.x = Math.PI / 2; rosetteRing.position.set(0, roomH - 0.02, 0); chandelierGroup.add(rosetteRing);

    const ceilingCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.035, 24), ceilingCapMat);
    ceilingCap.position.set(0, roomH - 0.035, 0); chandelierGroup.add(ceilingCap);

    const cordLength = 0.48;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, cordLength, 12), macrameRopeMat);
    cord.position.set(0, roomH - cordLength / 2, 0); chandelierGroup.add(cord);

    const lampCenterY = roomH - cordLength;
    const upperRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 16, 32), macrameRopeMat);
    upperRing.rotation.x = Math.PI / 2; upperRing.position.set(0, lampCenterY, 0); chandelierGroup.add(upperRing);

    const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.012, 14, 32), macrameRopeMat);
    midRing.rotation.x = Math.PI / 2; midRing.position.set(0, lampCenterY - 0.16, 0); chandelierGroup.add(midRing);

    const lowerRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.018, 16, 32), macrameRopeMat);
    lowerRing.rotation.x = Math.PI / 2; lowerRing.position.set(0, lampCenterY - 0.34, 0); chandelierGroup.add(lowerRing);

    const strandCount = 32;
    for (let i = 0; i < strandCount; i++) {
        const angle = (i / strandCount) * Math.PI * 2;
        const x1 = Math.cos(angle) * 0.24, z1 = Math.sin(angle) * 0.24;
        const x2 = Math.cos(angle) * 0.37, z2 = Math.sin(angle) * 0.37;

        const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.37, 8), macrameRopeMat);
        strand.position.set((x1 + x2) / 2, lampCenterY - 0.17, (z1 + z2) / 2);
        strand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x2 - x1, -0.34, z2 - z1).normalize());
        chandelierGroup.add(strand);

        if (i % 2 === 0) {
            const nextAng = ((i + 1) / strandCount) * Math.PI * 2;
            const nx = Math.cos(nextAng) * 0.30, nz = Math.sin(nextAng) * 0.30;
            const crossStrand = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.22, 6), macrameRopeMat);
            crossStrand.position.set((x1 + nx) / 2, lampCenterY - 0.09, (z1 + nz) / 2);
            crossStrand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx - x1, -0.16, nz - z1).normalize());
            chandelierGroup.add(crossStrand);

            const bead = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), beadMat);
            bead.position.set(nx, lampCenterY - 0.16, nz);
            chandelierGroup.add(bead);
        }

        const fringeLen = 0.22 + (i % 3) * 0.06;
        const fringe = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0035, fringeLen, 8), macrameRopeMat);
        fringe.position.set(x2, lampCenterY - 0.34 - fringeLen / 2, z2);
        chandelierGroup.add(fringe);

        const tasselKnot = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), macrameRopeMat);
        tasselKnot.position.set(x2, lampCenterY - 0.34 - fringeLen, z2);
        chandelierGroup.add(tasselKnot);
    }

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc5a044, metalness: 0.85, roughness: 0.25 });
    const socketBrass = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.06, 16), brassMat);
    socketBrass.position.set(0, lampCenterY - 0.11, 0); chandelierGroup.add(socketBrass);

    const filament = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.003, 6, 16), new THREE.MeshBasicMaterial({ color: 0xffd584 }));
    filament.position.set(0, lampCenterY - 0.175, 0); chandelierGroup.add(filament);

    const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 20, 20),
        new THREE.MeshStandardMaterial({
            color: 0xfff5db,
            emissive: 0xffd28a,
            emissiveIntensity: 0.9,
            transparent: true,
            opacity: 0.78,
            roughness: 0.1
        })
    );
    bulb.position.set(0, lampCenterY - 0.175, 0); chandelierGroup.add(bulb);

    const macrameLight = new THREE.PointLight(0xffe8c8, 1.25, 22);
    macrameLight.position.set(0, lampCenterY - 0.2, 0); chandelierGroup.add(macrameLight);

    chandelierGroup.position.set(cx, 0, cz);
    scene.add(chandelierGroup);

    const windowGroup = new THREE.Group();

    const nightViewTex = makeNightWindowTexture();
    const nightViewPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.04, 1.64),
        new THREE.MeshBasicMaterial({ map: nightViewTex, side: THREE.DoubleSide })
    );
    nightViewPlane.position.set(0, 0, 0.015);
    windowGroup.add(nightViewPlane);

    const winGlassMat = new THREE.MeshStandardMaterial({
        color: 0x8bb8e8,
        roughness: 0.05,
        metalness: 0.9,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide
    });
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.64), winGlassMat);
    winGlass.position.set(0, 0, 0.042); windowGroup.add(winGlass);

    const frameDepth = 0.07;
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(2.20, 0.08, frameDepth), frameMat); fTop.position.set(0, 0.86, 0.035); windowGroup.add(fTop);
    const fBot = new THREE.Mesh(new THREE.BoxGeometry(2.20, 0.08, frameDepth), frameMat); fBot.position.set(0, -0.86, 0.035); windowGroup.add(fBot);
    const fLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.64, frameDepth), frameMat); fLeft.position.set(-1.06, 0, 0.035); windowGroup.add(fLeft);
    const fRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.64, frameDepth), frameMat); fRight.position.set(1.06, 0, 0.035); windowGroup.add(fRight);

    const winBarV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.64, 0.075), frameMat); winBarV.position.set(0, 0, 0.04); windowGroup.add(winBarV);
    const winBarH = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.045, 0.075), frameMat); winBarH.position.set(0, 0.15, 0.04); windowGroup.add(winBarH);

    const winLockHandle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.13, 0.035), handleMat);
    winLockHandle.position.set(0.06, -0.05, 0.08); windowGroup.add(winLockHandle);

    const marbleTex = makeMarbleTexture();
    const marbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.25, metalness: 0.05 });
    const winSill = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.065, 0.22), marbleMat);
    winSill.position.set(0, -0.92, 0.09); windowGroup.add(winSill);

    const rodLen = 2.86;
    const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, rodLen, 16), darkMetalMat);
    curtainRod.rotation.z = Math.PI / 2;
    curtainRod.position.set(0, 1.12, 0.14); windowGroup.add(curtainRod);

    for (let side of [-1, 1]) {
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), darkMetalMat);
        finial.position.set(side * (rodLen / 2 + 0.02), 1.12, 0.14); windowGroup.add(finial);
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.14), darkMetalMat);
        bracket.position.set(side * 1.25, 1.12, 0.07); windowGroup.add(bracket);
    }

    const linenTex = makeLinenTexture('#ebe5d8');
    const curtainMat = new THREE.MeshStandardMaterial({
        map: linenTex.map,
        bumpMap: linenTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.92
    });

    for (let side of [-1, 1]) {
        const baseX = side * 1.08;
        const pleats = 7;
        for (let p = 0; p < pleats; p++) {
            const px = baseX + (p - (pleats - 1) / 2) * 0.072;
            const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 2.38, 12), curtainMat);
            pleat.scale.set(1, 1, 0.65);
            pleat.position.set(px, -0.08, 0.145 + (p % 2) * 0.015);
            windowGroup.add(pleat);
        }
        for (let r = 0; r < 5; r++) {
            const rx = baseX - 0.18 + r * 0.09;
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.004, 6, 16), darkMetalMat);
            ring.rotation.y = Math.PI / 2;
            ring.position.set(rx, 1.12, 0.14); windowGroup.add(ring);
        }
    }

    const camCurtain = createSecurityCamera();
    camCurtain.position.set(1.42, 1.32, 0.01);
    camCurtain.userData.head.rotation.set(0.32, -0.48, 0);
    windowGroup.add(camCurtain);

    const moonLight = new THREE.PointLight(0x6e9ee8, 0.32, 5.5);
    moonLight.position.set(0, 0.2, 0.6); windowGroup.add(moonLight);

    windowGroup.position.set(cx - roomW / 2 + 0.01, 2.1, cz);
    windowGroup.rotation.y = Math.PI / 2;
    scene.add(windowGroup);

    const dcGroup = new THREE.Group();
    const dcWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfcfbf9, roughness: 0.8 });
    const dcBeadMat = new THREE.MeshStandardMaterial({ color: 0xf0ece4, roughness: 0.35 });

    const dcHanger = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.45, 8), dcWhiteMat);
    dcHanger.position.set(0, 0.465, 0); dcGroup.add(dcHanger);

    const dcOuterRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 12, 36), dcWhiteMat);
    dcGroup.add(dcOuterRing);

    const dcMidRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.004, 8, 24), dcWhiteMat);
    dcGroup.add(dcMidRing);
    const dcInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.0035, 8, 20), dcWhiteMat);
    dcGroup.add(dcInnerRing);

    const dcCenterBead = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), dcBeadMat);
    dcGroup.add(dcCenterBead);

    for (let w = 0; w < 12; w++) {
        const ang = (w / 12) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.48, 6), dcWhiteMat);
        spoke.rotation.z = ang;
        dcGroup.add(spoke);
    }

    const strands = [
        { x: -0.17, y: -0.17, len: 0.24 },
        { x: -0.085, y: -0.225, len: 0.30 },
        { x: 0.0, y: -0.24, len: 0.36 },
        { x: 0.085, y: -0.225, len: 0.30 },
        { x: 0.17, y: -0.17, len: 0.24 }
    ];
    strands.forEach(st => {
        const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, st.len, 6), dcWhiteMat);
        thread.position.set(st.x, st.y - st.len / 2, 0);
        dcGroup.add(thread);

        const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), dcBeadMat);
        b1.position.set(st.x, st.y - st.len * 0.25, 0);
        dcGroup.add(b1);

        const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), dcBeadMat);
        b2.position.set(st.x, st.y - st.len * 0.72, 0);
        dcGroup.add(b2);

        const feather = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), dcWhiteMat);
        feather.scale.set(0.42, 1.8, 0.14);
        feather.position.set(st.x, st.y - st.len - 0.06, 0);
        dcGroup.add(feather);
    });

    dcGroup.position.set(cx - roomW / 2 + 0.14, 3.12, cz - 2.02);
    dcGroup.rotation.y = Math.PI / 2;
    scene.add(dcGroup);

    const doorGroup = new THREE.Group();
    doorGroup.position.set(cx + roomW / 2 - 0.08, 1.45, cz + 2.1);

    const roomDoorTex = createDoorTexture(false);
    const exitDoorMat = new THREE.MeshStandardMaterial({
        map: roomDoorTex,
        bumpMap: roomDoorTex,
        bumpScale: 0.035,
        roughness: 0.55
    });
    const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.9, 1.35), exitDoorMat);
    exitDoor.userData = { type: 'GO_TO_CORRIDOR' };
    doorGroup.add(exitDoor);
    objects.push(exitDoor);

    const woodFrameTex = createWoodTexture('#2a1508', '10,5,0');
    const woodFrameMat = new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.68 });
    const dFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.05, 1.48), woodFrameMat);
    doorGroup.add(dFrame);

    const dRose = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16), brassMat);
    dRose.rotation.z = Math.PI / 2; dRose.position.set(-0.045, 0, 0.48); doorGroup.add(dRose);
    const dHandleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 12), brassMat);
    dHandleShaft.rotation.z = Math.PI / 2; dHandleShaft.position.set(-0.07, 0, 0.48); doorGroup.add(dHandleShaft);
    const dHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 16), brassMat);
    dHandle.rotation.x = Math.PI / 2; dHandle.position.set(-0.09, 0, 0.42); doorGroup.add(dHandle);
    for (let hy of [-0.9, 0, 0.9]) {
        const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 10), brassMat);
        hinge.position.set(-0.05, hy, -0.66); doorGroup.add(hinge);
    }
    scene.add(doorGroup);

    const switchGroup = new THREE.Group();
    const swPlate = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.11, 0.11), trimWhiteMat);
    switchGroup.add(swPlate);
    const swBtn = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.055, 0.055), trimWhiteMat);
    swBtn.rotation.z = 0.08; switchGroup.add(swBtn);
    switchGroup.position.set(cx + roomW / 2 - 0.01, 1.32, cz + 1.15);
    scene.add(switchGroup);

    const wardrobeGroup = new THREE.Group();
    const wDepth = 0.85, doorW = 1.05, wLength = doorW * 3, wHeight = 3.3;

    const wPlinth = new THREE.Mesh(new THREE.BoxGeometry(wDepth - 0.04, 0.1, wLength), whiteCarcassMat);
    wPlinth.position.set(0.02, 0.05, 0); wardrobeGroup.add(wPlinth);

    const wCarcass = new THREE.Mesh(new THREE.BoxGeometry(wDepth, wHeight - 0.1, wLength), whiteCarcassMat);
    wCarcass.position.set(0, 0.1 + (wHeight - 0.1) / 2, 0); wardrobeGroup.add(wCarcass);

    const wCrown = new THREE.Mesh(new THREE.BoxGeometry(wDepth + 0.06, 0.06, wLength + 0.02), lacquerMat);
    wCrown.position.set(-0.02, wHeight - 0.03, 0); wardrobeGroup.add(wCrown);

    function addWardrobeFlatDoor(zOffset, hasMirror = false, handleSide = 1) {
        const dH = 3.12, dW = doorW - 0.022;
        const dGroup = new THREE.Group();
        dGroup.position.set(-wDepth / 2 - 0.02, 1.68, zOffset);

        const base = new THREE.Mesh(new THREE.BoxGeometry(0.035, dH, dW), lacquerMat);
        dGroup.add(base);

        if (hasMirror) {
            const mirror = new THREE.Mesh(new THREE.PlaneGeometry(dW - 0.12, dH - 0.16), wardrobeMirrorMat);
            mirror.position.set(-0.020, 0, 0);
            mirror.rotation.y = -Math.PI / 2;
            dGroup.add(mirror);
        }

        const hZ = handleSide * (dW / 2 - 0.11);
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.68, 0.022), handleMat);
        hBar.position.set(-0.052, -0.05, hZ); dGroup.add(hBar);
        for (let by of [-0.25, 0.25]) {
            const br = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.02, 0.02), handleMat);
            br.position.set(-0.036, -0.05 + by, hZ); dGroup.add(br);
        }

        wardrobeGroup.add(dGroup);
    }

    addWardrobeFlatDoor(-doorW, false, 1);
    addWardrobeFlatDoor(0, true, 1);
    addWardrobeFlatDoor(doorW, false, -1);

    const wX = cx + roomW / 2 - wDepth / 2;
    const wZ = cz - roomD / 2 + wLength / 2;
    wardrobeGroup.position.set(wX, 0, wZ);
    scene.add(wardrobeGroup);
    addContactShadow(wDepth + 0.3, wLength + 0.2, wX - 0.08, wZ);

    const bookcaseGroup = new THREE.Group();
    const bcDepth = 0.75, bcWidth = 1.05, bcHeight = 3.3;

    const bcBack = new THREE.Mesh(new THREE.BoxGeometry(0.03, bcHeight, bcWidth), whiteCarcassMat);
    bcBack.position.set(bcDepth / 2 - 0.015, bcHeight / 2, 0); bookcaseGroup.add(bcBack);

    const bcSideL = new THREE.Mesh(new THREE.BoxGeometry(bcDepth, bcHeight, 0.035), whiteCarcassMat);
    bcSideL.position.set(0, bcHeight / 2, -bcWidth / 2 + 0.0175); bookcaseGroup.add(bcSideL);
    const bcSideR = new THREE.Mesh(new THREE.BoxGeometry(bcDepth, bcHeight, 0.035), whiteCarcassMat);
    bcSideR.position.set(0, bcHeight / 2, bcWidth / 2 - 0.0175); bookcaseGroup.add(bcSideR);

    const bcBottomP = new THREE.Mesh(new THREE.BoxGeometry(bcDepth, 0.05, bcWidth), lacquerMat);
    bcBottomP.position.set(0, 0.025, 0); bookcaseGroup.add(bcBottomP);

    const lowerBoxH = 1.84;
    const lowerSolidCore = new THREE.Mesh(
        new THREE.BoxGeometry(bcDepth - 0.045, lowerBoxH, bcWidth - 0.065),
        new THREE.MeshStandardMaterial({ color: 0xe2e2e2, roughness: 0.5 })
    );
    lowerSolidCore.position.set(0.015, lowerBoxH / 2, 0);
    bookcaseGroup.add(lowerSolidCore);

    const cabinetHeight = 1.22;
    const bcDoor = new THREE.Mesh(new THREE.BoxGeometry(0.035, cabinetHeight - 0.03, bcWidth - 0.072), lacquerMat);
    bcDoor.position.set(-bcDepth / 2 + 0.018, cabinetHeight / 2, 0); bookcaseGroup.add(bcDoor);
    const bcDoorInset = new THREE.Mesh(new THREE.BoxGeometry(0.012, cabinetHeight - 0.17, bcWidth - 0.22), new THREE.MeshStandardMaterial({ color: 0xefefef, roughness: 0.35 }));
    bcDoorInset.position.set(-bcDepth / 2 - 0.002, cabinetHeight / 2, 0); bookcaseGroup.add(bcDoorInset);
    const bcDoorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.35, 0.022), handleMat);
    bcDoorHandle.position.set(-bcDepth / 2 - 0.022, cabinetHeight / 2 + 0.15, bcWidth / 2 - 0.15); bookcaseGroup.add(bcDoorHandle);

    for (let i = 0; i < 2; i++) {
        const dY = 1.37 + i * 0.30;
        const bcDraw = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.292, bcWidth - 0.072), lacquerMat);
        bcDraw.position.set(-bcDepth / 2 + 0.018, dY, 0); bookcaseGroup.add(bcDraw);
        const bcDrawH = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.45), handleMat);
        bcDrawH.position.set(-bcDepth / 2 - 0.022, dY, 0); bookcaseGroup.add(bcDrawH);
    }

    const bookSchemes = [
        ['#7f1d1d', '#d4af37'], ['#1e3a5f', '#e2e8f0'], ['#14532d', '#fbbf24'],
        ['#78350f', '#fde68a'], ['#4c1d95', '#ddd6fe'], ['#881337', '#fecdd3'],
        ['#1f2937', '#9ca3af'], ['#0f766e', '#ccfbf1']
    ];
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.9 });

    function createDetailedBook(h, d, t, schemeIdx) {
        const grp = new THREE.Group();
        const sch = bookSchemes[schemeIdx % bookSchemes.length];
        const spineMat = new THREE.MeshStandardMaterial({ map: makeBookSpineTexture(sch[0], sch[1]), roughness: 0.65 });
        const coverMat = new THREE.MeshStandardMaterial({ color: sch[0], roughness: 0.7 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(d, h, t), [coverMat, spineMat, pageMat, pageMat, coverMat, coverMat]);
        grp.add(body);
        return grp;
    }

    for (let s = 0; s < 3; s++) {
        const shelfY = 1.85 + s * 0.46;
        const shelfPlate = new THREE.Mesh(new THREE.BoxGeometry(bcDepth - 0.04, 0.032, bcWidth - 0.065), lacquerMat);
        shelfPlate.position.set(-0.01, shelfY, 0); bookcaseGroup.add(shelfPlate);

        const count = s === 2 ? 5 : 6;
        for (let b = 0; b < count; b++) {
            const bH = 0.27 + ((b * 7 + s * 3) % 4) * 0.024;
            const bT = 0.052 + (b % 2) * 0.016;
            const bk = createDetailedBook(bH, 0.30, bT, s * 3 + b);
            bk.position.set(-0.04, shelfY + 0.016 + bH / 2, -bcWidth / 2 + 0.13 + b * 0.088);
            if (b === count - 1 && s === 0) {
                bk.rotation.x = 0.14;
                bk.position.z += 0.03;
            }
            bookcaseGroup.add(bk);
        }

        if (s === 1) {
            const hBk1 = createDetailedBook(0.05, 0.28, 0.20, 4);
            hBk1.position.set(-0.04, shelfY + 0.042, 0.26); bookcaseGroup.add(hBk1);
            const hBk2 = createDetailedBook(0.042, 0.26, 0.18, 1);
            hBk2.position.set(-0.04, shelfY + 0.088, 0.26); hBk2.rotation.y = 0.15; bookcaseGroup.add(hBk2);
        } else if (s === 2) {
            const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.12, 16), new THREE.MeshStandardMaterial({ color: 0xe6dcd0, roughness: 0.7 }));
            pot.position.set(-0.06, shelfY + 0.076, 0.24); bookcaseGroup.add(pot);
            const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 14), new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.95 }));
            soil.position.set(-0.06, shelfY + 0.135, 0.24); bookcaseGroup.add(soil);
            const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d6a3e, roughness: 0.55 });
            for (let l = 0; l < 6; l++) {
                const ang = (l / 6) * Math.PI * 2;
                const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), leafMat);
                leaf.scale.set(0.7, 1.5, 0.45);
                leaf.position.set(-0.06 + Math.cos(ang) * 0.035, shelfY + 0.165, 0.24 + Math.sin(ang) * 0.035);
                leaf.rotation.z = -Math.cos(ang) * 0.45; leaf.rotation.x = Math.sin(ang) * 0.45;
                bookcaseGroup.add(leaf);
            }
        }
    }

    const bcZ = (cz - roomD / 2 + wLength) + bcWidth / 2 + 0.08;
    const bcX = cx + roomW / 2 - bcDepth / 2;
    bookcaseGroup.position.set(bcX, 0, bcZ);
    scene.add(bookcaseGroup);
    addContactShadow(bcDepth + 0.25, bcWidth + 0.2, bcX - 0.05, bcZ);

    const bedGroup = new THREE.Group();
    const bedLen = 4.1, bedWidth = 2.1;

    const headTex = makeWhiteTuftedHeadboardTextures();
    const headboardMat = new THREE.MeshStandardMaterial({
        map: headTex.map,
        bumpMap: headTex.bumpMap,
        bumpScale: 0.025,
        roughness: 0.78
    });
    const whiteHeadFrameMat = new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.55 });
    const bedBaseFabricMat = new THREE.MeshStandardMaterial({ color: 0xefede9, roughness: 0.85 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0xfaf9f7, roughness: 0.85 });

    const pinkSpottedTex = makePinkSpottedBedTextures();
    const pinkSpottedSheetMat = new THREE.MeshStandardMaterial({
        map: pinkSpottedTex.map,
        bumpMap: pinkSpottedTex.bumpMap,
        bumpScale: 0.02,
        roughness: 0.88
    });

    const knitTex = makeKnitBlanketTextures();
    const throwBlanketMat = new THREE.MeshStandardMaterial({
        map: knitTex.map,
        bumpMap: knitTex.bumpMap,
        bumpScale: 0.03,
        roughness: 0.92
    });

    const pillowLinen = makeLinenTexture('#ffffff');
    const pillowMat = new THREE.MeshStandardMaterial({
        map: pillowLinen.map,
        bumpMap: pillowLinen.bumpMap,
        bumpScale: 0.015,
        roughness: 0.86
    });
    const accentPillowLinen = makeLinenTexture('#f6b7cc');
    const accentPillowMat = new THREE.MeshStandardMaterial({
        map: accentPillowLinen.map,
        bumpMap: accentPillowLinen.bumpMap,
        bumpScale: 0.015,
        roughness: 0.86
    });

    const bedLegMat = new THREE.MeshStandardMaterial({ map: makeWalnutTextures().map, roughness: 0.55 });
    for (let lx of [-bedLen / 2 + 0.25, bedLen / 2 - 0.2]) {
        for (let lz of [-bedWidth / 2 + 0.16, bedWidth / 2 - 0.16]) {
            const bLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.028, 0.12, 12), bedLegMat);
            bLeg.position.set(lx, 0.06, lz); bedGroup.add(bLeg);
        }
    }

    const bHead = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.72, bedWidth + 0.08), headboardMat);
    bHead.position.set(-bedLen / 2 + 0.09, 0.86, 0); bedGroup.add(bHead);
    const bHeadFrame = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.76, bedWidth + 0.12), whiteHeadFrameMat);
    bHeadFrame.position.set(-bedLen / 2 + 0.075, 0.88, 0); bedGroup.add(bHeadFrame);

    const bFrame = new THREE.Mesh(new THREE.BoxGeometry(bedLen - 0.18, 0.28, bedWidth), bedBaseFabricMat);
    bFrame.position.set(0.09, 0.24, 0); bedGroup.add(bFrame);

    const bMattress = new THREE.Mesh(new THREE.BoxGeometry(bedLen - 0.24, 0.28, bedWidth - 0.06), mattressMat);
    bMattress.position.set(0.06, 0.48, 0); bedGroup.add(bMattress);

    const bSheet = new THREE.Mesh(new THREE.BoxGeometry(bedLen * 0.68, 0.14, bedWidth + 0.02), pinkSpottedSheetMat);
    bSheet.position.set(0.32, 0.58, 0); bedGroup.add(bSheet);
    const sheetFold = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, bedWidth + 0.03), mattressMat);
    sheetFold.position.set(0.32 - (bedLen * 0.68) / 2 + 0.16, 0.64, 0); bedGroup.add(sheetFold);

    const throwShawl = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, bedWidth + 0.06), throwBlanketMat);
    throwShawl.position.set(bedLen / 2 - 0.52, 0.585, 0); bedGroup.add(throwShawl);

    for (let side of [-0.52, 0.52]) {
        const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), pillowMat);
        p1.scale.set(0.56, 0.22, 0.96);
        p1.position.set(-bedLen / 2 + 0.48, 0.71, side);
        p1.rotation.z = -0.28;
        bedGroup.add(p1);

        const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12), accentPillowMat);
        p2.scale.set(0.48, 0.22, 0.88);
        p2.position.set(-bedLen / 2 + 0.78, 0.68, side);
        p2.rotation.z = -0.15;
        bedGroup.add(p2);
    }

    if (!hasTablet) {
        const tabletGroup = new THREE.Group();
        const tabChassisMat = new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.28, metalness: 0.85 });
        const tabBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.018, 0.30), tabChassisMat);
        tabletGroup.add(tabBody);

        const tabBezel = new THREE.Mesh(new THREE.BoxGeometry(0.425, 0.004, 0.285), new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.2 }));
        tabBezel.position.y = 0.01;
        tabletGroup.add(tabBezel);

        const tabScrTex = makeTabletScreenTexture();
        const tabScreenMat = new THREE.MeshStandardMaterial({
            map: tabScrTex,
            emissive: 0xffffff,
            emissiveMap: tabScrTex,
            emissiveIntensity: 0.65,
            roughness: 0.12
        });
        const tabScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.255), tabScreenMat);
        tabScreen.rotation.x = -Math.PI / 2;
        tabScreen.position.y = 0.013;
        tabletGroup.add(tabScreen);

        const tabCam = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.003, 10), new THREE.MeshBasicMaterial({ color: 0x114488 }));
        tabCam.position.set(0, 0.013, -0.134);
        tabletGroup.add(tabCam);

        tabletGroup.position.set(0.2, 0.66, 0.1);
        tabletGroup.rotation.set(0, 0.35, 0);

        tabletGroup.userData = { type: 'PICKUP_TABLET' };
        tabBody.userData = { type: 'PICKUP_TABLET' };
        tabBezel.userData = { type: 'PICKUP_TABLET' };
        tabScreen.userData = { type: 'PICKUP_TABLET' };
        tabCam.userData = { type: 'PICKUP_TABLET' };

        tabletMesh = tabletGroup;
        bedGroup.add(tabletMesh);
        objects.push(tabBody, tabBezel, tabScreen, tabCam);
    }

    const bedX = cx - roomW / 2 + bedLen / 2;
    const bedZ = cz - roomD / 2 + bedWidth / 2;
    bedGroup.position.set(bedX, 0, bedZ);
    scene.add(bedGroup);
    addContactShadow(bedLen + 0.3, bedWidth + 0.35, bedX, bedZ);

    const tableGroup = new THREE.Group();
    const walnutTex = makeWalnutTextures();
    const walnutMat = new THREE.MeshStandardMaterial({
        map: walnutTex.map,
        bumpMap: walnutTex.bumpMap,
        bumpScale: 0.012,
        roughness: 0.45
    });

    const sehpaTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.045, 32), walnutMat);
    sehpaTop.position.y = 0.58; tableGroup.add(sehpaTop);
    const sehpaLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 16), darkMetalMat);
    sehpaLeg.position.y = 0.29; tableGroup.add(sehpaLeg);
    const sehpaFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.035, 32), darkMetalMat);
    sehpaFoot.position.y = 0.018; tableGroup.add(sehpaFoot);

    const camTable = createSecurityCamera();
    camTable.position.set(0.14, 0.52, 0.0);
    camTable.rotation.x = Math.PI / 2;
    camTable.userData.head.rotation.set(-1.22, 0, -Math.PI / 2);
    tableGroup.add(camTable);

    const lampFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 20), brassMat);
    lampFoot.position.set(-0.08, 0.62, -0.06); tableGroup.add(lampFoot);
    const lampRod = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.38, 12), brassMat);
    lampRod.position.set(-0.08, 0.81, -0.06); tableGroup.add(lampRod);

    const shadeTex = makeLinenTexture('#fbf4e6');
    const lampShadeMat = new THREE.MeshStandardMaterial({
        map: shadeTex.map,
        bumpMap: shadeTex.bumpMap,
        bumpScale: 0.01,
        emissive: 0xffb355,
        emissiveMap: shadeTex.map,
        emissiveIntensity: 0.48,
        roughness: 0.88,
        side: THREE.DoubleSide
    });
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.21, 0.25, 32, 1, true), lampShadeMat);
    lampShade.position.set(-0.08, 0.98, -0.06); tableGroup.add(lampShade);

    const warmLampLight = new THREE.PointLight(0xffb055, 0.78, 7.5);
    warmLampLight.position.set(-0.08, 1.0, -0.06); tableGroup.add(warmLampLight);

    const bedBook = createDetailedBook(0.032, 0.18, 0.13, 0);
    bedBook.position.set(0.11, 0.618, 0.12); bedBook.rotation.y = 0.4; tableGroup.add(bedBook);
    const mugCup = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0xdfd8cc, roughness: 0.3 }));
    mugCup.position.set(0.14, 0.642, -0.08); tableGroup.add(mugCup);

    const tblX = cx - roomW / 2 + 0.42, tblZ = cz - roomD / 2 + bedWidth + 0.45;
    tableGroup.position.set(tblX, 0, tblZ);
    scene.add(tableGroup);
    addContactShadow(0.65, 0.65, tblX, tblZ);

    const outletGroup = new THREE.Group();
    const outPlate = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.085, 0.15), trimWhiteMat);
    outletGroup.add(outPlate);
    for (let oz of [-0.035, 0.035]) {
        const socketHole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.018, 14), new THREE.MeshStandardMaterial({ color: 0xe6e3dc }));
        socketHole.rotation.z = Math.PI / 2; socketHole.position.set(0.002, 0, oz); outletGroup.add(socketHole);
    }
    outletGroup.position.set(cx - roomW / 2 + 0.01, 0.48, tblZ + 0.38);
    scene.add(outletGroup);

    const deskGroup = new THREE.Group();
    const deskW = 2.7, deskD = 1.1;
    const deskTopMat = new THREE.MeshStandardMaterial({
        map: makeWalnutTextures().map,
        color: 0x3b3532,
        bumpMap: makeWalnutTextures().bumpMap,
        bumpScale: 0.008,
        roughness: 0.38,
        metalness: 0.1
    });

    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(deskW, 0.065, deskD), deskTopMat);
    tableTop.position.set(0, 0.8, 0); deskGroup.add(tableTop);

    const frameBar = new THREE.Mesh(new THREE.BoxGeometry(deskW - 0.25, 0.04, deskD - 0.25), darkMetalMat);
    frameBar.position.set(0, 0.75, 0); deskGroup.add(frameBar);

    for (let xPos of [-deskW / 2 + 0.1, deskW / 2 - 0.1]) {
        for (let zPos of [-deskD / 2 + 0.1, deskD / 2 - 0.1]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.77, 16), darkMetalMat);
            leg.position.set(xPos, 0.385, zPos); deskGroup.add(leg);
            const footPad = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.02, 16), handleMat);
            footPad.position.set(xPos, 0.01, zPos); deskGroup.add(footPad);
        }
    }

    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.025, 0.025), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
    ledBar.position.set(0.05, 0.84, deskD / 2 - 0.02); deskGroup.add(ledBar);

    const padTex = makeMousepadTexture();
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.008, 0.46), new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.88 }));
    pad.position.set(0.0, 0.836, -0.15); deskGroup.add(pad);

    const kbTex = makeWhiteKeyboardTextures();
    const kbBody = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.022, 0.18), new THREE.MeshStandardMaterial({ color: 0xf4f5f8, roughness: 0.28 }));
    kbBody.position.set(0.12, 0.852, -0.15); kbBody.rotation.x = 0.05; deskGroup.add(kbBody);
    const kbKeys = new THREE.Mesh(
        new THREE.PlaneGeometry(0.47, 0.16),
        new THREE.MeshStandardMaterial({
            map: kbTex.map,
            emissive: 0xffffff,
            emissiveMap: kbTex.emissiveMap,
            emissiveIntensity: 0.45,
            roughness: 0.32
        })
    );
    kbKeys.rotation.x = -Math.PI / 2 + 0.05;
    kbKeys.position.set(0.12, 0.865, -0.15); deskGroup.add(kbKeys);

    const mouseBody = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.25 }));
    mouseBody.scale.set(0.72, 0.45, 1.15);
    mouseBody.position.set(-0.32, 0.85, -0.15); deskGroup.add(mouseBody);
    const mouseScroll = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 10), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
    mouseScroll.rotation.z = Math.PI / 2; mouseScroll.position.set(-0.32, 0.87, -0.112); deskGroup.add(mouseScroll);
    const mouseSplit = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.003, 0.045), new THREE.MeshStandardMaterial({ color: 0xb0b5be, roughness: 0.5 }));
    mouseSplit.position.set(-0.32, 0.872, -0.112); deskGroup.add(mouseSplit);
    const mouseCable = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.22, 8), darkMetalMat);
    mouseCable.rotation.x = Math.PI / 2; mouseCable.position.set(-0.32, 0.844, 0.02); deskGroup.add(mouseCable);

    function createMonitorUnit(w, h, tex) {
        const mGrp = new THREE.Group();
        const casing = new THREE.Mesh(new THREE.BoxGeometry(w + 0.025, h + 0.025, 0.032), frameMat);
        mGrp.add(casing);

        const scrMat = new THREE.MeshStandardMaterial({
            map: tex,
            emissive: 0xffffff,
            emissiveMap: tex,
            emissiveIntensity: 0.55,
            roughness: 0.15
        });
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), scrMat);
        screen.position.z = -0.018;
        screen.rotation.y = Math.PI;
        mGrp.add(screen);

        const pLed = new THREE.Mesh(new THREE.SphereGeometry(0.004, 6, 6), new THREE.MeshBasicMaterial({ color: 0x00ff88 }));
        pLed.position.set(-w / 2 + 0.03, -h / 2 - 0.005, -0.017); mGrp.add(pLed);

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.36, 12), darkMetalMat);
        pole.position.set(0, -h / 2 + 0.05, 0.04); mGrp.add(pole);
        return mGrp;
    }

    const mLeft = createMonitorUnit(0.49, 0.84, makeMonitorTexture('chat'));
    mLeft.position.set(-0.76, 1.32, 0.24); mLeft.rotation.y = -0.42; deskGroup.add(mLeft);

    const mCenter = createMonitorUnit(0.86, 0.50, makeMonitorTexture('gta6'));
    mCenter.position.set(0.0, 1.18, 0.18); deskGroup.add(mCenter);
    const standBaseC = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 0.18), darkMetalMat);
    standBaseC.position.set(0.0, 0.84, 0.22); deskGroup.add(standBaseC);

    const mRight = createMonitorUnit(0.84, 0.50, makeMonitorTexture('obs'));
    mRight.position.set(0.82, 1.18, 0.24); mRight.rotation.y = 0.42; deskGroup.add(mRight);

    const micGroup = new THREE.Group();
    const micClamp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.06), darkMetalMat);
    micClamp.position.set(0.54, 0.83, 0.34); micGroup.add(micClamp);
    const micArm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.46, 8), darkMetalMat);
    micArm1.position.set(0.48, 1.05, 0.28); micArm1.rotation.set(-0.25, 0, 0.25); micGroup.add(micArm1);
    const micArm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.38, 8), darkMetalMat);
    micArm2.position.set(0.32, 1.24, 0.10); micArm2.rotation.set(0.95, 0, 0.55); micGroup.add(micArm2);
    const micCapsule = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.11, 14), new THREE.MeshStandardMaterial({ color: 0x222328, metalness: 0.7, roughness: 0.3 }));
    micCapsule.position.set(0.21, 1.16, -0.05); micCapsule.rotation.x = 0.2; micGroup.add(micCapsule);
    const micMeshHead = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), handleMat);
    micMeshHead.position.set(0.21, 1.21, -0.04); micGroup.add(micMeshHead);
    const popFilter = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.006, 16), new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.95 }));
    popFilter.rotation.x = Math.PI / 2; popFilter.position.set(0.21, 1.18, -0.12); micGroup.add(popFilter);
    deskGroup.add(micGroup);

    const hsX = 1.08, hsZ = -0.18;
    const hsBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.015, 20), darkMetalMat);
    hsBase.position.set(hsX, 0.84, hsZ); deskGroup.add(hsBase);
    const hsPole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.28, 10), darkMetalMat);
    hsPole.position.set(hsX, 0.98, hsZ); deskGroup.add(hsPole);
    const hsBand = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 10, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0x222228, roughness: 0.5 }));
    hsBand.position.set(hsX, 1.06, hsZ); deskGroup.add(hsBand);
    for (let es of [-0.075, 0.075]) {
        const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.032, 16), new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.4 }));
        earCup.rotation.z = Math.PI / 2; earCup.position.set(hsX + es, 1.01, hsZ); deskGroup.add(earCup);
        const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.004, 6, 16), new THREE.MeshBasicMaterial({ color: 0xaa00ff }));
        earRing.rotation.y = Math.PI / 2; earRing.position.set(hsX + es + (es > 0 ? 0.017 : -0.017), 1.01, hsZ); deskGroup.add(earRing);
    }

    const deskMug = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.095, 18), new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.3 }));
    deskMug.position.set(-0.62, 0.88, -0.22); deskGroup.add(deskMug);
    const deskCoffee = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.005, 16), new THREE.MeshStandardMaterial({ color: 0x261206, roughness: 0.15 }));
    deskCoffee.position.set(-0.62, 0.922, -0.22); deskGroup.add(deskCoffee);

    const pcX = -deskW / 2 + 0.22, pcY = 1.18, pcZ = 0.18;
    const pcBack = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.66, 0.58), darkMetalMat);
    pcBack.position.set(pcX - 0.15, pcY, pcZ); deskGroup.add(pcBack);
    const pcTop = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.025, 0.58), darkMetalMat);
    pcTop.position.set(pcX, pcY + 0.32, pcZ); deskGroup.add(pcTop);
    const pcBot = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.58), darkMetalMat);
    pcBot.position.set(pcX, pcY - 0.31, pcZ); deskGroup.add(pcBot);
    const pcRear = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.64, 0.025), darkMetalMat);
    pcRear.position.set(pcX, pcY, pcZ + 0.28); deskGroup.add(pcRear);

    const mobo = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.44, 0.38), new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.5 }));
    mobo.position.set(pcX - 0.12, pcY + 0.03, pcZ + 0.04); deskGroup.add(mobo);
    const gpu = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.32), new THREE.MeshStandardMaterial({ color: 0x262930, metalness: 0.6, roughness: 0.3 }));
    gpu.position.set(pcX - 0.04, pcY - 0.04, pcZ + 0.02); deskGroup.add(gpu);
    const gpuLed = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.22), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
    gpuLed.position.set(pcX + 0.032, pcY - 0.04, pcZ + 0.02); deskGroup.add(gpuLed);
    const cpuCooler = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0x18181d, metalness: 0.8 }));
    cpuCooler.rotation.z = Math.PI / 2; cpuCooler.position.set(pcX - 0.09, pcY + 0.11, pcZ + 0.06); deskGroup.add(cpuCooler);
    const cpuRing = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.005, 6, 16), new THREE.MeshBasicMaterial({ color: 0xbb00ff }));
    cpuRing.rotation.y = Math.PI / 2; cpuRing.position.set(pcX - 0.062, pcY + 0.11, pcZ + 0.06); deskGroup.add(cpuRing);

    for (let r = 0; r < 2; r++) {
        const ram = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.14, 0.012), new THREE.MeshBasicMaterial({ color: 0xaa00ff }));
        ram.position.set(pcX - 0.09, pcY + 0.11, pcZ - 0.03 - r * 0.024); deskGroup.add(ram);
    }
    for (let f = 0; f < 3; f++) {
        const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.008, 8, 20), new THREE.MeshBasicMaterial({ color: f === 1 ? 0x00e5ff : 0xaa00ff }));
        fanRing.position.set(pcX, pcY - 0.16 + f * 0.16, pcZ - 0.27); deskGroup.add(fanRing);
    }

    const glassSideMat = new THREE.MeshStandardMaterial({ color: 0x121822, transparent: true, opacity: 0.34, roughness: 0.05, metalness: 0.8 });
    const pcGlassSide = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.62), glassSideMat);
    pcGlassSide.position.set(pcX + 0.152, pcY, pcZ); pcGlassSide.rotation.y = Math.PI / 2; deskGroup.add(pcGlassSide);
    const pcGlassFront = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.62), glassSideMat);
    pcGlassFront.position.set(pcX, pcY, pcZ - 0.292); pcGlassFront.rotation.y = Math.PI; deskGroup.add(pcGlassFront);

    const rgbPointLight = new THREE.PointLight(0x8833ff, 0.55, 2.8);
    rgbPointLight.position.set(pcX + 0.22, pcY, pcZ); deskGroup.add(rgbPointLight);

    const deskX = cx - roomW / 2 + deskW / 2, deskZ = cz + roomD / 2 - deskD / 2;
    deskGroup.position.set(deskX, 0, deskZ);
    scene.add(deskGroup);
    addContactShadow(deskW + 0.2, deskD + 0.2, deskX, deskZ);

    const shelfGroup = new THREE.Group();
    const wallShelf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.28), walnutMat);
    shelfGroup.add(wallShelf);
    const shBook1 = createDetailedBook(0.24, 0.18, 0.045, 2); shBook1.position.set(-0.52, 0.14, 0); shBook1.rotation.y = Math.PI / 2; shelfGroup.add(shBook1);
    const shBook2 = createDetailedBook(0.22, 0.18, 0.04, 5); shBook2.position.set(-0.47, 0.13, 0); shBook2.rotation.y = Math.PI / 2; shelfGroup.add(shBook2);
    const shPot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.10, 14), new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.6 }));
    shPot.position.set(0.45, 0.07, 0); shelfGroup.add(shPot);
    const shPlant = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshStandardMaterial({ color: 0x2e6f40, roughness: 0.65 }));
    shPlant.position.set(0.45, 0.15, 0); shelfGroup.add(shPlant);
    shelfGroup.position.set(deskX + 0.1, 2.22, cz + roomD / 2 - 0.15);
    scene.add(shelfGroup);

    const dresserGroup = new THREE.Group();
    const dWidth = 1.65, dHeight = 1.15, dDepth = 0.65;

    const dBase = new THREE.Mesh(new THREE.BoxGeometry(dWidth, dHeight - 0.04, dDepth), whiteCarcassMat);
    dBase.position.y = (dHeight - 0.04) / 2; dresserGroup.add(dBase);

    const dTopMarble = new THREE.Mesh(new THREE.BoxGeometry(dWidth + 0.03, 0.04, dDepth + 0.03), marbleMat);
    dTopMarble.position.y = dHeight - 0.02; dresserGroup.add(dTopMarble);

    const drawerH = (dHeight - 0.05) / 4;
    const handleW = 0.72;
    for (let i = 0; i < 4; i++) {
        const coverY = i * drawerH + drawerH / 2 + 0.01;
        const cCover = new THREE.Mesh(new THREE.BoxGeometry(dWidth - 0.02, drawerH - 0.014, 0.032), lacquerMat);
        cCover.position.set(0, coverY, -dDepth / 2 - 0.016);
        dresserGroup.add(cCover);

        const cHandle = new THREE.Mesh(new THREE.BoxGeometry(handleW, 0.022, 0.026), handleMat);
        cHandle.position.set(0, coverY, -dDepth / 2 - 0.042);
        dresserGroup.add(cHandle);
    }

    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.30), darkMetalMat);
    tray.position.set(-0.32, dHeight + 0.009, 0.02); dresserGroup.add(tray);
    const perfumeBody = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.055), new THREE.MeshStandardMaterial({ color: 0xaad4e5, transparent: true, opacity: 0.7, roughness: 0.1 }));
    perfumeBody.position.set(-0.40, dHeight + 0.073, 0.02); dresserGroup.add(perfumeBody);
    const perfumeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.035, 14), brassMat);
    perfumeCap.position.set(-0.40, dHeight + 0.145, 0.02); dresserGroup.add(perfumeCap);
    const candleJar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.05, 0.10, 18), new THREE.MeshStandardMaterial({ color: 0xeae4d7, roughness: 0.25 }));
    candleJar.position.set(-0.22, dHeight + 0.068, 0.0); dresserGroup.add(candleJar);

    const dresserX = (cx - roomW / 2 + deskW) + dWidth / 2 + 0.12;
    const dresserZ = cz + roomD / 2 - dDepth / 2;
    dresserGroup.position.set(dresserX, 0, dresserZ);
    scene.add(dresserGroup);
    addContactShadow(dWidth + 0.25, dDepth + 0.25, dresserX, dresserZ);

    const mirrorW = dWidth - 0.04;
    const mirrorH = 1.05;
    const cornerR = 0.42;

    function createRoundedTopShape(w, h, r) {
        const hw = w / 2, hh = h / 2;
        const s = new THREE.Shape();
        s.moveTo(-hw, -hh);
        s.lineTo(hw, -hh);
        s.lineTo(hw, hh - r);
        s.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
        s.lineTo(-hw + r, hh);
        s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
        s.lineTo(-hw, -hh);
        return s;
    }

    function createRoundedTopHole(w, h, r) {
        const hw = w / 2, hh = h / 2;
        const p = new THREE.Path();
        p.moveTo(-hw, -hh);
        p.lineTo(-hw, hh - r);
        p.absarc(-hw + r, hh - r, r, Math.PI, Math.PI / 2, true);
        p.lineTo(hw - r, hh);
        p.absarc(hw - r, hh - r, r, Math.PI / 2, 0, true);
        p.lineTo(hw, -hh);
        p.lineTo(-hw, -hh);
        return p;
    }

    const wallMirrorGroup = new THREE.Group();

    const glassShape = createRoundedTopShape(mirrorW, mirrorH, cornerR);
    const glassGeo = new THREE.ShapeGeometry(glassShape, 24);
    const gPos = glassGeo.attributes.position;
    const gUv = glassGeo.attributes.uv;
    for (let i = 0; i < gPos.count; i++) {
        gUv.setXY(i, (gPos.getX(i) + mirrorW / 2) / mirrorW, (gPos.getY(i) + mirrorH / 2) / mirrorH);
    }
    gUv.needsUpdate = true;

    const dMirror = new THREE.Mesh(glassGeo, mirrorGlassMat);
    dMirror.position.set(0, 0, -0.022);
    dMirror.rotation.y = Math.PI;
    wallMirrorGroup.add(dMirror);

    const frameOuterShape = createRoundedTopShape(mirrorW + 0.06, mirrorH + 0.06, cornerR + 0.03);
    frameOuterShape.holes.push(createRoundedTopHole(mirrorW, mirrorH, cornerR));
    const frameGeo = new THREE.ExtrudeGeometry(frameOuterShape, { depth: 0.045, bevelEnabled: false, curveSegments: 24 });
    const dMirrorFrame = new THREE.Mesh(frameGeo, frameMat);
    dMirrorFrame.position.set(0, 0, -0.03);
    wallMirrorGroup.add(dMirrorFrame);

    const mirrorBackGeo = new THREE.ShapeGeometry(createRoundedTopShape(mirrorW + 0.04, mirrorH + 0.04, cornerR + 0.02), 20);
    const dMirrorBack = new THREE.Mesh(mirrorBackGeo, frameMat);
    dMirrorBack.position.set(0, 0, 0.015);
    wallMirrorGroup.add(dMirrorBack);

    wallMirrorGroup.position.set(dresserX, dHeight + mirrorH / 2 + 0.05, cz + roomD / 2 - 0.03);
    scene.add(wallMirrorGroup);

    const panelBottomY = dHeight;
    const panelTopY = 2.6;
    const panelHeight = panelTopY - panelBottomY;
    const panelWidth = 1.05;
    const panelX = dresserX + dWidth / 2 + panelWidth / 2 + 0.28;

    const boardGroup = new THREE.Group();
    boardGroup.position.set(panelX, panelBottomY + panelHeight / 2, cz + roomD / 2 - 0.02);

    const boardBody = new THREE.Mesh(
        new THREE.BoxGeometry(panelWidth, panelHeight, 0.036),
        new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.85 })
    );
    boardGroup.add(boardBody);

    const chalkTray = new THREE.Mesh(
        new THREE.BoxGeometry(panelWidth + 0.02, 0.024, 0.065),
        new THREE.MeshStandardMaterial({ color: 0x16161a, roughness: 0.7 })
    );
    chalkTray.position.set(0, -panelHeight / 2 + 0.012, -0.03);
    boardGroup.add(chalkTray);

    const chalkStick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 0.07, 8),
        new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.95 })
    );
    chalkStick.rotation.z = Math.PI / 2;
    chalkStick.position.set(-0.22, -panelHeight / 2 + 0.03, -0.04);
    boardGroup.add(chalkStick);

    const boardCanvas = document.createElement('canvas');
    boardCanvas.width = 768;
    boardCanvas.height = 1060;
    const boardCtx = boardCanvas.getContext('2d');

    boardCtx.fillStyle = '#0e0f12';
    boardCtx.fillRect(0, 0, boardCanvas.width, boardCanvas.height);
    for (let i = 0; i < 45; i++) {
        const rx = Math.random() * boardCanvas.width;
        const ry = Math.random() * boardCanvas.height;
        const rr = 30 + Math.random() * 90;
        const rg = boardCtx.createRadialGradient(rx, ry, 2, rx, ry, rr);
        rg.addColorStop(0, 'rgba(255,255,255,0.022)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        boardCtx.fillStyle = rg;
        boardCtx.beginPath(); boardCtx.arc(rx, ry, rr, 0, Math.PI * 2); boardCtx.fill();
    }

    const boardTex = new THREE.CanvasTexture(boardCanvas);
    boardTex.anisotropy = 4;

    const boardMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(panelWidth - 0.04, panelHeight - 0.04),
        new THREE.MeshStandardMaterial({
            map: boardTex,
            roughness: 0.94,
            metalness: 0.0
        })
    );
    boardMesh.position.set(0, 0, -0.021);
    boardMesh.rotation.y = Math.PI;
    boardMesh.userData = {
        type: 'ATLAS_BLACKBOARD',
        ctx: boardCtx,
        tex: boardTex,
        canvas: boardCanvas
    };
    boardGroup.add(boardMesh);
    objects.push(boardMesh);

    window.atlasBlackboardMesh = boardMesh;
    scene.add(boardGroup);

    const chairGroup = new THREE.Group();
    const chairLeather = makeChairLeatherTextures();
    const cSkinMat = new THREE.MeshStandardMaterial({
        map: chairLeather.map,
        bumpMap: chairLeather.bumpMap,
        bumpScale: 0.015,
        roughness: 0.52
    });
    const cTrimMat = new THREE.MeshStandardMaterial({ color: 0x2d323c, roughness: 0.6 });
    const cAccentMat = new THREE.MeshStandardMaterial({ color: 0x8f1d2c, roughness: 0.55 });

    const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.11, 0.58), cSkinMat);
    cSeat.position.y = 0.52; chairGroup.add(cSeat);
    for (let sw of [-0.29, 0.29]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.54), cAccentMat);
        wing.position.set(sw, 0.57, 0); wing.rotation.z = sw > 0 ? 0.25 : -0.25; chairGroup.add(wing);
    }

    const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.90, 0.10), cSkinMat);
    cBack.position.set(0, 0.99, -0.25); cBack.rotation.x = -0.12; chairGroup.add(cBack);
    for (let bw of [-0.27, 0.27]) {
        const bWing = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.12), cAccentMat);
        bWing.position.set(bw, 0.97, -0.21); bWing.rotation.x = -0.12; chairGroup.add(bWing);
    }

    const lumbarPillow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), cTrimMat);
    lumbarPillow.scale.set(1.25, 0.45, 0.35);
    lumbarPillow.position.set(0, 0.72, -0.17); chairGroup.add(lumbarPillow);

    const neckPillow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), cTrimMat);
    neckPillow.scale.set(1.2, 0.48, 0.38);
    neckPillow.position.set(0, 1.32, -0.24); chairGroup.add(neckPillow);

    for (let aw of [-0.36, 0.36]) {
        const armStem = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.05), darkMetalMat);
        armStem.position.set(aw, 0.62, -0.05); chairGroup.add(armStem);
        const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.32), cSkinMat);
        armPad.position.set(aw, 0.74, -0.02); chairGroup.add(armPad);
    }

    const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.40, 14), darkMetalMat);
    cStem.position.y = 0.27; chairGroup.add(cStem);
    const cHub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.06, 16), darkMetalMat);
    cHub.position.y = 0.10; chairGroup.add(cHub);

    for (let legIdx = 0; legIdx < 5; legIdx++) {
        const ang = (legIdx / 5) * Math.PI * 2;
        const armLen = 0.34;
        const legArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, armLen), darkMetalMat);
        legArm.position.set(Math.sin(ang) * (armLen / 2), 0.085, Math.cos(ang) * (armLen / 2));
        legArm.rotation.y = ang;
        chairGroup.add(legArm);

        const casterWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.035, 12), new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.7 }));
        casterWheel.rotation.z = Math.PI / 2;
        casterWheel.position.set(Math.sin(ang) * (armLen - 0.02), 0.032, Math.cos(ang) * (armLen - 0.02));
        chairGroup.add(casterWheel);
    }

    const chairX = cx - roomW / 2 + deskW / 2;
    const chairZ = cz + roomD / 2 - deskD - 0.45;
    chairGroup.position.set(chairX, 0, chairZ);
    scene.add(chairGroup);
    addContactShadow(0.8, 0.8, chairX, chairZ);
}

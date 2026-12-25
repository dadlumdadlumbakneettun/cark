// --- START OF FILE room-basement.js ---

function buildExtraCorridorRooms() {
    const floorTex = createFloorTexture('#4a3222', '#3a2417');
    const ceilTex = createCeilingTexture();
    const woodTex = createWoodTexture('#2a1508', '10,5,0');
    const trimMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85 });
    const ceilMat = new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.9 });

    function makePlasterMat(hex) {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = hex; ctx.fillRect(0, 0, S, S);
        for (let i = 0; i < 1800; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
            ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 1.5);
        return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, side: THREE.DoubleSide });
    }

    function buildEmptyRoom(key, cx, cz, roomW, roomD, roomH, wallHex, doorSide, doorWorldX, doorW, doorH, lightCol) {
        const grp = new THREE.Group();
        scene.add(grp);
        roomGroups[key] = grp;

        const wallMat = makePlasterMat(wallHex);
        const fTex = floorTex.clone(); fTex.needsUpdate = true; fTex.repeat.set(2.5, 2.5);
        const floorMat = new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.65 });

        const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
        floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, cz); grp.add(floor); wallOccluders.push(floor);

        const ceil = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilMat);
        ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, roomH, cz); grp.add(ceil); wallOccluders.push(ceil);

        const wWest = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
        wWest.position.set(cx - roomW / 2, roomH / 2, cz); wWest.rotation.y = Math.PI / 2; grp.add(wWest); wallOccluders.push(wWest);

        const wEast = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
        wEast.position.set(cx + roomW / 2, roomH / 2, cz); wEast.rotation.y = -Math.PI / 2; grp.add(wEast); wallOccluders.push(wEast);

        if (doorSide === 'south') {
            const wNorth = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
            wNorth.position.set(cx, roomH / 2, cz - roomD / 2); grp.add(wNorth); wallOccluders.push(wNorth);

            const u0 = cx - (doorWorldX + doorW / 2);
            const u1 = cx - (doorWorldX - doorW / 2);
            buildWallWithDoorways(grp, roomW, roomH, cx, cz + roomD / 2, Math.PI, wallMat, [
                { u0: u0, u1: u1, h: doorH }
            ]);
        } else {
            const wSouth = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
            wSouth.position.set(cx, roomH / 2, cz + roomD / 2); wSouth.rotation.y = Math.PI; grp.add(wSouth); wallOccluders.push(wSouth);

            const u0 = (doorWorldX - doorW / 2) - cx;
            const u1 = (doorWorldX + doorW / 2) - cx;
            buildWallWithDoorways(grp, roomW, roomH, cx, cz - roomD / 2, 0, wallMat, [
                { u0: u0, u1: u1, h: doorH }
            ]);
        }

        const sbH = 0.16, sbD = 0.05;
        const sbW = new THREE.Mesh(new THREE.BoxGeometry(sbD, sbH, roomD), trimMat); sbW.position.set(cx - roomW / 2 + sbD / 2, sbH / 2, cz); grp.add(sbW);
        const sbE = new THREE.Mesh(new THREE.BoxGeometry(sbD, sbH, roomD), trimMat); sbE.position.set(cx + roomW / 2 - sbD / 2, sbH / 2, cz); grp.add(sbE);
        const solidZ = (doorSide === 'south') ? (cz - roomD / 2 + sbD / 2) : (cz + roomD / 2 - sbD / 2);
        const sbSolid = new THREE.Mesh(new THREE.BoxGeometry(roomW, sbH, sbD), trimMat); sbSolid.position.set(cx, sbH / 2, solidZ); grp.add(sbSolid);

        const doorWallZ = (doorSide === 'south') ? (cz + roomD / 2 - sbD / 2) : (cz - roomD / 2 + sbD / 2);
        const leftLen = (doorWorldX - doorW / 2) - (cx - roomW / 2);
        const rightLen = (cx + roomW / 2) - (doorWorldX + doorW / 2);
        if (leftLen > 0.05) {
            const sbL = new THREE.Mesh(new THREE.BoxGeometry(leftLen, sbH, sbD), trimMat);
            sbL.position.set((cx - roomW / 2) + leftLen / 2, sbH / 2, doorWallZ); grp.add(sbL);
        }
        if (rightLen > 0.05) {
            const sbR = new THREE.Mesh(new THREE.BoxGeometry(rightLen, sbH, sbD), trimMat);
            sbR.position.set((doorWorldX + doorW / 2) + rightLen / 2, sbH / 2, doorWallZ); grp.add(sbR);
        }

        const light = new THREE.PointLight(lightCol, 1.05, 10);
        light.position.set(cx, roomH - 0.5, cz);
        scene.add(light);
        const lEntry = { light: light, baseIntensity: 1.05 };
        housePoweredLights.push(lEntry);
        (roomLights[key] = roomLights[key] || []).push(lEntry);
        addCeilingLamp(grp, cx, roomH - 0.05, cz);
    }

    buildEmptyRoom('EXTRA_ROOM_1', 9.3, 3.5, 5.0, 5.0, 4.0, '#c8c0b4', 'south', 9.6, 1.8, 3.1, 0xffe4b8);
}

function buildLCorridorAndBasement() {
    buildExtraCorridorRooms();

    const basementGroup = new THREE.Group();
    scene.add(basementGroup);
    roomGroups.BASEMENT = basementGroup;
    roomLights.BASEMENT = roomLights.BASEMENT || [];

    const ox = -5.0;
    const stairCZ = 8.0, stairW = 2.4, stairLen = 5.0;
    const bx = 26.7 + ox, bz = 8.0, bw = 10.0, bd = 10.0, bh = 5.8, floorY = -3.0;
    const ceilY = floorY + bh; // +2.8
    const xWest = bx - bw / 2; // 16.7
    const xEast = bx + bw / 2; // 26.7
    const zNorth = bz - bd / 2; // 3.0
    const zSouth = bz + bd / 2; // 13.0

    // ------------------------------------------------------------------
    // PROSEDÜREL DOKULAR
    // ------------------------------------------------------------------
    function makeCinderblockTex(rx, ry) {
        const S = 512;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        const bc = document.createElement('canvas'); bc.width = S; bc.height = S;
        const bCtx = bc.getContext('2d');

        ctx.fillStyle = '#383d44'; ctx.fillRect(0, 0, S, S);
        bCtx.fillStyle = '#282828'; bCtx.fillRect(0, 0, S, S);

        const cols = 4, rows = 8;
        const tw = S / cols, th = S / rows;

        for (let r = 0; r < rows; r++) {
            const off = (r % 2 === 1) ? tw * 0.5 : 0;
            for (let col = -1; col <= cols; col++) {
                const x = col * tw + off + 3, y = r * th + 3;
                const w = tw - 6, h = th - 6;
                const v = 90 + Math.floor((Math.random() - 0.5) * 18);
                ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 10})`;
                ctx.fillRect(x, y, w, h);

                bCtx.fillStyle = '#d4d4d4';
                bCtx.fillRect(x + 1, y + 1, w - 2, h - 2);
            }
        }
        // İnce rutubet ve beton benekleri
        for (let i = 0; i < 6500; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(18,22,26,0.08)';
            ctx.fillRect(Math.random() * S, Math.random() * S, 2 + Math.random() * 2, 2 + Math.random() * 2);
        }
        // Dikey hafif akıntı lekeleri
        for (let i = 0; i < 12; i++) {
            const lx = Math.random() * S, lw = 8 + Math.random() * 24;
            const g = ctx.createLinearGradient(0, 0, 0, S * (0.4 + Math.random() * 0.5));
            g.addColorStop(0, 'rgba(24,28,32,0.22)');
            g.addColorStop(1, 'rgba(24,28,32,0)');
            ctx.fillStyle = g;
            ctx.fillRect(lx, 0, lw, S);
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(rx, ry);
        const bump = new THREE.CanvasTexture(bc);
        bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(rx, ry);
        return { tex, bump };
    }

    function makeConcreteFloorTex() {
        const S = 512;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        const bc = document.createElement('canvas'); bc.width = S; bc.height = S;
        const bCtx = bc.getContext('2d');

        ctx.fillStyle = '#474c54'; ctx.fillRect(0, 0, S, S);
        bCtx.fillStyle = '#909090'; bCtx.fillRect(0, 0, S, S);

        // Derz çizgileri (büyük dökme beton plakalar)
        ctx.strokeStyle = 'rgba(24,26,30,0.6)'; ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, S - 4, S - 4);
        ctx.beginPath(); ctx.moveTo(S / 2, 0); ctx.lineTo(S / 2, S); ctx.moveTo(0, S / 2); ctx.lineTo(S, S / 2); ctx.stroke();

        // Leke & benek
        for (let i = 0; i < 80; i++) {
            const x = Math.random() * S, y = Math.random() * S, r = 12 + Math.random() * 55;
            const g = ctx.createRadialGradient(x, y, 2, x, y, r);
            g.addColorStop(0, Math.random() > 0.45 ? 'rgba(24,28,32,0.16)' : 'rgba(130,136,142,0.08)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        }
        for (let i = 0; i < 6500; i++) {
            const v = Math.random() > 0.5 ? 255 : 0;
            ctx.fillStyle = `rgba(${v},${v},${v},0.045)`;
            ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
            bCtx.fillStyle = `rgba(${v},${v},${v},0.12)`;
            bCtx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
        }
        // İnce çatlak
        ctx.strokeStyle = 'rgba(20,22,26,0.45)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(80, 120); ctx.lineTo(135, 165); ctx.lineTo(160, 210); ctx.lineTo(205, 224); ctx.stroke();

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3.5, 3.5);
        const bump = new THREE.CanvasTexture(bc);
        bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(3.5, 3.5);
        return { tex, bump };
    }

    function makePegboardTex() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#5c4b3a'; ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#241c15';
        for (let y = 12; y < S; y += 16) {
            for (let x = 12; x < S; x += 16) {
                ctx.beginPath(); ctx.arc(x, y, 2.3, 0, Math.PI * 2); ctx.fill();
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2.5, 1.0);
        return tex;
    }

    function makeGaugeTex() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#f2ead9';
        ctx.beginPath(); ctx.arc(128, 128, 124, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3a342c'; ctx.lineWidth = 10; ctx.stroke();

        // Kırmızı tehlike yayı
        ctx.strokeStyle = '#d12c26'; ctx.lineWidth = 14;
        ctx.beginPath(); ctx.arc(128, 128, 92, -0.4, 0.72); ctx.stroke();

        // İbre çizgileri
        ctx.strokeStyle = '#1d1c1a'; ctx.lineWidth = 4;
        for (let i = 0; i <= 10; i++) {
            const a = 2.35 + (i / 10) * 4.7;
            ctx.beginPath();
            ctx.moveTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
            ctx.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
            ctx.stroke();
        }
        // İbre
        ctx.strokeStyle = '#b5201a'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + 68, 128 - 32); ctx.stroke();
        ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(128, 128, 12, 0, Math.PI * 2); ctx.fill();
        return new THREE.CanvasTexture(c);
    }

    function makeDartboardTex() {
        const S = 512;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        const cx = 256, cy = 256;
        ctx.fillStyle = '#121212'; ctx.fillRect(0, 0, S, S);
        ctx.beginPath(); ctx.arc(cx, cy, 240, 0, Math.PI * 2); ctx.fillStyle = '#181818'; ctx.fill();

        const segs = 20;
        const dA = (Math.PI * 2) / segs;
        for (let i = 0; i < segs; i++) {
            const a0 = i * dA - Math.PI / 2 - dA / 2, a1 = a0 + dA;
            const dark = i % 2 === 0;
            // Dış çift halka
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 200, a0, a1); ctx.fillStyle = dark ? '#c42626' : '#1e7a46'; ctx.fill();
            // Dış tek alan
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 184, a0, a1); ctx.fillStyle = dark ? '#161616' : '#ebe3cd'; ctx.fill();
            // Üçlü halka
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 124, a0, a1); ctx.fillStyle = dark ? '#c42626' : '#1e7a46'; ctx.fill();
            // İç tek alan
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 108, a0, a1); ctx.fillStyle = dark ? '#161616' : '#ebe3cd'; ctx.fill();
        }
        ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fillStyle = '#1e7a46'; ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fillStyle = '#c42626'; ctx.fill();
        ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = 3;
        [200, 184, 124, 108, 24, 11].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
        return new THREE.CanvasTexture(c);
    }

    function makeStencilBoxTex(bgHex, label) {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 800; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
            ctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 2);
        }
        // Koli bandı
        ctx.fillStyle = 'rgba(218, 198, 152, 0.72)';
        ctx.fillRect(108, 0, 40, 256);
        ctx.strokeStyle = 'rgba(40,30,20,0.65)'; ctx.lineWidth = 4;
        ctx.strokeRect(18, 18, 220, 220);
        if (label) {
            ctx.fillStyle = 'rgba(30,24,18,0.78)';
            ctx.font = 'bold 28px Courier New, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(label, 128, 140);
        }
        return new THREE.CanvasTexture(c);
    }

    function makeWarningDecalTex() {
        const c = document.createElement('canvas'); c.width = 128; c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#e6b822';
        ctx.beginPath(); ctx.moveTo(64, 12); ctx.lineTo(116, 108); ctx.lineTo(12, 108); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 8; ctx.stroke();
        ctx.fillStyle = '#181818';
        ctx.beginPath(); ctx.moveTo(70, 42); ctx.lineTo(48, 76); ctx.lineTo(64, 76); ctx.lineTo(54, 100); ctx.lineTo(82, 64); ctx.lineTo(66, 64); ctx.closePath(); ctx.fill();
        return new THREE.CanvasTexture(c);
    }

    function makeRugTex() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#5c342b'; ctx.fillRect(0, 0, 256, 128);
        ctx.strokeStyle = '#c8aa7a'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, 236, 108);
        ctx.strokeStyle = '#8b684d'; ctx.lineWidth = 3; ctx.strokeRect(22, 22, 212, 84);
        ctx.fillStyle = '#3f221c';
        ctx.beginPath(); ctx.moveTo(128, 30); ctx.lineTo(192, 64); ctx.lineTo(128, 98); ctx.lineTo(64, 64); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 1600; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
            ctx.fillRect(Math.random() * 256, Math.random() * 128, 2, 2);
        }
        return new THREE.CanvasTexture(c);
    }

    // ------------------------------------------------------------------
    // MALZEMELER
    // ------------------------------------------------------------------
    const wallBlockMain = makeCinderblockTex(2.5, 1.8);
    const wallBlockStair = makeCinderblockTex(1.8, 2.4);
    const floorData = makeConcreteFloorTex();
    const woodFrameTex = createWoodTexture('#2e190d', '12,6,0');
    const woodOakTex = createWoodTexture('#6b4829', '28,16,8');

    const bWallMat = new THREE.MeshStandardMaterial({ map: wallBlockMain.tex, bumpMap: wallBlockMain.bump, bumpScale: 0.022, roughness: 0.90, side: THREE.DoubleSide });
    const bStairWallMat = new THREE.MeshStandardMaterial({ map: wallBlockStair.tex, bumpMap: wallBlockStair.bump, bumpScale: 0.02, roughness: 0.90, side: THREE.DoubleSide });
    const bFloorMat = new THREE.MeshStandardMaterial({ map: floorData.tex, bumpMap: floorData.bump, bumpScale: 0.015, roughness: 0.88 });
    const bStepMat = new THREE.MeshStandardMaterial({ color: 0x616770, roughness: 0.86 });
    const stairWoodMat = new THREE.MeshStandardMaterial({ map: woodOakTex, roughness: 0.65 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.78 });
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x3b2819, roughness: 0.88 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x3d444c, metalness: 0.72, roughness: 0.45 });
    const pipeIronMat = new THREE.MeshStandardMaterial({ color: 0x565e66, metalness: 0.68, roughness: 0.46 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xb87344, metalness: 0.82, roughness: 0.34 });
    const ductMat = new THREE.MeshStandardMaterial({ color: 0x9aa2aa, metalness: 0.78, roughness: 0.32 });
    const redValveMat = new THREE.MeshStandardMaterial({ color: 0xb82822, metalness: 0.35, roughness: 0.42 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9a04e, metalness: 0.85, roughness: 0.28 });

    // Yardımcı: elektrikli ışık + şalter kaydı
    function registerLight(light, intensity) {
        scene.add(light);
        const e = { light, baseIntensity: intensity };
        housePoweredLights.push(e);
        roomLights.BASEMENT.push(e);
    }
    function registerEmissive(mat, baseEmissive) {
        const e = { emissiveMat: mat, baseEmissive };
        housePoweredLights.push(e);
        roomLights.BASEMENT.push(e);
    }

    // ------------------------------------------------------------------
    // MERDİVEN BOŞLUĞU (x: 11.5..16.7, z: 6.8..9.2)
    // ------------------------------------------------------------------
    const landingFill = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, stairW), bStepMat);
    landingFill.position.set(16.6 + ox, -1.5, stairCZ);
    basementGroup.add(landingFill);

    const stairWallLen = 5.2;
    const stairCeil = new THREE.Mesh(new THREE.PlaneGeometry(stairWallLen, stairW), beamMat);
    stairCeil.rotation.x = Math.PI / 2; stairCeil.position.set(19.1 + ox, 4.5, stairCZ);
    basementGroup.add(stairCeil); wallOccluders.push(stairCeil);

    const stairNorth = new THREE.Mesh(new THREE.PlaneGeometry(stairWallLen, 7.5), bStairWallMat);
    stairNorth.position.set(19.1 + ox, 0.75, 6.8); basementGroup.add(stairNorth); wallOccluders.push(stairNorth);

    const stairSouth = new THREE.Mesh(new THREE.PlaneGeometry(stairWallLen, 7.5), bStairWallMat);
    stairSouth.position.set(19.1 + ox, 0.75, 9.2); stairSouth.rotation.y = Math.PI;
    basementGroup.add(stairSouth); wallOccluders.push(stairSouth);

    // 12 Basamak (beton gövde + ahşap aşınmış üst tabla + burun çıkıntısı)
    const stepCount = 12;
    const stepDX = stairLen / stepCount;
    for (let i = 0; i < stepCount; i++) {
        const topY = -((i + 1) / 13) * 3.0;
        const hStep = 3.0 + topY;
        const sx = 16.7 + ox + (i + 0.5) * stepDX;
        const step = new THREE.Mesh(new THREE.BoxGeometry(stepDX + 0.02, hStep - 0.04, stairW), bStepMat);
        step.position.set(sx, -3.0 + (hStep - 0.04) / 2, stairCZ);
        basementGroup.add(step);

        const tread = new THREE.Mesh(new THREE.BoxGeometry(stepDX + 0.06, 0.045, stairW - 0.02), stairWoodMat);
        tread.position.set(sx + 0.02, topY - 0.02, stairCZ);
        basementGroup.add(tread);
    }

    // Merdiven duvarında çift korkuluk + döküm demir duvar dirsekleri
    const railLen = Math.hypot(stairLen, 3.0);
    const railAngle = Math.atan2(-3.0, stairLen);
    for (let rz of [6.90, 9.10]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, railLen, 10), stairWoodMat);
        rail.position.set(19.2 + ox, -0.60, rz);
        rail.rotation.z = railAngle + Math.PI / 2;
        basementGroup.add(rail);

        for (let b = 0; b < 4; b++) {
            const t = 0.14 + b * 0.24;
            const brX = 11.7 + stairLen * t;
            const brY = -0.60 + (0.5 - t) * 3.0;
            const br = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.10), steelMat);
            br.position.set(brX, brY - 0.04, rz < 8 ? 6.84 : 9.16);
            basementGroup.add(br);
        }
    }

    // Merdiven boru hattı (kuzey merdiven duvarında)
    const stairPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, stairWallLen, 8), copperMat);
    stairPipe.rotation.z = Math.PI / 2; stairPipe.position.set(14.1, 2.9, 6.88); basementGroup.add(stairPipe);

    // Merdiven ışıkları & kafesli endüstriyel armatür
    const cageGlowMat = new THREE.MeshStandardMaterial({ color: 0xffe8ba, emissive: 0xffb85c, emissiveIntensity: 1.5 });
    registerEmissive(cageGlowMat, 1.5);

    const stairLight = new THREE.PointLight(0xffcb8a, 1.3, 14);
    stairLight.position.set(13.8, 3.35, stairCZ);
    registerLight(stairLight, 1.3);

    const sBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), cageGlowMat);
    sBulb.position.set(13.8, 4.38, stairCZ); basementGroup.add(sBulb);
    const sCage = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 10, 1, true), steelMat);
    sCage.position.set(13.8, 4.44, stairCZ); basementGroup.add(sCage);

    const stairMidLight = new THREE.PointLight(0xffbf72, 0.9, 12);
    stairMidLight.position.set(16.2, 1.0, stairCZ);
    registerLight(stairMidLight, 0.9);

    const wallSconce = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 12), cageGlowMat);
    wallSconce.rotation.x = Math.PI / 2; wallSconce.position.set(15.6, 1.35, 6.88); basementGroup.add(wallSconce);

    // ------------------------------------------------------------------
    // BODRUM ANA ODASI (x: 16.7..26.7, z: 3.0..13.0, y: -3.0..+2.8)
    // ------------------------------------------------------------------
    const bFloor = new THREE.Mesh(new THREE.PlaneGeometry(bw, bd), bFloorMat);
    bFloor.rotation.x = -Math.PI / 2; bFloor.position.set(bx, floorY, bz);
    basementGroup.add(bFloor); wallOccluders.push(bFloor);

    const bCeil = new THREE.Mesh(new THREE.PlaneGeometry(bw, bd), beamMat);
    bCeil.rotation.x = Math.PI / 2; bCeil.position.set(bx, ceilY, bz);
    basementGroup.add(bCeil); wallOccluders.push(bCeil);

    const bNorth = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), bWallMat);
    bNorth.position.set(bx, floorY + bh / 2, zNorth); basementGroup.add(bNorth); wallOccluders.push(bNorth);

    const bSouth = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), bWallMat);
    bSouth.position.set(bx, floorY + bh / 2, zSouth); bSouth.rotation.y = Math.PI;
    basementGroup.add(bSouth); wallOccluders.push(bSouth);

    const bEast = new THREE.Mesh(new THREE.PlaneGeometry(bd, bh), bWallMat);
    bEast.position.set(xEast, floorY + bh / 2, bz); bEast.rotation.y = -Math.PI / 2;
    basementGroup.add(bEast); wallOccluders.push(bEast);

    const bwLeft = new THREE.Mesh(new THREE.PlaneGeometry(3.8, bh), bWallMat);
    bwLeft.position.set(xWest, floorY + bh / 2, 4.9); bwLeft.rotation.y = Math.PI / 2;
    basementGroup.add(bwLeft); wallOccluders.push(bwLeft);

    const bwRight = new THREE.Mesh(new THREE.PlaneGeometry(3.8, bh), bWallMat);
    bwRight.position.set(xWest, floorY + bh / 2, 11.1); bwRight.rotation.y = Math.PI / 2;
    basementGroup.add(bwRight); wallOccluders.push(bwRight);

    const upperH = 4.5 - ceilY;
    const bwUpper = new THREE.Mesh(new THREE.PlaneGeometry(2.4, upperH), bWallMat);
    bwUpper.position.set(xWest, ceilY + upperH / 2, stairCZ); bwUpper.rotation.y = Math.PI / 2;
    basementGroup.add(bwUpper); wallOccluders.push(bwUpper);

    // Açık tavan ahşap kirişleri (joists) — gerçek Amerikan/Avrupa bodrum tavanı!
    for (let j = 0; j < 9; j++) {
        const jz = zNorth + 0.65 + j * 1.09;
        const joist = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.04, 0.24, 0.14), darkWoodMat);
        joist.position.set(bx, ceilY - 0.12, jz);
        basementGroup.add(joist);
    }
    // Orta taşıyıcı ana çelik I-kiriş & 2 köşe destek kolonu (merkez açık kalır!)
    const mainGirder = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.30, bd), steelMat);
    mainGirder.position.set(bx, ceilY - 0.24, bz);
    basementGroup.add(mainGirder);

    // İki yüksek bodrum penceresi (Kuzey duvarında gece ay ışığı sızıyor - şalterden bağımsız!)
    const moonWinMat = new THREE.MeshStandardMaterial({ color: 0x6f98bc, emissive: 0x264866, emissiveIntensity: 0.9, roughness: 0.35 });
    [20.4, 23.2].forEach(wx => {
        const wg = new THREE.Group();
        wg.position.set(wx, ceilY - 0.85, zNorth + 0.05);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 0.10), steelMat);
        wg.add(frame);
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.52), moonWinMat);
        glass.position.z = 0.055; wg.add(glass);
        // Güvenlik demirleri
        for (let b = -1; b <= 1; b++) {
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.54, 8), steelMat);
            bar.position.set(b * 0.28, 0, 0.07); wg.add(bar);
        }
        basementGroup.add(wg);
    });

    // Zemin döküm demir gider süzgeci & merdiven altı eski kilim
    const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.012, 16), steelMat);
    drain.position.set(18.7, floorY + 0.006, 5.2); basementGroup.add(drain);
    for (let i = -3; i <= 3; i++) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 0.016), new THREE.MeshBasicMaterial({ color: 0x0b0c0e }));
        slot.position.set(18.7, floorY + 0.007, 5.2 + i * 0.04); basementGroup.add(slot);
    }

    const oldRug = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.014, 1.35), new THREE.MeshStandardMaterial({ map: makeRugTex(), roughness: 0.96 }));
    oldRug.position.set(18.3, floorY + 0.007, stairCZ); basementGroup.add(oldRug);

    // ------------------------------------------------------------------
    // MERKEZİ ASMA ENDÜSTRİYEL ABajUR LAMBA (animasyonlu hafif sallanma)
    // ------------------------------------------------------------------
    const hangingLamp = new THREE.Group();
    hangingLamp.name = 'hangingLamp';
    hangingLamp.position.set(bx, ceilY - 0.12, bz);

    const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.12, 8), steelMat);
    lampCord.position.y = -0.56; hangingLamp.add(lampCord);

    const shadeMat = new THREE.MeshStandardMaterial({ color: 0x264c3d, metalness: 0.35, roughness: 0.35, side: THREE.DoubleSide });
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.24, 20, 1, true), shadeMat);
    shade.position.y = -1.16; hangingLamp.add(shade);

    const bulbCenterMat = new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffc670, emissiveIntensity: 1.8 });
    registerEmissive(bulbCenterMat, 1.8);
    const bulbCenter = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), bulbCenterMat);
    bulbCenter.position.y = -1.20; hangingLamp.add(bulbCenter);
    basementGroup.add(hangingLamp);

    const bLight = new THREE.PointLight(0xffcb8a, 1.65, 22);
    bLight.position.set(bx, ceilY - 1.48, bz);
    registerLight(bLight, 1.65);

    const workshopLight = new THREE.PointLight(0xffb46e, 0.9, 9.5);
    workshopLight.position.set(21.2, floorY + 1.85, 4.1);
    registerLight(workshopLight, 0.9);

    // ------------------------------------------------------------------
    // 1) KAZAN / KOMBİ & BORU AĞI (main.js çarpışma: x: 17.0..18.2, z: 3.3..4.5)
    // ------------------------------------------------------------------
    const boilerGrp = new THREE.Group();
    boilerGrp.position.set(17.6, floorY, 3.9);
    basementGroup.add(boilerGrp);

    // Beton kaide
    const bPad = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.12, 22), bStepMat);
    bPad.position.y = 0.06; boilerGrp.add(bPad);

    // Gövde & kubbeli kapak
    const bTank = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 1.95, 22), steelMat);
    bTank.position.y = 1.09; boilerGrp.add(bTank);
    const bDome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), steelMat);
    bDome.scale.set(1, 0.45, 1); bDome.position.y = 2.06; boilerGrp.add(bDome);

    // Çember perçin bantları
    [0.45, 1.08, 1.75].forEach(ry => {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.022, 8, 26), pipeIronMat);
        band.rotation.x = Math.PI / 2; band.position.y = ry; boilerGrp.add(band);
    });

    // Döküm demir ocak kapağı + titreyen kor ateşi yarığı!
    const fireboxDoor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.08), new THREE.MeshStandardMaterial({ color: 0x222529, metalness: 0.7, roughness: 0.6 }));
    fireboxDoor.position.set(0, 0.62, 0.53); boilerGrp.add(fireboxDoor);
    const fireGlowMat = new THREE.MeshBasicMaterial({ color: 0xff6b22 });
    registerEmissive(fireGlowMat, 1.0);
    const fireboxGlow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.09), fireGlowMat);
    fireboxGlow.name = 'fireboxGlow';
    fireboxGlow.position.set(0, 0.64, 0.532); boilerGrp.add(fireboxGlow);
    const doorLatch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.04), brassMat);
    doorLatch.position.set(0.16, 0.62, 0.585); boilerGrp.add(doorLatch);

    // Basınç göstergesi (analog kadran)
    const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 10), brassMat);
    gStem.rotation.x = Math.PI / 2; gStem.position.set(0.28, 1.48, 0.55); boilerGrp.add(gStem);
    const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.04, 20), brassMat);
    gBody.rotation.x = Math.PI / 2; gBody.position.set(0.28, 1.48, 0.62); boilerGrp.add(gBody);
    const gFace = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), new THREE.MeshBasicMaterial({ map: makeGaugeTex() }));
    gFace.position.set(0.28, 1.48, 0.642); boilerGrp.add(gFace);

    // Kırmızı vana tekerleği
    const vStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), brassMat);
    vStem.rotation.z = Math.PI / 2; vStem.position.set(0.58, 1.28, 0.14); boilerGrp.add(vStem);
    const vWheel = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 16), redValveMat);
    vWheel.rotation.y = Math.PI / 2; vWheel.position.set(0.66, 1.28, 0.14); boilerGrp.add(vWheel);
    const vSpoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.22, 0.018), redValveMat);
    vSpoke1.position.set(0.66, 1.28, 0.14); boilerGrp.add(vSpoke1);
    const vSpoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.018, 0.22), redValveMat);
    vSpoke2.position.set(0.66, 1.28, 0.14); boilerGrp.add(vSpoke2);

    // Galvanizli baca & tavan boru şebekesi
    const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.6, 16), ductMat);
    flue.position.set(0, 3.9, -0.05); boilerGrp.add(flue);

    // Tavandan Boydan Boya Geçen Borular
    const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 9.8, 12), pipeIronMat);
    mainPipe.rotation.z = Math.PI / 2; mainPipe.position.set(bx, ceilY - 0.36, 3.9); basementGroup.add(mainPipe);
    const copperPipe1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 9.8, 10), copperMat);
    copperPipe1.rotation.z = Math.PI / 2; copperPipe1.position.set(bx, ceilY - 0.36, 4.18); basementGroup.add(copperPipe1);
    const bigDuct = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.28, 0.42), ductMat);
    bigDuct.position.set(bx, ceilY - 0.32, 5.2); basementGroup.add(bigDuct);
    for (let px = 17.8; px <= 25.8; px += 2.0) {
        const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.46), steelMat);
        hanger.position.set(px, ceilY - 0.26, 5.2); basementGroup.add(hanger);
    }

    // ------------------------------------------------------------------
    // 2) ÇELİK AĞIR YÜK DEPO RAFI & DOLU MALZEMELER (main.js çarpışma: x: 24.8..26.7, z: 3.4..5.8)
    // ------------------------------------------------------------------
    const shelfX = 25.5, shelfZ = 4.6;
    const rackGrp = new THREE.Group();
    rackGrp.position.set(shelfX, floorY, shelfZ);
    basementGroup.add(rackGrp);

    for (let rx of [-0.62, 0.62]) {
        for (let rz of [-1.12, 0, 1.12]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.75, 0.06), steelMat);
            post.position.set(rx, 1.375, rz); rackGrp.add(post);
        }
    }
    const shelfLevels = [0.28, 0.96, 1.66, 2.34];
    shelfLevels.forEach(sy => {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.048, 2.32), stairWoodMat);
        plank.position.set(0, sy, 0); rackGrp.add(plank);
    });

    const boxTex1 = makeStencilBoxTex('#b38d62', 'TOOLS');
    const boxTex2 = makeStencilBoxTex('#a37d56', '1998');
    const boxMat1 = new THREE.MeshStandardMaterial({ map: boxTex1, roughness: 0.9 });
    const boxMat2 = new THREE.MeshStandardMaterial({ map: boxTex2, roughness: 0.9 });

    // Raf 1: Plastik saklama kutuları & boya kovaları
    const toteBlue = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.56), new THREE.MeshStandardMaterial({ color: 0x2f5f8a, roughness: 0.42 }));
    toteBlue.position.set(-0.08, 0.515, -0.58); rackGrp.add(toteBlue);
    const toteLid = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.60), new THREE.MeshStandardMaterial({ color: 0x1e405e, roughness: 0.45 }));
    toteLid.position.set(-0.08, 0.74, -0.58); rackGrp.add(toteLid);

    const paintCols = [0xc94238, 0x3b7385, 0xd4ad42, 0xe8e4da];
    paintCols.forEach((col, pi) => {
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.25, 14), new THREE.MeshStandardMaterial({ color: col, metalness: 0.25, roughness: 0.42 }));
        can.position.set(-0.24 + (pi % 2) * 0.28, 0.43, 0.34 + Math.floor(pi / 2) * 0.32);
        rackGrp.add(can);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.114, 0.02, 14), ductMat);
        lid.position.set(can.position.x, 0.56, can.position.z); rackGrp.add(lid);
    });

    // Raf 2: Karton koliler & kırmızı metal alet çantası
    const cb1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.52), boxMat1);
    cb1.position.set(-0.10, 1.205, -0.58); cb1.rotation.y = 0.09; rackGrp.add(cb1);
    const cb2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.46), boxMat2);
    cb2.position.set(-0.02, 1.175, 0.05); cb2.rotation.y = -0.14; rackGrp.add(cb2);
    const tBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.24), redValveMat);
    tBox.position.set(-0.08, 1.095, 0.68); tBox.rotation.y = 0.18; rackGrp.add(tBox);
    const tHandle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.025), ductMat);
    tHandle.position.set(-0.08, 1.225, 0.68); tHandle.rotation.y = 0.18; rackGrp.add(tHandle);

    // Raf 3: Konserve/cam kavanozlar & sarmal kablo
    const jarColors = [0xd68c2e, 0x5c8a45, 0xa83834, 0xe8d08e, 0x628099];
    jarColors.forEach((jc, ji) => {
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.19, 12), new THREE.MeshStandardMaterial({ color: jc, roughness: 0.22, transparent: true, opacity: 0.85 }));
        jar.position.set(-0.22 + (ji % 3) * 0.17, 1.78, -0.68 + Math.floor(ji / 3) * 0.22); rackGrp.add(jar);
        const jLid = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.024, 12), brassMat);
        jLid.position.set(jar.position.x, 1.885, jar.position.z); rackGrp.add(jLid);
    });
    const coilCord = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.036, 10, 20), new THREE.MeshStandardMaterial({ color: 0xe37622, roughness: 0.5 }));
    coilCord.rotation.x = Math.PI / 2; coilCord.position.set(-0.1, 1.72, 0.58); rackGrp.add(coilCord);

    // Raf 4: Üst koliler
    const cb3 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.64), boxMat2);
    cb3.position.set(0.02, 2.575, -0.45); rackGrp.add(cb3);
    const cb4 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.58), boxMat1);
    cb4.position.set(-0.06, 2.545, 0.48); cb4.rotation.y = 0.22; rackGrp.add(cb4);

    // ------------------------------------------------------------------
    // 3) SANDIK, PALET & VARİL KÖŞESİ (main.js çarpışma: x: 23.8..26.7, z: 11.2..13.0)
    // ------------------------------------------------------------------
    function makeCrate(w, h, d, labelText) {
        const cg = new THREE.Group();
        const inner = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, h - 0.06, d - 0.06), new THREE.MeshStandardMaterial({ map: makeStencilBoxTex('#755436', labelText), roughness: 0.88 }));
        cg.add(inner);
        // Köşe çerçeve çıtaları
        [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => {
            const p = new THREE.Mesh(new THREE.BoxGeometry(0.065, h, 0.065), darkWoodMat);
            p.position.set(sx * (w * 0.5 - 0.032), 0, sz * (d * 0.5 - 0.032)); cg.add(p);
        });
        [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sy, sz]) => {
            const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.065, 0.065), darkWoodMat);
            p.position.set(0, sy * (h * 0.5 - 0.032), sz * (d * 0.5 - 0.032)); cg.add(p);
        });
        [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sy]) => {
            const p = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, d), darkWoodMat);
            p.position.set(sx * (w * 0.5 - 0.032), sy * (h * 0.5 - 0.032), 0); cg.add(p);
        });
        return cg;
    }

    // Euro-palet
    const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.09, 1.3), stairWoodMat);
    pallet.position.set(25.55, floorY + 0.045, 11.95); basementGroup.add(pallet);

    const cr1 = makeCrate(1.12, 1.0, 1.12, 'HEAVY');
    cr1.position.set(25.55, floorY + 0.59, 11.95); basementGroup.add(cr1);
    const cr2 = makeCrate(0.84, 0.78, 0.84, 'OLD');
    cr2.position.set(25.45, floorY + 1.48, 11.88); cr2.rotation.y = 0.24; basementGroup.add(cr2);

    // Çelik variller
    function addBarrel(x, z, hex) {
        const bg = new THREE.Group();
        bg.position.set(x, floorY, z);
        const bm = new THREE.MeshStandardMaterial({ color: hex, metalness: 0.45, roughness: 0.46 });
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.94, 20), bm);
        cyl.position.y = 0.47; bg.add(cyl);
        [0.08, 0.34, 0.60, 0.88].forEach(hy => {
            const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.326, 0.015, 8, 22), bm);
            hoop.rotation.x = Math.PI / 2; hoop.position.y = hy; bg.add(hoop);
        });
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 10), brassMat);
        cap.position.set(0.14, 0.955, 0.08); bg.add(cap);
        basementGroup.add(bg);
    }
    addBarrel(24.32, 12.15, 0x2f5370);
    addBarrel(24.22, 11.42, 0x8f2c24);

    // ------------------------------------------------------------------
    // 4) ATÖLYE ÇALIŞMA TEZGAHI & ALET PANOSU (Kuzey duvarı x: 20.1..23.1, z: 3.05..3.80)
    // ------------------------------------------------------------------
    const benchGrp = new THREE.Group();
    benchGrp.position.set(21.6, floorY, 3.44);
    basementGroup.add(benchGrp);

    const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.075, 0.78), stairWoodMat);
    benchTop.position.y = 0.92; benchGrp.add(benchTop);
    const benchShelf = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.045, 0.66), darkWoodMat);
    benchShelf.position.y = 0.28; benchGrp.add(benchShelf);
    [[-1.26, -0.32], [1.26, -0.32], [-1.26, 0.32], [1.26, 0.32]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.92, 0.085), darkWoodMat);
        leg.position.set(lx, 0.46, lz); benchGrp.add(leg);
    });

    // Alt rafta ekstra boya kutuları
    const bCan = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 14), new THREE.MeshStandardMaterial({ color: 0x3b6e56, roughness: 0.42 }));
    bCan.position.set(-0.78, 0.43, 0); benchGrp.add(bCan);

    // Delikli alet panosu (pegboard)
    const peg = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.95), new THREE.MeshStandardMaterial({ map: makePegboardTex(), roughness: 0.85 }));
    peg.position.set(0, 1.48, -0.40); benchGrp.add(peg);
    const pegFrame = new THREE.Mesh(new THREE.BoxGeometry(2.62, 1.02, 0.03), darkWoodMat);
    pegFrame.position.set(0, 1.48, -0.42); benchGrp.add(pegFrame);

    // Panodaki 3D aletler: çekiç, testere, 3 tornavida, 2 İngiliz anahtarı
    const hammerHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.36, 8), stairWoodMat);
    hammerHandle.position.set(-0.82, 1.48, -0.37); benchGrp.add(hammerHandle);
    const hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.048, 0.048), steelMat);
    hammerHead.position.set(-0.82, 1.66, -0.37); benchGrp.add(hammerHead);

    const sawBlade = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.11, 0.012), ductMat);
    sawBlade.position.set(-0.22, 1.64, -0.37); benchGrp.add(sawBlade);
    const sawGrip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.025), redValveMat);
    sawGrip.position.set(0.06, 1.62, -0.37); benchGrp.add(sawGrip);

    [0.38, 0.50, 0.62].forEach((tx, idx) => {
        const sGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.11, 8), idx === 1 ? redValveMat : new THREE.MeshStandardMaterial({ color: 0xe8b525, roughness: 0.4 }));
        sGrip.position.set(tx, 1.62, -0.37); benchGrp.add(sGrip);
        const sShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.005, 0.18, 8), ductMat);
        sShaft.position.set(tx, 1.48, -0.37); benchGrp.add(sShaft);
    });
    [0.84, 0.98].forEach((wx, idx) => {
        const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.036, idx === 0 ? 0.28 : 0.22, 0.015), ductMat);
        wrench.position.set(wx, 1.54, -0.37); benchGrp.add(wrench);
    });

    // Tezgah üstü mengene, plan kağıdı, vida kavanozu ve mafsallı çalışma lambası
    const viseBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.18), steelMat);
    viseBase.position.set(-1.12, 1.01, 0.22); benchGrp.add(viseBase);
    const viseJaw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.18), steelMat);
    viseJaw.position.set(-1.02, 1.05, 0.22); benchGrp.add(viseJaw);

    const blueprint = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.48), new THREE.MeshStandardMaterial({ color: 0x28568a, roughness: 0.78 }));
    blueprint.rotation.x = -Math.PI / 2; blueprint.rotation.z = 0.08; blueprint.position.set(0.18, 0.96, 0.06); benchGrp.add(blueprint);

    const oilCan = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.14, 14), redValveMat);
    oilCan.position.set(0.76, 1.03, -0.14); benchGrp.add(oilCan);
    const oilSpout = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.14, 10), brassMat);
    oilSpout.position.set(0.76, 1.15, -0.14); benchGrp.add(oilSpout);

    // Tezgah lambası
    const dBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 0.03, 14), steelMat);
    dBase.position.set(1.08, 0.97, -0.22); benchGrp.add(dBase);
    const dArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.46, 8), steelMat);
    dArm.position.set(1.02, 1.18, -0.18); dArm.rotation.z = 0.28; benchGrp.add(dArm);
    const dShade = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.11, 14), shadeMat);
    dShade.position.set(0.92, 1.36, -0.14); dShade.rotation.z = 0.65; benchGrp.add(dShade);
    const dBulb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), cageGlowMat);
    dBulb.position.set(0.92, 1.31, -0.14); benchGrp.add(dBulb);

    // Tezgahın önünde küçük ahşap tabure
    const wStool = new THREE.Group();
    wStool.position.set(21.4, floorY, 4.12);
    const sSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.045, 16), stairWoodMat);
    sSeat.position.y = 0.60; wStool.add(sSeat);
    for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.61, 8), darkWoodMat);
        sl.position.set(Math.cos(a) * 0.13, 0.30, Math.sin(a) * 0.13);
        sl.rotation.set(-Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12);
        wStool.add(sl);
    }
    basementGroup.add(wStool);

    // ------------------------------------------------------------------
    // 5) DUVAR & KÖŞE DETAYLARI: SİGORTA PANOSU, YANGIN TÜPÜ, DART TAHTASI, FAN, ASKILIK
    // ------------------------------------------------------------------

    // Sigorta panosu (Batı duvarı, merdivenin yanında x: 16.75, z: 10.35)
    const fuseGrp = new THREE.Group();
    fuseGrp.position.set(xWest + 0.08, floorY + 1.55, 10.35);
    const fuseBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.78, 0.56), new THREE.MeshStandardMaterial({ color: 0x5c646c, metalness: 0.5, roughness: 0.55 }));
    fuseGrp.add(fuseBox);
    const warn = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), new THREE.MeshBasicMaterial({ map: makeWarningDecalTex(), transparent: true }));
    warn.rotation.y = Math.PI / 2; warn.position.set(0.083, 0.08, 0); fuseGrp.add(warn);
    // Tavana uzanan metal elektrik boruları
    [-0.14, 0.14].forEach(czOff => {
        const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.8, 8), ductMat);
        conduit.position.set(0, 2.28, czOff); fuseGrp.add(conduit);
    });
    basementGroup.add(fuseGrp);

    // Yangın söndürücü (Batı duvarı, merdivenin kuzeyi x: 16.82, z: 6.1)
    const extGrp = new THREE.Group();
    extGrp.position.set(xWest + 0.14, floorY + 1.05, 6.08);
    const extBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.48, 14), redValveMat);
    extGrp.add(extBody);
    const extTop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.09, 10), brassMat);
    extTop.position.y = 0.28; extGrp.add(extTop);
    const extHose = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0x16181a, roughness: 0.7 }));
    extHose.position.set(0.05, 0.14, 0.09); extHose.rotation.z = -0.15; extGrp.add(extHose);
    basementGroup.add(extGrp);

    // Dart tahtası + 3 saplanmış dart oku (Doğu duvarı x: 26.64, z: 8.0)
    const dartGrp = new THREE.Group();
    dartGrp.position.set(xEast - 0.05, floorY + 1.72, 8.0);
    dartGrp.rotation.y = -Math.PI / 2;
    const dBack = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.86, 0.04), darkWoodMat);
    dartGrp.add(dBack);
    const dBoard = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.045, 28), new THREE.MeshStandardMaterial({ map: makeDartboardTex(), roughness: 0.85 }));
    dBoard.rotation.x = Math.PI / 2; dBoard.position.z = 0.025; dartGrp.add(dBoard);
    [[0.02, 0.04, 0xc92c2c], [-0.08, -0.06, 0x2678b8], [0.11, -0.03, 0xc92c2c]].forEach(([dx, dy, dc]) => {
        const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.004, 0.14, 6), new THREE.MeshStandardMaterial({ color: dc }));
        arrow.rotation.x = Math.PI / 2 + 0.08; arrow.position.set(dx, dy, 0.11); dartGrp.add(arrow);
    });
    basementGroup.add(dartGrp);

    // Doğu duvarı yüksek havalandırma fanı (animasyonlu döner!)
    const fanGrp = new THREE.Group();
    fanGrp.position.set(xEast - 0.04, ceilY - 0.92, 8.0);
    const fanFrame = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 10, 22), steelMat);
    fanFrame.rotation.y = Math.PI / 2; fanGrp.add(fanFrame);
    const fanBladeGrp = new THREE.Group();
    fanBladeGrp.name = 'fanBladeGrp';
    for (let i = 0; i < 4; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.11, 0.28), ductMat);
        const a = (i / 4) * Math.PI * 2;
        blade.position.set(0, Math.sin(a) * 0.16, Math.cos(a) * 0.16);
        blade.rotation.x = -a;
        fanBladeGrp.add(blade);
    }
    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12), steelMat);
    fanHub.rotation.z = Math.PI / 2; fanBladeGrp.add(fanHub);
    fanGrp.add(fanBladeGrp);
    basementGroup.add(fanGrp);

    // Güney duvarı ahşap bahçe aleti askısı: süpürge & kürek
    const rackBar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.05), darkWoodMat);
    rackBar.position.set(21.0, floorY + 1.48, zSouth - 0.04); basementGroup.add(rackBar);
    const broomStick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.38, 8), stairWoodMat);
    broomStick.position.set(20.6, floorY + 0.80, zSouth - 0.12); broomStick.rotation.x = -0.05; basementGroup.add(broomStick);
    const broomHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.09), new THREE.MeshStandardMaterial({ color: 0xbda068, roughness: 0.96 }));
    broomHead.position.set(20.6, floorY + 0.09, zSouth - 0.15); basementGroup.add(broomHead);

    const shovelStick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.34, 8), stairWoodMat);
    shovelStick.position.set(21.2, floorY + 0.78, zSouth - 0.12); shovelStick.rotation.x = -0.04; basementGroup.add(shovelStick);
    const shovelBlade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.02), pipeIronMat);
    shovelBlade.position.set(21.2, floorY + 0.14, zSouth - 0.14); basementGroup.add(shovelBlade);

    // Güney kenarda küçük eski sehpa & fener
    const sideTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.56, 14), darkWoodMat);
    sideTbl.position.set(19.2, floorY + 0.28, zSouth - 0.45); basementGroup.add(sideTbl);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.22, 10), redValveMat);
    lantern.position.set(19.2, floorY + 0.67, zSouth - 0.45); basementGroup.add(lantern);

    // Işıkta hafifçe süzülen ince toz tanecikleri (Points)
    const dustCount = 90;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3]     = bx + (Math.random() - 0.5) * 6.5;
        dustPos[i * 3 + 1] = floorY + 0.8 + Math.random() * 4.2;
        dustPos[i * 3 + 2] = bz + (Math.random() - 0.5) * 6.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMotes = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffe4b8, size: 0.032, transparent: true, opacity: 0.42, depthWrite: false }));
    dustMotes.name = 'dustMotes';
    basementGroup.add(dustMotes);

    // ------------------------------------------------------------------
    // CANLI BODRUM ANİMASYONLARI (roomMixers ile sadece oda görünürken çalışır!)
    // ------------------------------------------------------------------
    try {
        const mixer = new THREE.AnimationMixer(basementGroup);
        const tracks = [
            // Yavaş dönen havalandırma fanı
            new THREE.NumberKeyframeTrack('fanBladeGrp.rotation[x]', [0, 1.0, 2.0, 3.0, 4.0], [0, Math.PI, Math.PI * 2, Math.PI * 3, Math.PI * 4]),
            // Asma lambanın neredeyse hissedilmeyen hafif salınımı
            new THREE.NumberKeyframeTrack('hangingLamp.rotation[z]', [0, 2.0, 4.0], [-0.022, 0.022, -0.022]),
            // Kazan kor ateşinin hafif titreşimi
            new THREE.VectorKeyframeTrack('fireboxGlow.scale', [0, 0.4, 0.9, 1.5, 2.2, 2.9, 3.5, 4.0], [
                1, 1, 1,  1.02, 1.12, 1,  0.98, 0.86, 1,  1.04, 1.18, 1,
                0.96, 0.92, 1,  1.03, 1.10, 1,  0.99, 0.88, 1,  1, 1, 1
            ]),
            // Toz taneciklerinin hafif yükselip alçalması
            new THREE.NumberKeyframeTrack('dustMotes.position[y]', [0, 2.0, 4.0], [0, 0.14, 0])
        ];
        const clip = new THREE.AnimationClip('basementAmbient', 4.0, tracks);
        const action = mixer.clipAction(clip);
        action.loop = THREE.LoopRepeat;
        action.play();
        roomMixers.push({ room: 'BASEMENT', mixer });
    } catch (e) {
        console.warn('Bodrum animasyonları başlatılamadı:', e);
    }
}

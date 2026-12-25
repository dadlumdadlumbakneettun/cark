// --- START OF FILE room-toilet.js ---

function buildToiletRoom() {
    const toiletGroup = new THREE.Group();
    scene.add(toiletGroup);
    roomGroups.TOILET_ROOM = toiletGroup;
    roomLights.TOILET_ROOM = [];

    // Oda sınırları: x: 2.70 .. 7.50 | z: -11.80 .. -6.40 | y: 0 .. 3.80
    // Kapı (Batı duvarı x = 2.70): z: -8.20 .. -6.40
    const cx = 5.1, cz = -9.1;
    const roomW = 4.8, roomD = 5.4, roomH = 3.8;
    const xMin = 2.7, xMax = 7.5, zMin = -11.8, zMax = -6.4;

    // ------------------------------------------------------------------
    // YARDIMCI PROSEDÜREL DOKULAR
    // ------------------------------------------------------------------
    function makeHexOrFloorTex() {
        const S = 512;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        const bc = document.createElement('canvas'); bc.width = S; bc.height = S;
        const bCtx = bc.getContext('2d');

        ctx.fillStyle = '#7f7a72'; ctx.fillRect(0, 0, S, S);
        bCtx.fillStyle = '#383838'; bCtx.fillRect(0, 0, S, S);

        const cols = 4, rows = 4;
        const tw = S / cols, th = S / rows;

        for (let r = 0; r < rows; r++) {
            for (let col = 0; col < cols; col++) {
                const x = col * tw + 3, y = r * th + 3, w = tw - 6, h = th - 6;
                const shade = 208 + Math.floor(Math.random() * 20);
                ctx.fillStyle = `rgb(${shade + 4}, ${shade + 1}, ${shade - 5})`;
                ctx.fillRect(x, y, w, h);

                // Hafif mermer damarları
                ctx.save();
                ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
                for (let v = 0; v < 4; v++) {
                    ctx.strokeStyle = v % 2 === 0 ? 'rgba(130,122,110,0.16)' : 'rgba(255,255,255,0.22)';
                    ctx.lineWidth = 1.2 + Math.random() * 2.4;
                    ctx.beginPath();
                    let vx = x + Math.random() * w, vy = y;
                    ctx.moveTo(vx, vy);
                    for (let s = 1; s <= 5; s++) {
                        vx += (Math.random() - 0.5) * 44;
                        vy = y + (h * s) / 5;
                        ctx.lineTo(vx, vy);
                    }
                    ctx.stroke();
                }
                ctx.restore();

                bCtx.fillStyle = '#d8d8d8';
                bCtx.fillRect(x, y, w, h);
            }
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2.5, 2.8);
        const bump = new THREE.CanvasTexture(bc);
        bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
        bump.repeat.set(2.5, 2.8);
        return { tex, bump };
    }

    function makeSubwayTileTex(baseRGB, groutHex, cols, rows, repX, repY) {
        const S = 512;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        const bc = document.createElement('canvas'); bc.width = S; bc.height = S;
        const bCtx = bc.getContext('2d');

        ctx.fillStyle = groutHex; ctx.fillRect(0, 0, S, S);
        bCtx.fillStyle = '#282828'; bCtx.fillRect(0, 0, S, S);

        const tw = S / cols, th = S / rows;
        for (let r = 0; r < rows; r++) {
            const offset = (r % 2 === 1) ? tw * 0.5 : 0;
            for (let col = -1; col <= cols; col++) {
                const x = col * tw + offset + 2;
                const y = r * th + 2;
                const w = tw - 4, h = th - 4;
                const jitter = Math.floor((Math.random() - 0.5) * 14);
                const cr = Math.max(0, Math.min(255, baseRGB[0] + jitter));
                const cg = Math.max(0, Math.min(255, baseRGB[1] + jitter));
                const cb = Math.max(0, Math.min(255, baseRGB[2] + jitter));

                const grad = ctx.createLinearGradient(x, y, x, y + h);
                grad.addColorStop(0, `rgb(${Math.min(255, cr + 10)},${Math.min(255, cg + 10)},${Math.min(255, cb + 10)})`);
                grad.addColorStop(1, `rgb(${Math.max(0, cr - 10)},${Math.max(0, cg - 10)},${Math.max(0, cb - 10)})`);
                ctx.fillStyle = grad;
                ctx.fillRect(x, y, w, h);

                bCtx.fillStyle = '#e6e6e6';
                bCtx.fillRect(x + 1, y + 1, w - 2, h - 2);
            }
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repX, repY);
        const bump = new THREE.CanvasTexture(bc);
        bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
        bump.repeat.set(repX, repY);
        return { tex, bump };
    }

    function makePlasterWallTex() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#dad4c8'; ctx.fillRect(0, 0, S, S);
        for (let i = 0; i < 4500; i++) {
            const v = Math.random() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(60,52,42,0.04)';
            ctx.fillStyle = v;
            ctx.fillRect(Math.random() * S, Math.random() * S, 2 + Math.random() * 2, 2 + Math.random() * 2);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 2);
        return tex;
    }

    function makeMarbleTex() {
        const S = 512;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ebe8e2'; ctx.fillRect(0, 0, S, S);
        for (let i = 0; i < 18; i++) {
            ctx.strokeStyle = i % 3 === 0 ? 'rgba(182,158,120,0.22)' : 'rgba(118,122,128,0.20)';
            ctx.lineWidth = 1 + Math.random() * 3.5;
            ctx.beginPath();
            let px = Math.random() * S, py = Math.random() * S;
            ctx.moveTo(px, py);
            for (let s = 0; s < 8; s++) {
                px += (Math.random() - 0.35) * 90;
                py += (Math.random() - 0.5) * 70;
                ctx.lineTo(px, py);
            }
            ctx.stroke();
        }
        return new THREE.CanvasTexture(c);
    }

    function makeFoamWaterTex() {
        const S = 512;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        // Sıcak turkuaz-süt banyo suyu tabanı
        const base = ctx.createRadialGradient(S * 0.5, S * 0.5, 40, S * 0.5, S * 0.5, S * 0.56);
        base.addColorStop(0, '#c8eef2');
        base.addColorStop(0.55, '#a6dce4');
        base.addColorStop(1, '#e8f6f8');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, S, S);

        // Yumuşak köpük bulutları
        for (let i = 0; i < 240; i++) {
            const x = Math.random() * S, y = Math.random() * S;
            const r = 12 + Math.random() * 44;
            const g = ctx.createRadialGradient(x, y, 2, x, y, r);
            g.addColorStop(0, 'rgba(255,255,255,0.92)');
            g.addColorStop(0.7, 'rgba(242,250,255,0.58)');
            g.addColorStop(1, 'rgba(242,250,255,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        }

        // İnce sabun kabarcığı halkaları
        for (let i = 0; i < 650; i++) {
            const x = Math.random() * S, y = Math.random() * S;
            const r = 2 + Math.random() * 9;
            ctx.strokeStyle = `rgba(255,255,255,${0.35 + Math.random() * 0.5})`;
            ctx.lineWidth = 0.8 + Math.random() * 1.1;
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
        }
        const tex = new THREE.CanvasTexture(c);
        return tex;
    }

    function makeFabricTex(baseHex, stripeHex, isWoven) {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex; ctx.fillRect(0, 0, S, S);
        if (isWoven) {
            for (let y = 0; y < S; y += 8) {
                for (let x = 0; x < S; x += 8) {
                    ctx.fillStyle = ((x / 8 + y / 8) % 2 === 0) ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.08)';
                    ctx.fillRect(x, y, 7, 7);
                }
            }
        } else {
            for (let i = 0; i < 3200; i++) {
                ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
                ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
            }
            if (stripeHex) {
                ctx.fillStyle = stripeHex;
                ctx.fillRect(0, S * 0.14, S, 10);
                ctx.fillRect(0, S * 0.82, S, 10);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    function makeBathroomArtTex(mode) {
        const c = document.createElement('canvas'); c.width = 256; c.height = 320;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#f5f1e8'; ctx.fillRect(0, 0, 256, 320);

        // Paspartu çerçeve çizgisi
        ctx.strokeStyle = '#d3cbbd'; ctx.lineWidth = 3;
        ctx.strokeRect(20, 20, 216, 280);

        if (mode === 'duck') {
            // Sevimli suluboya ördek & köpük posteri
            const bg = ctx.createRadialGradient(128, 160, 20, 128, 160, 130);
            bg.addColorStop(0, '#cfeef2'); bg.addColorStop(1, '#f5f1e8');
            ctx.fillStyle = bg; ctx.fillRect(28, 28, 200, 264);

            // Su dalgası
            ctx.fillStyle = '#8ecad4';
            ctx.beginPath(); ctx.ellipse(128, 210, 82, 28, 0, 0, Math.PI * 2); ctx.fill();

            // Ördek silueti
            ctx.fillStyle = '#f7cf3a';
            ctx.beginPath(); ctx.ellipse(124, 180, 44, 30, -0.05, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(148, 134, 24, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f28c28';
            ctx.beginPath(); ctx.ellipse(174, 136, 13, 7, 0.08, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1f2328';
            ctx.beginPath(); ctx.arc(156, 128, 3.6, 0, Math.PI * 2); ctx.fill();

            // Baloncuklar
            const bubbles = [[76, 120, 11], [95, 86, 15], [122, 68, 8], [182, 92, 10], [66, 154, 7]];
            bubbles.forEach(([bx, by, br]) => {
                ctx.fillStyle = 'rgba(255,255,255,0.65)';
                ctx.strokeStyle = '#9ac8d1'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            });

            ctx.fillStyle = '#365661';
            ctx.font = 'bold 20px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText('RELAX & SOAK', 128, 268);
        } else {
            // Minimalist botanik okaliptüs dalı posteri
            ctx.strokeStyle = '#536b58'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(128, 250); ctx.quadraticCurveTo(116, 165, 138, 66); ctx.stroke();
            const leaves = [
                [122, 212, -0.8], [134, 198, 0.7], [116, 174, -0.9], [138, 160, 0.8],
                [118, 136, -0.75], [140, 122, 0.65], [125, 98, -0.6], [142, 86, 0.5]
            ];
            leaves.forEach(([lx, ly, rot]) => {
                ctx.save(); ctx.translate(lx, ly); ctx.rotate(rot);
                ctx.fillStyle = Math.random() > 0.5 ? '#6d8d73' : '#85a68a';
                ctx.beginPath(); ctx.ellipse(0, -14, 11, 20, 0, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            });
            ctx.fillStyle = '#47574b';
            ctx.font = 'italic 16px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText('Breathe', 128, 276);
        }
        return new THREE.CanvasTexture(c);
    }

    function makeFauxMirrorTex() {
        const c = document.createElement('canvas'); c.width = 512; c.height = 512;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 512, 512);
        g.addColorStop(0, '#c8d6df');
        g.addColorStop(0.35, '#9ab0be');
        g.addColorStop(0.65, '#b6cad6');
        g.addColorStop(1, '#7d93a1');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);

        // Yumuşak diyagonal cam parlaması
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.moveTo(80, 0); ctx.lineTo(175, 0); ctx.lineTo(0, 290); ctx.lineTo(0, 180);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.moveTo(220, 0); ctx.lineTo(255, 0); ctx.lineTo(25, 390); ctx.lineTo(0, 355);
        ctx.closePath(); ctx.fill();

        // Alt kenarda hafif buğu
        const fog = ctx.createLinearGradient(0, 340, 0, 512);
        fog.addColorStop(0, 'rgba(255,255,255,0)');
        fog.addColorStop(1, 'rgba(240,248,252,0.42)');
        ctx.fillStyle = fog; ctx.fillRect(0, 340, 512, 172);
        return new THREE.CanvasTexture(c);
    }

    function makeRoundedRectShape(w, h, r) {
        const s = new THREE.Shape();
        const hw = w / 2, hh = h / 2;
        s.moveTo(-hw + r, -hh);
        s.lineTo(hw - r, -hh);
        s.quadraticCurveTo(hw, -hh, hw, -hh + r);
        s.lineTo(hw, hh - r);
        s.quadraticCurveTo(hw, hh, hw - r, hh);
        s.lineTo(-hw + r, hh);
        s.quadraticCurveTo(-hw, hh, -hw, hh - r);
        s.lineTo(-hw, -hh + r);
        s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
        return s;
    }

    function roundedRectPath(w, h, r) {
        const p = new THREE.Path();
        const hw = w / 2, hh = h / 2;
        p.moveTo(-hw + r, -hh);
        p.lineTo(hw - r, -hh);
        p.quadraticCurveTo(hw, -hh, hw, -hh + r);
        p.lineTo(hw, hh - r);
        p.quadraticCurveTo(hw, hh, hw - r, hh);
        p.lineTo(-hw + r, hh);
        p.quadraticCurveTo(-hw, hh, -hw, hh - r);
        p.lineTo(-hw, -hh + r);
        p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
        return p;
    }

    function normalizeShapeUV(geo, w, h) {
        const uv = geo.attributes.uv;
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            uv.setXY(i, (pos.getX(i) + w * 0.5) / w, (pos.getY(i) + h * 0.5) / h);
        }
        uv.needsUpdate = true;
    }

    // ------------------------------------------------------------------
    // MALZEMELER
    // ------------------------------------------------------------------
    const floorData = makeHexOrFloorTex();
    const whiteTile = makeSubwayTileTex([228, 233, 236], '#9aa3aa', 4, 8, 2.2, 1.0);
    const wetTile = makeSubwayTileTex([48, 86, 98], '#2b4750', 4, 8, 1.4, 2.0);
    const plasterTex = makePlasterWallTex();
    const marbleTex = makeMarbleTex();
    const foamTex = makeFoamWaterTex();

    const floorMat = new THREE.MeshStandardMaterial({ map: floorData.tex, bumpMap: floorData.bump, bumpScale: 0.014, roughness: 0.36, metalness: 0.04 });
    const wainscotTileMat = new THREE.MeshStandardMaterial({ map: whiteTile.tex, bumpMap: whiteTile.bump, bumpScale: 0.012, roughness: 0.24, metalness: 0.04, side: THREE.DoubleSide });
    const wetZoneTileMat = new THREE.MeshStandardMaterial({ map: wetTile.tex, bumpMap: wetTile.bump, bumpScale: 0.015, roughness: 0.28, metalness: 0.06, side: THREE.DoubleSide });
    const upperWallMat = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.88, side: THREE.DoubleSide });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0xedeae3, roughness: 0.92 });

    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf8fafa, roughness: 0.14, metalness: 0.05 });
    const ceramicInnerMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f7, roughness: 0.16, metalness: 0.04, side: THREE.DoubleSide });
    const trimWhiteMat = new THREE.MeshStandardMaterial({ color: 0xedeae2, roughness: 0.45 });
    const trimDarkMat = new THREE.MeshStandardMaterial({ color: 0x35424c, roughness: 0.38 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xcfa95c, roughness: 0.24, metalness: 0.88 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd9dfe6, roughness: 0.16, metalness: 0.90 });
    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x2a3b47, roughness: 0.52, metalness: 0.05 });
    const cabinetInsetMat = new THREE.MeshStandardMaterial({ color: 0x22303a, roughness: 0.56 });
    const marbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.18, metalness: 0.06 });
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0xb98d52, roughness: 0.55 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.62 });

    const towelCreamMat = new THREE.MeshStandardMaterial({ map: makeFabricTex('#f0ebe0', '#b8ac98', false), roughness: 0.95 });
    const towelTealMat = new THREE.MeshStandardMaterial({ map: makeFabricTex('#4e7e86', '#cfe2e5', false), roughness: 0.95 });
    const towelSageMat = new THREE.MeshStandardMaterial({ map: makeFabricTex('#8fa899', '#e2ede6', false), roughness: 0.95 });
    const wickerMat = new THREE.MeshStandardMaterial({ map: makeFabricTex('#9a754c', null, true), roughness: 0.85 });

    // ------------------------------------------------------------------
    // AYDINLATMA (roomLights.TOILET_ROOM -> elektrik şalteri & oda görünürlüğü uyumlu)
    // ------------------------------------------------------------------
    const mainLight = new THREE.PointLight(0xfff1dc, 1.0, 11.5);
    mainLight.position.set(cx - 0.15, roomH - 0.45, cz);
    scene.add(mainLight);
    roomLights.TOILET_ROOM.push({ light: mainLight, baseIntensity: 1.0 });

    const vanityLight = new THREE.PointLight(0xffdfb0, 0.78, 5.5);
    vanityLight.position.set(6.75, 2.02, -10.2);
    scene.add(vanityLight);
    roomLights.TOILET_ROOM.push({ light: vanityLight, baseIntensity: 0.78 });

    const tubLight = new THREE.PointLight(0xffcda0, 0.62, 5.2);
    tubLight.position.set(6.25, 1.38, -7.15);
    scene.add(tubLight);
    roomLights.TOILET_ROOM.push({ light: tubLight, baseIntensity: 0.62 });

    // ------------------------------------------------------------------
    // MİMARİ: ZEMİN, TAVAN, İKİ RENKLİ DUVARLAR & KÜVET SERAMİK ALANI
    // ------------------------------------------------------------------
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, cz);
    toiletGroup.add(floor); wallOccluders.push(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, roomH, cz);
    toiletGroup.add(ceil); wallOccluders.push(ceil);

    // Ana duvar gövdeleri (üst sıva kısım + kapı boşluğu)
    const wNorth = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), upperWallMat);
    wNorth.position.set(cx, roomH / 2, zMin); toiletGroup.add(wNorth); wallOccluders.push(wNorth);

    const wSouth = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), upperWallMat);
    wSouth.position.set(cx, roomH / 2, zMax); wSouth.rotation.y = Math.PI; toiletGroup.add(wSouth); wallOccluders.push(wSouth);

    const wEast = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), upperWallMat);
    wEast.position.set(xMax, roomH / 2, cz); wEast.rotation.y = -Math.PI / 2; toiletGroup.add(wEast); wallOccluders.push(wEast);

    // Batı duvarı (kapı boşluğu z: -8.20..-6.40)
    buildWallWithDoorways(toiletGroup, roomD, roomH, xMin, cz, Math.PI / 2, upperWallMat, [
        { u0: -2.70, u1: -0.90, h: 3.10 }
    ]);

    // Alt yarı beyaz metro seramik kaplama (y: 0..1.42) + 3D bordür (y: 1.44) + süpürgelik (y: 0..0.11)
    const wsH = 1.42;
    const addTilePanel = (w, h, x, y, z, rotY, mat) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
        m.position.set(x, y, z); m.rotation.y = rotY;
        toiletGroup.add(m);
    };
    addTilePanel(roomW, wsH, cx, wsH / 2, zMin + 0.008, 0, wainscotTileMat);
    addTilePanel(roomW, wsH, cx, wsH / 2, zMax - 0.008, Math.PI, wainscotTileMat);
    addTilePanel(roomD, wsH, xMax - 0.008, wsH / 2, cz, -Math.PI / 2, wainscotTileMat);
    addTilePanel(3.6, wsH, xMin + 0.008, wsH / 2, -10.0, Math.PI / 2, wainscotTileMat);

    // Küvet köşesi tavana kadar koyu petrol/deniz yeşili ıslak hacim fayansı
    addTilePanel(2.58, 2.75, 6.21, 1.375, zMax - 0.014, Math.PI, wetZoneTileMat);
    addTilePanel(1.52, 2.75, xMax - 0.014, 1.375, -7.16, -Math.PI / 2, wetZoneTileMat);
    // Koyu fayans üst pirinç çıtası
    const wetCapS = new THREE.Mesh(new THREE.BoxGeometry(2.60, 0.032, 0.032), brassMat);
    wetCapS.position.set(6.21, 2.75, zMax - 0.016); toiletGroup.add(wetCapS);
    const wetCapE = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 1.54), brassMat);
    wetCapE.position.set(xMax - 0.016, 2.75, -7.16); toiletGroup.add(wetCapE);
    const wetCapEdge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.75, 0.032), brassMat);
    wetCapEdge.position.set(4.92, 1.375, zMax - 0.016); toiletGroup.add(wetCapEdge);
    const wetCapEdgeE = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.75, 0.032), brassMat);
    wetCapEdgeE.position.set(xMax - 0.016, 1.375, -7.92); toiletGroup.add(wetCapEdgeE);

    // Orta seviye 3D duvar bordürü & alt süpürgelik & tavan kartonpiyer
    const addTrimBar = (len, h, d, x, y, z, rotY, mat) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, d), mat);
        m.position.set(x, y, z); m.rotation.y = rotY;
        toiletGroup.add(m);
    };
    // Bordür
    addTrimBar(roomW, 0.055, 0.032, cx, 1.44, zMin + 0.016, 0, trimDarkMat);
    addTrimBar(2.22, 0.055, 0.032, 3.81, 1.44, zMax - 0.016, 0, trimDarkMat);
    addTrimBar(3.88, 0.055, 0.032, xMax - 0.016, 1.44, -9.86, Math.PI / 2, trimDarkMat);
    addTrimBar(3.55, 0.055, 0.032, xMin + 0.016, 1.44, -10.025, Math.PI / 2, trimDarkMat);
    // Süpürgelik
    addTrimBar(roomW, 0.11, 0.025, cx, 0.055, zMin + 0.013, 0, trimWhiteMat);
    addTrimBar(roomW, 0.11, 0.025, cx, 0.055, zMax - 0.013, 0, trimWhiteMat);
    addTrimBar(roomD, 0.11, 0.025, xMax - 0.013, 0.055, cz, Math.PI / 2, trimWhiteMat);
    addTrimBar(3.55, 0.11, 0.025, xMin + 0.013, 0.055, -10.025, Math.PI / 2, trimWhiteMat);
    // Kartonpiyer (tavan)
    addTrimBar(roomW, 0.12, 0.10, cx, roomH - 0.06, zMin + 0.05, 0, trimWhiteMat);
    addTrimBar(roomW, 0.12, 0.10, cx, roomH - 0.06, zMax - 0.05, 0, trimWhiteMat);
    addTrimBar(roomD, 0.12, 0.10, xMax - 0.05, roomH - 0.06, cz, Math.PI / 2, trimWhiteMat);
    addTrimBar(roomD, 0.12, 0.10, xMin + 0.05, roomH - 0.06, cz, Math.PI / 2, trimWhiteMat);

    // Tavan armatürü (pirinç göbekli buzlu cam kubbe) + havalandırma menfezi
    const ceilFixture = new THREE.Group();
    ceilFixture.position.set(cx - 0.15, roomH - 0.02, cz);
    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.03, 28), trimWhiteMat);
    ceilFixture.add(rosette);
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 12, 28), brassMat);
    brassRing.rotation.x = Math.PI / 2; brassRing.position.y = -0.02; ceilFixture.add(brassRing);
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xfff5e0, emissive: 0xffdea6, emissiveIntensity: 1.15, roughness: 0.25 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), domeMat);
    dome.position.y = -0.02; ceilFixture.add(dome);
    toiletGroup.add(ceilFixture);
    roomLights.TOILET_ROOM.push({ emissiveMat: domeMat, baseEmissive: 1.15 });

    // Tavanda aspiratör / havalandırma menfezi
    const ventGroup = new THREE.Group();
    ventGroup.position.set(4.1, roomH - 0.015, -10.8);
    const ventFrame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.34), trimWhiteMat);
    ventGroup.add(ventFrame);
    for (let i = -3; i <= 3; i++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.018), new THREE.MeshStandardMaterial({ color: 0x626b72, roughness: 0.5 }));
        slat.position.set(0, -0.015, i * 0.036);
        slat.rotation.x = 0.35;
        ventGroup.add(slat);
    }
    toiletGroup.add(ventGroup);

    // ------------------------------------------------------------------
    // BUZLU GECE PENCERESİ (Kuzey duvarı x: 5.75, y: 2.55)
    // ------------------------------------------------------------------
    const winGroup = new THREE.Group();
    winGroup.position.set(5.75, 2.55, zMin + 0.04);
    const winGlassMat = new THREE.MeshStandardMaterial({ color: 0x8bb0cc, emissive: 0x3b6484, emissiveIntensity: 0.85, roughness: 0.22 });
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.88), winGlassMat);
    winGlass.position.z = -0.01; winGroup.add(winGlass);
    const wfTop = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 0.10), trimWhiteMat); wfTop.position.set(0, 0.46, 0.02); winGroup.add(wfTop);
    const wfBot = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 0.18), trimWhiteMat); wfBot.position.set(0, -0.46, 0.05); winGroup.add(wfBot);
    const wfL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.10), trimWhiteMat); wfL.position.set(-0.59, 0, 0.02); winGroup.add(wfL);
    const wfR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.10), trimWhiteMat); wfR.position.set(0.59, 0, 0.02); winGroup.add(wfR);
    const wmV = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.88, 0.04), trimWhiteMat); wmV.position.set(0, 0, 0.01); winGroup.add(wmV);
    const wmH = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.032, 0.04), trimWhiteMat); wmH.position.set(0, 0.04, 0.01); winGroup.add(wmH);
    // Pencere pervazında küçük saksı bitki
    const sillPot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.09, 14), ceramicMat);
    sillPot.position.set(0.36, -0.385, 0.075); winGroup.add(sillPot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f754d, roughness: 0.72 });
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const lf = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), leafMat);
        lf.scale.set(1.4, 0.45, 0.9);
        lf.position.set(0.36 + Math.cos(a) * 0.04, -0.32 + (i % 2) * 0.025, 0.075 + Math.sin(a) * 0.04);
        lf.rotation.set(0.3, -a, 0.5);
        winGroup.add(lf);
    }
    toiletGroup.add(winGroup);
    roomLights.TOILET_ROOM.push({ emissiveMat: winGlassMat, baseEmissive: 0.85 });

    // ------------------------------------------------------------------
    // İÇİ AĞZINA KADAR KÖPÜKLÜ KÜVET + ANNE & YAVRU PLASTİK ÖRDEK
    // (main.js çarpışma kutusu: x: 5.35..7.5, z: -7.55..-6.2 ile tam uyumlu)
    // ------------------------------------------------------------------
    const tubGroup = new THREE.Group();
    tubGroup.position.set(6.43, 0, -6.98);
    toiletGroup.add(tubGroup);

    const tubLen = 2.08, tubWid = 1.08, tubH = 0.56;
    const innerLen = 1.80, innerWid = 0.82;

    // Gerçek oyuklu yuvarlak köşeli küvet gövdesi
    const outerTubShape = makeRoundedRectShape(tubLen, tubWid, 0.28);
    outerTubShape.holes.push(roundedRectPath(innerLen, innerWid, 0.22));
    const tubBodyGeo = new THREE.ExtrudeGeometry(outerTubShape, {
        depth: tubH - 0.06,
        bevelEnabled: true,
        bevelThickness: 0.028,
        bevelSize: 0.02,
        bevelSegments: 4,
        curveSegments: 24
    });
    const tubBody = new THREE.Mesh(tubBodyGeo, ceramicMat);
    tubBody.rotation.x = -Math.PI / 2;
    tubBody.position.y = 0.065;
    tubGroup.add(tubBody);

    // Koyu şık gömme alt kaide
    const plinthShape = makeRoundedRectShape(tubLen - 0.14, tubWid - 0.14, 0.22);
    const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, { depth: 0.055, bevelEnabled: false, curveSegments: 20 });
    const plinth = new THREE.Mesh(plinthGeo, trimDarkMat);
    plinth.rotation.x = -Math.PI / 2; plinth.position.y = 0; tubGroup.add(plinth);

    // Alt taban içi & pirinç gider süzgeci + taşma deliği
    const innerBottomShape = makeRoundedRectShape(innerLen + 0.04, innerWid + 0.04, 0.22);
    const tubBottomGeo = new THREE.ExtrudeGeometry(innerBottomShape, { depth: 0.08, bevelEnabled: false, curveSegments: 20 });
    const tubBottom = new THREE.Mesh(tubBottomGeo, ceramicInnerMat);
    tubBottom.rotation.x = -Math.PI / 2; tubBottom.position.y = 0.06; tubGroup.add(tubBottom);

    // Küvet dış ön panelinde zarif pirinç çizgi çıtaları
    const tubAccentBand = new THREE.Mesh(new THREE.BoxGeometry(tubLen - 0.56, 0.016, 0.012), brassMat);
    tubAccentBand.position.set(0, 0.15, -tubWid / 2 - 0.018); tubGroup.add(tubAccentBand);
    const tubAccentBandTop = new THREE.Mesh(new THREE.BoxGeometry(tubLen - 0.56, 0.016, 0.012), brassMat);
    tubAccentBandTop.position.set(0, 0.50, -tubWid / 2 - 0.018); tubGroup.add(tubAccentBandTop);

    // Taşma deliği (Doğu iç duvarı)
    const overflow = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.015, 18), brassMat);
    overflow.rotation.z = Math.PI / 2; overflow.position.set(innerLen / 2 - 0.01, 0.48, 0); tubGroup.add(overflow);

    // Pirinç Küvet Bataryası + El Duşu + Duvara Montaj Yağmur Duş Başlığı (Doğu ucu)
    const faucetGroup = new THREE.Group();
    faucetGroup.position.set(tubLen / 2 - 0.09, tubH + 0.03, 0);
    tubGroup.add(faucetGroup);

    // Kısa dikey musluk gövdesi
    const mixerPlate = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.28), brassMat);
    mixerPlate.position.y = 0.012; faucetGroup.add(mixerPlate);

    const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.02, 0),
        new THREE.Vector3(0.0, 0.16, 0),
        new THREE.Vector3(-0.08, 0.23, 0),
        new THREE.Vector3(-0.20, 0.21, 0),
        new THREE.Vector3(-0.23, 0.15, 0)
    ]);
    const spoutMesh = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 22, 0.019, 12, false), brassMat);
    faucetGroup.add(spoutMesh);

    const aerator = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.021, 0.022, 14), chromeMat);
    aerator.position.set(-0.23, 0.14, 0); faucetGroup.add(aerator);

    // Sıcak / Soğuk artı kollu vanalar
    [-0.10, 0.10].forEach((zOff, idx) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.065, 12), brassMat);
        stem.position.set(0, 0.045, zOff); faucetGroup.add(stem);
        const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.012, 0.012), brassMat);
        bar1.position.set(0, 0.078, zOff); faucetGroup.add(bar1);
        const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.072), brassMat);
        bar2.position.set(0, 0.078, zOff); faucetGroup.add(bar2);
        const dotMat = new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xd93838 : 0x2f88d6, roughness: 0.3 });
        const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 10), dotMat);
        dot.position.set(0, 0.086, zOff); faucetGroup.add(dot);
    });

    // Duvara monte uzun yağmur duş kolonu (kabinsiz, açık ve şık)
    const showerCol = new THREE.Group();
    showerCol.position.set(tubLen / 2 - 0.01, tubH + 0.06, -0.02);
    const colPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.56, 12), brassMat);
    colPipe.position.set(0, 0.78, 0); showerCol.add(colPipe);
    const colWallMount1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 14), brassMat);
    colWallMount1.rotation.z = Math.PI / 2; colWallMount1.position.set(0.04, 0.25, 0); showerCol.add(colWallMount1);
    const colWallMount2 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 14), brassMat);
    colWallMount2.rotation.z = Math.PI / 2; colWallMount2.position.set(0.04, 1.38, 0); showerCol.add(colWallMount2);

    const showerArmCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.54, 0),
        new THREE.Vector3(-0.08, 1.66, 0),
        new THREE.Vector3(-0.32, 1.66, 0),
        new THREE.Vector3(-0.40, 1.58, 0)
    ]);
    showerCol.add(new THREE.Mesh(new THREE.TubeGeometry(showerArmCurve, 18, 0.015, 10, false), brassMat));

    const rainHead = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.125, 0.024, 24), brassMat);
    rainHead.position.set(-0.40, 1.57, 0); showerCol.add(rainHead);
    const nozzlePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2c3438, roughness: 0.4 }));
    nozzlePlate.position.set(-0.40, 1.556, 0); showerCol.add(nozzlePlate);

    // El duşu + spiral esnek hortum
    const wandHolder = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, 0.055), brassMat);
    wandHolder.position.set(-0.035, 0.62, 0.06); showerCol.add(wandHolder);
    const wandHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.19, 10), brassMat);
    wandHandle.position.set(-0.065, 0.68, 0.08); wandHandle.rotation.z = 0.25; showerCol.add(wandHandle);
    const wandHead = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.028, 0.026, 16), brassMat);
    wandHead.position.set(-0.10, 0.77, 0.08); wandHead.rotation.z = 0.85; showerCol.add(wandHead);

    const hoseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.05, 0.59, 0.08),
        new THREE.Vector3(-0.08, 0.30, 0.15),
        new THREE.Vector3(-0.11, 0.12, 0.13),
        new THREE.Vector3(-0.07, 0.02, 0.10)
    ]);
    showerCol.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 22, 0.009, 8, false), chromeMat));
    tubGroup.add(showerCol);

    // Musluktan incecik köpüğe akan su damlaları / parlaklık yok; küvet AĞZINA KADAR DOLU & KÖPÜKLÜ!
    const waterShape = makeRoundedRectShape(innerLen + 0.01, innerWid + 0.01, 0.21);
    const waterGeo = new THREE.ShapeGeometry(waterShape, 24);
    normalizeShapeUV(waterGeo, innerLen, innerWid);
    const waterMat = new THREE.MeshStandardMaterial({
        map: foamTex,
        color: 0xdff6f8,
        roughness: 0.14,
        metalness: 0.08,
        transparent: true,
        opacity: 0.94
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = 0.545;
    tubGroup.add(waterMesh);

    // Yoğun 3D sabun köpüğü yığınları (InstancedMesh -> tek çizim çağrısı, süper akıcı!)
    function insideTubHole(px, pz, margin) {
        const hx = innerLen * 0.5 - margin;
        const hz = innerWid * 0.5 - margin;
        const r = Math.max(0.05, 0.21 - margin * 0.5);
        const ax = Math.max(Math.abs(px) - (hx - r), 0);
        const az = Math.max(Math.abs(pz) - (hz - r), 0);
        return (ax * ax + az * az) <= r * r;
    }

    const foamPuffGeo = new THREE.SphereGeometry(1, 10, 8);
    const foamPuffMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.02,
        emissive: 0x20343e,
        emissiveIntensity: 0.16
    });
    const foamCount = 260;
    const foamInst = new THREE.InstancedMesh(foamPuffGeo, foamPuffMat, foamCount);
    const dummy = new THREE.Object3D();
    let placed = 0, tries = 0;
    while (placed < foamCount && tries < 2500) {
        tries++;
        const bx = (Math.random() - 0.5) * (innerLen - 0.02);
        const bz = (Math.random() - 0.5) * (innerWid - 0.02);
        const rad = 0.032 + Math.pow(Math.random(), 1.6) * 0.072;
        if (!insideTubHole(bx, bz, rad * 0.55)) continue;

        // Ördeklerin yüzüğü minik boşluk yerine etrafında kabarsın; kenarlara doğru daha yüksek köpük yığını
        const edgeBoost = Math.max(Math.abs(bx) / (innerLen * 0.5), Math.abs(bz) / (innerWid * 0.5));
        const by = 0.545 + Math.random() * 0.042 + Math.max(0, edgeBoost - 0.65) * 0.07;

        dummy.position.set(bx, by, bz);
        dummy.scale.set(rad * (0.9 + Math.random() * 0.35), rad * (0.62 + Math.random() * 0.38), rad * (0.9 + Math.random() * 0.35));
        dummy.rotation.set(0, Math.random() * Math.PI, 0);
        dummy.updateMatrix();
        foamInst.setMatrixAt(placed, dummy.matrix);
        placed++;
    }
    foamInst.count = placed;
    foamInst.instanceMatrix.needsUpdate = true;
    tubGroup.add(foamInst);

    // Parlak şeffaf sedefli büyük sabun kabarcıkları
    const glossyBubbleMat = new THREE.MeshStandardMaterial({
        color: 0xe6fbff,
        emissive: 0x6ca9b8,
        emissiveIntensity: 0.22,
        roughness: 0.04,
        metalness: 0.28,
        transparent: true,
        opacity: 0.52
    });
    const glossyCount = 56;
    const glossyInst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), glossyBubbleMat, glossyCount);
    let gPlaced = 0;
    tries = 0;
    while (gPlaced < glossyCount && tries < 600) {
        tries++;
        const bx = (Math.random() - 0.5) * (innerLen - 0.14);
        const bz = (Math.random() - 0.5) * (innerWid - 0.14);
        const rad = 0.022 + Math.random() * 0.044;
        if (!insideTubHole(bx, bz, rad + 0.04)) continue;
        dummy.position.set(bx, 0.595 + Math.random() * 0.055, bz);
        dummy.scale.setScalar(rad);
        dummy.updateMatrix();
        glossyInst.setMatrixAt(gPlaced, dummy.matrix);
        gPlaced++;
    }
    glossyInst.count = gPlaced;
    glossyInst.instanceMatrix.needsUpdate = true;
    tubGroup.add(glossyInst);

    // Küvet kenarına taşmış birkaç sevimli köpük öbeği
    const spillSpots = [[-0.52, -0.44], [-0.46, -0.47], [0.22, -0.46], [0.58, -0.42], [-0.88, -0.18]];
    spillSpots.forEach(([sx, sz]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.036 + Math.random() * 0.022, 10, 8), foamPuffMat);
        puff.scale.set(1.2, 0.65, 1.1);
        puff.position.set(sx, 0.60, sz);
        tubGroup.add(puff);
    });

    // ------------------------------------------------------------------
    // SEVİMLİ PLASTİK ÖRDEK (ANNE + YAVRU)
    // ------------------------------------------------------------------
    function createRubberDuck(scaleFactor = 1.0) {
        const duck = new THREE.Group();
        const yellowMat = new THREE.MeshStandardMaterial({ color: 0xffd726, roughness: 0.24, metalness: 0.04 });
        const orangeMat = new THREE.MeshStandardMaterial({ color: 0xff7b1c, roughness: 0.26, metalness: 0.03 });
        const eyeBlackMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.08, metalness: 0.2 });
        const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const blushMat = new THREE.MeshStandardMaterial({ color: 0xff9292, roughness: 0.5, transparent: true, opacity: 0.55 });

        // Tombul gövde (+X ileri/gaga yönü)
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 16), yellowMat);
        body.scale.set(1.24, 0.78, 0.90);
        body.position.set(0, 0.042, 0);
        duck.add(body);

        // Göğüs şişkinliği
        const chest = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 14), yellowMat);
        chest.position.set(0.036, 0.036, 0);
        duck.add(chest);

        // Yukarı kıvrık sevimli kuyruk
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.072, 12), yellowMat);
        tail.position.set(-0.088, 0.074, 0);
        tail.rotation.z = 0.72;
        tail.scale.set(0.85, 1, 1.15);
        duck.add(tail);

        // Boyun & Yuvarlak baş
        const neck = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), yellowMat);
        neck.position.set(0.046, 0.086, 0);
        duck.add(neck);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.054, 20, 18), yellowMat);
        head.position.set(0.054, 0.128, 0);
        duck.add(head);

        // Başın tepesinde minik perçem tüyü
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), yellowMat);
        tuft.scale.set(1.3, 0.7, 0.8);
        tuft.position.set(0.042, 0.180, 0);
        tuft.rotation.z = 0.45;
        duck.add(tuft);

        // Gülümseyen turuncu üst & alt gaga
        const beakTop = new THREE.Mesh(new THREE.SphereGeometry(0.025, 14, 10), orangeMat);
        beakTop.scale.set(1.25, 0.36, 0.96);
        beakTop.position.set(0.106, 0.124, 0);
        duck.add(beakTop);

        const beakBot = new THREE.Mesh(new THREE.SphereGeometry(0.020, 12, 10), orangeMat);
        beakBot.scale.set(1.15, 0.28, 0.86);
        beakBot.position.set(0.102, 0.114, 0);
        duck.add(beakBot);

        // Parlak gözler & beyaz ışık yansıması + pembe yanaklar
        [-1, 1].forEach(side => {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.010, 12, 10), eyeBlackMat);
            eye.position.set(0.092, 0.143, side * 0.028);
            duck.add(eye);

            const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0036, 8, 8), sparkleMat);
            glint.position.set(0.099, 0.147, side * 0.031);
            duck.add(glint);

            const blush = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), blushMat);
            blush.scale.set(0.55, 0.48, 0.9);
            blush.position.set(0.088, 0.122, side * 0.041);
            duck.add(blush);

            // Yan kanatlar
            const wing = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), yellowMat);
            wing.scale.set(1.22, 0.56, 0.38);
            wing.position.set(-0.008, 0.056, side * 0.056);
            wing.rotation.set(side * -0.18, side * -0.12, 0.18);
            duck.add(wing);
        });

        duck.scale.setScalar(scaleFactor);
        return duck;
    }

    const mamaDuck = createRubberDuck(1.25);
    mamaDuck.name = 'mamaDuck';
    mamaDuck.position.set(-0.34, 0.562, -0.02);
    mamaDuck.rotation.y = Math.PI + 0.32; // Kapıdan girince sevimli bakış!
    tubGroup.add(mamaDuck);

    const babyDuck = createRubberDuck(0.62);
    babyDuck.name = 'babyDuck';
    babyDuck.position.set(0.02, 0.564, 0.14);
    babyDuck.rotation.y = Math.PI - 0.52;
    tubGroup.add(babyDuck);

    // ------------------------------------------------------------------
    // BAMBU KÜVET TEPSİSİ (Doğu tarafına çapraz değil düz -> ördekleri kapatmaz)
    // ------------------------------------------------------------------
    const caddy = new THREE.Group();
    caddy.position.set(0.42, tubH + 0.068, 0);
    for (let i = 0; i < 4; i++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.022, tubWid + 0.06), bambooMat);
        plank.position.set((i - 1.5) * 0.072, 0, 0);
        caddy.add(plank);
    }
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.014, 0.018), brassMat);
    railL.position.set(0, -0.015, -tubWid / 2 + 0.06); caddy.add(railL);
    const railR = railL.clone(); railR.position.z = tubWid / 2 - 0.06; caddy.add(railR);

    // Tepsi üstü: amber kokulu mum (hareketli alevli!)
    const candleJar = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.042, 0.085, 16), new THREE.MeshStandardMaterial({ color: 0xb86622, roughness: 0.25, transparent: true, opacity: 0.86 }));
    candleJar.position.set(-0.04, 0.052, -0.18); caddy.add(candleJar);
    const candleWax = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.055, 14), new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: 0.6 }));
    candleWax.position.set(-0.04, 0.04, -0.18); caddy.add(candleWax);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc84a });
    const candleFlame = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.034, 8), flameMat);
    candleFlame.name = 'candleFlame';
    candleFlame.position.set(-0.04, 0.095, -0.18); caddy.add(candleFlame);

    // Tepsi üstü: rulo havlu
    const rolledCaddyTowel = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.20, 14), towelCreamMat);
    rolledCaddyTowel.rotation.z = Math.PI / 2;
    rolledCaddyTowel.position.set(0, 0.052, 0.24); caddy.add(rolledCaddyTowel);

    // Tepsi üstü: banyo lifi & köpük şampuan şişesi
    const loofah = new THREE.Mesh(new THREE.DodecahedronGeometry(0.052, 1), new THREE.MeshStandardMaterial({ color: 0xe6a8b8, roughness: 0.95 }));
    loofah.scale.set(1, 0.82, 1); loofah.position.set(0.06, 0.052, 0.03); caddy.add(loofah);

    const bathBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 14), new THREE.MeshStandardMaterial({ color: 0x6ea09e, roughness: 0.3 }));
    bathBottle.position.set(-0.08, 0.082, 0.06); caddy.add(bathBottle);
    const bathPump = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.038, 10), chromeMat);
    bathPump.position.set(-0.08, 0.165, 0.06); caddy.add(bathPump);
    tubGroup.add(caddy);

    // Küvet köşesi sabun & şampuan duvar rafı
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0xdad5cc, roughness: 0.3 });
    const tubWallShelf = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.028, 0.14), shelfMat);
    tubWallShelf.position.set(5.85, 1.12, zMax - 0.08);
    toiletGroup.add(tubWallShelf);
    const sh1 = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.18, 14), new THREE.MeshStandardMaterial({ color: 0x7c5032, roughness: 0.28 }));
    sh1.position.set(5.68, 1.224, zMax - 0.08); toiletGroup.add(sh1);
    const sh1Cap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.04, 10), brassMat);
    sh1Cap.position.set(5.68, 1.33, zMax - 0.08); toiletGroup.add(sh1Cap);
    const sh2 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 14), new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.32 }));
    sh2.position.set(5.80, 1.214, zMax - 0.08); toiletGroup.add(sh2);
    const sh2Cap = sh1Cap.clone(); sh2Cap.position.set(5.80, 1.31, zMax - 0.08); toiletGroup.add(sh2Cap);
    const soapDish = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.075), ceramicMat);
    soapDish.position.set(5.98, 1.143, zMax - 0.08); toiletGroup.add(soapDish);
    const soapBar = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.024, 0.048), new THREE.MeshStandardMaterial({ color: 0xf4c2cf, roughness: 0.4 }));
    soapBar.position.set(5.98, 1.162, zMax - 0.08); soapBar.rotation.y = 0.2; toiletGroup.add(soapBar);

    // Yükselen ince buhar tutamları (animasyonlu)
    const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false });
    const steamPuffs = [];
    for (let i = 0; i < 6; i++) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.14 + (i % 3) * 0.04, 10, 8), steamMat);
        sp.name = `steamPuff_${i}`;
        sp.scale.set(1.3, 0.65, 1.1);
        const sx = -0.58 + (i / 5) * 1.12;
        const sz = (i % 2 === 0 ? -0.14 : 0.12);
        sp.position.set(sx, 0.72 + (i % 3) * 0.22, sz);
        tubGroup.add(sp);
        steamPuffs.push({ mesh: sp, baseX: sx, baseZ: sz, idx: i });
    }

    // ------------------------------------------------------------------
    // DETAYLI KLOZET (main.js çarpışma kutusu: x: 3.75..4.45, z: -11.8..-10.95)
    // ------------------------------------------------------------------
    const wcGroup = new THREE.Group();
    wcGroup.position.set(4.1, 0, -11.35);
    toiletGroup.add(wcGroup);

    // LatheGeometry ile pürüzsüz seramik gövde & hazne
    const bowlProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.175, 0.0),
        new THREE.Vector2(0.165, 0.10),
        new THREE.Vector2(0.145, 0.22),
        new THREE.Vector2(0.205, 0.34),
        new THREE.Vector2(0.232, 0.42),
        new THREE.Vector2(0.215, 0.435),
        new THREE.Vector2(0.165, 0.40),
        new THREE.Vector2(0.125, 0.26),
        new THREE.Vector2(0.0, 0.23)
    ];
    const bowlGeo = new THREE.LatheGeometry(bowlProfile, 26);
    const bowlMesh = new THREE.Mesh(bowlGeo, ceramicInnerMat);
    bowlMesh.scale.set(0.95, 1.0, 1.16);
    bowlMesh.position.set(0, 0, 0.08);
    wcGroup.add(bowlMesh);

    // Klozet içi su seviyesi
    const wcWater = new THREE.Mesh(new THREE.CircleGeometry(0.135, 20), new THREE.MeshStandardMaterial({ color: 0x9cd1e0, roughness: 0.08, metalness: 0.18 }));
    wcWater.rotation.x = -Math.PI / 2;
    wcWater.scale.set(0.9, 1.12, 1);
    wcWater.position.set(0, 0.285, 0.08);
    wcGroup.add(wcWater);

    // Taban yan vida kapakları
    [-0.17, 0.17].forEach(bx => {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), ceramicMat);
        cap.position.set(bx, 0.025, 0.06); wcGroup.add(cap);
    });

    // Oturağı (halka) & arkaya dayalı açık kapak
    const wcSeat = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.028, 12, 26), ceramicMat);
    wcSeat.rotation.x = Math.PI / 2;
    wcSeat.scale.set(0.96, 1.15, 0.72);
    wcSeat.position.set(0, 0.445, 0.08);
    wcGroup.add(wcSeat);

    const wcLid = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.022, 24), ceramicMat);
    wcLid.rotation.x = Math.PI / 2 - 0.14;
    wcLid.scale.set(0.98, 1, 1.12);
    wcLid.position.set(0, 0.65, -0.115);
    wcGroup.add(wcLid);

    // Rezervuar (tank) + yuvarlak üst kapak + çift kademeli krom basma düğmesi
    const tankBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.26), ceramicMat);
    tankBase.position.set(0, 0.34, -0.18); wcGroup.add(tankBase);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.21), ceramicMat);
    tank.position.set(0, 0.655, -0.25); wcGroup.add(tank);
    const tankLid = new THREE.Mesh(new THREE.BoxGeometry(0.445, 0.042, 0.235), ceramicMat);
    tankLid.position.set(0, 0.895, -0.25); wcGroup.add(tankLid);

    const flushRing = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.014, 18), chromeMat);
    flushRing.position.set(0, 0.92, -0.25); wcGroup.add(flushRing);
    const flushBtnL = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.018, 16, 1, false, 0, Math.PI), chromeMat);
    flushBtnL.position.set(-0.002, 0.924, -0.25); wcGroup.add(flushBtnL);
    const flushBtnS = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.016, 16, 1, false, Math.PI, Math.PI), chromeMat);
    flushBtnS.position.set(0.002, 0.922, -0.25); wcGroup.add(flushBtnS);

    // Su giriş vanası & flex hortum
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.06, 12), chromeMat);
    valve.rotation.x = Math.PI / 2; valve.position.set(-0.24, 0.24, -0.40); wcGroup.add(valve);
    const supplyCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.24, 0.24, -0.37),
        new THREE.Vector3(-0.24, 0.31, -0.30),
        new THREE.Vector3(-0.17, 0.44, -0.27)
    ]);
    wcGroup.add(new THREE.Mesh(new THREE.TubeGeometry(supplyCurve, 12, 0.008, 8, false), chromeMat));

    // Klozet fırçası (sol yanı)
    const brushGrp = new THREE.Group();
    brushGrp.position.set(3.55, 0, -11.52);
    const bCup = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.19, 16), chromeMat);
    bCup.position.y = 0.095; brushGrp.add(bCup);
    const bHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.34, 10), chromeMat);
    bHandle.position.y = 0.24; brushGrp.add(bHandle);
    toiletGroup.add(brushGrp);

    // Ayaklı tuvalet kağıtlığı (sağ yanı - yedek rulolu)
    const tpGrp = new THREE.Group();
    tpGrp.position.set(4.65, 0, -11.35);
    const tpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.10, 0.022, 18), brassMat);
    tpBase.position.y = 0.011; tpGrp.add(tpBase);
    const tpPole = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.66, 10), brassMat);
    tpPole.position.y = 0.34; tpGrp.add(tpPole);
    const tpArm = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.15, 10), brassMat);
    tpArm.rotation.z = Math.PI / 2; tpArm.position.set(-0.075, 0.64, 0); tpGrp.add(tpArm);
    const tpPaperMat = new THREE.MeshStandardMaterial({ color: 0xf6f5f0, roughness: 0.92 });
    const tpCoreMat = new THREE.MeshStandardMaterial({ color: 0x9b8262, roughness: 0.9 });
    const tpActive = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.115, 18), tpPaperMat);
    tpActive.rotation.z = Math.PI / 2; tpActive.position.set(-0.08, 0.64, 0); tpGrp.add(tpActive);
    const tpHole = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.118, 14), tpCoreMat);
    tpHole.rotation.z = Math.PI / 2; tpHole.position.set(-0.08, 0.64, 0); tpGrp.add(tpHole);
    // Sarkan kağıt ucu
    const tpSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.112, 0.14), new THREE.MeshStandardMaterial({ color: 0xf6f5f0, roughness: 0.92, side: THREE.DoubleSide }));
    tpSheet.rotation.y = Math.PI / 2; tpSheet.position.set(-0.08, 0.56, 0.058); tpGrp.add(tpSheet);
    // Alt yedek rulolar
    for (let i = 0; i < 2; i++) {
        const spRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.115, 18), tpPaperMat);
        spRoll.position.set(0, 0.08 + i * 0.118, 0); tpGrp.add(spRoll);
    }
    toiletGroup.add(tpGrp);

    // ------------------------------------------------------------------
    // LÜKS LAVABO, SHAKER DOLAP, AYNA & APLİKLER
    // (main.js çarpışma kutusu: x: 6.75..7.5, z: -10.95..-9.45)
    // ------------------------------------------------------------------
    const vanityGroup = new THREE.Group();
    vanityGroup.position.set(7.13, 0, -10.2);
    toiletGroup.add(vanityGroup);

    // Ayaklı gövde
    const vBody = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.72, 1.38), cabinetMat);
    vBody.position.set(0.02, 0.46, 0); vanityGroup.add(vBody);
    [[-0.27, -0.64], [-0.27, 0.64], [0.29, -0.64], [0.29, 0.64]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.06), darkWoodMat);
        leg.position.set(lx, 0.055, lz); vanityGroup.add(leg);
    });
    // Shaker kapak çerçeveleri & pirinç kulplar
    [-0.34, 0.34].forEach(zDoor => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.42, 0.56), cabinetInsetMat);
        panel.position.set(-0.312, 0.39, zDoor); vanityGroup.add(panel);
        const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.13, 0.56), cabinetInsetMat);
        drawer.position.set(-0.312, 0.71, zDoor); vanityGroup.add(drawer);
        // Pirinç çekmece kulpları
        const dPull = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.014, 0.14), brassMat);
        dPull.position.set(-0.33, 0.71, zDoor); vanityGroup.add(dPull);
        // Dikey kapak kulpu
        const cPull = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.14, 0.014), brassMat);
        cPull.position.set(-0.33, 0.45, zDoor > 0 ? 0.11 : -0.11); vanityGroup.add(cPull);
    });

    // Kalın mermer tezgah & arka süpürgelik
    const vTop = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.055, 1.44), marbleMat);
    vTop.position.set(0.0, 0.848, 0); vanityGroup.add(vTop);
    const vSplash = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.12, 1.44), marbleMat);
    vSplash.position.set(0.34, 0.935, 0); vanityGroup.add(vSplash);

    // Çanak lavabo (LatheGeometry ile içi oyuk!)
    const basinProf = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.14, 0.0),
        new THREE.Vector2(0.24, 0.05),
        new THREE.Vector2(0.27, 0.125),
        new THREE.Vector2(0.248, 0.132),
        new THREE.Vector2(0.21, 0.075),
        new THREE.Vector2(0.12, 0.022),
        new THREE.Vector2(0.0, 0.018)
    ];
    const basin = new THREE.Mesh(new THREE.LatheGeometry(basinProf, 28), ceramicInnerMat);
    basin.scale.set(0.88, 1.0, 1.12);
    basin.position.set(-0.04, 0.875, 0);
    vanityGroup.add(basin);

    const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 16), brassMat);
    drain.position.set(-0.04, 0.896, 0); vanityGroup.add(drain);

    // Pirinç kuğu boyunlu batarya
    const vFaucetCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.23, 0.875, 0),
        new THREE.Vector3(0.23, 1.11, 0),
        new THREE.Vector3(0.16, 1.18, 0),
        new THREE.Vector3(0.04, 1.15, 0),
        new THREE.Vector3(0.01, 1.09, 0)
    ]);
    vanityGroup.add(new THREE.Mesh(new THREE.TubeGeometry(vFaucetCurve, 20, 0.013, 10, false), brassMat));
    const vFBase = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.026, 14), brassMat);
    vFBase.position.set(0.23, 0.885, 0); vanityGroup.add(vFBase);
    const vLever = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.075), brassMat);
    vLever.position.set(0.23, 0.94, 0.045); vanityGroup.add(vLever);

    // Tezgah üstü aksesuarlar: sıvı sabunluk, diş fırçalığı + 2 renkli fırça, mini sukulent, katlı havlu
    const soapDisp = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.125, 16), new THREE.MeshStandardMaterial({ color: 0x456e72, roughness: 0.25 }));
    soapDisp.position.set(0.14, 0.938, -0.34); vanityGroup.add(soapDisp);
    const soapHead = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.035, 10), brassMat);
    soapHead.position.set(0.14, 1.015, -0.34); vanityGroup.add(soapHead);
    const soapNoz = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.008, 0.01), brassMat);
    soapNoz.position.set(0.125, 1.03, -0.34); vanityGroup.add(soapNoz);

    // Diş fırçalığı & diş fırçaları
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.031, 0.095, 16), ceramicMat);
    cup.position.set(0.13, 0.922, 0.34); vanityGroup.add(cup);
    const tb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), new THREE.MeshStandardMaterial({ color: 0x62c4b4, roughness: 0.35 }));
    tb1.position.set(0.13, 0.98, 0.325); tb1.rotation.x = -0.22; vanityGroup.add(tb1);
    const tb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.155, 8), new THREE.MeshStandardMaterial({ color: 0xf08578, roughness: 0.35 }));
    tb2.position.set(0.122, 0.978, 0.355); tb2.rotation.x = 0.20; tb2.rotation.z = 0.12; vanityGroup.add(tb2);

    // Küçük katlı yüz havluları
    const faceT1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.042, 0.24), towelCreamMat);
    faceT1.position.set(-0.04, 0.896, -0.52); vanityGroup.add(faceT1);
    const faceT2 = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.038, 0.22), towelTealMat);
    faceT2.position.set(-0.04, 0.936, -0.52); faceT2.rotation.y = 0.08; vanityGroup.add(faceT2);

    // Tezgah üstü minik saksı sukulent
    const vPot = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.085, 14), ceramicMat);
    vPot.position.set(-0.02, 0.918, 0.54); vanityGroup.add(vPot);
    for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), leafMat);
        pet.scale.set(1.3, 0.45, 0.85);
        pet.position.set(-0.02 + Math.cos(a) * 0.028, 0.97, 0.54 + Math.sin(a) * 0.028);
        pet.rotation.set(0.25, -a, 0.38);
        vanityGroup.add(pet);
    }

    // Pirinç çerçeveli ayna (Reflector yüklüyse gerçek ayna, değilse zengin yansımalı cam)
    const mirrorW = 1.24, mirrorH = 1.12;
    const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, mirrorH + 0.08, mirrorW + 0.08), brassMat);
    mirrorFrame.position.set(0.35, 1.78, 0); vanityGroup.add(mirrorFrame);
    const mirrorBack = new THREE.Mesh(new THREE.BoxGeometry(0.02, mirrorH, mirrorW), trimDarkMat);
    mirrorBack.position.set(0.34, 1.78, 0); vanityGroup.add(mirrorBack);

    let mirrorGlass = null;
    if (typeof THREE.Reflector === 'function') {
        try {
            const refl = new THREE.Reflector(new THREE.PlaneGeometry(mirrorW, mirrorH), {
                clipBias: 0.003,
                textureWidth: 512,
                textureHeight: 512,
                color: 0xaabcc8
            });
            const origOnBeforeRender = refl.onBeforeRender;
            refl.onBeforeRender = function (rnd, scn, cam, geo, mat, grp) {
                if (typeof window.onBeforeMirrorRender === 'function') window.onBeforeMirrorRender();
                try {
                    origOnBeforeRender.call(this, rnd, scn, cam, geo, mat, grp);
                } finally {
                    if (typeof window.onAfterMirrorRender === 'function') window.onAfterMirrorRender();
                }
            };
            mirrorGlass = refl;
        } catch (e) {
            mirrorGlass = null;
        }
    }
    if (!mirrorGlass) {
        mirrorGlass = new THREE.Mesh(
            new THREE.PlaneGeometry(mirrorW, mirrorH),
            new THREE.MeshStandardMaterial({ map: makeFauxMirrorTex(), roughness: 0.06, metalness: 0.90 })
        );
    }
    mirrorGlass.rotation.y = -Math.PI / 2;
    mirrorGlass.position.set(0.326, 1.78, 0);
    vanityGroup.add(mirrorGlass);

    // Ayna iki yanında pirinç gövdeli buzlu küre aplikler
    const sconceGlowMat = new THREE.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffcf80, emissiveIntensity: 1.35, roughness: 0.25 });
    [-0.78, 0.78].forEach(zS => {
        const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.025, 16), brassMat);
        backPlate.rotation.z = Math.PI / 2; backPlate.position.set(0.352, 1.82, zS); vanityGroup.add(backPlate);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.11, 10), brassMat);
        arm.rotation.z = Math.PI / 2; arm.position.set(0.295, 1.82, zS); vanityGroup.add(arm);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 14), sconceGlowMat);
        bulb.position.set(0.23, 1.82, zS); vanityGroup.add(bulb);
    });
    roomLights.TOILET_ROOM.push({ emissiveMat: sconceGlowMat, baseEmissive: 1.35 });

    // Lavabo yanında priz
    const outletPlate = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.11, 0.08), trimWhiteMat);
    outletPlate.position.set(xMax - 0.012, 1.24, -11.12); toiletGroup.add(outletPlate);
    const outletSlot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.018, 12), new THREE.MeshStandardMaterial({ color: 0x454a50, roughness: 0.5 }));
    outletSlot.rotation.z = Math.PI / 2; outletSlot.position.set(xMax - 0.014, 1.24, -11.12); toiletGroup.add(outletSlot);

    // ------------------------------------------------------------------
    // HAVLUPAN (Doğu duvarı, lavabo ile küvet arası x: 7.42, z: -8.52)
    // ------------------------------------------------------------------
    const radGrp = new THREE.Group();
    radGrp.position.set(xMax - 0.08, 0.90, -8.52);
    [-0.27, 0.27].forEach(rz => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.05, 12), brassMat);
        rail.position.set(0, 0.525, rz); radGrp.add(rail);
    });
    for (let i = 0; i < 6; i++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.54, 10), brassMat);
        bar.rotation.x = Math.PI / 2;
        bar.position.set(0, 0.08 + i * 0.175, 0); radGrp.add(bar);
    }
    // Havlupana asılı yumuşak havlu
    const radTowelFront = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.44, 0.36), towelCreamMat);
    radTowelFront.position.set(-0.022, 0.58, 0); radGrp.add(radTowelFront);
    const radTowelBack = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.36, 0.36), towelCreamMat);
    radTowelBack.position.set(0.020, 0.62, 0); radGrp.add(radTowelBack);
    const radTowelFold = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.36, 12), towelCreamMat);
    radTowelFold.rotation.x = Math.PI / 2; radTowelFold.position.set(-0.001, 0.79, 0); radGrp.add(radTowelFold);
    toiletGroup.add(radGrp);

    // ------------------------------------------------------------------
    // EKSTRA DEKORLAR: DUVAR RAFLARI, BASKÜL, HAVLU MERDİVENİ, SEPET, TABURE, BORNOZ, TABLOLAR, PASPASLAR
    // ------------------------------------------------------------------

    // 1) Kuzey duvarı yüzer ahşap raflar (x: 5.75, pencerenin tam altında)
    [1.22, 1.66].forEach((sy, sIdx) => {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.036, 0.22), bambooMat);
        plank.position.set(5.75, sy, zMin + 0.12); toiletGroup.add(plank);
        // Siyah/pirinç destek köşebentleri
        [-0.42, 0.42].forEach(bx => {
            const br = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.12, 0.16), trimDarkMat);
            br.position.set(5.75 + bx, sy - 0.07, zMin + 0.09); toiletGroup.add(br);
        });
        if (sIdx === 0) {
            // Alt raf: 3 rulo havlu piramidi & pamuk kavanozu
            [[5.45, 1.28], [5.56, 1.28], [5.505, 1.375]].forEach(([rx, ry], ri) => {
                const rt = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.19, 14), ri === 2 ? towelSageMat : towelCreamMat);
                rt.rotation.x = Math.PI / 2; rt.position.set(rx, ry, zMin + 0.12); toiletGroup.add(rt);
            });
            const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.13, 14), new THREE.MeshStandardMaterial({ color: 0xe6eff2, roughness: 0.15, transparent: true, opacity: 0.72 }));
            jar.position.set(6.02, 1.30, zMin + 0.12); toiletGroup.add(jar);
            const jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.022, 14), bambooMat);
            jarLid.position.set(6.02, 1.37, zMin + 0.12); toiletGroup.add(jarLid);
        } else {
            // Üst raf: seramik vazo, aromatik çubuklu difüzör & katlı havlu
            const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.058, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0x5c838d, roughness: 0.25 }));
            vase.position.set(5.48, 1.77, zMin + 0.12); toiletGroup.add(vase);
            const diffBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.10, 12), new THREE.MeshStandardMaterial({ color: 0xc29362, roughness: 0.22 }));
            diffBottle.position.set(5.96, 1.73, zMin + 0.12); toiletGroup.add(diffBottle);
            for (let r = -2; r <= 2; r++) {
                const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.18, 6), darkWoodMat);
                stick.position.set(5.96 + r * 0.008, 1.85, zMin + 0.12); stick.rotation.z = r * 0.14; toiletGroup.add(stick);
            }
            const foldT = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.18), towelTealMat);
            foldT.position.set(6.14, 1.705, zMin + 0.12); toiletGroup.add(foldT);
        }
    });

    // 2) Zemin banyo baskülü (rafların altında)
    const scaleGrp = new THREE.Group();
    scaleGrp.position.set(5.75, 0.015, -11.42);
    const scaleBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.32), new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.18, metalness: 0.1 }));
    scaleGrp.add(scaleBody);
    const scaleScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.048), new THREE.MeshStandardMaterial({ color: 0x222c30, emissive: 0x16383a, emissiveIntensity: 0.45 }));
    scaleScreen.rotation.x = -Math.PI / 2; scaleScreen.position.set(0, 0.015, 0.10); scaleGrp.add(scaleScreen);
    toiletGroup.add(scaleGrp);

    // 3) Köşe çamaşır sepeti (Kuzeybatı köşesi x: 3.12, z: -11.38)
    const basketGrp = new THREE.Group();
    basketGrp.position.set(3.12, 0, -11.38);
    const basketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.56, 20), wickerMat);
    basketBody.position.y = 0.28; basketGrp.add(basketBody);
    const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.022, 10, 22), wickerMat);
    basketRim.rotation.x = Math.PI / 2; basketRim.position.y = 0.56; basketGrp.add(basketRim);
    // İçindeki yumuşak çamaşır / havlu öbekleri
    const linen1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), towelCreamMat);
    linen1.scale.set(1.1, 0.55, 0.9); linen1.position.set(-0.04, 0.55, 0.02); basketGrp.add(linen1);
    const linen2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), towelTealMat);
    linen2.scale.set(1.0, 0.52, 0.95); linen2.position.set(0.06, 0.58, -0.04); basketGrp.add(linen2);
    toiletGroup.add(basketGrp);

    // 4) Pedallı küçük banyo çöp kovası (Kuzeydoğu köşesi)
    const binGrp = new THREE.Group();
    binGrp.position.set(7.18, 0, -11.32);
    const binBody = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.30, 18), trimDarkMat);
    binBody.position.y = 0.15; binGrp.add(binBody);
    const binLid = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.024, 18), brassMat);
    binLid.position.y = 0.31; binGrp.add(binLid);
    const binPedal = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.015, 0.04), chromeMat);
    binPedal.position.set(-0.12, 0.02, 0); binGrp.add(binPedal);
    toiletGroup.add(binGrp);

    // 5) Güney duvarına yaslı bambu havlu merdiveni (küvetin yanında x: 4.35, z: -6.58)
    const ladder = new THREE.Group();
    ladder.position.set(4.35, 0, zMax - 0.18);
    ladder.rotation.x = 0.16; // Duvara yaslı duruş
    [-0.21, 0.21].forEach(lx => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 1.62, 10), bambooMat);
        rail.position.set(lx, 0.81, 0); ladder.add(rail);
    });
    for (let i = 0; i < 4; i++) {
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 10), bambooMat);
        rung.rotation.z = Math.PI / 2;
        rung.position.set(0, 0.34 + i * 0.34, 0); ladder.add(rung);
    }
    // Üst basamaklara atılmış iki yumuşak havlu
    const ladT1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 0.045), towelSageMat);
    ladT1.position.set(0, 1.24, -0.024); ladder.add(ladT1);
    const ladT2 = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.26, 0.045), towelCreamMat);
    ladT2.position.set(0, 0.90, -0.024); ladder.add(ladT2);
    toiletGroup.add(ladder);

    // 6) Küvet başucunda küçük yuvarlak ahşap tabure (x: 5.02, z: -6.92)
    const stool = new THREE.Group();
    stool.position.set(5.02, 0, -6.92);
    const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.16, 0.036, 20), bambooMat);
    stoolTop.position.y = 0.42; stool.add(stoolTop);
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.3;
        const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.014, 0.44, 10), bambooMat);
        sLeg.position.set(Math.cos(a) * 0.105, 0.21, Math.sin(a) * 0.105);
        sLeg.rotation.set(-Math.sin(a) * 0.18, 0, Math.cos(a) * 0.18);
        stool.add(sLeg);
    }
    // Tabure üstünde katlı teal havlu
    const stTowel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.16), towelTealMat);
    stTowel.position.y = 0.46; stTowel.rotation.y = 0.35; stool.add(stTowel);
    toiletGroup.add(stool);

    // 7) Peluş banyo paspasları (küvet önü & lavabo önü)
    const bathMat1 = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.018, 0.62), towelTealMat);
    bathMat1.position.set(6.22, 0.009, -7.90); toiletGroup.add(bathMat1);
    const bathMat2 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 1.24), towelCreamMat);
    bathMat2.position.set(6.26, 0.009, -10.20); toiletGroup.add(bathMat2);

    // 8) Duvar askısında asılı yumuşak beyaz bornoz & elektrik anahtarı (Batı duvarı)
    const robeHook = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.075, 10), brassMat);
    robeHook.rotation.z = Math.PI / 2; robeHook.position.set(xMin + 0.04, 1.66, -9.12); toiletGroup.add(robeHook);
    const robeGrp = new THREE.Group();
    robeGrp.position.set(xMin + 0.095, 1.24, -9.12);
    const robeTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.165, 0.78, 14), towelCreamMat);
    robeTorso.scale.set(0.55, 1, 1.15); robeGrp.add(robeTorso);
    const robeSleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.42, 10), towelCreamMat);
    robeSleeveL.position.set(0.015, 0.12, -0.14); robeSleeveL.rotation.x = 0.24; robeGrp.add(robeSleeveL);
    const robeSleeveR = robeSleeveL.clone();
    robeSleeveR.position.z = 0.14; robeSleeveR.rotation.x = -0.24; robeGrp.add(robeSleeveR);
    toiletGroup.add(robeGrp);

    // Işık anahtarı (kapı yanı)
    const swPlate = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.12, 0.085), trimWhiteMat);
    swPlate.position.set(xMin + 0.012, 1.32, -8.52); toiletGroup.add(swPlate);
    const swBtn = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.052, 0.036), ceramicMat);
    swBtn.position.set(xMin + 0.014, 1.32, -8.52); toiletGroup.add(swBtn);

    // 9) Çerçeveli banyo tabloları (Batı duvarında ördek tablosu & klozet üstünde botanik tablo)
    function addFramedArt(x, y, z, rotY, mode) {
        const fg = new THREE.Group();
        fg.position.set(x, y, z); fg.rotation.y = rotY;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.70, 0.035), darkWoodMat);
        fg.add(frame);
        const art = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.63), new THREE.MeshStandardMaterial({ map: makeBathroomArtTex(mode), roughness: 0.7 }));
        art.position.z = 0.02; fg.add(art);
        toiletGroup.add(fg);
    }
    addFramedArt(xMin + 0.02, 1.92, -10.35, Math.PI / 2, 'duck');
    addFramedArt(4.10, 1.96, zMin + 0.02, 0, 'botanical');

    // ------------------------------------------------------------------
    // CANLI ANİMASYONLAR (roomMixers ile sadece oda görünürken çalışır!)
    // Ördekler suda tatlı tatlı yüzer, mum alevi titrer, buhar yükselir
    // ------------------------------------------------------------------
    try {
        const mixer = new THREE.AnimationMixer(tubGroup);
        const times = [0, 1.0, 2.0, 3.0, 4.0];

        const tracks = [
            new THREE.NumberKeyframeTrack('mamaDuck.position[y]', times, [0.562, 0.576, 0.560, 0.574, 0.562]),
            new THREE.NumberKeyframeTrack('mamaDuck.rotation[z]', times, [-0.04, 0.05, -0.02, 0.06, -0.04]),
            new THREE.NumberKeyframeTrack('mamaDuck.rotation[x]', times, [0.02, -0.03, 0.03, -0.02, 0.02]),

            new THREE.NumberKeyframeTrack('babyDuck.position[y]', times, [0.566, 0.556, 0.572, 0.558, 0.566]),
            new THREE.NumberKeyframeTrack('babyDuck.rotation[z]', times, [0.06, -0.05, 0.05, -0.06, 0.06]),

            new THREE.VectorKeyframeTrack('candleFlame.scale', [0, 0.4, 0.8, 1.3, 1.9, 2.6, 3.3, 4.0], [
                1, 1, 1,  0.92, 1.18, 0.92,  1.08, 0.90, 1.08,  0.94, 1.22, 0.94,
                1.06, 0.96, 1.06,  0.90, 1.15, 0.90,  1.08, 1.04, 1.08,  1, 1, 1
            ])
        ];

        steamPuffs.forEach(({ baseX, baseZ, idx }) => {
            const pTimes = [0, 2.0, 4.0];
            const y0 = 0.72 + (idx % 3) * 0.12;
            const sway = (idx % 2 === 0 ? 0.08 : -0.08);
            tracks.push(new THREE.VectorKeyframeTrack(
                `steamPuff_${idx}.position`,
                pTimes,
                [baseX, y0, baseZ, baseX + sway, y0 + 0.36, baseZ + sway * 0.5, baseX, y0, baseZ]
            ));
        });

        const clip = new THREE.AnimationClip('toiletAmbient', 4.0, tracks);
        const action = mixer.clipAction(clip);
        action.loop = THREE.LoopRepeat;
        action.play();
        roomMixers.push({ room: 'TOILET_ROOM', mixer });
    } catch (e) {
        console.warn('Tuvalet animasyonları başlatılamadı:', e);
    }
}

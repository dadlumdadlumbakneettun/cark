window.gardenObstacleBoxes = [];

function buildGarden() {
    // Atlas penceresinden görünen küçük batı dilimi (Atlas odasındayken SADECE burası yüklenir/görünür)
    const gardenWindowGroup = new THREE.Group();
    scene.add(gardenWindowGroup);
    roomGroups.GARDEN_WINDOW = gardenWindowGroup;

    // Bahçenin geri kalanı (Sadece bahçedeyken veya dış kapı açıkken görünür)
    const gardenMainGroup = new THREE.Group();
    scene.add(gardenMainGroup);
    roomGroups.GARDEN_MAIN = gardenMainGroup;

    // 1. Hafif 256x256 Bahçe Dokuları + MeshLambertMaterial (Düşük çizim maliyeti)
    function makeGrassTex() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#1b3119'; ctx.fillRect(0, 0, S, S);
        for (let i = 0; i < 4500; i++) {
            ctx.fillStyle = Math.random() > 0.45 ? 'rgba(42, 78, 34, 0.45)' : 'rgba(14, 26, 12, 0.45)';
            ctx.fillRect(Math.random() * S, Math.random() * S, 2, 3);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    function makeStoneTex() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#383634'; ctx.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 32) {
            const off = ((y / 32) % 2) * 16;
            for (let x = -16; x < S; x += 32) {
                const shade = 65 + Math.floor(Math.random() * 25);
                ctx.fillStyle = `rgb(${shade},${shade - 2},${shade - 5})`;
                ctx.fillRect(x + off + 2, y + 2, 28, 28);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(4, 4);
        return tex;
    }

    function makeExteriorWallTex() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#473e36'; ctx.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 16) {
            ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(0, y, S, 2);
            ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(0, y + 2, S, 1);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 2);
        return tex;
    }

    function makeRoofTex() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#221d1b'; ctx.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 16) {
            const off = ((y / 16) % 2) * 12;
            for (let x = -12; x < S; x += 24) {
                const v = 28 + Math.floor(Math.random() * 14);
                ctx.fillStyle = `rgb(${v + 4},${v},${v})`;
                ctx.fillRect(x + off + 1, y + 1, 22, 14);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(6, 4);
        return tex;
    }

    const grassTex = makeGrassTex();
    const grassMat = new THREE.MeshLambertMaterial({ map: grassTex });
    const stoneMat = new THREE.MeshLambertMaterial({ map: makeStoneTex() });
    const extWallMat = new THREE.MeshLambertMaterial({ map: makeExteriorWallTex() });
    const trimDarkMat = new THREE.MeshLambertMaterial({ color: 0x221710 });
    const roofMat = new THREE.MeshLambertMaterial({ map: makeRoofTex() });
    const fenceWoodMat = new THREE.MeshLambertMaterial({ map: createWoodTexture('#3b2414', '15,8,2') });

    function makeTiledGrassPlane(w, d, cxP, czP) {
        const geo = new THREE.PlaneGeometry(w, d);
        const uv = geo.attributes.uv;
        const repX = w / 3.5, repZ = d / 3.5;
        for (let i = 0; i < uv.count; i++) {
            uv.setXY(i, uv.getX(i) * repX, uv.getY(i) * repZ);
        }
        uv.needsUpdate = true;
        const m = new THREE.Mesh(geo, grassMat);
        m.rotation.x = -Math.PI / 2;
        m.position.set(cxP, -0.02, czP);
        return m;
    }

    // =========================================================================
    // A) ATLAS PENCERESİNDEN GÖRÜNEN DIŞ KISIM (gardenWindowGroup - Işık Yok!)
    // =========================================================================
    // Yıldızlı gece gökyüzü ve ay (Tamamen ışık objesiz MeshBasicMaterial)
    const starGeo = new THREE.BufferGeometry();
    const starCount = 450;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.44;
        const r = 85 + Math.random() * 12;
        starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
        starPos[i * 3 + 1] = Math.sin(phi) * r + 5;
        starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    gardenWindowGroup.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xeaf4ff, size: 0.45, fog: false })));

    const moon = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 18), new THREE.MeshBasicMaterial({ color: 0xf4f8ff, fog: false }));
    moon.position.set(-48, 28, -12);
    gardenWindowGroup.add(moon);

    // Batı çim dilimi (X: -22..-9.2, Z: -24..+6)
    gardenWindowGroup.add(makeTiledGrassPlane(12.8, 30.0, -15.6, -9.0));

    // Yardımcı çit oluşturucu
    const _d = new THREE.Object3D();
    function addFenceSegment(targetGroup, segments) {
        const postPositions = [];
        const picketMatrices = [];
        segments.forEach(([x1, z1, x2, z2]) => {
            const len = Math.hypot(x2 - x1, z2 - z1);
            const angle = Math.atan2(x2 - x1, z2 - z1);
            const cxF = (x1 + x2) / 2, czF = (z1 + z2) / 2;

            for (let ry of [0.45, 1.35]) {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, len), fenceWoodMat);
                rail.position.set(cxF, ry, czF);
                rail.rotation.y = angle;
                targetGroup.add(rail);
            }

            const postCount = Math.max(1, Math.floor(len / 2.0));
            for (let i = 0; i <= postCount; i++) {
                const t = i / postCount;
                postPositions.push([x1 + (x2 - x1) * t, 0.9, z1 + (z2 - z1) * t]);
            }

            const pCount = Math.max(1, Math.floor(len / 0.40));
            for (let i = 0; i <= pCount; i++) {
                const t = i / pCount;
                _d.position.set(x1 + (x2 - x1) * t, 0.85, z1 + (z2 - z1) * t);
                _d.rotation.set(0, angle, 0);
                _d.scale.set(1, 1, 1);
                _d.updateMatrix();
                picketMatrices.push(_d.matrix.clone());
            }
        });

        const postInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 1.8, 0.16), fenceWoodMat, postPositions.length);
        postPositions.forEach((p, idx) => {
            _d.position.set(p[0], p[1], p[2]); _d.rotation.set(0, 0, 0); _d.scale.set(1, 1, 1); _d.updateMatrix();
            postInst.setMatrixAt(idx, _d.matrix);
        });
        targetGroup.add(postInst);

        const picketInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 1.65, 0.14), fenceWoodMat, picketMatrices.length);
        picketMatrices.forEach((mat, idx) => picketInst.setMatrixAt(idx, mat));
        targetGroup.add(picketInst);
    }

    // Batı pencereden görünen çit parçası (X = -21, Z: -24..+6)
    addFenceSegment(gardenWindowGroup, [[-21, -24, -21, 6]]);

    // Instanced Ağaç Oluşturucu
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x3b2616 });
    const leafDarkMat = new THREE.MeshLambertMaterial({ color: 0x1e4020 });
    const leafMidMat = new THREE.MeshLambertMaterial({ color: 0x2a542c });

    function addInstancedTrees(targetGroup, coords) {
        if (!coords.length) return;
        const n = coords.length;
        const trInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.34, 2.6, 8), trunkMat, n);
        const c1Inst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.6, 2.8, 8), leafDarkMat, n);
        const c2Inst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.25, 2.4, 8), leafMidMat, n);
        const c3Inst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.85, 1.9, 8), leafDarkMat, n);

        coords.forEach(([tx, tz, sc], idx) => {
            _d.rotation.set(0, 0, 0);
            _d.scale.setScalar(sc);

            _d.position.set(tx, 1.3 * sc, tz); _d.updateMatrix(); trInst.setMatrixAt(idx, _d.matrix);
            _d.position.set(tx, 3.2 * sc, tz); _d.updateMatrix(); c1Inst.setMatrixAt(idx, _d.matrix);
            _d.position.set(tx, 4.6 * sc, tz); _d.updateMatrix(); c2Inst.setMatrixAt(idx, _d.matrix);
            _d.position.set(tx, 5.8 * sc, tz); _d.updateMatrix(); c3Inst.setMatrixAt(idx, _d.matrix);

            window.gardenObstacleBoxes.push({ minX: tx - 0.35 * sc, maxX: tx + 0.35 * sc, minZ: tz - 0.35 * sc, maxZ: tz + 0.35 * sc });
        });
        targetGroup.add(trInst, c1Inst, c2Inst, c3Inst);
    }

    // Batı penceresi önünde görünen 3 ağaç
    addInstancedTrees(gardenWindowGroup, [
        [-15.5, -18.5, 1.15],
        [-19.2, -9.5, 1.05],
        [-19.4, 2.5, 1.2]
    ]);

    // =========================================================================
    // B) BAHÇENİN GERİ KALANI + EVİN DIŞ CEPHESİ + ŞALTER (gardenMainGroup)
    // =========================================================================
    // Kalan çim zeminleri (Batı pencere dilimiyle çakışmaz)
    gardenMainGroup.add(makeTiledGrassPlane(31.2, 48.0, 6.4, 0.0));    // X: -9.2..+22, Z: -24..+24
    gardenMainGroup.add(makeTiledGrassPlane(12.8, 18.0, -15.6, 15.0)); // X: -22..-9.2, Z: +6..+24

    // Sundurma & Yürüyüş Taşları
    const porch = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 2.4), stoneMat);
    porch.position.set(0, -0.015, -13.3);
    gardenMainGroup.add(porch);

    const pathSegments = [
        { w: 2.2, d: 9.6, x: 0, z: -19.2 },
        { w: 18.0, d: 1.8, x: 9.5, z: -13.6 },
        { w: 18.0, d: 1.8, x: -9.5, z: -13.6 },
        { w: 1.8, d: 35.6, x: 17.6, z: 3.5 },
        { w: 1.8, d: 35.6, x: -17.6, z: 3.5 },
        { w: 37.0, d: 2.2, x: 0, z: 20.6 }
    ];
    pathSegments.forEach(p => {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.015, p.d), stoneMat);
        seg.position.set(p.x, -0.012, p.z);
        gardenMainGroup.add(seg);
    });

    // Ön Sundurma Çatısı & Direkler
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 2.4), roofMat);
    porchRoof.position.set(0, 3.55, -13.3);
    gardenMainGroup.add(porchRoof);
    for (let px of [-1.65, 1.65]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.5, 0.18), trimDarkMat);
        pillar.position.set(px, 1.75, -14.2);
        gardenMainGroup.add(pillar);
        window.gardenObstacleBoxes.push({ minX: px - 0.12, maxX: px + 0.12, minZ: -14.32, maxZ: -14.08 });
    }

    // Evin Dış Cephe Duvarları
    function addExtWall(w, h, d, x, y, z) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), extWallMat);
        m.position.set(x, y, z);
        gardenMainGroup.add(m);
        wallOccluders.push(m);
    }

    // Koridor ön cephe
    addExtWall(1.72, 4.55, 0.06, -1.84, 2.275, -12.18);
    addExtWall(2.04, 1.35, 0.06, 0, 3.875, -12.18);
    addExtWall(1.72, 4.55, 0.06, 1.84, 2.275, -12.18);
    addExtWall(0.06, 4.55, 6.04, 2.68, 2.275, -9.18);
    addExtWall(0.06, 4.55, 0.64, -2.68, 2.275, -12.48);

    // Atlas Odası dış cephesi (Batıda gerçek pencere boşluğu: Z -10.42..-8.38, Y 1.28..2.92)
    addExtWall(6.64, 3.95, 0.06, -5.98, 1.975, -12.78);
    addExtWall(0.06, 3.95, 2.40, -9.28, 1.975, -11.62); // Pencere kuzeyi
    addExtWall(0.06, 3.95, 2.24, -9.28, 1.975, -7.26);  // Pencere güneyi
    addExtWall(0.06, 1.28, 2.04, -9.28, 0.64, -9.40);   // Pencere altı
    addExtWall(0.06, 1.03, 2.04, -9.28, 3.435, -9.40);  // Pencere üstü

    // Atlas penceresi dış çerçeve & pervaz (şeffaf açıklık etrafı)
    const extWinGrp = new THREE.Group();
    extWinGrp.position.set(-9.22, 2.1, -9.4);
    extWinGrp.rotation.y = -Math.PI / 2;
    const ewSill = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.08, 0.28), trimDarkMat); ewSill.position.set(0, -0.86, 0.02); extWinGrp.add(ewSill);
    const ewTop = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.08, 0.24), trimDarkMat); ewTop.position.set(0, 0.86, 0); extWinGrp.add(ewTop);
    const ewL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.64, 0.24), trimDarkMat); ewL.position.set(-1.06, 0, 0); extWinGrp.add(ewL);
    const ewR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.64, 0.24), trimDarkMat); ewR.position.set(1.06, 0, 0); extWinGrp.add(ewR);
    gardenMainGroup.add(extWinGrp);

    // Korku, Casino ve Chill dış cepheleri
    addExtWall(5.64, 4.55, 0.06, -12.08, 2.275, -6.18);
    addExtWall(0.06, 4.55, 12.40, -14.88, 2.275, 0);
    addExtWall(8.74, 4.55, 0.06, -10.53, 2.275, 6.18);

    addExtWall(12.24, 4.55, 0.06, 8.78, 2.275, -6.18);
    addExtWall(0.06, 4.55, 12.40, 14.88, 2.275, 0);
    addExtWall(8.74, 4.55, 0.06, 10.53, 2.275, 6.18);

    addExtWall(0.06, 4.55, 12.24, -6.18, 2.275, 12.28);
    addExtWall(0.06, 4.55, 12.24, 6.18, 2.275, 12.28);
    addExtWall(12.40, 4.55, 0.06, 0, 2.275, 18.38);

    // Çatılar
    function addGableRoof(w, d, hPeak, x, yBase, z, alongZ) {
        const overhang = 0.45;
        const eave = new THREE.Mesh(new THREE.BoxGeometry(w + overhang, 0.14, d + overhang), trimDarkMat);
        eave.position.set(x, yBase + 0.07, z);
        gardenMainGroup.add(eave);

        const shape = new THREE.Shape();
        const span = alongZ ? (w + overhang) : (d + overhang);
        const depth = alongZ ? (d + overhang) : (w + overhang);
        shape.moveTo(-span / 2, 0);
        shape.lineTo(span / 2, 0);
        shape.lineTo(0, hPeak);
        shape.closePath();

        const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
        roofGeo.translate(0, 0, -depth / 2);
        const roofMesh = new THREE.Mesh(roofGeo, roofMat);
        roofMesh.position.set(x, yBase + 0.14, z);
        if (!alongZ) roofMesh.rotation.y = Math.PI / 2;
        gardenMainGroup.add(roofMesh);
    }

    addGableRoof(5.4, 18.4, 1.5, 0, 4.52, -3.1, true);
    addGableRoof(29.8, 12.4, 2.0, 0, 4.52, 0, false);
    addGableRoof(12.4, 12.3, 2.0, 0, 4.52, 12.2, true);
    addGableRoof(6.6, 6.7, 1.2, -5.98, 3.92, -9.48, false);

    // Evin Arkasındaki ANA ELEKTRİK ŞALTERİ (Işık objesiz, parlak LED ve etiket)
    const breakerGroup = new THREE.Group();
    breakerGroup.position.set(0, 1.55, 18.46);
    gardenMainGroup.add(breakerGroup);

    const boxMat = new THREE.MeshLambertMaterial({ color: 0x3b4248 });
    const breakerBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.18), boxMat);
    breakerGroup.add(breakerBox);

    const lblC = document.createElement('canvas'); lblC.width = 256; lblC.height = 128;
    const lCtx = lblC.getContext('2d');
    lCtx.fillStyle = '#ffd000'; lCtx.fillRect(0, 0, 256, 128);
    lCtx.fillStyle = '#111'; lCtx.fillRect(8, 8, 240, 112);
    lCtx.fillStyle = '#ffd000'; lCtx.font = 'bold 34px sans-serif'; lCtx.textAlign = 'center';
    lCtx.fillText('ANA ŞALTER', 128, 56);
    lCtx.fillStyle = '#ffffff'; lCtx.font = '22px monospace';
    lCtx.fillText('ELEKTRİK', 128, 96);
    const lblMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lblC) }));
    lblMesh.position.set(0, 0.20, 0.092);
    breakerGroup.add(lblMesh);

    breakerLedMat = new THREE.MeshBasicMaterial({ color: 0x00ff66 });
    const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), breakerLedMat);
    statusLed.position.set(-0.17, 0.02, 0.095);
    breakerGroup.add(statusLed);

    breakerLeverPivot = new THREE.Group();
    breakerLeverPivot.position.set(0.05, -0.05, 0.09);
    breakerLeverPivot.rotation.x = 0.65;
    breakerGroup.add(breakerLeverPivot);

    const armMat = new THREE.MeshLambertMaterial({ color: 0xd0d4da });
    const leverArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 10), armMat);
    leverArm.rotation.x = Math.PI / 2;
    leverArm.position.set(0, 0, 0.14);
    breakerLeverPivot.add(leverArm);

    const handleMat = new THREE.MeshLambertMaterial({ color: 0xd92626 });
    const leverGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.20, 12), handleMat);
    leverGrip.rotation.z = Math.PI / 2;
    leverGrip.position.set(0, 0, 0.28);
    breakerLeverPivot.add(leverGrip);

    const breakerHit = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.42), new THREE.MeshBasicMaterial({ visible: false }));
    breakerHit.position.set(0, 0, 0.12);
    breakerHit.userData = { type: 'TOGGLE_BREAKER' };
    breakerGroup.add(breakerHit);
    objects.push(breakerHit);

    // Kalan Çitler (Kuzey, Güney, Doğu ve Güney-Batı)
    addFenceSegment(gardenMainGroup, [
        [-21, -24, 21, -24],
        [-21, 24, 21, 24],
        [21, -24, 21, 24],
        [-21, 6, -21, 24]
    ]);

    // Kalan Ağaçlar (Tek InstancedMesh grubu)
    addInstancedTrees(gardenMainGroup, [
        [-7.5, -20.5, 1.0], [8.0, -20.0, 1.25], [16.5, -18.0, 1.1],
        [-19.0, 14.5, 1.15], [19.2, -8.0, 1.1], [19.4, 4.0, 1.25],
        [19.0, 15.5, 1.05], [-11.5, 22.4, 1.15], [11.5, 22.4, 1.2]
    ]);

    // Bahçe Bankı
    const benchGrp = new THREE.Group();
    benchGrp.position.set(-4.2, 0, -18.5);
    benchGrp.rotation.y = 0.25;
    const bSeat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.55), fenceWoodMat); bSeat.position.y = 0.48; benchGrp.add(bSeat);
    const bBack = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.50, 0.08), fenceWoodMat); bBack.position.set(0, 0.78, -0.24); bBack.rotation.x = -0.15; benchGrp.add(bBack);
    for (let bx of [-0.75, 0.75]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.50), trimDarkMat);
        leg.position.set(bx, 0.24, 0); benchGrp.add(leg);
    }
    gardenMainGroup.add(benchGrp);
    window.gardenObstacleBoxes.push({ minX: -5.2, maxX: -3.2, minZ: -19.0, maxZ: -18.0 });
}

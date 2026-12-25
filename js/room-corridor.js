function buildLShapeCorridor() {
    const corridorGroup = new THREE.Group();
    scene.add(corridorGroup);
    roomGroups.CORRIDOR = corridorGroup;

    const wallTex = createRetroWallTexture();
    const floorTex = createFloorTexture();
    const ceilTex = createCeilingTexture();

    const corrWallTex = wallTex.clone();
    corrWallTex.needsUpdate = true;
    corrWallTex.repeat.set(1, 1);
    const corrFloorTex = floorTex.clone();
    corrFloorTex.needsUpdate = true;
    corrFloorTex.repeat.set(1, 1);

    const wallMat = new THREE.MeshStandardMaterial({ map: corrWallTex, bumpMap: corrWallTex, bumpScale: 0.03, side: THREE.DoubleSide, roughness: 0.8, metalness: 0.1 });
    const floorMat = new THREE.MeshStandardMaterial({ map: corrFloorTex, bumpMap: corrFloorTex, bumpScale: 0.02, roughness: 0.4 });
    const ceilMat = new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.9 });

    function applyWorldFloorUVs(geo, cx, cz, tileSize = 3.0) {
        const pos = geo.attributes.position;
        const uv = geo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
            const wx = cx + pos.getX(i);
            const wz = cz - pos.getY(i);
            uv.setXY(i, wx / tileSize, wz / tileSize);
        }
        uv.needsUpdate = true;
    }

    function applyWallSegmentWorldUVs(mesh, tileW = 4.5, tileH = 2.25) {
        const pos = mesh.geometry.attributes.position;
        const uv = mesh.geometry.attributes.uv;
        const rotY = mesh.rotation.y;
        const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
        for (let i = 0; i < pos.count; i++) {
            const lx = pos.getX(i);
            const ly = pos.getY(i);
            const wx = mesh.position.x + lx * cosR;
            const wz = mesh.position.z - lx * sinR;
            const wy = mesh.position.y + ly;
            const along = (Math.abs(cosR) > 0.5) ? wx : wz;
            uv.setXY(i, along / tileW, wy / tileH);
        }
        uv.needsUpdate = true;
    }

    // Dikey kol: x [-2.5..+2.5], z [-12.0..+9.8]
    const floorVGeo = new THREE.PlaneGeometry(5, 21.8);
    applyWorldFloorUVs(floorVGeo, 0, -1.1, 3.0);
    const floorV = new THREE.Mesh(floorVGeo, floorMat);
    floorV.rotation.x = -Math.PI / 2; floorV.position.set(0, 0, -1.1); corridorGroup.add(floorV); wallOccluders.push(floorV);

    const ceilV = new THREE.Mesh(new THREE.PlaneGeometry(5, 21.8), ceilMat);
    ceilV.rotation.x = Math.PI / 2; ceilV.position.set(0, 4.5, -1.1); corridorGroup.add(ceilV); wallOccluders.push(ceilV);

    // Yatay kol (kısaltıldı): x [+2.5..+11.5], z [+6.2..+9.8] (uzunluk: 9.0m, merkez: x=7.0)
    const floorHGeo = new THREE.PlaneGeometry(9.0, 3.6);
    applyWorldFloorUVs(floorHGeo, 7.0, 8.0, 3.0);
    const floorH = new THREE.Mesh(floorHGeo, floorMat);
    floorH.rotation.x = -Math.PI / 2; floorH.position.set(7.0, 0, 8.0); corridorGroup.add(floorH); wallOccluders.push(floorH);

    const ceilH = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 3.6), ceilMat);
    ceilH.rotation.x = Math.PI / 2; ceilH.position.set(7.0, 4.5, 8.0); corridorGroup.add(ceilH); wallOccluders.push(ceilH);

    // Batı duvarı (x = -2.5, z: -12.0..+9.8) -> Atlas (z:-8.2..-6.4, 1.8m) ve Secret (z:-1..+1)
    buildWallWithDoorways(corridorGroup, 21.8, 4.5, -2.5, -1.1, Math.PI / 2, wallMat, [
        { u0: -2.1, u1: -0.1, h: 3.2 },
        { u0: 5.3, u1: 7.1, h: 3.1 }
    ], seg => applyWallSegmentWorldUVs(seg));

    // Doğu duvarı üst kısım (x = +2.5, z: -12.0..+6.2) -> Tuvalet (z:-8.2..-6.4, 1.8m) ve Casino (z:-1..+1)
    buildWallWithDoorways(corridorGroup, 18.2, 4.5, 2.5, -2.9, -Math.PI / 2, wallMat, [
        { u0: -5.3, u1: -3.5, h: 3.1 },
        { u0: 1.9, u1: 3.9, h: 3.2 }
    ], seg => applyWallSegmentWorldUVs(seg));

    // Dikey kol güney ucu (z = +9.8, x: -2.5..+2.5) -> Chill Odası kapısı
    buildWallWithDoorways(corridorGroup, 5, 4.5, 0, 9.8, Math.PI, wallMat, [
        { u0: -1.0, u1: 1.0, h: 3.2 }
    ], seg => applyWallSegmentWorldUVs(seg));

    // Kuzey dış duvarı (z = -12.0, x: -2.5..+2.5) -> Dış kapı
    buildWallWithDoorways(corridorGroup, 5, 4.5, 0, -12, 0, wallMat, [
        { u0: -1.0, u1: 1.0, h: 3.2 }
    ], seg => applyWallSegmentWorldUVs(seg));

    // Yatay L-kolu duvarları (x: +2.5..+11.5, z: +6.2..+9.8) -> hafif çapraz 2 ekstra oda kapısı
    // Kuzey duvarı (z = 6.2): EXTRA1 kapısı x: 8.7..10.5 (u0: 1.7, u1: 3.5, h: 3.1)
    buildWallWithDoorways(corridorGroup, 9.0, 4.5, 7.0, 6.2, 0, wallMat, [
        { u0: 1.7, u1: 3.5, h: 3.1 }
    ], seg => applyWallSegmentWorldUVs(seg));

    // Güney duvarı (z = 9.8): EXTRA2 kapısı x: 6.5..8.3 (rotY=PI => u0: -1.3, u1: 0.5, h: 3.1)
    buildWallWithDoorways(corridorGroup, 9.0, 4.5, 7.0, 9.8, Math.PI, wallMat, [
        { u0: -1.3, u1: 0.5, h: 3.1 }
    ], seg => applyWallSegmentWorldUVs(seg));

    // En uç doğu duvarı (x = +11.5, z: +6.2..+9.8) -> Bodrum kapısı
    buildWallWithDoorways(corridorGroup, 3.6, 4.5, 11.5, 8.0, -Math.PI / 2, wallMat, [
        { u0: -1.0, u1: 1.0, h: 3.2 }
    ], seg => applyWallSegmentWorldUVs(seg));

    const doorTex = createDoorTexture(false);
    const outerDoorTex = createDoorTexture(true);
    const chillDoorTex = createPinkPatternDoor();
    const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, bumpMap: doorTex, bumpScale: 0.04, roughness: 0.6 });
    const outerDoorMat = new THREE.MeshStandardMaterial({ map: outerDoorTex, bumpMap: outerDoorTex, bumpScale: 0.05, roughness: 0.65 });
    const atlasDoorMat = new THREE.MeshStandardMaterial({ map: doorTex, bumpMap: doorTex, bumpScale: 0.04, roughness: 0.55 });
    const chillDoorMat = new THREE.MeshStandardMaterial({ map: chillDoorTex, roughness: 0.4 });
    const woodFrameTex = createWoodTexture('#2a1508', '10,5,0');
    const frameMat = new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.8 });

    createDoorwayPortal({
        doorId: 'OUTER', x: 0, z: -12.1, axis: 'z',
        doorW: 2.0, doorH: 3.2, doorThick: 0.14,
        doorMat: outerDoorMat, frameMat: frameMat,
        closedRotY: 0, openAngle: Math.PI * 0.52,
        addDefaultKnobs: true
    });

    createDoorwayPortal({
        doorId: 'SECRET', x: -2.6, z: 0, axis: 'x',
        doorW: 2.0, doorH: 3.2, doorThick: 0.12,
        doorMat: doorMat, frameMat: frameMat,
        closedRotY: -Math.PI / 2, openAngle: -Math.PI * 0.52,
        addDefaultKnobs: true
    });

    createDoorwayPortal({
        doorId: 'CASINO', x: 2.6, z: 0, axis: 'x',
        doorW: 2.0, doorH: 3.2, doorThick: 0.12,
        doorMat: doorMat, frameMat: frameMat,
        closedRotY: -Math.PI / 2, openAngle: Math.PI * 0.52,
        addDefaultKnobs: true
    });

    createDoorwayPortal({
        doorId: 'CHILL', x: 0, z: 9.9, axis: 'z',
        doorW: 2.0, doorH: 3.2, doorThick: 0.12,
        doorMat: chillDoorMat, frameMat: frameMat,
        closedRotY: 0, openAngle: -Math.PI * 0.52,
        addDefaultKnobs: true
    });

    const atlasPortal = createDoorwayPortal({
        doorId: 'ATLAS', x: -2.6, z: -7.3, axis: 'x',
        doorW: 1.80, doorH: 3.10, doorThick: 0.08,
        doorMat: atlasDoorMat, frameMat: frameMat,
        closedRotY: -Math.PI / 2, openAngle: -Math.PI * 0.48,
        addDefaultKnobs: false
    });

    createDoorwayPortal({
        doorId: 'TOILET', x: 2.6, z: -7.3, axis: 'x',
        doorW: 1.80, doorH: 3.10, doorThick: 0.08,
        doorMat: doorMat, frameMat: frameMat,
        closedRotY: -Math.PI / 2, openAngle: Math.PI * 0.48,
        addDefaultKnobs: true
    });

    createDoorwayPortal({
        doorId: 'EXTRA1', x: 9.6, z: 6.1, axis: 'z',
        doorW: 1.80, doorH: 3.10, doorThick: 0.10,
        doorMat: doorMat, frameMat: frameMat,
        closedRotY: 0, openAngle: Math.PI * 0.48,
        addDefaultKnobs: true
    });

    createDoorwayPortal({
        doorId: 'EXTRA2', x: 7.4, z: 9.9, axis: 'z',
        doorW: 1.80, doorH: 3.10, doorThick: 0.10,
        doorMat: doorMat, frameMat: frameMat,
        closedRotY: 0, openAngle: -Math.PI * 0.48,
        addDefaultKnobs: true
    });

    createDoorwayPortal({
        doorId: 'BASEMENT', x: 11.6, z: 8.0, axis: 'x',
        doorW: 2.0, doorH: 3.2, doorThick: 0.12,
        doorMat: doorMat, frameMat: frameMat,
        closedRotY: -Math.PI / 2, openAngle: -Math.PI * 0.46,
        addDefaultKnobs: true
    });

    // Koridor süpürgelikleri
    const tm = new THREE.MeshStandardMaterial({ map: woodFrameTex });
    const t1L = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.1), tm); t1L.position.set(-1.75, 0.15, -11.95); corridorGroup.add(t1L);
    const t1R = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.1), tm); t1R.position.set(1.75, 0.15, -11.95); corridorGroup.add(t1R);

    const t2L = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.1), tm); t2L.position.set(-1.75, 0.15, 9.75); corridorGroup.add(t2L);
    const t2R = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.1), tm); t2R.position.set(1.75, 0.15, 9.75); corridorGroup.add(t2R);

    const t3A = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.3, 0.1), tm); t3A.position.set(-2.45, 0.15, -10.1); t3A.rotation.y = Math.PI / 2; corridorGroup.add(t3A);
    const t3B = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.3, 0.1), tm); t3B.position.set(-2.45, 0.15, -3.7); t3B.rotation.y = Math.PI / 2; corridorGroup.add(t3B);
    const t3C = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.3, 0.1), tm); t3C.position.set(-2.45, 0.15, 5.4); t3C.rotation.y = Math.PI / 2; corridorGroup.add(t3C);

    const t4A1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.3, 0.1), tm); t4A1.position.set(2.45, 0.15, -10.1); t4A1.rotation.y = Math.PI / 2; corridorGroup.add(t4A1);
    const t4A2 = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.3, 0.1), tm); t4A2.position.set(2.45, 0.15, -3.7); t4A2.rotation.y = Math.PI / 2; corridorGroup.add(t4A2);
    const t4B = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.3, 0.1), tm); t4B.position.set(2.45, 0.15, 3.6); t4B.rotation.y = Math.PI / 2; corridorGroup.add(t4B);

    const tHN1 = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.3, 0.1), tm); tHN1.position.set(5.6, 0.15, 6.25); corridorGroup.add(tHN1);
    const tHN2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.1), tm); tHN2.position.set(11.0, 0.15, 6.25); corridorGroup.add(tHN2);
    const tHS1 = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.3, 0.1), tm); tHS1.position.set(4.5, 0.15, 9.75); corridorGroup.add(tHS1);
    const tHS2 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 0.1), tm); tHS2.position.set(9.9, 0.15, 9.75); corridorGroup.add(tHS2);

    // L-Kolu tavan lambaları
    const lcLight1 = new THREE.PointLight(0xf0b050, 0.85, 8.5);
    lcLight1.position.set(0, 4.0, 6.2);
    scene.add(lcLight1);
    housePoweredLights.push({ light: lcLight1, baseIntensity: 0.85 });
    addCeilingLamp(corridorGroup, 0, 4.45, 6.2);

    const lcLight2 = new THREE.PointLight(0xf0b050, 1.15, 11.5);
    lcLight2.position.set(7.5, 4.0, 8.0);
    scene.add(lcLight2);
    housePoweredLights.push({ light: lcLight2, baseIntensity: 1.15 });
    addCeilingLamp(corridorGroup, 7.5, 4.45, 8.0);

    // Atlas Tabela & Kapı Üstü Not
    const atlasSignCanvas = document.createElement('canvas'); atlasSignCanvas.width = 512; atlasSignCanvas.height = 128; const atlasSignCtx = atlasSignCanvas.getContext('2d');
    atlasSignCtx.fillStyle = '#1a0a02'; atlasSignCtx.fillRect(0, 0, 512, 128); atlasSignCtx.strokeStyle = '#8B6914'; atlasSignCtx.lineWidth = 6; atlasSignCtx.strokeRect(6, 6, 500, 116);
    atlasSignCtx.fillStyle = '#FFD700'; atlasSignCtx.font = "bold 54px serif"; atlasSignCtx.textAlign = 'center'; atlasSignCtx.textBaseline = 'middle'; atlasSignCtx.fillText("Atlas'ın Odası", 256, 64);
    const atlasSignTex = new THREE.CanvasTexture(atlasSignCanvas);
    const atlasSign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.38), new THREE.MeshStandardMaterial({ map: atlasSignTex, roughness: 0.7 }));
    atlasSign.position.set(-2.42, 3.60, -7.3); atlasSign.rotation.y = Math.PI / 2; corridorGroup.add(atlasSign);

    const noteCanvas = document.createElement('canvas'); noteCanvas.width = 256; noteCanvas.height = 160; const noteCtx = noteCanvas.getContext('2d');
    noteCtx.fillStyle = '#f5f0dc'; noteCtx.fillRect(0, 0, 256, 160); noteCtx.fillStyle = '#1a1a1a'; noteCtx.font = "bold 36px monospace"; noteCtx.textAlign = 'center'; noteCtx.textBaseline = 'middle'; noteCtx.fillText("No service", 128, 80);
    const noteTex = new THREE.CanvasTexture(noteCanvas);
    const noteMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.38), new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.9, side: THREE.DoubleSide }));
    noteMesh.position.set(0.0, 0.35, -0.046); noteMesh.rotation.set(0.02, Math.PI, 0.10);
    atlasPortal.doorMesh.add(noteMesh);

    // Dış kapı yanında El Feneri Sehpası & El Feneri
    const fStand = new THREE.Group();
    fStand.position.set(1.85, 0, -10.8);
    const fsTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 24), frameMat); fsTop.position.y = 0.85; fStand.add(fsTop);
    const fsLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.84, 14), frameMat); fsLeg.position.y = 0.42; fStand.add(fsLeg);
    const fsBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 24), frameMat); fsBase.position.y = 0.02; fStand.add(fsBase);
    corridorGroup.add(fStand);

    if (!hasFlashlight) {
        const flGrp = new THREE.Group();
        const flMat = new THREE.MeshStandardMaterial({ color: 0x20242c, metalness: 0.75, roughness: 0.3 });
        const flBody = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 16), flMat);
        flBody.rotation.z = Math.PI / 2; flGrp.add(flBody);
        const flHead = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.034, 0.08, 16), flMat);
        flHead.rotation.z = Math.PI / 2; flHead.position.x = 0.14; flGrp.add(flHead);
        const flLens = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 16), new THREE.MeshBasicMaterial({ color: 0xffe89e }));
        flLens.rotation.z = Math.PI / 2; flLens.position.x = 0.18; flGrp.add(flLens);
        const flBtn = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.015, 0.02), new THREE.MeshStandardMaterial({ color: 0xff3333 }));
        flBtn.position.set(0.04, 0.035, 0); flGrp.add(flBtn);

        flGrp.position.set(1.85, 0.908, -10.8);
        flGrp.rotation.y = 0.55;
        flGrp.userData = { type: 'PICKUP_FLASHLIGHT' };
        flBody.userData = { type: 'PICKUP_FLASHLIGHT' };
        flHead.userData = { type: 'PICKUP_FLASHLIGHT' };
        flLens.userData = { type: 'PICKUP_FLASHLIGHT' };
        flBtn.userData = { type: 'PICKUP_FLASHLIGHT' };
        flashlightMesh = flGrp;
        corridorGroup.add(flashlightMesh);
        objects.push(flBody, flHead, flLens, flBtn);
    }

    const nefPedestal = createPedestal(corridorGroup, -2.15, 1.75, Math.PI / 2);
    loadModelNormalized(TJ_URL + '/Nefertiti/Nefertiti.glb', 0.95, (nefGroup) => {
        nefGroup.position.set(-2.15, nefPedestal.topY, 1.75);
        nefGroup.rotation.y = Math.PI / 2;
        corridorGroup.add(nefGroup);
    });

    const leePedestal = createPedestal(corridorGroup, 2.15, 1.75, -Math.PI / 2);
    loadModelNormalized(TJ_URL + '/LeePerrySmith/LeePerrySmith.glb', 0.90, (leeGroup) => {
        leeGroup.position.set(2.15, leePedestal.topY, 1.75);
        leeGroup.rotation.y = -Math.PI / 2;
        corridorGroup.add(leeGroup);
    });
}

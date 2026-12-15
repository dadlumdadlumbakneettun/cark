function buildLShapeCorridor() {
    const corridorGroup = new THREE.Group();
    scene.add(corridorGroup);
    roomGroups.CORRIDOR = corridorGroup;

    const wallTex = createRetroWallTexture();
    const floorTex = createFloorTexture();
    const ceilTex = createCeilingTexture();
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, bumpMap: wallTex, bumpScale: 0.03, side: THREE.DoubleSide, roughness: 0.8, metalness: 0.1 });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, bumpMap: floorTex, bumpScale: 0.02, roughness: 0.4 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(5, 18), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -3); corridorGroup.add(floor); wallOccluders.push(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(5, 18), new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.9 }));
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.5, -3); corridorGroup.add(ceil); wallOccluders.push(ceil);

    buildWallWithDoorways(corridorGroup, 18, 4.5, -2.5, -3, Math.PI / 2, wallMat, [
        { u0: -4.0, u1: -2.0, h: 3.2 },
        { u0: 3.6, u1: 5.0, h: 2.9 }
    ]);

    buildWallWithDoorways(corridorGroup, 18, 4.5, 2.5, -3, -Math.PI / 2, wallMat, [
        { u0: 2.0, u1: 4.0, h: 3.2 }
    ]);

    buildWallWithDoorways(corridorGroup, 5, 4.5, 0, 6, Math.PI, wallMat, [
        { u0: -1.0, u1: 1.0, h: 3.2 }
    ]);

    buildWallWithDoorways(corridorGroup, 5, 4.5, 0, -12, 0, wallMat, [
        { u0: -1.0, u1: 1.0, h: 3.2 }
    ]);

    const doorTex = createDoorTexture(false);
    const outerDoorTex = createDoorTexture(true);
    const chillDoorTex = createPinkPatternDoor();
    const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, bumpMap: doorTex, bumpScale: 0.04, roughness: 0.6 });
    const outerDoorMat = new THREE.MeshStandardMaterial({ map: outerDoorTex, bumpMap: outerDoorTex, bumpScale: 0.05, roughness: 0.65 });
    const atlasDoorMat = new THREE.MeshStandardMaterial({ map: doorTex, bumpMap: doorTex, bumpScale: 0.04, roughness: 0.55 });
    const chillDoorMat = new THREE.MeshStandardMaterial({ map: chillDoorTex, roughness: 0.4 });
    const woodFrameTex = createWoodTexture('#2a1508', '10,5,0');
    const frameMat = new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.8 });

    // Kapılar her iki taraftan da göründüğü için doğrudan scene üzerinde kalır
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
        doorId: 'CHILL', x: 0, z: 6.1, axis: 'z',
        doorW: 2.0, doorH: 3.2, doorThick: 0.12,
        doorMat: chillDoorMat, frameMat: frameMat,
        closedRotY: 0, openAngle: -Math.PI * 0.52,
        addDefaultKnobs: true
    });

    const atlasPortal = createDoorwayPortal({
        doorId: 'ATLAS', x: -2.6, z: -7.3, axis: 'x',
        doorW: 1.40, doorH: 2.90, doorThick: 0.08,
        doorMat: atlasDoorMat, frameMat: frameMat,
        closedRotY: -Math.PI / 2, openAngle: -Math.PI * 0.52,
        addDefaultKnobs: false
    });

    // Koridor süpürgelikleri
    const tm = new THREE.MeshStandardMaterial({ map: woodFrameTex });
    const t1L = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.1), tm); t1L.position.set(-1.75, 0.15, -11.95); corridorGroup.add(t1L);
    const t1R = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.1), tm); t1R.position.set(1.75, 0.15, -11.95); corridorGroup.add(t1R);

    const t2L = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.1), tm); t2L.position.set(-1.75, 0.15, 5.95); corridorGroup.add(t2L);
    const t2R = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.1), tm); t2R.position.set(1.75, 0.15, 5.95); corridorGroup.add(t2R);

    const t3A = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.3, 0.1), tm); t3A.position.set(-2.45, 0.15, -10.0); t3A.rotation.y = Math.PI / 2; corridorGroup.add(t3A);
    const t3B = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 0.1), tm); t3B.position.set(-2.45, 0.15, -3.8); t3B.rotation.y = Math.PI / 2; corridorGroup.add(t3B);
    const t3C = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.3, 0.1), tm); t3C.position.set(-2.45, 0.15, 3.5); t3C.rotation.y = Math.PI / 2; corridorGroup.add(t3C);

    const t4A = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.3, 0.1), tm); t4A.position.set(2.45, 0.15, -6.5); t4A.rotation.y = Math.PI / 2; corridorGroup.add(t4A);
    const t4B = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.3, 0.1), tm); t4B.position.set(2.45, 0.15, 3.5); t4B.rotation.y = Math.PI / 2; corridorGroup.add(t4B);

    // Atlas Tabela & Kapı Üstü Not
    const atlasSignCanvas = document.createElement('canvas'); atlasSignCanvas.width = 512; atlasSignCanvas.height = 128; const atlasSignCtx = atlasSignCanvas.getContext('2d');
    atlasSignCtx.fillStyle = '#1a0a02'; atlasSignCtx.fillRect(0, 0, 512, 128); atlasSignCtx.strokeStyle = '#8B6914'; atlasSignCtx.lineWidth = 6; atlasSignCtx.strokeRect(6, 6, 500, 116);
    atlasSignCtx.fillStyle = '#FFD700'; atlasSignCtx.font = "bold 54px serif"; atlasSignCtx.textAlign = 'center'; atlasSignCtx.textBaseline = 'middle'; atlasSignCtx.fillText("Atlas'ın Odası", 256, 64);
    const atlasSignTex = new THREE.CanvasTexture(atlasSignCanvas);
    const atlasSign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.38), new THREE.MeshStandardMaterial({ map: atlasSignTex, roughness: 0.7 }));
    atlasSign.position.set(-2.42, 3.45, -7.3); atlasSign.rotation.y = Math.PI / 2; corridorGroup.add(atlasSign);

    const noteCanvas = document.createElement('canvas'); noteCanvas.width = 256; noteCanvas.height = 160; const noteCtx = noteCanvas.getContext('2d');
    noteCtx.fillStyle = '#f5f0dc'; noteCtx.fillRect(0, 0, 256, 160); noteCtx.fillStyle = '#1a1a1a'; noteCtx.font = "bold 36px monospace"; noteCtx.textAlign = 'center'; noteCtx.textBaseline = 'middle'; noteCtx.fillText("No service", 128, 80);
    const noteTex = new THREE.CanvasTexture(noteCanvas);
    const noteMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.38), new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.9, side: THREE.DoubleSide }));
    noteMesh.position.set(0.28, -0.47, 0.046); noteMesh.rotation.set(-0.04, 0, -0.28);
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

const ROBOT_POOL = [
    { key: 'dance', label: 'DANCE' },
    { key: 'death', label: 'DEATH' },
    { key: 'jump', label: 'JUMP' },
    { key: 'no', label: 'NO' },
    { key: 'yes', label: 'YES' },
    { key: 'running', label: 'RUNNING' },
    { key: 'thumbsup', label: 'THUMBS UP' },
    { key: 'walking', label: 'WALKING' },
    { key: 'wave', label: 'WAVE' }
];

window.updateRobotButtons = function() {
    if (!robotButtonMeshes || robotButtonMeshes.length === 0) return;
    const shuffled = [...ROBOT_POOL].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, 4);

    robotButtonMeshes.forEach((mesh, idx) => {
        const item = chosen[idx];
        mesh.userData.actionKey = item.key;
        mesh.userData.actionLabel = item.label;

        const ctx = mesh.userData.canvas.getContext('2d');
        ctx.clearRect(0, 0, 256, 96);
        ctx.fillStyle = 'rgba(8, 14, 22, 0.94)';
        ctx.fillRect(0, 0, 256, 96);
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 5;
        ctx.strokeRect(3, 3, 250, 90);
        ctx.strokeStyle = 'rgba(0, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.strokeRect(8, 8, 240, 80);
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 26px "Courier Prime", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.label, 128, 48);

        mesh.material.map.needsUpdate = true;
    });
};

window.playRobotAction = function(actionKey) {
    if (robotMixer && robotActions) {
        let act = robotActions[actionKey.toLowerCase()];
        if (!act) {
            const found = Object.keys(robotActions).find(k => k.includes(actionKey.toLowerCase()));
            if (found) act = robotActions[found];
        }
        if (act) {
            if (currentRobotAction && currentRobotAction !== act) {
                currentRobotAction.fadeOut(0.2);
            }
            const oneShots = ['death', 'jump', 'no', 'yes', 'thumbsup', 'wave'];
            if (oneShots.includes(actionKey.toLowerCase())) {
                act.reset().setLoop(THREE.LoopOnce, 1);
                act.clampWhenFinished = true;
            } else {
                act.reset().setLoop(THREE.LoopRepeat);
            }
            act.fadeIn(0.2).play();
            currentRobotAction = act;
        }
    }
    window.updateRobotButtons();
};

function buildSecretRoom() {
    const wallTex = createRetroWallTexture('#223344'); const floorTex = createFloorTexture('#4a2a18', '#381d0f'); const ceilTex = createCeilingTexture();
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, bumpMap: wallTex, bumpScale: 0.03, side: THREE.DoubleSide, roughness: 0.8, metalness: 0.1 });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, bumpMap: floorTex, bumpScale: 0.02, roughness: 0.3 });

    // Oda koridorun batısında (-8.7, 0, 0) konumunda, koridora dönük (+90 derece)
    const secretGroup = new THREE.Group();
    secretGroup.position.set(-8.7, 0, 0);
    secretGroup.rotation.y = Math.PI / 2;
    scene.add(secretGroup);
    roomGroups.SECRET_ROOM = secretGroup;

    const cx = 0, cz = 0;

   secretRoomLight = new THREE.PointLight(0xffeedd, 1.25, 13);
secretRoomLight.position.set(-8.7, 4.0, 0);
scene.add(secretRoomLight);
housePoweredLights.push({ light: secretRoomLight, baseIntensity: 1.25 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, cz); secretGroup.add(floor); wallOccluders.push(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.9 }));
    ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, 4.5, cz); secretGroup.add(ceil); wallOccluders.push(ceil);

    const wGeo = new THREE.PlaneGeometry(12, 4.5);
    const w1 = new THREE.Mesh(wGeo, wallMat); w1.position.set(cx, 2.25, cz - 6); secretGroup.add(w1); wallOccluders.push(w1);

    // Kapı boşluğu açılmış duvar (koridor tarafı)
    buildWallWithDoorways(secretGroup, 12, 4.5, cx, cz + 6, Math.PI, wallMat, [
        { u0: -1.0, u1: 1.0, h: 3.2 }
    ]);

    const w3 = new THREE.Mesh(wGeo, wallMat); w3.position.set(cx - 6, 2.25, cz); w3.rotation.y = Math.PI / 2; secretGroup.add(w3); wallOccluders.push(w3);
    const w4 = new THREE.Mesh(wGeo, wallMat); w4.position.set(cx + 6, 2.25, cz); w4.rotation.y = -Math.PI / 2; secretGroup.add(w4); wallOccluders.push(w4);
    addTrims(secretGroup, cx, cz, 'south');

    const woodFrameTex = createWoodTexture('#2a1508', '10,5,0');

    const textureLoader = new THREE.TextureLoader();
    const tabloMat2 = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.5 });
    textureLoader.load('code/tablo2.png', function(tex) { tabloMat2.map = tex; tabloMat2.needsUpdate = true; });
    const tablo2Mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.8), tabloMat2); tablo2Mesh.position.set(cx, 2.35, cz - 5.9); secretGroup.add(tablo2Mesh);
    const tFrame2 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.0, 0.05), new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.5 })); tFrame2.position.set(cx, 2.35, cz - 5.95); secretGroup.add(tFrame2);

    const tabloMat3 = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.5 });
    textureLoader.load('code/tablo3.png', function(tex) { tabloMat3.map = tex; tabloMat3.needsUpdate = true; });
    const tablo3Mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), tabloMat3); tablo3Mesh.position.set(cx - 3, 2.5, cz + 5.9); tablo3Mesh.rotation.y = Math.PI; secretGroup.add(tablo3Mesh);
    const tFrame3 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.4, 0.05), new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.5 })); tFrame3.position.set(cx - 3, 2.5, cz + 5.95); tFrame3.rotation.y = Math.PI; secretGroup.add(tFrame3);

    // Çark Masası ve Göz
    const tableGroup = new THREE.Group(); tableGroup.position.set(cx, 0, cz); secretGroup.add(tableGroup);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.8, 0.9, 32), new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.6 })); leg.position.y = 0.45; tableGroup.add(leg);
    const legBase = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.1, 64), new THREE.MeshStandardMaterial({ color: 0x111, metalness: 0.8, roughness: 0.3 })); legBase.position.y = 0.05; tableGroup.add(legBase);
    const wheelTex = createRouletteTexture(allGames, false);
    const wheelMats = [new THREE.MeshStandardMaterial({ color: 0xb8860b, metalness: 0.9, roughness: 0.2 }), new THREE.MeshStandardMaterial({ map: wheelTex, roughness: 0.95, metalness: 0.0 }), new THREE.MeshStandardMaterial({ color: 0x222, roughness: 0.8 })];
  wheelMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.2, 64), wheelMats); wheelMesh.position.y = 1.0; wheelMesh.userData = { type: 'WHEEL_HORROR' }; tableGroup.add(wheelMesh); objects.push(wheelMesh);
   const socket = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.05, 32, 64),
        new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1 })
    );
    socket.rotation.x = Math.PI / 2;
    socket.position.y = 1.1;
    tableGroup.add(socket);

    // Göz yokken görünen boş koyu yuva
    window.horrorSocketHole = new THREE.Mesh(
        new THREE.CircleGeometry(0.54, 48),
        new THREE.MeshStandardMaterial({ color: 0x160406, roughness: 0.85, metalness: 0.05 })
    );
    window.horrorSocketHole.rotation.x = -Math.PI / 2;
    window.horrorSocketHole.position.y = 1.102;
    tableGroup.add(window.horrorSocketHole);

    // Gözü yerleştirmek için etkileşim kutusu
    window.horrorEyeSocketHitbox = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 0.55, 24),
        new THREE.MeshBasicMaterial({ visible: false })
    );
    window.horrorEyeSocketHitbox.position.y = 1.32;
    window.horrorEyeSocketHitbox.userData = { type: 'HORROR_EYE_SOCKET' };
    tableGroup.add(window.horrorEyeSocketHitbox);
    objects.push(window.horrorEyeSocketHitbox);

    eyeGroup = new THREE.Group();
    eyeGroup.position.set(0, 1.1, 0);
    eyeGroup.visible = false; // Canlı Odadan göz getirilip yerleştirilene kadar gizli
    tableGroup.add(eyeGroup);
eyeBallGroup = new THREE.Group();
    eyeGroup.add(eyeBallGroup);

    // 1. Gerçekçi kanlı ve kabartmalı sklera küresi
    const eyeTex = createEyeTexture();
    const eyeBumpTex = createEyeBumpTexture();
    eyeScleraMat = new THREE.MeshPhysicalMaterial({
        map: eyeTex,
        bumpMap: eyeBumpTex,
        bumpScale: 0.004,
        roughness: 0.14,
        metalness: 0.0,
        clearcoat: 0.9,
        clearcoatRoughness: 0.06,
        side: THREE.DoubleSide
    });
    const sclera = new THREE.Mesh(
        new THREE.SphereGeometry(0.47, 64, 48, 0, Math.PI * 2, 0.35, Math.PI - 0.35),
        eyeScleraMat
    );
    sclera.rotation.x = Math.PI / 2;
    eyeBallGroup.add(sclera);

    const innerBack = new THREE.Mesh(
        new THREE.CircleGeometry(0.166, 32),
        new THREE.MeshBasicMaterial({ color: 0x050101 })
    );
    innerBack.position.z = 0.422;
    eyeBallGroup.add(innerBack);

    // 2. Hafif konik 3D lifli iris
    const irisGeo = new THREE.RingGeometry(0.015, 0.165, 64, 6);
    const irisPos = irisGeo.attributes.position;
    for (let i = 0; i < irisPos.count; i++) {
        const r = Math.hypot(irisPos.getX(i), irisPos.getY(i));
        const t = Math.max(0, Math.min(1, (0.165 - r) / (0.165 - 0.015)));
        irisPos.setZ(i, 0.430 + t * 0.008);
    }
    irisGeo.computeVertexNormals();
    const irisMesh = new THREE.Mesh(
        irisGeo,
        new THREE.MeshStandardMaterial({
            map: createIrisTexture(),
            bumpMap: createIrisBumpTexture(),
            bumpScale: 0.012,
            roughness: 0.55,
            metalness: 0.05
        })
    );
    eyeBallGroup.add(irisMesh);

    // 3. Büyüyüp küçülebilen göz bebeği
    eyePupilMesh = new THREE.Mesh(
        new THREE.CircleGeometry(0.068, 48),
        new THREE.MeshBasicMaterial({
            map: createPupilTexture(),
            transparent: true,
            depthWrite: false
        })
    );
    eyePupilMesh.position.z = 0.439;
    eyeBallGroup.add(eyePupilMesh);

    // 4. Doğal oranlı şeffaf ıslak kornea kubbesi
    const corneaMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.3026, 48, 24, 0, Math.PI * 2, 0, 0.5618),
        new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.18,
            roughness: 0.02,
            metalness: 0.02,
            clearcoat: 1.0,
            clearcoatRoughness: 0.01,
            reflectivity: 1.0,
            depthWrite: false
        })
    );
    corneaMesh.rotation.x = Math.PI / 2;
    corneaMesh.position.z = 0.1854;
    eyeBallGroup.add(corneaMesh);

    // 5. Kıyafetsiz, sadece kırpma anında göz yüzeyinden inip kalkan shader göz kapağı
    eyeBlinkUniforms = {
        uBlink: { value: 0.0 },
        uLightScale: { value: 1.0 },
        uSeizure: { value: 0.0 }
    };
    const blinkMat = new THREE.ShaderMaterial({
        uniforms: eyeBlinkUniforms,
        transparent: true,
        depthWrite: true,
        vertexShader: `
            varying vec3 vLocalPos;
            varying vec3 vWorldPos;
            varying vec3 vWorldNormal;
            void main() {
                vLocalPos = position;
                vec4 wp = modelMatrix * vec4(position, 1.0);
                vWorldPos = wp.xyz;
                vWorldNormal = normalize(mat3(modelMatrix) * normal);
                gl_Position = projectionMatrix * viewMatrix * wp;
            }
        `,
        fragmentShader: `
            varying vec3 vLocalPos;
            varying vec3 vWorldPos;
            varying vec3 vWorldNormal;
            uniform float uBlink;
            uniform float uLightScale;
            uniform float uSeizure;
            void main() {
                if (uBlink <= 0.005) discard;
                vec3 p = normalize(vLocalPos);
                if (p.z < -0.18) discard;

                float xCurve = p.x * p.x * 0.16;
                float upperEdge = mix(0.92, -0.07, uBlink) - xCurve * (1.0 - uBlink * 0.55);
                float lowerEdge = mix(-0.92, -0.03, uBlink) + xCurve * (1.0 - uBlink * 0.55);

                float dUp = p.y - upperEdge;
                float dLow = lowerEdge - p.y;
                if (dUp < 0.0 && dLow < 0.0) discard;

                float dEdge = max(dUp, dLow);
                float lashLine = 1.0 - smoothstep(0.0, 0.055, dEdge);
                float crease = smoothstep(0.18, 0.34, dEdge) * (1.0 - smoothstep(0.34, 0.52, dEdge));

                vec3 skinCol = mix(vec3(0.38, 0.16, 0.15), vec3(0.24, 0.08, 0.08), crease * 0.6);
                skinCol = mix(skinCol, vec3(0.06, 0.02, 0.02), lashLine * 0.85);
                skinCol += vec3(0.08, 0.01, 0.01) * uSeizure;

                vec3 N = normalize(vWorldNormal);
                vec3 L = normalize(vec3(-8.7, 4.0, 0.0) - vWorldPos);
                vec3 V = normalize(cameraPosition - vWorldPos);
                vec3 H = normalize(L + V);

                float diff = max(dot(N, L), 0.0);
                float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.25;
                vec3 lit = skinCol * (0.28 + 0.85 * diff * uLightScale) + vec3(1.0, 0.85, 0.75) * spec * uLightScale;

                gl_FragColor = vec4(lit, 1.0);
            }
        `
    });
    const blinkShell = new THREE.Mesh(new THREE.SphereGeometry(0.491, 48, 32), blinkMat);
    eyeBallGroup.add(blinkShell);

    const jumbotronMats = [new THREE.MeshBasicMaterial({ map: imageScreenTex }), new THREE.MeshBasicMaterial({ map: imageScreenTex }), new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.4 }), new THREE.MeshBasicMaterial({ map: textScreenTex }), new THREE.MeshBasicMaterial({ map: textScreenTex })];
    const jumbotron = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 1.5), jumbotronMats); jumbotron.position.set(cx, 3.2, cz); secretGroup.add(jumbotron);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 32), new THREE.MeshStandardMaterial({ color: 0x111, metalness: 0.9, roughness: 0.2 })); pole.position.set(cx, 3.85, cz); secretGroup.add(pole);

    // Zar Masası
    const dtGroup = new THREE.Group(); dtGroup.position.set(cx + 4.5, 0, cz + 4.5); secretGroup.add(dtGroup);
    const lGeo = new THREE.CylinderGeometry(0.1, 0.05, 0.8, 32); const lMat = new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.7 });
    for (let i of [-0.6, 0.6]) { for (let j of [-0.6, 0.6]) { const l = new THREE.Mesh(lGeo, lMat); l.position.set(i, 0.4, j); dtGroup.add(l); } }
    const feltTex = createFeltTexture('#0a4a1a');
    const trayBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 1.4), new THREE.MeshStandardMaterial({ map: feltTex, roughness: 0.9 })); trayBase.position.y = 0.85; dtGroup.add(trayBase);
    const bGeoX = new THREE.BoxGeometry(1.6, 0.2, 0.1); const bGeoZ = new THREE.BoxGeometry(0.1, 0.2, 1.4); const bMat = new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.7 });
    const b1 = new THREE.Mesh(bGeoX, bMat); b1.position.set(0, 0.95, 0.75); dtGroup.add(b1);
    const b2 = new THREE.Mesh(bGeoX, bMat); b2.position.set(0, 0.95, -0.75); dtGroup.add(b2);
    const b3 = new THREE.Mesh(bGeoZ, bMat); b3.position.set(0.75, 0.95, 0); dtGroup.add(b3);
    const b4 = new THREE.Mesh(bGeoZ, bMat); b4.position.set(-0.75, 0.95, 0); dtGroup.add(b4);
    diceCtx1 = document.createElement('canvas').getContext('2d'); diceCtx1.canvas.width = 256; diceCtx1.canvas.height = 256;
    diceCtx2 = document.createElement('canvas').getContext('2d'); diceCtx2.canvas.width = 256; diceCtx2.canvas.height = 256;
    let diceTex1 = new THREE.CanvasTexture(diceCtx1.canvas); let diceTex2 = new THREE.CanvasTexture(diceCtx2.canvas);
    drawDiceCanvas(diceCtx1, 6); drawDiceCanvas(diceCtx2, 6);
    dice1Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshStandardMaterial({ map: diceTex1, roughness: 0.3, metalness: 0.1 }));
    dice1Mesh.position.set(cx + 4.15, 1.05, cz + 4.5); dice1Mesh.rotation.set(0, Math.PI / 4, 0); dice1Mesh.userData = { type: 'ROLL_3D_DICE' }; secretGroup.add(dice1Mesh); objects.push(dice1Mesh);
    dice2Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshStandardMaterial({ map: diceTex2, roughness: 0.3, metalness: 0.1 }));
    dice2Mesh.position.set(cx + 4.85, 1.05, cz + 4.4); dice2Mesh.rotation.set(0, Math.PI / 6, 0); dice2Mesh.userData = { type: 'ROLL_3D_DICE' }; secretGroup.add(dice2Mesh); objects.push(dice2Mesh);

    // Deri Kanepe
    loadModelNormalized(KH_URL + '/SheenWoodLeatherSofa/glTF-Binary/SheenWoodLeatherSofa.glb', 5.10, (sofa) => {
        sofa.position.set(cx, 0, cz - 4.4);
        sofa.rotation.y = 0;
        secretGroup.add(sofa);
    });

    // Robot Expressive & Masa
    const rbtTableGroup = new THREE.Group();
    const rbtX = cx - 4.5, rbtZ = cz - 4.0;
    rbtTableGroup.position.set(rbtX, 0, rbtZ);
    secretGroup.add(rbtTableGroup);

    const blkMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.2 });
    const blkTopMat = new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.3 });
    const rbtLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 16), blkMat);
    rbtLeg.position.y = 0.4;
    rbtTableGroup.add(rbtLeg);
    const rbtBase = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 32), blkMat);
    rbtBase.position.y = 0.02;
    rbtTableGroup.add(rbtBase);
    const rbtTop = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.05, 32), blkTopMat);
    rbtTop.position.y = 0.8;
    rbtTableGroup.add(rbtTop);

    loadModelNormalized(TJ_URL + '/RobotExpressive/RobotExpressive.glb', 0.65, (rGroup, gltf) => {
        rGroup.position.set(rbtX, 0.825, rbtZ);
        rGroup.rotation.y = Math.PI / 4;
        secretGroup.add(rGroup);

        robotMixer = new THREE.AnimationMixer(gltf.scene);
      roomMixers.push({ mixer: robotMixer, room: 'SECRET_ROOM' });

        robotActions = {};
        if (gltf.animations) {
            gltf.animations.forEach(clip => {
                robotActions[clip.name.toLowerCase()] = robotMixer.clipAction(clip);
            });
            const def = robotActions['idle'] || robotActions['dance'] || Object.values(robotActions)[0];
            if (def) { def.play(); currentRobotAction = def; }
        }
    });

    robotButtonsGroup = new THREE.Group();
    robotButtonsGroup.position.set(rbtX, 1.75, rbtZ);
    secretGroup.add(robotButtonsGroup);

    const btnCoords = [
        [-0.34, 0.15, 0],
        [ 0.34, 0.15, 0],
        [-0.34, -0.15, 0],
        [ 0.34, -0.15, 0]
    ];
    robotButtonMeshes = [];
    btnCoords.forEach(pos => {
        const cv = document.createElement('canvas');
        cv.width = 256; cv.height = 96;
        const tex = new THREE.CanvasTexture(cv);
        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
        const bMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.22), mat);
        bMesh.position.set(pos[0], pos[1], pos[2]);
        bMesh.userData = { type: 'ROBOT_ACTION_BTN', canvas: cv, actionKey: '', actionLabel: '' };
        robotButtonsGroup.add(bMesh);
        objects.push(bMesh);
        robotButtonMeshes.push(bMesh);
    });
    window.updateRobotButtons();

    // TV Duvarı
    const horrorWallCanvas = document.createElement('canvas'); horrorWallCanvas.width = 1024; horrorWallCanvas.height = 512;
    window.horrorWallCtx = horrorWallCanvas.getContext('2d');
    window.horrorWallTex = new THREE.CanvasTexture(horrorWallCanvas);
    window.horrorWallTex.magFilter = THREE.LinearFilter;

    const hwTvCasing = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.5, 5.0), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4, metalness: 0.6 }));
    hwTvCasing.position.set(cx + 5.95, 2.6, cz - 1.5); secretGroup.add(hwTvCasing);
    const hwMat = new THREE.MeshBasicMaterial({ map: window.horrorWallTex });
    const hwScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.2), hwMat);
    hwScreen.position.set(cx + 5.898, 2.6, cz - 1.5); hwScreen.rotation.y = -Math.PI / 2; secretGroup.add(hwScreen);

    window.hwImgCache = {};
    window.horrorListScrollY = 0;
    function getHWImg(src, cb) {
        if (!src) { cb(null); return; }
        if (window.hwImgCache[src] !== undefined) { cb(window.hwImgCache[src]); return; }
        window.hwImgCache[src] = null;
        const img = new Image(); img.crossOrigin = 'Anonymous';
        img.onload = () => { window.hwImgCache[src] = img; cb(img); };
        img.onerror = () => { window.hwImgCache[src] = false; cb(null); };
        img.src = src;
    }

    window.updateHorrorWallScreen = function() {
        const ctx = window.horrorWallCtx;
        if (window.horrorWallMode === 'won' && window.horrorWallWonGame) {
            const g = window.horrorWallWonGame;
            const src = g.img || g.image || (g.steamId && !isNaN(g.steamId) ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.steamId}/header.jpg` : null);
            const renderWon = (img) => {
                ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1024, 512);
                if (img) { ctx.drawImage(img, 0, 0, 1024, 512); }
                drawWonInfo(ctx, g);
                window.horrorWallTex.needsUpdate = true;
            };
            getHWImg(src, renderWon);
            return;
        } else {
            ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1024, 512);
        }
        window.horrorWallTex.needsUpdate = true;
    };

    function drawWonInfo(ctx, g) {
        ctx.textAlign = 'center';
        function st(text, x, y, col, size, font) {
            ctx.font = font || `bold ${size}px 'Courier New',monospace`;
            ctx.fillStyle = 'rgba(0,0,0,0.95)'; ctx.fillText(text, x + 2, y + 2); ctx.fillText(text, x - 2, y + 2); ctx.fillText(text, x + 2, y - 2); ctx.fillText(text, x - 2, y - 2);
            ctx.fillStyle = col; ctx.fillText(text, x, y);
        }
        const fs = g.name.length > 16 ? 58 : 80;
        st(g.name, 512, 180, '#ffd700', fs, `bold ${fs}px 'Special Elite',cursive`);
        st('Tür: ' + (g.type || ''), 512, 270, '#aaffaa', 28);
        st('Süre: ' + (g.playtime || g.time || ''), 512, 325, '#aaffaa', 28);
        window.horrorWallTex.needsUpdate = true;
    }

    window.horrorWallMode = 'idle';
    window.updateHorrorWallScreen();
}

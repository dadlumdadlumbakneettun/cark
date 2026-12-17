window.gardenObstacleBoxes = [];

function buildGarden() {
  
    const gardenWindowGroup = new THREE.Group();
    scene.add(gardenWindowGroup);
    roomGroups.GARDEN_WINDOW = gardenWindowGroup;
    const gardenMainGroup = new THREE.Group();
    scene.add(gardenMainGroup);
    roomGroups.GARDEN_MAIN = gardenMainGroup;

    function makeGrassTex() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#192e17'; ctx.fillRect(0, 0, S, S);
        for (let i = 0; i < 40; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(30, 56, 24, 0.25)' : 'rgba(22, 28, 14, 0.25)';
            ctx.beginPath();
            ctx.arc(Math.random() * S, Math.random() * S, 8 + Math.random() * 18, 0, Math.PI * 2);
            ctx.fill();
        }
        for (let i = 0; i < 5200; i++) {
            ctx.fillStyle = Math.random() > 0.42 ? 'rgba(46, 86, 36, 0.48)' : 'rgba(12, 24, 10, 0.5)';
            ctx.fillRect(Math.random() * S, Math.random() * S, 2, 3);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    function makeStoneTex(repX = 1, repY = 1) {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#242221'; ctx.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 32) {
            const off = ((y / 32) % 2) * 16;
            for (let x = -16; x < S; x += 32) {
                const shade = 62 + Math.floor(Math.random() * 28);
                ctx.fillStyle = `rgb(${shade + 2},${shade},${shade - 4})`;
                ctx.fillRect(x + off + 2, y + 2, 28, 28);
                ctx.fillStyle = 'rgba(255,255,255,0.06)';
                ctx.fillRect(x + off + 2, y + 2, 28, 3);
                if (Math.random() > 0.72) {
                    ctx.fillStyle = 'rgba(34, 60, 28, 0.32)';
                    ctx.fillRect(x + off + 4, y + 18, 12, 8);
                }
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repX, repY);
        return tex;
    }

    function makeExteriorWallTex() {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#494037'; ctx.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 16) {
            ctx.fillStyle = `rgba(0,0,0,${0.14 + Math.random() * 0.06})`;
            ctx.fillRect(0, y, S, 2);
            ctx.fillStyle = 'rgba(255,255,255,0.05)';
            ctx.fillRect(0, y + 2, S, 1);
            for (let k = 0; k < 12; k++) {
                ctx.fillStyle = 'rgba(20, 14, 10, 0.12)';
                ctx.fillRect(Math.random() * S, y + 4 + Math.random() * 8, 14 + Math.random() * 25, 1);
            }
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
        ctx.fillStyle = '#201b19'; ctx.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 16) {
            const off = ((y / 16) % 2) * 12;
            for (let x = -12; x < S; x += 24) {
                const v = 26 + Math.floor(Math.random() * 16);
                ctx.fillStyle = `rgb(${v + 5},${v},${v})`;
                ctx.fillRect(x + off + 1, y + 1, 22, 14);
                ctx.fillStyle = 'rgba(0,0,0,0.22)';
                ctx.fillRect(x + off + 1, y + 13, 22, 2);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(6, 4);
        return tex;
    }

    function makeBarkTex() {
        const S = 128;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#3d2818'; ctx.fillRect(0, 0, S, S);
        for (let i = 0; i < 180; i++) {
            ctx.fillStyle = Math.random() > 0.45 ? 'rgba(22, 12, 6, 0.55)' : 'rgba(84, 58, 38, 0.35)';
            ctx.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 3, 10 + Math.random() * 30);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 3);
        return tex;
    }

    function makeNeedleTex() {
        const S = 128;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#1c3c1e'; ctx.fillRect(0, 0, S, S);
        for (let i = 0; i < 1200; i++) {
            const x = Math.random() * S, y = Math.random() * S;
            const len = 4 + Math.random() * 6, ang = (Math.random() - 0.5) * 0.9;
            ctx.strokeStyle = Math.random() > 0.4 ? 'rgba(54, 102, 48, 0.55)' : 'rgba(12, 28, 14, 0.6)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.sin(ang) * len, y + Math.cos(ang) * len);
            ctx.stroke();
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 2);
        return tex;
    }

    function makeAsphaltTex() {
        const S = 64;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#17191c'; ctx.fillRect(0, 0, S, S);
        for (let i = 0; i < 350; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.18)';
            ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
        }
        ctx.fillStyle = 'rgba(175, 168, 130, 0.42)';
        ctx.fillRect(30, 6, 4, 20);
        ctx.fillRect(30, 38, 4, 20);
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    function makeBuildingTex() {
        const W = 64, H = 128;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#252932'; ctx.fillRect(0, 0, W, H);
        for (let y = 0; y < H; y += 16) {
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(0, y, W, 2);
        }
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 4; col++) {
                const wx = 5 + col * 15;
                const wy = 4 + row * 16;
                const r = Math.random();
                if (row === 7) {
                    ctx.fillStyle = r > 0.6 ? '#54462a' : '#12161f';
                } else if (r > 0.78) {
                    ctx.fillStyle = '#b9934c';
                } else if (r > 0.68) {
                    ctx.fillStyle = '#536b88';
                } else {
                    ctx.fillStyle = '#0e121a';
                }
                ctx.fillRect(wx, wy, 9, 9);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    function makeSkylineTex() {
        const W = 512, H = 64;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, W, H);
        let x = 0;
        while (x < W) {
            const bw = 10 + Math.floor(Math.random() * 18);
            const bh = 16 + Math.floor(Math.random() * 40);
            const v = 12 + Math.floor(Math.random() * 12);
            ctx.fillStyle = `rgb(${v},${v + 2},${v + 7})`;
            ctx.fillRect(x, H - bh, bw + 1, bh);
            for (let py = H - bh + 4; py < H - 4; py += 5) {
                for (let px = x + 3; px < x + bw - 3; px += 4) {
                    if (Math.random() > 0.72) {
                        ctx.fillStyle = Math.random() > 0.35 ? 'rgba(255, 208, 120, 0.55)' : 'rgba(160, 200, 255, 0.45)';
                        ctx.fillRect(px, py, 2, 2);
                    }
                }
            }
            x += bw - 1;
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    const grassTex = makeGrassTex();
    const stoneTex = makeStoneTex(4, 4);
    const stoneTileTex = makeStoneTex(1, 1);
    const asphaltTex = makeAsphaltTex();
    const grassMat = new THREE.MeshLambertMaterial({ map: grassTex });
    const stoneMat = new THREE.MeshLambertMaterial({ map: stoneTex });
    const stoneTileMat = new THREE.MeshLambertMaterial({ map: stoneTileTex });
    const stoneDarkMat = new THREE.MeshLambertMaterial({ color: 0x3b3835 });
    const sidewalkMat = new THREE.MeshLambertMaterial({ color: 0x333538 });
    const asphaltMat = new THREE.MeshLambertMaterial({ map: asphaltTex });
    const extWallMat = new THREE.MeshLambertMaterial({ map: makeExteriorWallTex() });
    const trimDarkMat = new THREE.MeshLambertMaterial({ color: 0x221710 });
    const roofMat = new THREE.MeshLambertMaterial({ map: makeRoofTex() });
    const fenceWoodMat = new THREE.MeshLambertMaterial({ map: createWoodTexture('#3b2414', '15,8,2') });
    const ironDarkMat = new THREE.MeshLambertMaterial({ color: 0x1a1c1e });
    const lanternGlowMat = new THREE.MeshBasicMaterial({ color: 0xffc864 });
    const lanternHaloMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.16, depthWrite: false });
    const buildingMat = new THREE.MeshBasicMaterial({ map: makeBuildingTex() });
    const buildingRoofMat = new THREE.MeshBasicMaterial({ color: 0x13151a });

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

    // Taşları dünya ölçüsüne göre birebir kare tutan kutu oluşturucu (asla sünmez/uzamaz)
    function makeTiledStoneBox(w, h, d, x, y, z, tileSize = 1.6) {
        const geo = new THREE.BoxGeometry(w, h, d);
        const pos = geo.attributes.position;
        const norm = geo.attributes.normal;
        const uv = geo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
            const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
            const nx = Math.abs(norm.getX(i)), ny = Math.abs(norm.getY(i));
            if (ny > 0.5) {
                uv.setXY(i, (px + w / 2) / tileSize, (pz + d / 2) / tileSize);
            } else if (nx > 0.5) {
                uv.setXY(i, (pz + d / 2) / tileSize, (py + h / 2) / tileSize);
            } else {
                uv.setXY(i, (px + w / 2) / tileSize, (py + h / 2) / tileSize);
            }
        }
        uv.needsUpdate = true;
        const m = new THREE.Mesh(geo, stoneTileMat);
        m.position.set(x, y, z);
        return m;
    }

    function makeRoadPlane(w, d, x, z, y, alongZ) {
        const geo = new THREE.PlaneGeometry(w, d);
        const uv = geo.attributes.uv;
        const repU = alongZ ? (w / 7.0) : (d / 7.0);
        const repV = alongZ ? (d / 7.0) : (w / 7.0);
        for (let i = 0; i < uv.count; i++) {
            const u = uv.getX(i), v = uv.getY(i);
            uv.setXY(i, (alongZ ? u : v) * repU, (alongZ ? v : u) * repV);
        }
        uv.needsUpdate = true;
        const m = new THREE.Mesh(geo, asphaltMat);
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, y, z);
        return m;
    }

    const _d = new THREE.Object3D();
    const _c = new THREE.Color();

    const lanternBodyGeo = new THREE.CylinderGeometry(0.11, 0.08, 0.24, 6);
    const lanternCapGeo = new THREE.ConeGeometry(0.15, 0.12, 6);
    const lanternGlassGeo = new THREE.CylinderGeometry(0.075, 0.06, 0.16, 6);
    const lanternHaloGeo = new THREE.SphereGeometry(0.32, 8, 8);

    function addInstancedLanterns(targetGroup, coords) {
        if (!coords.length) return;
        const n = coords.length;
        const capInst = new THREE.InstancedMesh(lanternCapGeo, ironDarkMat, n);
        const baseInst = new THREE.InstancedMesh(lanternBodyGeo, ironDarkMat, n);
        const glassInst = new THREE.InstancedMesh(lanternGlassGeo, lanternGlowMat, n);
        const haloInst = new THREE.InstancedMesh(lanternHaloGeo, lanternHaloMat, n);

        coords.forEach(([lx, ly, lz, sc = 1], idx) => {
            _d.rotation.set(0, 0, 0);
            _d.scale.setScalar(sc);
            _d.position.set(lx, ly + 0.16 * sc, lz); _d.updateMatrix(); capInst.setMatrixAt(idx, _d.matrix);
            _d.position.set(lx, ly - 0.02 * sc, lz); _d.scale.set(sc * 0.9, sc * 0.3, sc * 0.9); _d.updateMatrix(); baseInst.setMatrixAt(idx, _d.matrix);
            _d.scale.setScalar(sc);
            _d.position.set(lx, ly + 0.04 * sc, lz); _d.updateMatrix(); glassInst.setMatrixAt(idx, _d.matrix);
            _d.position.set(lx, ly + 0.04 * sc, lz); _d.updateMatrix(); haloInst.setMatrixAt(idx, _d.matrix);
        });
        [capInst, baseInst, glassInst, haloInst].forEach(i => { i.instanceMatrix.needsUpdate = true; });
        targetGroup.add(capInst, baseInst, glassInst, haloInst);
    }

    const bldgUnitGeo = new THREE.BoxGeometry(1, 1, 1);
    const streetPoleGeo = new THREE.CylinderGeometry(0.05, 0.08, 4.2, 6);

    function addOuterBuildingsAndLamps(targetGroup, buildings, lampCoords) {
        if (buildings.length) {
            const n = buildings.length;
            const bInst = new THREE.InstancedMesh(bldgUnitGeo, buildingMat, n);
            const rInst = new THREE.InstancedMesh(bldgUnitGeo, buildingRoofMat, n);
            buildings.forEach(([bx, bz, bw, bh, bd, tintIdx], idx) => {
                _d.position.set(bx, bh / 2 - 0.05, bz);
                _d.rotation.set(0, 0, 0);
                _d.scale.set(bw, bh, bd);
                _d.updateMatrix();
                bInst.setMatrixAt(idx, _d.matrix);

                _d.position.set(bx + (tintIdx % 2 === 0 ? 1.2 : -1.2), bh + 0.75, bz);
                _d.scale.set(bw * 0.42, 1.6, bd * 0.42);
                _d.updateMatrix();
                rInst.setMatrixAt(idx, _d.matrix);

                if (typeof bInst.setColorAt === 'function') {
                    const tones = [
                        [0.85, 0.88, 0.95],
                        [0.95, 0.86, 0.80],
                        [0.75, 0.80, 0.88],
                        [0.90, 0.90, 0.84],
                        [0.78, 0.74, 0.82]
                    ];
                    const t = tones[tintIdx % tones.length];
                    _c.setRGB(t[0], t[1], t[2]);
                    bInst.setColorAt(idx, _c);
                }
            });
            bInst.instanceMatrix.needsUpdate = true;
            rInst.instanceMatrix.needsUpdate = true;
            if (bInst.instanceColor) bInst.instanceColor.needsUpdate = true;
            targetGroup.add(bInst, rInst);
        }

        if (lampCoords.length) {
            const pInst = new THREE.InstancedMesh(streetPoleGeo, ironDarkMat, lampCoords.length);
            const lanternList = [];
            lampCoords.forEach(([lx, lz], idx) => {
                _d.position.set(lx, 2.08, lz);
                _d.rotation.set(0, 0, 0);
                _d.scale.set(1, 1, 1);
                _d.updateMatrix();
                pInst.setMatrixAt(idx, _d.matrix);
                lanternList.push([lx, 4.22, lz, 1.4]);
            });
            pInst.instanceMatrix.needsUpdate = true;
            targetGroup.add(pInst);
            addInstancedLanterns(targetGroup, lanternList);
        }
    }

    const shrubGeo = new THREE.DodecahedronGeometry(0.42, 0);
    const rockGeo = new THREE.DodecahedronGeometry(0.28, 0);
    const tuftGeo = new THREE.ConeGeometry(0.14, 0.28, 5);
    const shrubMat = new THREE.MeshLambertMaterial({ map: makeNeedleTex(), color: 0x98b598 });

    function addNatureScatter(targetGroup, { shrubs = [], rocks = [], tufts = [] }) {
        if (shrubs.length) {
            const sInst = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubs.length * 2);
            shrubs.forEach(([sx, sz, sc], idx) => {
                const rot = Math.abs(Math.sin(sx * 9.1 + sz * 4.3)) * Math.PI * 2;
                _d.position.set(sx, 0.22 * sc, sz);
                _d.rotation.set(0.1, rot, 0.1);
                _d.scale.set(1.15 * sc, 0.72 * sc, 1.05 * sc);
                _d.updateMatrix();
                sInst.setMatrixAt(idx * 2, _d.matrix);

                _d.position.set(sx + Math.cos(rot) * 0.26 * sc, 0.16 * sc, sz + Math.sin(rot) * 0.26 * sc);
                _d.scale.set(0.75 * sc, 0.55 * sc, 0.78 * sc);
                _d.updateMatrix();
                sInst.setMatrixAt(idx * 2 + 1, _d.matrix);

                if (typeof sInst.setColorAt === 'function') {
                    const g = 0.85 + Math.abs(Math.sin(sx + sz)) * 0.25;
                    _c.setRGB(g * 0.9, g * 1.05, g * 0.9);
                    sInst.setColorAt(idx * 2, _c);
                    sInst.setColorAt(idx * 2 + 1, _c);
                }
            });
            sInst.instanceMatrix.needsUpdate = true;
            if (sInst.instanceColor) sInst.instanceColor.needsUpdate = true;
            targetGroup.add(sInst);
        }

        if (rocks.length) {
            const rInst = new THREE.InstancedMesh(rockGeo, stoneDarkMat, rocks.length);
            rocks.forEach(([rx, rz, sc], idx) => {
                const rot = Math.abs(Math.cos(rx * 5.7 + rz * 11.2)) * Math.PI * 2;
                _d.position.set(rx, 0.08 * sc, rz);
                _d.rotation.set(0.4 * rot, rot, 0.2 * rot);
                _d.scale.set(1.25 * sc, 0.65 * sc, 0.95 * sc);
                _d.updateMatrix();
                rInst.setMatrixAt(idx, _d.matrix);
            });
            rInst.instanceMatrix.needsUpdate = true;
            targetGroup.add(rInst);
        }

        if (tufts.length) {
            const tInst = new THREE.InstancedMesh(tuftGeo, shrubMat, tufts.length);
            tufts.forEach(([fx, fz, sc], idx) => {
                const rot = (idx * 1.7) % (Math.PI * 2);
                _d.position.set(fx, 0.11 * sc, fz);
                _d.rotation.set(0.15, rot, 0);
                _d.scale.set(sc, sc * 0.9, sc);
                _d.updateMatrix();
                tInst.setMatrixAt(idx, _d.matrix);
                if (typeof tInst.setColorAt === 'function') {
                    if (idx % 4 === 0) _c.setRGB(1.15, 1.15, 1.35);
                    else if (idx % 7 === 0) _c.setRGB(1.25, 1.1, 0.85);
                    else _c.setRGB(0.85, 1.0, 0.85);
                    tInst.setColorAt(idx, _c);
                }
            });
            tInst.instanceMatrix.needsUpdate = true;
            if (tInst.instanceColor) tInst.instanceColor.needsUpdate = true;
            targetGroup.add(tInst);
        }
    }

    // =========================================================================
    // A) ATLAS PENCERESİNDEN GÖRÜNEN DIŞ KISIM (gardenWindowGroup - Işık Yok!)
    // =========================================================================
    const starGeo1 = new THREE.BufferGeometry();
    const starGeo2 = new THREE.BufferGeometry();
    const starCount1 = 360, starCount2 = 120;
    const starPos1 = new Float32Array(starCount1 * 3);
    const starPos2 = new Float32Array(starCount2 * 3);
    for (let i = 0; i < starCount1; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.44;
        const r = 85 + Math.random() * 12;
        starPos1[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
        starPos1[i * 3 + 1] = Math.sin(phi) * r + 5;
        starPos1[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    }
    for (let i = 0; i < starCount2; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = 0.08 + Math.random() * Math.PI * 0.36;
        const r = 82 + Math.random() * 10;
        starPos2[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
        starPos2[i * 3 + 1] = Math.sin(phi) * r + 6;
        starPos2[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    }
    starGeo1.setAttribute('position', new THREE.BufferAttribute(starPos1, 3));
    starGeo2.setAttribute('position', new THREE.BufferAttribute(starPos2, 3));
    gardenWindowGroup.add(new THREE.Points(starGeo1, new THREE.PointsMaterial({ color: 0xd9e8ff, size: 0.38, fog: false })));
    gardenWindowGroup.add(new THREE.Points(starGeo2, new THREE.PointsMaterial({ color: 0xfff6e0, size: 0.62, fog: false })));

    const moon = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 18), new THREE.MeshBasicMaterial({ color: 0xf4f8ff, fog: false }));
    moon.position.set(-48, 28, -12);
    gardenWindowGroup.add(moon);
    const moonHalo = new THREE.Mesh(new THREE.SphereGeometry(4.4, 16, 16), new THREE.MeshBasicMaterial({ color: 0xcbe0ff, transparent: true, opacity: 0.12, depthWrite: false, fog: false }));
    moonHalo.position.copy(moon.position);
    gardenWindowGroup.add(moonHalo);

    const skylineTex = makeSkylineTex();
    skylineTex.repeat.set(3, 1);
    const skylineRing = new THREE.Mesh(
        new THREE.CylinderGeometry(74, 74, 24, 24, 1, true),
        new THREE.MeshBasicMaterial({ map: skylineTex, side: THREE.BackSide, alphaTest: 0.35 })
    );
    skylineRing.position.y = 10.5;
    gardenWindowGroup.add(skylineRing);

    const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshBasicMaterial({ color: 0x0c0e10 }));
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.07;
    gardenWindowGroup.add(outerGround);

    // Batı çim dilimi (X: -22..-9.2, Z: -24..+6)
    gardenWindowGroup.add(makeTiledGrassPlane(12.8, 30.0, -15.6, -9.0));

    // Batı Dış Kaldırım, Asfalt Sokak & Karşı Apartmanlar
    const westSidewalk = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 36.0), sidewalkMat);
    westSidewalk.position.set(-23.25, -0.03, -9.0);
    gardenWindowGroup.add(westSidewalk);
    gardenWindowGroup.add(makeRoadPlane(7.0, 68.0, -28.0, 0, -0.035, true));

    addOuterBuildingsAndLamps(
        gardenWindowGroup,
        [
            [-38, -24, 9, 14, 9, 0],
            [-40, -13, 10, 20, 11, 1],
            [-37, -1, 8, 12, 9, 2],
            [-41, 8, 11, 17, 10, 3],
            [-52, -18, 12, 24, 12, 4],
            [-51, 3, 10, 21, 12, 0]
        ],
        [
            [-24.1, -20], [-24.1, -8], [-24.1, 4]
        ]
    );

    // Yardımcı çit oluşturucu (direk şapkalı)
    const capGeo = new THREE.ConeGeometry(0.14, 0.11, 4);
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
        const capInst = new THREE.InstancedMesh(capGeo, trimDarkMat, postPositions.length);
        postPositions.forEach((p, idx) => {
            _d.position.set(p[0], p[1], p[2]); _d.rotation.set(0, 0, 0); _d.scale.set(1, 1, 1); _d.updateMatrix();
            postInst.setMatrixAt(idx, _d.matrix);
            _d.position.set(p[0], p[1] + 0.955, p[2]); _d.rotation.set(0, Math.PI / 4, 0); _d.updateMatrix();
            capInst.setMatrixAt(idx, _d.matrix);
        });
        postInst.instanceMatrix.needsUpdate = true;
        capInst.instanceMatrix.needsUpdate = true;
        targetGroup.add(postInst, capInst);

        const picketInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 1.65, 0.14), fenceWoodMat, picketMatrices.length);
        picketMatrices.forEach((mat, idx) => picketInst.setMatrixAt(idx, mat));
        picketInst.instanceMatrix.needsUpdate = true;
        targetGroup.add(picketInst);
    }

    addFenceSegment(gardenWindowGroup, [[-21, -24, -21, 6]]);
    addInstancedLanterns(gardenWindowGroup, [
        [-21, 1.92, -16, 0.9],
        [-21, 1.92, -8, 0.9],
        [-21, 1.92, 0, 0.9]
    ]);

    addNatureScatter(gardenWindowGroup, {
        shrubs: [
            [-11.5, -11.8, 0.95], [-13.8, -10.5, 1.1], [-12.2, -7.2, 0.85],
            [-18.8, -14.5, 1.2], [-19.8, -5.0, 1.05], [-16.2, -19.5, 1.0]
        ],
        rocks: [
            [-14.2, -16.8, 1.1], [-18.0, -10.2, 1.3], [-13.0, -8.8, 0.8],
            [-19.5, -1.5, 1.25], [-15.8, -13.2, 0.9]
        ],
        tufts: [
            [-11.0, -9.2, 1.0], [-12.6, -10.4, 1.1], [-13.5, -8.0, 0.9], [-14.8, -11.2, 1.2],
            [-16.4, -7.6, 1.0], [-17.5, -12.8, 1.1], [-18.2, -6.4, 0.9], [-19.8, -12.0, 1.0],
            [-14.0, -14.5, 1.0], [-16.8, -16.2, 1.1], [-12.4, -15.5, 0.9], [-18.4, -17.2, 1.2]
        ]
    });

    // =========================================================================
    // DETAYLI VE DÜŞÜK MALİYETLİ INSTANCED AĞAÇ SİSTEMİ
    // =========================================================================
    const barkTex = makeBarkTex();
    const needleTex = makeNeedleTex();
    const trunkMat = new THREE.MeshLambertMaterial({ map: barkTex });
    const leafDarkMat = new THREE.MeshLambertMaterial({ map: needleTex, color: 0xc2d8c4 });
    const leafMidMat = new THREE.MeshLambertMaterial({ map: needleTex, color: 0xecffec });
    const bushMat = new THREE.MeshLambertMaterial({ map: needleTex, color: 0x9eb89e });

    function makeOrganicTrunkGeo() {
        const geo = new THREE.CylinderGeometry(0.11, 0.30, 2.8, 9, 4);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
            const t = (y + 1.4) / 2.8;
            const ang = Math.atan2(z, x);
            if (t < 0.25) {
                const flare = (1 - t / 0.25);
                const rootWave = 1.0 + flare * (0.38 + 0.28 * Math.sin(ang * 4.0 + 0.6));
                x *= rootWave;
                z *= rootWave;
            }
            x += Math.sin(t * Math.PI) * 0.045;
            z += Math.cos(t * Math.PI * 0.8) * 0.03;
            pos.setXYZ(i, x, y, z);
        }
        geo.computeVertexNormals();
        return geo;
    }

    function makeOrganicConeGeo(radius, height, seedOffset) {
        const geo = new THREE.ConeGeometry(radius, height, 10, 3);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
            const r = Math.hypot(x, z);
            if (r > 0.05) {
                const ang = Math.atan2(z, x);
                const hRatio = 1.0 - (y + height / 2) / height;
                const branchWave = 1.0 + 0.16 * Math.sin(ang * 5.0 + seedOffset) + 0.08 * Math.cos(ang * 3.0 - seedOffset);
                x *= branchWave;
                z *= branchWave;
                y -= hRatio * (0.14 + 0.12 * Math.sin(ang * 5.0 + seedOffset));
            }
            pos.setXYZ(i, x, y, z);
        }
        geo.computeVertexNormals();
        return geo;
    }

    const treeTrunkGeo = makeOrganicTrunkGeo();
    const treeBranchGeo = new THREE.CylinderGeometry(0.025, 0.055, 0.85, 5);
    const treeCone1Geo = makeOrganicConeGeo(1.75, 2.30, 0.4);
    const treeCone2Geo = makeOrganicConeGeo(1.42, 2.10, 1.9);
    const treeCone3Geo = makeOrganicConeGeo(1.08, 1.85, 3.5);
    const treeCone4Geo = makeOrganicConeGeo(0.70, 1.60, 5.1);
    const treeBushGeo = new THREE.DodecahedronGeometry(0.32, 0);

    function addInstancedTrees(targetGroup, coords) {
        if (!coords.length) return;
        const n = coords.length;

        const trInst = new THREE.InstancedMesh(treeTrunkGeo, trunkMat, n);
        const brInst = new THREE.InstancedMesh(treeBranchGeo, trunkMat, n * 2);
        const c1Inst = new THREE.InstancedMesh(treeCone1Geo, leafDarkMat, n);
        const c2Inst = new THREE.InstancedMesh(treeCone2Geo, leafMidMat, n);
        const c3Inst = new THREE.InstancedMesh(treeCone3Geo, leafDarkMat, n);
        const c4Inst = new THREE.InstancedMesh(treeCone4Geo, leafMidMat, n);
        const bushInst = new THREE.InstancedMesh(treeBushGeo, bushMat, n * 3);

        coords.forEach(([tx, tz, sc], idx) => {
            const baseRot = Math.abs(Math.sin(tx * 12.9898 + tz * 78.233)) * Math.PI * 2;
            const tiltX = Math.sin(tx * 3.1) * 0.025;
            const tiltZ = Math.cos(tz * 2.7) * 0.025;

            _d.position.set(tx, 1.4 * sc, tz);
            _d.rotation.set(tiltX, baseRot, tiltZ);
            _d.scale.setScalar(sc);
            _d.updateMatrix();
            trInst.setMatrixAt(idx, _d.matrix);

            for (let b = 0; b < 2; b++) {
                const bAng = baseRot + b * 2.7 + 0.5;
                const bHeight = (1.15 + b * 0.35) * sc;
                _d.position.set(tx + Math.cos(bAng) * 0.32 * sc, bHeight, tz + Math.sin(bAng) * 0.32 * sc);
                _d.rotation.set(0, -bAng, -1.05);
                _d.scale.setScalar(sc * (0.9 - b * 0.15));
                _d.updateMatrix();
                brInst.setMatrixAt(idx * 2 + b, _d.matrix);
            }

            const layers = [
                { inst: c1Inst, y: 2.65, rot: baseRot },
                { inst: c2Inst, y: 3.85, rot: baseRot + 1.15 },
                { inst: c3Inst, y: 4.95, rot: baseRot + 2.40 },
                { inst: c4Inst, y: 5.95, rot: baseRot + 3.85 }
            ];
            layers.forEach(l => {
                _d.position.set(tx, l.y * sc, tz);
                _d.rotation.set(tiltX, l.rot, tiltZ);
                _d.scale.setScalar(sc);
                _d.updateMatrix();
                l.inst.setMatrixAt(idx, _d.matrix);
            });

            for (let k = 0; k < 3; k++) {
                const kAng = baseRot + k * 2.1 + 0.3;
                const kDist = (0.42 + (k % 2) * 0.16) * sc;
                _d.position.set(tx + Math.cos(kAng) * kDist, 0.12 * sc, tz + Math.sin(kAng) * kDist);
                _d.rotation.set(k * 0.5, kAng, k * 0.3);
                _d.scale.set(1.1 * sc, 0.55 * sc, 1.0 * sc);
                _d.updateMatrix();
                bushInst.setMatrixAt(idx * 3 + k, _d.matrix);
            }

            if (typeof c1Inst.setColorAt === 'function') {
                const shade = 0.85 + Math.abs(Math.cos(tx * 4.3 + tz * 2.9)) * 0.22;
                _c.setRGB(shade * 0.95, shade * 1.04, shade * 0.95);
                c1Inst.setColorAt(idx, _c);
                c2Inst.setColorAt(idx, _c);
                c3Inst.setColorAt(idx, _c);
                c4Inst.setColorAt(idx, _c);
            }

            window.gardenObstacleBoxes.push({
                minX: tx - 0.38 * sc,
                maxX: tx + 0.38 * sc,
                minZ: tz - 0.38 * sc,
                maxZ: tz + 0.38 * sc
            });
        });

        [trInst, brInst, c1Inst, c2Inst, c3Inst, c4Inst, bushInst].forEach(inst => {
            inst.instanceMatrix.needsUpdate = true;
            if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
        });

        targetGroup.add(trInst, brInst, c1Inst, c2Inst, c3Inst, c4Inst, bushInst);
    }

    addInstancedTrees(gardenWindowGroup, [
        [-15.5, -18.5, 1.15],
        [-19.2, -9.5, 1.05],
        [-19.4, 2.5, 1.2]
    ]);

    // =========================================================================
    // B) BAHÇENİN GERİ KALANI + EVİN DIŞ CEPHESİ + ŞALTER (gardenMainGroup)
    // =========================================================================
    gardenMainGroup.add(makeTiledGrassPlane(31.2, 48.0, 6.4, 0.0));    // X: -9.2..+22, Z: -24..+24
    gardenMainGroup.add(makeTiledGrassPlane(12.8, 18.0, -15.6, 15.0)); // X: -22..-9.2, Z: +6..+24

    // Kalan Dış Kaldırımlar & Asfalt Yollar (Kuzey, Doğu, Güney)
    const outerSidewalks = [
        { w: 2.5, d: 18.0, x: -23.25, z: 18.0 },
        { w: 2.5, d: 54.0, x: 23.25, z: 0 },
        { w: 44.0, d: 2.5, x: 0, z: -25.25 },
        { w: 44.0, d: 2.5, x: 0, z: 25.25 }
    ];
    outerSidewalks.forEach(sw => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(sw.w, 0.06, sw.d), sidewalkMat);
        m.position.set(sw.x, -0.03, sw.z);
        gardenMainGroup.add(m);
    });

    gardenMainGroup.add(makeRoadPlane(7.0, 68.0, 28.0, 0, -0.035, true));
    gardenMainGroup.add(makeRoadPlane(49.0, 6.5, 0, -29.75, -0.038, false));
    gardenMainGroup.add(makeRoadPlane(49.0, 6.5, 0, 29.75, -0.038, false));

    addOuterBuildingsAndLamps(
        gardenMainGroup,
        [
            [-26, -39, 10, 15, 9, 0], [-14, -40, 11, 21, 10, 1], [0, -42, 12, 17, 10, 2],
            [14, -39, 10, 23, 10, 3], [27, -40, 11, 14, 9, 4],
            [-20, -53, 12, 26, 11, 1], [7, -54, 13, 28, 12, 2], [23, -52, 11, 20, 10, 3],
            [39, -24, 10, 18, 10, 4], [38, -10, 9, 13, 11, 0], [40, 4, 11, 22, 10, 1],
            [38, 18, 9, 15, 11, 2], [40, 31, 10, 19, 9, 3],
            [52, -17, 12, 25, 12, 4], [53, 11, 11, 27, 12, 0],
            [-39, 20, 10, 16, 10, 1], [-38, 32, 9, 13, 9, 2],
            [-24, 40, 11, 20, 10, 3], [-10, 39, 10, 14, 9, 4], [4, 41, 12, 22, 10, 0],
            [18, 39, 10, 17, 11, 1], [31, 41, 11, 15, 9, 2],
            [-16, 53, 12, 26, 11, 3], [12, 54, 13, 25, 12, 4]
        ],
        [
            [-16, -26.0], [-4, -26.0], [4, -26.0], [16, -26.0],
            [24.1, -18], [24.1, -4], [24.1, 10], [24.1, 22],
            [-14, 26.0], [0, 26.0], [14, 26.0], [-24.1, 18]
        ]
    );

    // Sundurma, Basamak & Çakışmasız, Gerçek Ölçekli Yürüyüş Taşları (asla sünmez)
    gardenMainGroup.add(makeTiledStoneBox(3.8, 0.06, 2.4, 0, 0.01, -13.3, 1.6));

    const porchStep = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.04, 0.55), stoneDarkMat);
    porchStep.position.set(0, -0.005, -14.65);
    gardenMainGroup.add(porchStep);

    const pathSegments = [
        { w: 2.2, d: 9.08, x: 0, z: -19.46 },     // Ön ana patika (X: -1.1..+1.1, Z: -24.0..-14.92)
        { w: 14.8, d: 1.8, x: 9.3, z: -13.6 },    // Sağ ön patika (X: 1.9..16.7, Z: -14.5..-12.7)
        { w: 14.8, d: 1.8, x: -9.3, z: -13.6 },   // Sol ön patika (X: -16.7..-1.9, Z: -14.5..-12.7)
        { w: 1.8, d: 34.0, x: 17.6, z: 2.5 },     // Doğu yan patika (X: 16.7..18.5, Z: -14.5..19.5)
        { w: 1.8, d: 34.0, x: -17.6, z: 2.5 },    // Batı yan patika (X: -18.5..-16.7, Z: -14.5..19.5)
        { w: 37.0, d: 2.2, x: 0, z: 20.6 },       // Arka patika (X: -18.5..+18.5, Z: 19.5..21.7)
        { w: 2.0, d: 1.1, x: 0, z: 18.95 }        // Şalter önü taş bağlantı (X: -1..+1, Z: 18.4..19.5)
    ];
    pathSegments.forEach(p => {
        gardenMainGroup.add(makeTiledStoneBox(p.w, 0.016, p.d, p.x, -0.011, p.z, 1.6));
    });

    // Yol kenarı ince taş bordürler (ön, yan ve arka patikalar)
    const curbPositions = [];
    for (let z = -23.6; z <= -15.3; z += 0.9) {
        curbPositions.push([-1.16, z, 0], [1.16, z, 0]);
    }
    for (let x = -16.8; x <= 16.8; x += 1.0) {
        if (Math.abs(x) > 1.3) curbPositions.push([x, 19.44, Math.PI / 2]);
        curbPositions.push([x, 21.76, Math.PI / 2]);
    }
    for (let z = -14.0; z <= 19.0; z += 1.0) {
        if (z > -12.3) {
            curbPositions.push([16.64, z, 0], [-16.64, z, 0]);
        }
        curbPositions.push([18.56, z, 0], [-18.56, z, 0]);
    }
    const curbInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.08, 0.88), stoneDarkMat, curbPositions.length);
    curbPositions.forEach(([cx, cz, rotY], idx) => {
        _d.position.set(cx, 0.025, cz);
        _d.rotation.set(0, rotY, 0);
        _d.scale.set(1, 1, 1);
        _d.updateMatrix();
        curbInst.setMatrixAt(idx, _d.matrix);
    });
    curbInst.instanceMatrix.needsUpdate = true;
    gardenMainGroup.add(curbInst);

    // Ön Sundurma Çatısı, Direkler, Korkuluklar & Fener
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.16, 2.55), roofMat);
    porchRoof.position.set(0, 3.55, -13.3);
    gardenMainGroup.add(porchRoof);
    const porchTrim = new THREE.Mesh(new THREE.BoxGeometry(4.06, 0.08, 2.60), trimDarkMat);
    porchTrim.position.set(0, 3.45, -13.3);
    gardenMainGroup.add(porchTrim);

    for (let px of [-1.65, 1.65]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.5, 0.18), trimDarkMat);
        pillar.position.set(px, 1.75, -14.2);
        gardenMainGroup.add(pillar);
        window.gardenObstacleBoxes.push({ minX: px - 0.14, maxX: px + 0.14, minZ: -14.34, maxZ: -14.06 });

        const sideTopRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.07, 2.0), fenceWoodMat);
        sideTopRail.position.set(px, 0.92, -13.2);
        gardenMainGroup.add(sideTopRail);
        const sideBotRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 2.0), fenceWoodMat);
        sideBotRail.position.set(px, 0.22, -13.2);
        gardenMainGroup.add(sideBotRail);
        for (let bz = -13.95; bz <= -12.45; bz += 0.30) {
            const bal = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.68, 0.04), fenceWoodMat);
            bal.position.set(px, 0.56, bz);
            gardenMainGroup.add(bal);
        }

        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.08), trimDarkMat);
        brace.position.set(px > 0 ? px - 0.22 : px + 0.22, 3.22, -14.2);
        brace.rotation.z = px > 0 ? -0.75 : 0.75;
        gardenMainGroup.add(brace);
    }

    const porchChain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 6), ironDarkMat);
    porchChain.position.set(0, 3.28, -14.0);
    gardenMainGroup.add(porchChain);
    addInstancedLanterns(gardenMainGroup, [[0, 3.06, -14.0, 1.05]]);

    // =========================================================================
    // EVİN DIŞ CEPHE DUVARLARI + SU BASMANI + KÖŞE DİREKLERİ + PENCERELER
    // =========================================================================
    function addExtWall(w, h, d, x, y, z) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), extWallMat);
        m.position.set(x, y, z);
        gardenMainGroup.add(m);
        wallOccluders.push(m);
    }

    function addFoundationBand(w, d, x, z) {
        gardenMainGroup.add(makeTiledStoneBox(w, 0.44, d, x, 0.22, z, 1.6));
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.05, d + 0.02), stoneDarkMat);
        cap.position.set(x, 0.455, z);
        gardenMainGroup.add(cap);
    }

    // Koridor ön cephe
    addExtWall(1.72, 4.55, 0.06, -1.84, 2.275, -12.18);
    addExtWall(2.04, 1.35, 0.06, 0, 3.875, -12.18);
    addExtWall(1.72, 4.55, 0.06, 1.84, 2.275, -12.18);
    addExtWall(0.06, 4.55, 6.04, 2.68, 2.275, -9.18);
    addExtWall(0.06, 4.55, 0.64, -2.68, 2.275, -12.48);

    addFoundationBand(1.74, 0.09, -1.84, -12.20);
    addFoundationBand(1.74, 0.09, 1.84, -12.20);
    addFoundationBand(0.09, 6.06, 2.70, -9.18);

    // Atlas Odası dış cephesi (Batıda gerçek pencere boşluğu: Z -10.42..-8.38, Y 1.28..2.92)
    addExtWall(6.64, 3.95, 0.06, -5.98, 1.975, -12.78);
    addExtWall(0.06, 3.95, 2.40, -9.28, 1.975, -11.62);
    addExtWall(0.06, 3.95, 2.24, -9.28, 1.975, -7.26);
    addExtWall(0.06, 1.28, 2.04, -9.28, 0.64, -9.40);
    addExtWall(0.06, 1.03, 2.04, -9.28, 3.435, -9.40);

    addFoundationBand(6.66, 0.09, -5.98, -12.80);
    addFoundationBand(0.09, 6.62, -9.30, -9.48);

    // Atlas penceresi dış çerçeve, pervaz, yan kepenkler ve çiçeklik
    const extWinGrp = new THREE.Group();
    extWinGrp.position.set(-9.22, 2.1, -9.4);
    extWinGrp.rotation.y = -Math.PI / 2;
    const ewSill = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.09, 0.30), trimDarkMat); ewSill.position.set(0, -0.86, 0.02); extWinGrp.add(ewSill);
    const ewTop = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.09, 0.24), trimDarkMat); ewTop.position.set(0, 0.86, 0); extWinGrp.add(ewTop);
    const ewL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.64, 0.24), trimDarkMat); ewL.position.set(-1.06, 0, 0); extWinGrp.add(ewL);
    const ewR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.64, 0.24), trimDarkMat); ewR.position.set(1.06, 0, 0); extWinGrp.add(ewR);
    for (let sx of [-1.42, 1.42]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.62, 0.06), fenceWoodMat);
        sh.position.set(sx, 0, 0.09);
        extWinGrp.add(sh);
    }
    const flowerBox = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.20, 0.24), fenceWoodMat);
    flowerBox.position.set(0, -1.01, 0.14);
    extWinGrp.add(flowerBox);
    gardenMainGroup.add(extWinGrp);

    // Korku, Casino ve Chill dış cepheleri
    addExtWall(5.64, 4.55, 0.06, -12.08, 2.275, -6.18);
    addExtWall(0.06, 4.55, 12.40, -14.88, 2.275, 0);
    addExtWall(8.74, 4.55, 0.06, -10.53, 2.275, 6.18);
    addFoundationBand(5.66, 0.09, -12.08, -6.20);
    addFoundationBand(0.09, 12.42, -14.90, 0);
    addFoundationBand(8.76, 0.09, -10.53, 6.20);

    addExtWall(12.24, 4.55, 0.06, 8.78, 2.275, -6.18);
    addExtWall(0.06, 4.55, 12.40, 14.88, 2.275, 0);
    addExtWall(8.74, 4.55, 0.06, 10.53, 2.275, 6.18);
    addFoundationBand(12.26, 0.09, 8.78, -6.20);
    addFoundationBand(0.09, 12.42, 14.90, 0);
    addFoundationBand(8.76, 0.09, 10.53, 6.20);

    addExtWall(0.06, 4.55, 12.24, -6.18, 2.275, 12.28);
    addExtWall(0.06, 4.55, 12.24, 6.18, 2.275, 12.28);
    addExtWall(12.40, 4.55, 0.06, 0, 2.275, 18.38);
    addFoundationBand(0.09, 12.26, -6.20, 12.28);
    addFoundationBand(0.09, 12.26, 6.20, 12.28);
    addFoundationBand(12.42, 0.09, 0, 18.40);

    const cornerCoords = [
        [-2.70, -12.20], [2.70, -12.20], [-9.30, -12.80], [-14.90, -6.20],
        [-14.90, 6.20], [14.90, -6.20], [14.90, 6.20], [-6.20, 18.40], [6.20, 18.40]
    ];
    cornerCoords.forEach(([cx, cz]) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.55, 0.16), trimDarkMat);
        col.position.set(cx, 2.275, cz);
        gardenMainGroup.add(col);
    });

    const darkGlassMat = new THREE.MeshBasicMaterial({ color: 0x0c131d });
    const warmGlassMat = new THREE.MeshBasicMaterial({ color: 0x4b381a });
    function addExtFakeWindow(x, y, z, rotY, isWarm = false) {
        const wg = new THREE.Group();
        wg.position.set(x, y, z);
        wg.rotation.y = rotY;
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.56), isWarm ? warmGlassMat : darkGlassMat);
        glass.position.z = 0.015;
        wg.add(glass);

        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 0.16), trimDarkMat); sill.position.set(0, -0.82, 0.06); wg.add(sill);
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.10), trimDarkMat); top.position.set(0, 0.82, 0.04); wg.add(top);
        const lBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.58, 0.08), trimDarkMat); lBar.position.set(-0.72, 0, 0.03); wg.add(lBar);
        const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.58, 0.08), trimDarkMat); rBar.position.set(0.72, 0, 0.03); wg.add(rBar);
        const vMid = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.56, 0.05), trimDarkMat); vMid.position.z = 0.03; wg.add(vMid);
        const hMid = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.05), trimDarkMat); hMid.position.z = 0.03; wg.add(hMid);

        for (let sx of [-1.02, 1.02]) {
            const sh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.54, 0.05), fenceWoodMat);
            sh.position.set(sx, 0, 0.03);
            wg.add(sh);
        }
        gardenMainGroup.add(wg);
    }

    addExtFakeWindow(6.4, 2.35, -6.22, Math.PI, true);
    addExtFakeWindow(11.6, 2.35, -6.22, Math.PI, false);
    addExtFakeWindow(14.92, 2.35, -2.8, Math.PI / 2, false);
    addExtFakeWindow(14.92, 2.35, 2.8, Math.PI / 2, true);
    addExtFakeWindow(-12.1, 2.35, -6.22, Math.PI, false);
    addExtFakeWindow(-14.92, 2.35, -2.8, -Math.PI / 2, false);
    addExtFakeWindow(-14.92, 2.35, 2.8, -Math.PI / 2, false);
    addExtFakeWindow(-3.5, 2.35, 18.42, 0, true);
    addExtFakeWindow(3.5, 2.35, 18.42, 0, false);
    addExtFakeWindow(-6.22, 2.35, 12.5, -Math.PI / 2, false);
    addExtFakeWindow(6.22, 2.35, 12.5, Math.PI / 2, true);

    // Çatılar & Taş Baca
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

    gardenMainGroup.add(makeTiledStoneBox(0.85, 2.3, 0.85, 2.4, 6.0, 9.2, 1.6));
    const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 1.02), stoneDarkMat);
    chimCap.position.set(2.4, 7.18, 9.2);
    gardenMainGroup.add(chimCap);

    // =========================================================================
    // EVİN ARKASINDAKİ ANA ELEKTRİK ŞALTERİ & ÇEVRESİ
    // =========================================================================
    const breakerGroup = new THREE.Group();
    breakerGroup.position.set(0, 1.55, 18.46);
    gardenMainGroup.add(breakerGroup);

    const boxMat = new THREE.MeshLambertMaterial({ color: 0x3b4248 });
    const breakerBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.18), boxMat);
    breakerGroup.add(breakerBox);

    const conduitMat = new THREE.MeshLambertMaterial({ color: 0x525860 });
    const topPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.9, 6), conduitMat);
    topPipe.position.set(-0.14, 1.32, -0.02);
    breakerGroup.add(topPipe);
    const botPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.25, 6), conduitMat);
    botPipe.position.set(0.14, -0.95, -0.02);
    breakerGroup.add(botPipe);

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

    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.68), fenceWoodMat);
    crate1.position.set(1.65, 0.31, 18.82);
    gardenMainGroup.add(crate1);
    const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.46, 0.50), fenceWoodMat);
    crate2.position.set(1.70, 0.85, 18.80);
    crate2.rotation.y = 0.28;
    gardenMainGroup.add(crate2);
    window.gardenObstacleBoxes.push({ minX: 1.25, maxX: 2.05, minZ: 18.42, maxZ: 19.22 });

    // =========================================================================
    // KUZEY BAHÇE GİRİŞ KAPISI & KALAN ÇİTLER
    // =========================================================================
    addFenceSegment(gardenMainGroup, [
        [-21, -24, -1.35, -24],
        [1.35, -24, 21, -24],
        [-21, 24, 21, 24],
        [21, -24, 21, 24],
        [-21, 6, -21, 24]
    ]);

    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, -24);
    gardenMainGroup.add(gateGroup);

    for (let gx of [-1.35, 1.35]) {
        const gPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.7, 0.28), trimDarkMat);
        gPost.position.set(gx, 1.35, 0);
        gateGroup.add(gPost);
    }
    const gArch = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 0.34), trimDarkMat);
    gArch.position.set(0, 2.72, 0);
    gateGroup.add(gArch);
    const gArchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.12, 0.65), roofMat);
    gArchRoof.position.set(0, 2.86, 0);
    gateGroup.add(gArchRoof);

    for (let side of [-1, 1]) {
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.68, 0.08), fenceWoodMat);
        leaf.position.set(side * 0.61, 0.92, 0);
        gateGroup.add(leaf);
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.08, 0.10), ironDarkMat);
        topBar.position.set(side * 0.61, 1.76, 0);
        gateGroup.add(topBar);
    }
    window.gardenObstacleBoxes.push({ minX: -1.5, maxX: 1.5, minZ: -24.2, maxZ: -23.7 });

    addInstancedLanterns(gardenMainGroup, [
        [-1.35, 2.82, -24, 1.0],
        [1.35, 2.82, -24, 1.0],
        [-10, 1.92, -24, 0.9],
        [10, 1.92, -24, 0.9],
        [21, 1.92, -12, 0.9],
        [21, 1.92, 6, 0.9],
        [21, 1.92, 24, 0.9],
        [-21, 1.92, 16, 0.9],
        [-21, 1.92, 24, 0.9],
        [0, 1.92, 24, 0.9]
    ]);

    addInstancedTrees(gardenMainGroup, [
        [-7.5, -20.5, 1.0], [8.0, -20.0, 1.25], [16.5, -18.0, 1.1],
        [-19.0, 14.5, 1.15], [19.2, -8.0, 1.1], [19.4, 4.0, 1.25],
        [19.0, 15.5, 1.05], [-11.5, 22.4, 1.15], [11.5, 22.4, 1.2]
    ]);

    // =========================================================================
    // BAHÇE MOBİLYALARI & YENİ ALANLAR
    // =========================================================================
    const benchGrp = new THREE.Group();
    benchGrp.position.set(-4.2, 0, -18.5);
    benchGrp.rotation.y = 0.25;
    for (let sz of [-0.18, 0, 0.18]) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.05, 0.14), fenceWoodMat);
        slat.position.set(0, 0.48, sz);
        benchGrp.add(slat);
    }
    for (let sy of [0.68, 0.84, 1.0]) {
        const bSlat = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.11, 0.05), fenceWoodMat);
        bSlat.position.set(0, sy, -0.24 - (sy - 0.68) * 0.15);
        bSlat.rotation.x = -0.15;
        benchGrp.add(bSlat);
    }
    for (let bx of [-0.78, 0.78]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.52), ironDarkMat);
        leg.position.set(bx, 0.24, 0); benchGrp.add(leg);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 0.50), trimDarkMat);
        arm.position.set(bx, 0.66, -0.02); benchGrp.add(arm);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.08), ironDarkMat);
        post.position.set(bx, 0.56, 0.18); benchGrp.add(post);
    }
    gardenMainGroup.add(benchGrp);
    window.gardenObstacleBoxes.push({ minX: -5.2, maxX: -3.2, minZ: -19.0, maxZ: -18.0 });

    const lampGrp = new THREE.Group();
    lampGrp.position.set(-2.4, 0, -18.8);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.45, 8), ironDarkMat); lBase.position.y = 0.225; lampGrp.add(lBase);
    const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.75, 8), ironDarkMat); lPole.position.y = 1.62; lampGrp.add(lPole);
    gardenMainGroup.add(lampGrp);
    addInstancedLanterns(gardenMainGroup, [[-2.4, 3.05, -18.8, 1.35]]);
    window.gardenObstacleBoxes.push({ minX: -2.62, maxX: -2.18, minZ: -19.02, maxZ: -18.58 });

    // Taş Dilek Kuyusu
    const wellGrp = new THREE.Group();
    wellGrp.position.set(5.5, 0, -18.5);
    const wellWall = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.94, 0.88, 12, 1, true), stoneMat);
    wellWall.position.y = 0.44;
    wellGrp.add(wellWall);
    const wellRim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.10, 12), stoneDarkMat);
    wellRim.position.y = 0.88;
    wellGrp.add(wellRim);
    const wellDark = new THREE.Mesh(new THREE.CircleGeometry(0.86, 12), new THREE.MeshBasicMaterial({ color: 0x06090f }));
    wellDark.rotation.x = -Math.PI / 2; wellDark.position.y = 0.89;
    wellGrp.add(wellDark);

    for (let wx of [-0.78, 0.78]) {
        const wPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.65, 0.12), trimDarkMat);
        wPost.position.set(wx, 1.62, 0);
        wellGrp.add(wPost);
    }
    const wellRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 8), fenceWoodMat);
    wellRoller.rotation.z = Math.PI / 2;
    wellRoller.position.set(0, 1.85, 0);
    wellGrp.add(wellRoller);

    const wellBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.24, 8), fenceWoodMat);
    wellBucket.position.set(0.18, 1.25, 0);
    wellGrp.add(wellBucket);
    const wellRope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 4), trimDarkMat);
    wellRope.position.set(0.18, 1.56, 0);
    wellGrp.add(wellRope);

    const wellRoof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.75, 4), roofMat);
    wellRoof.rotation.y = Math.PI / 4;
    wellRoof.position.y = 2.68;
    wellGrp.add(wellRoof);
    gardenMainGroup.add(wellGrp);
    window.gardenObstacleBoxes.push({ minX: 4.5, maxX: 6.5, minZ: -19.5, maxZ: -17.5 });

    // Odunluk & Kesim Kütüğü
    const shedGrp = new THREE.Group();
    shedGrp.position.set(-11.5, 0, 10.5);
    shedGrp.rotation.y = 0.2;
    for (let sx of [-1.25, 1.25]) {
        for (let sz of [-0.65, 0.65]) {
            const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, sz < 0 ? 1.95 : 1.70, 0.12), trimDarkMat);
            p.position.set(sx, (sz < 0 ? 1.95 : 1.70) / 2, sz);
            shedGrp.add(p);
        }
    }
    const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.10, 1.75), roofMat);
    shedRoof.position.set(0, 1.88, 0);
    shedRoof.rotation.x = 0.18;
    shedGrp.add(shedRoof);

    const logMat = new THREE.MeshLambertMaterial({ map: barkTex });
    for (let row = 0; row < 3; row++) {
        for (let col = -3; col <= 3; col++) {
            if (row === 2 && Math.abs(col) > 2) continue;
            const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.85, 6), logMat);
            log.rotation.x = Math.PI / 2;
            log.position.set(col * 0.25, 0.12 + row * 0.20, 0);
            shedGrp.add(log);
        }
    }
    const chopStump = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.55, 8), logMat);
    chopStump.position.set(1.95, 0.275, 0.35);
    shedGrp.add(chopStump);
    gardenMainGroup.add(shedGrp);
    window.gardenObstacleBoxes.push({ minX: -13.0, maxX: -9.3, minZ: 9.4, maxZ: 11.7 });

    // Kamp Ateşi Çukuru & Kütük Oturaklar
    const fireGrp = new THREE.Group();
    fireGrp.position.set(11.0, 0, 12.5);
    const ashBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.06, 12), new THREE.MeshLambertMaterial({ color: 0x1a1817 }));
    ashBase.position.y = 0.03;
    fireGrp.add(ashBase);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f });
    for (let i = 0; i < 6; i++) {
        const ang = i * 1.05;
        const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), stoneDarkMat);
        stone.position.set(Math.cos(ang) * 0.82, 0.12, Math.sin(ang) * 0.82);
        stone.scale.set(1.2, 0.7, 1.0);
        fireGrp.add(stone);

        const ember = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), emberMat);
        ember.position.set(Math.cos(ang + 0.3) * 0.25, 0.08, Math.sin(ang + 0.3) * 0.25);
        fireGrp.add(ember);
    }
    for (let i = 0; i < 2; i++) {
        const burnLog = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 6), logMat);
        burnLog.position.set(0, 0.14, 0);
        burnLog.rotation.set(0.22, i * 1.2 + 0.4, Math.PI / 2 - 0.18);
        fireGrp.add(burnLog);
    }
    for (let [lx, lz, rot] of [[-1.7, -0.5, 0.3], [1.6, 0.7, -0.5]]) {
        const seatLog = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.45, 8), logMat);
        seatLog.rotation.set(0, rot, Math.PI / 2);
        seatLog.position.set(lx, 0.22, lz);
        fireGrp.add(seatLog);
    }
    gardenMainGroup.add(fireGrp);
    window.gardenObstacleBoxes.push({ minX: 9.0, maxX: 13.0, minZ: 11.2, maxZ: 13.8 });

    // =========================================================================
    // ZEMİN BİTKİ ÖRTÜSÜ: ÇALILAR, KAYALAR & GECE ÇİÇEKLERİ (InstancedMesh)
    // =========================================================================
    addNatureScatter(gardenMainGroup, {
        shrubs: [
            [-2.4, -12.8, 0.95], [2.4, -12.8, 0.95], [-5.2, -13.2, 1.1], [5.4, -6.7, 1.0],
            [14.2, -6.8, 1.1], [-14.2, -6.8, 1.05], [15.4, 5.2, 1.15], [-14.5, 6.8, 1.1],
            [-6.8, 18.0, 1.0], [6.8, 18.0, 1.0], [-2.2, -23.3, 1.0], [2.2, -23.3, 1.0],
            [14.2, -22.2, 1.25], [-14.2, -22.2, 1.2], [19.8, -1.5, 1.1], [-19.8, 19.5, 1.15]
        ],
        rocks: [
            [3.2, -16.2, 1.1], [7.2, -15.5, 0.95], [-6.5, -16.5, 1.2], [12.5, -19.5, 1.3],
            [16.2, -10.5, 1.0], [16.5, 10.2, 1.2], [-8.8, 15.2, 1.1], [8.5, 16.5, 1.0],
            [-3.8, 18.8, 0.9], [4.2, 18.9, 1.0]
        ],
        tufts: [
            [-1.8, -16.4, 1.0], [-1.9, -20.8, 1.1], [1.8, -17.0, 0.9], [1.9, -21.5, 1.1],
            [3.8, -15.2, 1.0], [7.4, -17.2, 1.1], [10.5, -16.8, 1.0], [13.2, -15.8, 0.9],
            [-6.4, -15.5, 1.1], [-9.2, -16.8, 1.0], [15.8, -4.5, 1.0], [16.0, 2.5, 1.1],
            [15.6, 8.8, 1.0], [12.8, 16.2, 1.1], [8.4, 14.2, 0.9], [-8.6, 13.8, 1.0],
            [-13.5, 16.5, 1.1], [-15.8, 12.2, 1.0], [-4.5, 22.8, 1.0], [4.8, 22.8, 1.1]
        ]
    });
}

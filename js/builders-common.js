const JSD_URL = 'https://cdn.jsdelivr.net/gh';
const KH_URL  = JSD_URL + '/KhronosGroup/glTF-Sample-Assets@main/Models';
const TJ_URL  = JSD_URL + '/mrdoob/three.js@r160/examples/models/gltf';
const BB_URL  = JSD_URL + '/BabylonJS/Assets@master/meshes';

const gltfLoader = new THREE.GLTFLoader();

// Oyun başında tüm GLB modellerini arka planda yükleyip GPU'ya ön ısıtma takibi
window._gltfTotalCount = 0;
window._gltfLoadedCount = 0;
window._gltfPendingWarmup = [];
window._allGltfReady = false;

window.flushGltfWarmup = function () {
    if (typeof renderer === 'undefined' || !renderer || !scene || !camera) return;
    if (!window._gltfPendingWarmup.length) return;
    const queue = window._gltfPendingWarmup.splice(0, window._gltfPendingWarmup.length);

    const savedVis = {};
    for (const key in roomGroups) {
        if (roomGroups[key]) {
            savedVis[key] = roomGroups[key].visible;
            roomGroups[key].visible = true;
        }
    }

    try { renderer.compile(scene, camera); } catch (e) {}

    if (typeof renderer.initTexture === 'function') {
        const warmed = new Set();
        const texKeys = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'];
        for (let q = 0; q < queue.length; q++) {
            const grp = queue[q];
            if (!grp) continue;
            grp.traverse(obj => {
                if (!obj.isMesh || !obj.material) return;
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                for (let i = 0; i < mats.length; i++) {
                    const m = mats[i];
                    if (!m) continue;
                    for (let k = 0; k < texKeys.length; k++) {
                        const t = m[texKeys[k]];
                        if (t && !warmed.has(t)) {
                            warmed.add(t);
                            try { renderer.initTexture(t); } catch (e) {}
                        }
                    }
                }
            });
        }
    }

    // TV menü açıkken gizli 1 kare çizerek iskeletli/SkinnedMesh shader'larını da kesin derle
    if (window.isTvMenuOpen) {
        try { renderer.render(scene, camera); } catch (e) {}
    }

    for (const key in savedVis) {
        if (roomGroups[key]) roomGroups[key].visible = savedVis[key];
    }
    if (typeof updateRoomVisibility === 'function') updateRoomVisibility();
};

function computeMeshBoundingBox(root) {
    const box = new THREE.Box3();
    let hasMesh = false;
    root.updateMatrixWorld(true);

    root.traverse(o => {
        if (o.isSkinnedMesh && o.skeleton) {
            try {
                o.skeleton.update();
                const tempBox = new THREE.Box3();
                const pos = new THREE.Vector3();
                const count = o.geometry.attributes.position.count;
                const step = Math.max(1, Math.floor(count / 250));
                for (let i = 0; i < count; i += step) {
                    try {
                        o.boneTransform(i, pos);
                        pos.applyMatrix4(o.matrixWorld);
                        tempBox.expandByPoint(pos);
                    } catch(e) {}
                }
                if (!tempBox.isEmpty()) { box.union(tempBox); hasMesh = true; }
                else {
                    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
                    const b = o.geometry.boundingBox.clone();
                    b.applyMatrix4(o.matrixWorld);
                    box.union(b);
                    hasMesh = true;
                }
            } catch(e) {
                if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
                const b = o.geometry.boundingBox.clone();
                b.applyMatrix4(o.matrixWorld);
                box.union(b);
                hasMesh = true;
            }
        } else if (o.isMesh && o.geometry) {
            if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
            const b = o.geometry.boundingBox.clone();
            b.applyMatrix4(o.matrixWorld);
            box.union(b);
            hasMesh = true;
        }
    });

    if (!hasMesh || box.isEmpty()) box.setFromObject(root);
    return box;
}

function loadModelNormalized(url, targetHeight, callback, forcedScale = null) {
    window._gltfTotalCount++;
    gltfLoader.load(url, (gltf) => {
        const model = gltf.scene;

        const lightsToRemove = [];
        model.traverse(o => {
            if (o.isLight) lightsToRemove.push(o);
        });
        lightsToRemove.forEach(l => {
            if (l.parent) l.parent.remove(l);
        });

        model.updateMatrixWorld(true);

        if (forcedScale) {
            model.scale.setScalar(forcedScale);
        } else {
            let box = computeMeshBoundingBox(model);
            let size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.y, size.x, size.z, 0.0001);
            model.scale.setScalar(targetHeight / maxDim);
        }

        model.updateMatrixWorld(true);
        let box = computeMeshBoundingBox(model);

        model.position.y = -box.min.y;
        model.position.x = -(box.min.x + box.max.x) / 2;
        model.position.z = -(box.min.z + box.max.z) / 2;

        const group = new THREE.Group();
        group.add(model);

        group.traverse(o => {
            if (o.isMesh) {
                o.castShadow = false;
                o.receiveShadow = false;
                o.frustumCulled = !o.isSkinnedMesh;
            }
        });

        if (callback) callback(group, gltf);

        window._gltfLoadedCount++;
        window._gltfPendingWarmup.push(group);
        if (window.isTvMenuOpen) window.flushGltfWarmup();
        if (window._gltfLoadedCount >= window._gltfTotalCount) {
            window._allGltfReady = true;
            if (typeof window.onAllGltfModelsLoaded === 'function') window.onAllGltfModelsLoaded();
        }
    }, undefined, (err) => {
        console.warn('Model yüklenemedi:', url, err);
        window._gltfLoadedCount++;
        if (window._gltfLoadedCount >= window._gltfTotalCount) {
            window._allGltfReady = true;
            if (typeof window.onAllGltfModelsLoaded === 'function') window.onAllGltfModelsLoaded();
        }
    });
}

function createPedestal(parent, x, z, rotY = 0) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotY;

    const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x1c1a1a, roughness: 0.35, metalness: 0.2 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.85 });

    const base1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.56), darkStoneMat);
    base1.position.y = 0.04;
    group.add(base1);

    const goldBaseTrim = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.03, 0.50), goldMat);
    goldBaseTrim.position.y = 0.095;
    group.add(goldBaseTrim);

    const column = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.94, 0.42), darkStoneMat);
    column.position.y = 0.58;
    group.add(column);

    const goldTopTrim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.46), goldMat);
    goldTopTrim.position.y = 1.065;
    group.add(goldTopTrim);

    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.54), darkStoneMat);
    topPlate.position.y = 1.11;
    group.add(topPlate);

    parent.add(group);
    return { group, topY: 1.14 };
}

function addCeilingLamp(parent, cx, cy, cz) {
    const lampGroup = new THREE.Group(); lampGroup.position.set(cx, cy, cz);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.3 }));
    base.position.y = 0; lampGroup.add(base);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffdd88 }));
    bulb.position.y = -0.08; lampGroup.add(bulb);
    parent.add(lampGroup);
}

function addTrims(parent, cx, cz, doorSide = null) {
    const texWood = createWoodTexture('#1a0a02', '10,5,0');
    const trimMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.9, bumpMap: texWood, bumpScale: 0.02 });
    const bGeo = new THREE.BoxGeometry(12, 0.3, 0.1);
    const bHalfGeo = new THREE.BoxGeometry(5, 0.3, 0.1);
    const cGeo = new THREE.BoxGeometry(12, 0.2, 0.2);

    if (doorSide === 'north') {
        const b1L = new THREE.Mesh(bHalfGeo, trimMat); b1L.position.set(cx - 3.5, 0.15, cz - 5.95); parent.add(b1L);
        const b1R = new THREE.Mesh(bHalfGeo, trimMat); b1R.position.set(cx + 3.5, 0.15, cz - 5.95); parent.add(b1R);
    } else {
        const b1 = new THREE.Mesh(bGeo, trimMat); b1.position.set(cx, 0.15, cz - 5.95); parent.add(b1);
    }

    if (doorSide === 'south') {
        const b2L = new THREE.Mesh(bHalfGeo, trimMat); b2L.position.set(cx - 3.5, 0.15, cz + 5.95); parent.add(b2L);
        const b2R = new THREE.Mesh(bHalfGeo, trimMat); b2R.position.set(cx + 3.5, 0.15, cz + 5.95); parent.add(b2R);
    } else {
        const b2 = new THREE.Mesh(bGeo, trimMat); b2.position.set(cx, 0.15, cz + 5.95); parent.add(b2);
    }

    const b3 = new THREE.Mesh(bGeo, trimMat); b3.position.set(cx - 5.95, 0.15, cz); b3.rotation.y = Math.PI / 2; parent.add(b3);
    const b4 = new THREE.Mesh(bGeo, trimMat); b4.position.set(cx + 5.95, 0.15, cz); b4.rotation.y = Math.PI / 2; parent.add(b4);

    const c1 = new THREE.Mesh(cGeo, trimMat); c1.position.set(cx, 4.4, cz - 5.9); parent.add(c1);
    const c2 = new THREE.Mesh(cGeo, trimMat); c2.position.set(cx, 4.4, cz + 5.9); parent.add(c2);
    const c3 = new THREE.Mesh(cGeo, trimMat); c3.position.set(cx - 5.9, 4.4, cz); c3.rotation.y = Math.PI / 2; parent.add(c3);
    const c4 = new THREE.Mesh(cGeo, trimMat); c4.position.set(cx + 5.9, 4.4, cz); c4.rotation.y = Math.PI / 2; parent.add(c4);
}

function addKnob(d, flip = false) {
    const kG = new THREE.SphereGeometry(0.08, 32, 32);
    const kM = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.3 });
    const k1 = new THREE.Mesh(kG, kM); k1.position.set(0.75, 0, 0.12);
    const k2 = new THREE.Mesh(kG, kM); k2.position.set(-0.75, 0, -0.12);
    d.add(k1); d.add(k2);
}

function buildWallWithDoorways(parent, wallW, wallH, wx, wz, rotY, wallMat, holes, onMeshCreated) {
    const sorted = [...holes].sort((a, b) => a.u0 - b.u0);

    function addSeg(u0, u1, v0, v1) {
        const segW = u1 - u0;
        const segH = v1 - v0;
        if (segW <= 0.001 || segH <= 0.001) return;

        const geo = new THREE.PlaneGeometry(segW, segH);
        const uv = geo.attributes.uv;
        const nu0 = (u0 + wallW / 2) / wallW;
        const nu1 = (u1 + wallW / 2) / wallW;
        const nv0 = v0 / wallH;
        const nv1 = v1 / wallH;

        for (let i = 0; i < uv.count; i++) {
            const ou = uv.getX(i);
            const ov = uv.getY(i);
            uv.setXY(i, nu0 + ou * (nu1 - nu0), nv0 + ov * (nv1 - nv0));
        }
        uv.needsUpdate = true;

        const mesh = new THREE.Mesh(geo, wallMat);
        const localX = (u0 + u1) / 2;
        const centerY = (v0 + v1) / 2;
        mesh.position.set(
            wx + localX * Math.cos(rotY),
            centerY,
            wz - localX * Math.sin(rotY)
        );
        mesh.rotation.y = rotY;
        parent.add(mesh);
        wallOccluders.push(mesh);
        if (onMeshCreated) onMeshCreated(mesh);
    }

    let curU = -wallW / 2;
    sorted.forEach(hole => {
        const hv0 = hole.v0 || 0;
        if (hole.u0 > curU + 0.001) addSeg(curU, hole.u0, 0, wallH);
        if (hv0 > 0.001) addSeg(hole.u0, hole.u1, 0, hv0);
        addSeg(hole.u0, hole.u1, hole.h, wallH);
        curU = hole.u1;
    });
    if (wallW / 2 > curU + 0.001) addSeg(curU, wallW / 2, 0, wallH);
}

function createDoorwayPortal(opts) {
    const {
        doorId, x, z, axis,
        doorW, doorH, doorThick = 0.12,
        doorMat, frameMat, thresholdMat,
        closedRotY, openAngle,
        addDefaultKnobs = true
    } = opts;

    const frameGroup = new THREE.Group();
    const jambThick = 0.10;
    const frameDepth = 0.28;
    const lintelY = doorH + jambThick / 2;
    const jambH = doorH + jambThick;

    let j1, j2, lintel, threshold;
    if (axis === 'x') {
        j1 = new THREE.Mesh(new THREE.BoxGeometry(frameDepth, jambH, jambThick), frameMat);
        j1.position.set(x, jambH / 2, z - doorW / 2 - jambThick / 2);
        j2 = new THREE.Mesh(new THREE.BoxGeometry(frameDepth, jambH, jambThick), frameMat);
        j2.position.set(x, jambH / 2, z + doorW / 2 + jambThick / 2);
        lintel = new THREE.Mesh(new THREE.BoxGeometry(frameDepth, jambThick, doorW + jambThick * 2), frameMat);
        lintel.position.set(x, lintelY, z);
        threshold = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.008, doorW), thresholdMat || frameMat);
        threshold.position.set(x, 0.004, z);
    } else {
        j1 = new THREE.Mesh(new THREE.BoxGeometry(jambThick, jambH, frameDepth), frameMat);
        j1.position.set(x - doorW / 2 - jambThick / 2, jambH / 2, z);
        j2 = new THREE.Mesh(new THREE.BoxGeometry(jambThick, jambH, frameDepth), frameMat);
        j2.position.set(x + doorW / 2 + jambThick / 2, jambH / 2, z);
        lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + jambThick * 2, jambThick, frameDepth), frameMat);
        lintel.position.set(x, lintelY, z);
        threshold = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.008, 0.26), thresholdMat || frameMat);
        threshold.position.set(x, 0.004, z);
    }

    frameGroup.add(j1, j2, lintel, threshold);
    scene.add(frameGroup);

    const pivot = new THREE.Group();
    if (axis === 'x') {
        pivot.position.set(x, 0, z - doorW / 2);
    } else {
        pivot.position.set(x - doorW / 2, 0, z);
    }
    pivot.rotation.y = closedRotY;
    scene.add(pivot);

    const doorGeo = new THREE.BoxGeometry(doorW, doorH, doorThick);
    const uvAttr = doorGeo.attributes.uv;
    const normAttr = doorGeo.attributes.normal;
    for (let i = 0; i < uvAttr.count; i++) {
        if (normAttr.getZ(i) < -0.5) {
            uvAttr.setX(i, 1.0 - uvAttr.getX(i));
        }
    }
    uvAttr.needsUpdate = true;

    const doorMesh = new THREE.Mesh(doorGeo, doorMat);
    doorMesh.position.set(doorW / 2, doorH / 2, 0);
    doorMesh.userData = { type: 'TOGGLE_DOOR', doorId: doorId };
    pivot.add(doorMesh);
    objects.push(doorMesh);
    wallOccluders.push(doorMesh);

    if (addDefaultKnobs) {
        const kG = new THREE.SphereGeometry(0.08, 32, 32);
        const kM = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.3 });
        const knobX = doorW / 2 - 0.25;
        const knobZ = doorThick / 2 + 0.06;
        const k1 = new THREE.Mesh(kG, kM); k1.position.set(knobX, 0, knobZ); k1.userData = { type: 'TOGGLE_DOOR', doorId: doorId };
        const k2 = new THREE.Mesh(kG, kM); k2.position.set(knobX, 0, -knobZ); k2.userData = { type: 'TOGGLE_DOOR', doorId: doorId };
        doorMesh.add(k1, k2);
        objects.push(k1, k2);
    }

    const collider = (axis === 'x')
        ? { minX: x - 0.10, maxX: x + 0.10, minZ: z - doorW / 2, maxZ: z + doorW / 2 }
        : { minX: x - doorW / 2, maxX: x + doorW / 2, minZ: z - 0.10, maxZ: z + 0.10 };

    houseDoors[doorId] = {
        id: doorId,
        frameGroup: frameGroup,
        pivot: pivot,
        doorMesh: doorMesh,
        closedRotY: closedRotY,
        openAngle: openAngle,
        isOpen: false,
        progress: 0,
        axis: axis,
        collider: collider
    };

    return houseDoors[doorId];
}

function initFox() {
    loadModelNormalized(KH_URL + '/Fox/glTF-Binary/Fox.glb', 1.4, (fGroup, gltf) => {
        foxGroup = fGroup;
        foxGroup.position.set(0, 0, 2);
        scene.add(foxGroup);

        const mixer = new THREE.AnimationMixer(gltf.scene);
        modelMixers.push(mixer);
        if (gltf.animations && gltf.animations.length > 0) {
            const walkClip = gltf.animations.find(c => c.name.toLowerCase().includes('walk')) || gltf.animations[1] || gltf.animations[0];
            foxWalkAction = mixer.clipAction(walkClip);
            foxWalkAction.play();
        }
    });
}

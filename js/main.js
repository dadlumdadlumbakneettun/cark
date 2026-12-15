window.isFridgeOpen = false;
window.isOvenOpen = false;
window.currentFridgeAngle = 0;
window.currentOvenAngle = 0;
let isDrawingBlackboard = false;
let blackboardMode = 'chalk';
let lastBoardUV = null;

// Tek Parça Ev + Bahçe Çitleri Çarpışma Kutuları
const HOUSE_WALL_BOXES = [
    // Koridor Kuzey duvarı (Dış Kapı X: -1..+1 boşluğu hariç)
    { minX: -2.7, maxX: -1.0, minZ: -12.25, maxZ: -12.0 },
    { minX: 1.0, maxX: 2.7, minZ: -12.25, maxZ: -12.0 },
    // Koridor Batı bölmesi
    { minX: -2.7, maxX: -2.5, minZ: -12.6, maxZ: -8.0 },
    { minX: -2.7, maxX: -2.5, minZ: -6.6, maxZ: -1.0 },
    { minX: -2.7, maxX: -2.5, minZ: 1.0, maxZ: 6.2 },
    // Koridor Doğu bölmesi
    { minX: 2.5, maxX: 2.7, minZ: -12.6, maxZ: -1.0 },
    { minX: 2.5, maxX: 2.7, minZ: 1.0, maxZ: 6.2 },
    // Koridor Güney / Chill Kuzey bölmesi
    { minX: -6.2, maxX: -1.0, minZ: 6.0, maxZ: 6.2 },
    { minX: 1.0, maxX: 6.2, minZ: 6.0, maxZ: 6.2 },
    // Atlas Odası dış duvarları
    { minX: -9.35, maxX: -2.5, minZ: -12.85, maxZ: -12.6 },
    { minX: -9.35, maxX: -9.1, minZ: -12.85, maxZ: -6.0 },
    // Atlas ile Secret Odası arası duvar
    { minX: -14.95, maxX: -2.5, minZ: -6.25, maxZ: -6.0 },
    // Secret Room dış duvarları
    { minX: -14.95, maxX: -14.7, minZ: -6.25, maxZ: 6.25 },
    { minX: -14.95, maxX: -2.5, minZ: 6.0, maxZ: 6.25 },
    // Casino Room dış duvarları
    { minX: 2.5, maxX: 14.95, minZ: -6.25, maxZ: -6.0 },
    { minX: 14.7, maxX: 14.95, minZ: -6.25, maxZ: 6.25 },
    { minX: 2.5, maxX: 14.95, minZ: 6.0, maxZ: 6.25 },
    // Chill Room dış duvarları
    { minX: -6.25, maxX: -6.0, minZ: 6.0, maxZ: 18.45 },
    { minX: 6.0, maxX: 6.25, minZ: 6.0, maxZ: 18.45 },
    { minX: -6.25, maxX: 6.25, minZ: 18.2, maxZ: 18.45 },
    // Bahçe Çevre Çitleri
    { minX: -22.0, maxX: 22.0, minZ: -24.6, maxZ: -24.0 },
    { minX: -22.0, maxX: 22.0, minZ: 24.0, maxZ: 24.6 },
    { minX: -21.6, maxX: -21.0, minZ: -24.6, maxZ: 24.6 },
    { minX: 21.0, maxX: 21.6, minZ: -24.6, maxZ: 24.6 }
];

const ROOM_PORTALS = {
    SECRET_ROOM: { doorId: 'SECRET', x: -2.6, z: 0.0, inX: -3.5, inZ: 0.0, outX: -1.6, outZ: 0.0 },
    CASINO_ROOM: { doorId: 'CASINO', x: 2.6, z: 0.0, inX: 3.5, inZ: 0.0, outX: 1.6, outZ: 0.0 },
    CHILL_ROOM:  { doorId: 'CHILL',  x: 0.0, z: 6.1, inX: 0.0, inZ: 7.0, outX: 0.0, outZ: 5.1 },
    ATLAS_ROOM:  { doorId: 'ATLAS',  x: -2.6, z: -7.3, inX: -3.5, inZ: -7.3, outX: -1.6, outZ: -7.3 },
    GARDEN:      { doorId: 'OUTER',  x: 0.0, z: -12.1, inX: 0.0, inZ: -13.2, outX: 0.0, outZ: -11.0 }
};

function getRoomAtPosition(x, z) {
    if (x >= -2.6 && x <= 2.6 && z >= -12.1 && z <= 6.1) return 'CORRIDOR';
    if (x < -2.6 && x >= -14.8 && z >= -6.1 && z <= 6.1) return 'SECRET_ROOM';
    if (x < -2.6 && x >= -9.2 && z < -6.1 && z >= -12.7) return 'ATLAS_ROOM';
    if (x > 2.6 && x <= 14.8 && z >= -6.1 && z <= 6.1) return 'CASINO_ROOM';
    if (x >= -6.1 && x <= 6.1 && z > 6.1 && z <= 18.3) return 'CHILL_ROOM';
    return 'GARDEN';
}

function resolveCircleAABB(pos, r, box) {
    const closestX = Math.max(box.minX, Math.min(pos.x, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < r * r) {
        if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = r - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
        } else {
            const left = pos.x - box.minX;
            const right = box.maxX - pos.x;
            const top = pos.z - box.minZ;
            const bot = box.maxZ - pos.z;
            const m = Math.min(left, right, top, bot);
            if (m === left) pos.x = box.minX - r;
            else if (m === right) pos.x = box.maxX + r;
            else if (m === top) pos.z = box.minZ - r;
            else pos.z = box.maxZ + r;
        }
    }
}

function resolveDoorBox(pos, r, door) {
    const b = door.collider;
    if (door.axis === 'x') {
        if (pos.z > b.minZ - r && pos.z < b.maxZ + r && pos.x > b.minX - r && pos.x < b.maxX + r) {
            const midX = (b.minX + b.maxX) * 0.5;
            pos.x = (pos.x >= midX) ? (b.maxX + r) : (b.minX - r);
        }
    } else {
        if (pos.x > b.minX - r && pos.x < b.maxX + r && pos.z > b.minZ - r && pos.z < b.maxZ + r) {
            const midZ = (b.minZ + b.maxZ) * 0.5;
            pos.z = (pos.z >= midZ) ? (b.maxZ + r) : (b.minZ - r);
        }
    }
}

function resolveHouseCollisions(pos, r) {
    for (let iter = 0; iter < 2; iter++) {
        for (let i = 0; i < HOUSE_WALL_BOXES.length; i++) {
            resolveCircleAABB(pos, r, HOUSE_WALL_BOXES[i]);
        }
        if (window.gardenObstacleBoxes) {
            for (let i = 0; i < window.gardenObstacleBoxes.length; i++) {
                resolveCircleAABB(pos, r, window.gardenObstacleBoxes[i]);
            }
        }
        for (const key in houseDoors) {
            const d = houseDoors[key];
            if (d.progress < 0.55) {
                resolveDoorBox(pos, r, d);
            }
        }
    }
}

function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTickSound() {
    if (!soundEnabled || !audioCtx || audioCtx.state === 'suspended') return;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination); osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, audioCtx.currentTime); osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.1 * masterVolume, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    osc.start(); osc.stop(audioCtx.currentTime + 0.05);
}

function playDoorSound(isOpening) {
    if (!soundEnabled || !audioCtx || audioCtx.state === 'suspended') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isOpening ? 140 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(isOpening ? 95 : 70, now + 0.22);
    gain.gain.setValueAtTime(0.12 * masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.start(now);
    osc.stop(now + 0.24);
}

function playBreakerSound(powerOn) {
    if (!soundEnabled || !audioCtx || audioCtx.state === 'suspended') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(powerOn ? 90 : 160, now);
    osc.frequency.exponentialRampToValueAtTime(powerOn ? 220 : 45, now + 0.18);
    gain.gain.setValueAtTime(0.18 * masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
    osc.start(now);
    osc.stop(now + 0.20);
}

function playFlashlightSound() {
    if (!soundEnabled || !audioCtx || audioCtx.state === 'suspended') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(450, now + 0.04);
    gain.gain.setValueAtTime(0.08 * masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.start(now);
    osc.stop(now + 0.045);
}

function toggleDoor(doorId) {
    const door = houseDoors[doorId];
    if (!door) return;
    door.isOpen = !door.isOpen;
    if (doorId === 'OUTER') {
        if (door.isOpen) {
            const pPos = controls.getObject().position;
            outerDoorOpenedFrom = (pPos.z >= -12.1) ? 'CORRIDOR' : 'GARDEN';
        } else {
            outerDoorOpenedFrom = null;
        }
    }
    playDoorSound(door.isOpen);
}

function toggleBreaker() {
    housePowerOn = !housePowerOn;
    playBreakerSound(housePowerOn);

    if (breakerLedMat) {
        breakerLedMat.color.setHex(housePowerOn ? 0x00ff66 : 0xff1122);
    }
    housePoweredLights.forEach(entry => {
        if (entry.light) entry.light.intensity = housePowerOn ? entry.baseIntensity : 0;
        if (entry.emissiveMat) entry.emissiveMat.emissiveIntensity = housePowerOn ? entry.baseEmissive : 0;
    });
    showScreenMessage(housePowerOn ? 'ELEKTRİKLER AÇILDI!' : 'ELEKTRİKLER KESİLDİ!');
}

function toggleFlashlight() {
    if (!hasFlashlight) {
        showScreenMessage("ÖNCE DIŞ KAPI YANINDAN FENERİ AL!");
        return;
    }
    isFlashlightOn = !isFlashlightOn;
    if (flashlightSpot) {
        flashlightSpot.intensity = isFlashlightOn ? 2.5 : 0;
    }
    playFlashlightSound();
    updateInventoryUI();
}

function pickupFlashlightItem() {
    if (hasFlashlight) return;
    hasFlashlight = true;
    playTickSound();
    if (flashlightMesh && flashlightMesh.parent) {
        flashlightMesh.parent.remove(flashlightMesh);
    }
    objects = objects.filter(o => o.userData.type !== 'PICKUP_FLASHLIGHT' && (!o.parent || o.parent.userData.type !== 'PICKUP_FLASHLIGHT'));
    updateInventoryUI();
    showScreenMessage("EL FENERİ ENVANTERE EKLENDİ! [F]");
}

function playTeddySound() {
    if (!soundEnabled || !audioCtx || audioCtx.state === 'suspended') return;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination); osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime); osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
    osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.15 * masterVolume, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
    osc.start(); osc.stop(audioCtx.currentTime + 0.2);
}

function drawPalette() {
    for (let y = 0; y < 2; y++) {
        for (let x = 0; x < 8; x++) {
            let idx = y * 8 + x;
            drawCtx.fillStyle = paletteColors[idx]; drawCtx.fillRect(x * 64, y * 64, 64, 64);
            drawCtx.strokeStyle = '#222'; drawCtx.lineWidth = 2; drawCtx.strokeRect(x * 64, y * 64, 64, 64);
        }
    }
}

function drawChalkStroke(ctx, x1, y1, x2, y2) {
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(246, 246, 242, 0.88)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.min(20, Math.floor(dist / 4)));
    for (let i = 0; i <= steps; i++) {
        const t = steps === 0 ? 0 : i / steps;
        const px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t;
        for (let d = 0; d < 3; d++) {
            ctx.fillRect(px + (Math.random() - 0.5) * 8, py + (Math.random() - 0.5) * 8, 1.6, 1.6);
        }
    }
    ctx.restore();
}

function eraseChalkStroke(ctx, x1, y1, x2, y2) {
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = '#0e0f12';
    ctx.lineWidth = 42;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
}

function updateCrosshair() {
    const ch = document.getElementById('crosshair');
    if (gameState === 'CHILL_ROOM') {
        ch.style.backgroundImage = "url('code/hello.png')"; ch.style.backgroundColor = 'transparent';
        ch.style.width = '30px'; ch.style.height = '30px'; ch.style.borderRadius = '0'; ch.style.boxShadow = 'none';
    } else {
        ch.style.backgroundImage = 'none'; ch.style.backgroundColor = 'rgba(255,200,100,0.8)';
        ch.style.width = '6px'; ch.style.height = '6px'; ch.style.borderRadius = '50%'; ch.style.boxShadow = '0 0 8px rgba(255,200,100,0.5)';
    }
}

function releasePointerAndRestoreCursor() {
    if (document.pointerLockElement) {
        try { document.exitPointerLock(); } catch (e) {}
    }
    document.body.style.cursor = 'auto';
    document.documentElement.style.cursor = 'auto';
    const canvas = document.getElementById('gameCanvas');
    if (canvas) canvas.style.cursor = 'auto';
}

function pickupTabletItem() {
    if (hasTablet) return;
    hasTablet = true;
    playTickSound();
    if (tabletMesh && tabletMesh.parent) {
        tabletMesh.parent.remove(tabletMesh);
    }
    objects = objects.filter(o => o.userData.type !== 'PICKUP_TABLET' && (!o.parent || o.parent.userData.type !== 'PICKUP_TABLET'));
    updateInventoryUI();
    showScreenMessage("TABLET ENVANTERE EKLENDİ! [Q]");
}

function updateRoomVisibility() {
    const outerOpen = !!(houseDoors.OUTER && houseDoors.OUTER.progress > 0.015);
    const secretOpen = !!(houseDoors.SECRET && houseDoors.SECRET.progress > 0.015);
    const casinoOpen = !!(houseDoors.CASINO && houseDoors.CASINO.progress > 0.015);
    const chillOpen = !!(houseDoors.CHILL && houseDoors.CHILL.progress > 0.015);
    const atlasOpen = !!(houseDoors.ATLAS && houseDoors.ATLAS.progress > 0.015);

    const pPos = controls.getObject().position;
    const peekingAtlasWindow = (gameState === 'GARDEN' && pPos.x < -8.8 && pPos.z < -4.0 && pPos.z > -15.0);

    const corridorReachable = (gameState === 'CORRIDOR') ||
        (gameState === 'GARDEN' && outerOpen) ||
        (gameState === 'SECRET_ROOM' && secretOpen) ||
        (gameState === 'CASINO_ROOM' && casinoOpen) ||
        (gameState === 'CHILL_ROOM' && chillOpen) ||
        (gameState === 'ATLAS_ROOM' && atlasOpen);

    if (roomGroups.CORRIDOR) roomGroups.CORRIDOR.visible = corridorReachable;
    if (roomGroups.SECRET_ROOM) roomGroups.SECRET_ROOM.visible = (gameState === 'SECRET_ROOM') || (corridorReachable && secretOpen);
    if (roomGroups.CASINO_ROOM) roomGroups.CASINO_ROOM.visible = (gameState === 'CASINO_ROOM') || (corridorReachable && casinoOpen);
    if (roomGroups.CHILL_ROOM) roomGroups.CHILL_ROOM.visible = (gameState === 'CHILL_ROOM') || (corridorReachable && chillOpen);
    if (roomGroups.ATLAS_ROOM) roomGroups.ATLAS_ROOM.visible = (gameState === 'ATLAS_ROOM') || (corridorReachable && atlasOpen) || peekingAtlasWindow;

    if (roomGroups.GARDEN_MAIN) roomGroups.GARDEN_MAIN.visible = (gameState === 'GARDEN') || (corridorReachable && outerOpen);
    if (roomGroups.GARDEN_WINDOW) {
        roomGroups.GARDEN_WINDOW.visible = (gameState === 'GARDEN') || (corridorReachable && outerOpen) || !!(roomGroups.ATLAS_ROOM && roomGroups.ATLAS_ROOM.visible);
    }

    if (foxGroup) {
        const fRoom = getRoomAtPosition(foxGroup.position.x, foxGroup.position.z);
        if (fRoom === 'GARDEN') {
            foxGroup.visible = !!(roomGroups.GARDEN_MAIN && roomGroups.GARDEN_MAIN.visible);
        } else {
            foxGroup.visible = !!(roomGroups[fRoom] && roomGroups[fRoom].visible);
        }
    }
}

function onMouseDown(e) {
    if (!controls.isLocked) return;
    if (interactTarget) {
        const type = interactTarget.userData.type || (interactTarget.parent && interactTarget.parent.userData.type);
        if (type === 'ATLAS_BLACKBOARD') {
            if (e.button === 2) blackboardMode = 'erase';
            else if (e.button === 0) blackboardMode = 'chalk';
            else return;
            isDrawingBlackboard = true;
            raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
            let ins = raycaster.intersectObject(interactTarget);
            if (ins.length > 0 && ins[0].uv) {
                const ud = interactTarget.userData;
                if (ud && ud.ctx && ud.tex) {
                    const w = ud.canvas ? ud.canvas.width : ud.ctx.canvas.width;
                    const h = ud.canvas ? ud.canvas.height : ud.ctx.canvas.height;
                    const cX = ins[0].uv.x * w, cY = (1 - ins[0].uv.y) * h;
                    if (blackboardMode === 'erase') eraseChalkStroke(ud.ctx, cX, cY, cX, cY);
                    else drawChalkStroke(ud.ctx, cX, cY, cX, cY);
                    ud.tex.needsUpdate = true;
                    lastBoardUV = { x: cX, y: cY };
                }
            }
            return;
        }
        if (e.button !== 0) return;
        if (type === 'TOGGLE_DOOR') {
            const doorId = interactTarget.userData.doorId || (interactTarget.parent && interactTarget.parent.userData.doorId);
            toggleDoor(doorId);
        } else if (type === 'TOGGLE_BREAKER') {
            toggleBreaker();
        } else if (type === 'PICKUP_TABLET') {
            pickupTabletItem();
        } else if (type === 'PICKUP_FLASHLIGHT') {
            pickupFlashlightItem();
        } else if (type === 'ROBOT_ACTION_BTN') {
            playTickSound();
            window.playRobotAction(interactTarget.userData.actionKey);
        } else if (type === 'TOGGLE_COMMERCIAL_FRIDGE') {
            playTickSound();
            if (window.commercialFridgeAction) window.commercialFridgeAction.stop().reset().play();
        } else if (type && type.startsWith('WHEEL')) {
            isDraggingWheel = true; winningGame = null; activeWheelType = type;
        } else if (type === 'PLAY_BLACKJACK') {
            initBlackjack(); openModal('blackjackUI');
        } else if (type === 'CLICK_TEDDY') {
            const aboneAudio = new Audio('code/abone.m4a');
            aboneAudio.volume = masterVolume;
            aboneAudio.play().catch(() => {});
        } else if (type === 'TOGGLE_FRIDGE') {
            window.isFridgeOpen = !window.isFridgeOpen; playTickSound();
        } else if (type === 'TOGGLE_OVEN') {
            window.isOvenOpen = !window.isOvenOpen; playTickSound();
        } else if (type === 'COLOR_PALETTE') {
            raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
            let ins = raycaster.intersectObject(interactTarget);
            if (ins.length > 0) {
                let uv = ins[0].uv, colX = Math.floor(uv.x * 8), colY = Math.floor((1 - uv.y) * 2), idx = colY * 8 + colX;
                if (idx >= 0 && idx < 16) currentColor = paletteColors[idx];
            }
        } else if (type === 'PAINTABLE_WALL') {
            isDrawing = true; raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
            let ins = raycaster.intersectObjects(chillWalls);
            if (ins.length > 0) {
                const cnv = ins[0].object.userData.ctx.canvas;
                lastDrawUV = { x: ins[0].uv.x * cnv.width, y: (1 - ins[0].uv.y) * cnv.height, wall: ins[0].object, tex: ins[0].object.userData.tex };
            }
        } else if (type === 'BTN_CLEAR_DRAW') {
            if (window.leverPivot && !window.leverPivot.userData.isPressed) {
                window.leverPivot.userData.isPressed = true;
                const leverDown = () => {
                    if (window.leverPivot.rotation.x < Math.PI / 2.2) {
                        window.leverPivot.rotation.x += 0.12;
                        requestAnimationFrame(leverDown);
                    } else {
                        const clearedCtxs = new Set();
                        chillWalls.forEach(w => {
                            if (!clearedCtxs.has(w.userData.ctx)) {
                                clearedCtxs.add(w.userData.ctx);
                                w.userData.ctx.drawImage(chillWallBaseCanvas, 0, 0);
                                w.userData.tex.needsUpdate = true;
                            }
                        });
                        setTimeout(() => {
                            const leverUp = () => {
                                if (window.leverPivot.rotation.x > 0) {
                                    window.leverPivot.rotation.x -= 0.07;
                                    if (window.leverPivot.rotation.x < 0) window.leverPivot.rotation.x = 0;
                                    requestAnimationFrame(leverUp);
                                } else {
                                    window.leverPivot.userData.isPressed = false;
                                }
                            };
                            leverUp();
                        }, 250);
                    }
                };
                leverDown();
            }
        } else if (type === 'ROLL_3D_DICE') {
            if (!hasWonBlackjack) { showScreenMessage("ÖNCE BLACKJACK KAZAN!"); return; }
            if (isRollingDice) return;
            isRollingDice = true; let ticks = 0;
            const rollInterval = setInterval(() => {
                let v1 = Math.floor(Math.random() * 6) + 1, v2 = Math.floor(Math.random() * 6) + 1;
                drawDiceCanvas(diceCtx1, v1); dice1Mesh.material.map.needsUpdate = true;
                drawDiceCanvas(diceCtx2, v2); dice2Mesh.material.map.needsUpdate = true;
                playTickSound(); ticks++;
                if (ticks > 15) { clearInterval(rollInterval); isRollingDice = false; luckyBonus = (v1 + v2) * 2; showScreenMessage(`ŞANSIN %${luckyBonus} ARTTI!`); }
            }, 80);
        }
    }
}

function onMouseUp() {
    isDraggingWheel = false;
    isDrawing = false;
    lastDrawUV = null;
    isDrawingBlackboard = false;
    lastBoardUV = null;
}

function calculateWinningGame(type) {
    if (type === 'HORROR') {
        const pool = (typeof gameList !== 'undefined' && gameList.length > 0) ? gameList : allGames;
        let validList = pool.filter(g => g.type !== 'error');
        if (validList.length === 0) validList = allGames;

        let index = Math.floor(Math.random() * validList.length);
        if (luckyBonus > 0) {
            if (Math.random() * 100 < luckyBonus) {
                const favIndices = []; validList.forEach((g, i) => { if (favoriteGames.includes(g.name)) favIndices.push(i); });
                if (favIndices.length > 0) index = favIndices[Math.floor(Math.random() * favIndices.length)];
            }
            luckyBonus = 0;
        }
        if (window.forcedHorrorGame) {
            const fi = validList.findIndex(g => g.name === window.forcedHorrorGame.name);
            if (fi >= 0) index = fi;
            window.forcedHorrorGame = null;
        }

        winningGame = validList[index];
        cachedGameImage.crossOrigin = "Anonymous";
        cachedGameImage.src = getGameImagePath(winningGame);
        if (window.showTabletWonGame) window.showTabletWonGame(winningGame);
        if (window.updateHorrorWallScreen) {
            window.horrorWallMode = 'won';
            window.horrorWallWonGame = winningGame;
            window.updateHorrorWallScreen();
        }
    } else if (type === 'CHILL') {
        const chillPool = window.getFilteredChillGames();
        let validList = chillPool.length > 0 ? chillPool : chillGames;
        let index = Math.floor(Math.random() * validList.length);

        if (window.forcedChillGame) {
            const fi = validList.findIndex(g => g.name === window.forcedChillGame.name);
            if (fi >= 0) index = fi;
            window.forcedChillGame = null;
        }

        chillWonGame = validList[index];
        if (window.showTabletWonGame) window.showTabletWonGame(chillWonGame);
        if (window.updateChillWallScreen) {
            window.chillWallMode = 'won';
            window.chillWallWonGame = chillWonGame;
            window.updateChillWallScreen();
        }

        let img = new Image(); img.crossOrigin = "Anonymous"; img.src = getGameImagePath(chillWonGame);
        img.onload = () => {
            chillScreenCtx.drawImage(img, 0, 0, 1024, 512);
            chillScreenCtx.fillStyle = '#ffd700'; chillScreenCtx.font = "bold 60px 'Special Elite', cursive";
            chillScreenCtx.textAlign = "center"; chillScreenCtx.textBaseline = "middle"; chillScreenCtx.fillText(chillWonGame.name, 512, 446);
            chillScreenTex.needsUpdate = true;
        };
        img.onerror = () => {
            chillScreenCtx.fillStyle = '#ffb3c6'; chillScreenCtx.fillRect(0, 0, 1024, 512); chillScreenCtx.fillStyle = '#000';
            chillScreenCtx.font = "bold 60px 'Special Elite', cursive"; chillScreenCtx.textAlign = "center"; chillScreenCtx.textBaseline = "middle";
            chillScreenCtx.fillText(chillWonGame.name, 512, 256); chillScreenTex.needsUpdate = true;
        };
    }
}

function updateScreen(time) {
    if (!textScreenCtx || !imageScreenCtx) return;
    if (time - lastScreenUpdate > 100) {
        lastScreenUpdate = time;
        textScreenCtx.fillStyle = '#0a0000'; textScreenCtx.fillRect(0, 0, 1024, 512);
        textScreenCtx.textAlign = "center"; textScreenCtx.textBaseline = "middle";
        if (winningGame) {
            let fontSize = winningGame.name.length > 12 ? 70 : 100;
            textScreenCtx.font = `bold ${fontSize}px 'Special Elite', cursive`;
            textScreenCtx.fillStyle = '#ffd700';
            textScreenCtx.fillText(winningGame.name, 512, 256);
        } else if (isHorrorSpinning) {
            textScreenCtx.font = "bold 100px 'Courier New', monospace"; textScreenCtx.fillStyle = Math.random() > 0.2 ? '#ff2222' : '#ffffff';
            textScreenCtx.fillText(["SPINNING...", "SEARCHING...", "ANALYZING..."][Math.floor(Math.random() * 3)], 512, 256);
        } else {
            textScreenCtx.font = "bold 100px 'Courier New', monospace"; textScreenCtx.fillStyle = '#ff2222'; textScreenCtx.fillText("SPIN THE WHEEL", 512, 256);
        }

        imageScreenCtx.fillStyle = '#0a0000'; imageScreenCtx.fillRect(0, 0, 1024, 512);
        if (winningGame && cachedGameImage.complete) {
            imageScreenCtx.drawImage(cachedGameImage, 0, 0, 1024, 512);
        } else {
            imageScreenCtx.font = "bold 80px 'Courier New', monospace"; imageScreenCtx.fillStyle = '#ff2222'; imageScreenCtx.textAlign = "center";
            imageScreenCtx.fillText(["NO SIGNAL", "SYSTEM ERROR", "AWAITING..."][Math.floor(Math.random() * 3)], 512, 256);
        }
        textScreenTex.needsUpdate = true; imageScreenTex.needsUpdate = true;
    }
}

function init() {
    scene = new THREE.Scene(); scene.background = new THREE.Color(0x060913); scene.fog = new THREE.FogExp2(0x060913, 0.032);
    camera = new THREE.PerspectiveCamera(userFov, window.innerWidth / window.innerHeight, 0.1, 1000);
    scene.add(new THREE.AmbientLight(0x3a3228, 1.0));
    const mainLight = new THREE.PointLight(0xf0b050, 1.3, 20); mainLight.position.set(0, 4.0, 0); scene.add(mainLight);
    housePoweredLights.push({ light: mainLight, baseIntensity: 1.3 });

    // El Feneri Spot Işığı (Kameraya bağlı)
    flashlightSpot = new THREE.SpotLight(0xfff4d6, 0, 28, Math.PI / 5.2, 0.45, 1.1);
    flashlightSpot.position.set(0.18, -0.15, -0.05);
    const flashTarget = new THREE.Object3D();
    flashTarget.position.set(0, -0.1, -10);
    camera.add(flashlightSpot);
    camera.add(flashTarget);
    flashlightSpot.target = flashTarget;

    controls = new THREE.PointerLockControls(camera, document.body);
    const blocker = document.getElementById('blocker');

    document.body.addEventListener('click', function () {
        if (activeModal || isTabletOpen || gameState === 'OUTER_DOOR') return;
        if (!controls.isLocked) {
            initAudio();
            if (isFirstStart) {
                document.getElementById('instructions').style.border = 'none'; document.getElementById('instructions').style.background = 'transparent';
                document.getElementById('instructions').style.boxShadow = 'none'; document.querySelector('.hint').style.display = 'none';
                isFirstStart = false; blocker.style.display = 'none';
            }
            controls.lock();
        }
    });

    controls.addEventListener('lock', function () { blocker.style.display = 'none'; });
    controls.addEventListener('unlock', function () {
        isDraggingWheel = false; isDrawing = false; lastDrawUV = null; isDrawingBlackboard = false; lastBoardUV = null;
        releasePointerAndRestoreCursor();
        if (gameState === 'OUTER_DOOR' || isFirstStart || isTabletOpen) return;
        if (!activeModal) openModal('escMenuUI');
    });

    window.addEventListener('blur', releasePointerAndRestoreCursor);
    document.addEventListener('visibilitychange', () => { if (document.hidden) releasePointerAndRestoreCursor(); });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) releasePointerAndRestoreCursor(); });
    document.addEventListener('pointerlockerror', releasePointerAndRestoreCursor);

    scene.add(controls.getObject()); controls.getObject().position.set(0, 2.0, 5);

    document.addEventListener('keydown', e => {
        if (e.code === 'Escape') {
            if (isTabletOpen) { closeTablet(); return; }
            if (activeModal) { closeModal(activeModal); if (gameState !== 'OUTER_DOOR') controls.lock(); }
            else { controls.unlock(); releasePointerAndRestoreCursor(); }
        }
        if ((e.code === 'KeyQ' || e.code === 'Digit1') && !activeModal) toggleTablet();
        if ((e.code === 'KeyF' || e.code === 'Digit2') && !activeModal && !isTabletOpen) toggleFlashlight();

        if (e.code === 'KeyE' && interactTarget) {
            const type = interactTarget.userData.type || (interactTarget.parent && interactTarget.parent.userData.type);
            if (type === 'PICKUP_TABLET') pickupTabletItem();
            else if (type === 'PICKUP_FLASHLIGHT') pickupFlashlightItem();
            else if (type === 'TOGGLE_DOOR') toggleDoor(interactTarget.userData.doorId || (interactTarget.parent && interactTarget.parent.userData.doorId));
            else if (type === 'TOGGLE_BREAKER') toggleBreaker();
        }

        const _ch = (e.key || '').toLowerCase();
        if ('aezakmı'.indexOf(_ch) !== -1) {
            _pickerSeq += _ch;
            if (_pickerSeq.length > 7) _pickerSeq = _pickerSeq.slice(-7);
            if (_pickerSeq === 'aezakmı') { _pickerSeq = ''; if (window.openPickerUI) window.openPickerUI(); }
        } else if (_ch.length === 1) { _pickerSeq = ''; }

        switch (e.code) {
            case 'ArrowUp': case 'KeyW': moveForward = true; break;
            case 'ArrowLeft': case 'KeyA': moveLeft = true; break;
            case 'ArrowDown': case 'KeyS': moveBackward = true; break;
            case 'ArrowRight': case 'KeyD': moveRight = true; break;
            case 'Space': if (canJump && !isCrouching) { velocity.y += 12; canJump = false; } break;
            case 'ShiftLeft': case 'ShiftRight': isCrouching = true; break;
        }
    });

    document.addEventListener('keyup', e => {
        switch (e.code) {
            case 'ArrowUp': case 'KeyW': moveForward = false; break;
            case 'ArrowLeft': case 'KeyA': moveLeft = false; break;
            case 'ArrowDown': case 'KeyS': moveBackward = false; break;
            case 'ArrowRight': case 'KeyD': moveRight = false; break;
            case 'ShiftLeft': case 'ShiftRight': isCrouching = false; break;
        }
    });

    document.addEventListener('mousemove', e => {
        if (controls.isLocked) {
            let mx = e.movementX || 0, my = e.movementY || 0;
            let eu = new THREE.Euler(0, 0, 0, 'YXZ'); eu.setFromQuaternion(camera.quaternion);
            eu.y -= mx * 0.002 * (userSens - 1); eu.x -= my * 0.002 * (userSens - 1);
            eu.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, eu.x)); camera.quaternion.setFromEuler(eu);

            if (isDraggingWheel) {
                if (activeWheelType === 'WHEEL_HORROR') { horrorVelocity += mx * 0.005; isHorrorSpinning = true; winningGame = null; }
                else if (activeWheelType === 'WHEEL_CHILL') { chillVelocity += mx * 0.005; isChillSpinning = true; chillWonGame = null; }
            }
            if (isDrawing) {
                raycaster.setFromCamera(new THREE.Vector2(0, 0), camera); let ins = raycaster.intersectObjects(chillWalls);
                if (ins.length > 0) {
                    let targetWall = ins[0].object, uv = ins[0].uv, ctx = targetWall.userData.ctx, tex = targetWall.userData.tex;
                    let cW = ctx.canvas.width, cH = ctx.canvas.height, cX = uv.x * cW, cY = (1 - uv.y) * cH;
                    ctx.strokeStyle = currentColor; ctx.lineWidth = Math.max(2, Math.round(cW * (20 / 2048))); ctx.lineCap = 'round'; ctx.beginPath();
                    if (lastDrawUV && (lastDrawUV.wall === targetWall || lastDrawUV.tex === tex)) ctx.moveTo(lastDrawUV.x, lastDrawUV.y); else ctx.moveTo(cX, cY);
                    ctx.lineTo(cX, cY); ctx.stroke(); tex.needsUpdate = true; lastDrawUV = { x: cX, y: cY, wall: targetWall, tex: tex };
                } else { lastDrawUV = null; }
            }
            if (isDrawingBlackboard && window.atlasBlackboardMesh) {
                raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
                let ins = raycaster.intersectObject(window.atlasBlackboardMesh);
                if (ins.length > 0 && ins[0].distance < 6.5 && ins[0].uv) {
                    const ud = window.atlasBlackboardMesh.userData;
                    if (ud && ud.ctx && ud.tex) {
                        const w = ud.canvas ? ud.canvas.width : ud.ctx.canvas.width, h = ud.canvas ? ud.canvas.height : ud.ctx.canvas.height;
                        const cX = ins[0].uv.x * w, cY = (1 - ins[0].uv.y) * h;
                        const prevX = lastBoardUV ? lastBoardUV.x : cX, prevY = lastBoardUV ? lastBoardUV.y : cY;
                        if (blackboardMode === 'erase') eraseChalkStroke(ud.ctx, prevX, prevY, cX, cY);
                        else drawChalkStroke(ud.ctx, prevX, prevY, cX, cY);
                        ud.tex.needsUpdate = true; lastBoardUV = { x: cX, y: cY };
                    }
                } else { lastBoardUV = null; }
            }
        }
    });

    document.getElementById('inpSens').value = userSens; document.getElementById('inpFov').value = userFov; document.getElementById('inpVol').value = masterVolume;
    document.getElementById('inpSens').addEventListener('input', e => { userSens = parseFloat(e.target.value); localStorage.setItem('atl_sens', userSens); });
    document.getElementById('inpFov').addEventListener('input', e => { userFov = parseInt(e.target.value); camera.fov = userFov; camera.updateProjectionMatrix(); localStorage.setItem('atl_fov', userFov); });
    document.getElementById('inpVol').addEventListener('input', e => { masterVolume = parseFloat(e.target.value); localStorage.setItem('atl_vol', masterVolume); });

    const els = document.querySelectorAll('.ui-modal input[type="radio"],.ui-modal input[type="checkbox"]');
    els.forEach(el => {
        el.addEventListener('change', () => {
            if (el.name === 'opt_sound') soundEnabled = document.getElementById('sound_on').checked;
            else applyFilters();
        });
    });
    soundEnabled = document.getElementById('sound_on').checked;

    const c1 = document.createElement('canvas'); c1.width = 1024; c1.height = 512;
    textScreenCtx = c1.getContext('2d'); textScreenTex = new THREE.CanvasTexture(c1); textScreenTex.magFilter = THREE.NearestFilter;
    const c2 = document.createElement('canvas'); c2.width = 1024; c2.height = 512;
    imageScreenCtx = c2.getContext('2d'); imageScreenTex = new THREE.CanvasTexture(c2); imageScreenTex.magFilter = THREE.LinearFilter;
    chillScreenCanvas = document.createElement('canvas'); chillScreenCanvas.width = 1024; chillScreenCanvas.height = 512;
    chillScreenCtx = chillScreenCanvas.getContext('2d'); chillScreenCtx.fillStyle = '#222'; chillScreenCtx.fillRect(0, 0, 1024, 512);
    chillScreenTex = new THREE.CanvasTexture(chillScreenCanvas);

    buildLShapeCorridor();
    addCeilingLamp(roomGroups.CORRIDOR, 0, 4.45, 0);
    buildSecretRoom();
    buildCasinoRoom();
    buildChillRoom();
    buildAtlasRoom();
    if (typeof buildGarden === 'function') buildGarden();
    initFox();
    updateInventoryUI();
    applyFilters();
    updateRoomVisibility();

    window.dvdX = 50; window.dvdY = 50; window.dvdVx = 1.5; window.dvdVy = 1.0; window.dvdColor = '#ff2222';
    raycaster = new THREE.Raycaster();
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('contextmenu', e => { if (controls.isLocked) e.preventDefault(); });

    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('gameCanvas').appendChild(renderer.domElement);

    window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

    setInterval(() => {
        if (!roomGroups.CHILL_ROOM || !roomGroups.CHILL_ROOM.visible || chillWonGame) return;
        const cList = window.getFilteredChillGames();
        let g = cList[Math.floor(Math.random() * cList.length)];
        if (!g) return;
        let img = new Image(); img.crossOrigin = "Anonymous"; img.src = getGameImagePath(g);
        img.onload = () => {
            chillScreenCtx.drawImage(img, 0, 0, 1024, 512);
            chillScreenTex.needsUpdate = true;
        };
    }, 3000);
}

function animate() {
    requestAnimationFrame(animate);
    const time = performance.now();
    const delta = Math.min((time - prevTime) / 1000, 0.05);

    for (let i = 0; i < modelMixers.length; i++) modelMixers[i].update(delta);
    for (let i = 0; i < roomMixers.length; i++) {
        const rm = roomMixers[i];
        if (roomGroups[rm.room] && roomGroups[rm.room].visible) rm.mixer.update(delta);
    }

    for (const key in houseDoors) {
        const d = houseDoors[key];
        const target = d.isOpen ? 1 : 0;
        d.progress += (target - d.progress) * Math.min(1.0, 8.0 * delta);
        d.pivot.rotation.y = d.closedRotY + d.openAngle * d.progress;
    }

    if (breakerLeverPivot) {
        const targetBreaker = housePowerOn ? 0.65 : -0.65;
        breakerLeverPivot.rotation.x += (targetBreaker - breakerLeverPivot.rotation.x) * Math.min(1.0, 12.0 * delta);
    }

    if (housePowerOn && isDiscoMode && secretRoomLight) { const hue = (time * 0.001) % 1; secretRoomLight.color.setHSL(hue, 1, 0.5); secretRoomLight.intensity = 2.5; }

    if (controls.isLocked === true) {
        velocity.x -= velocity.x * 10.0 * delta; velocity.z -= velocity.z * 10.0 * delta; velocity.y -= 40.0 * delta;
        direction.z = Number(moveForward) - Number(moveBackward); direction.x = Number(moveRight) - Number(moveLeft); direction.normalize();
        const speedMult = isCrouching ? 20.0 : 50.0;
        if (moveForward || moveBackward) velocity.z -= direction.z * speedMult * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * speedMult * delta;
        controls.moveRight(-velocity.x * delta); controls.moveForward(-velocity.z * delta); controls.getObject().position.y += (velocity.y * delta);

        let pos = controls.getObject().position, camOffset = isCrouching ? 1.2 : 2.0, groundY = 0;

        let dSecretWheel = Math.hypot(pos.x - (-8.7), pos.z);
        if (dSecretWheel < 2.4 && dSecretWheel > 0.001) {
            if (pos.y - camOffset >= 1.1) { groundY = 1.2; }
            else { let push = 2.4 - dSecretWheel; pos.x += ((pos.x - (-8.7)) / dSecretWheel) * push; pos.z += (pos.z / dSecretWheel) * push; }
        }
        let inDiceX = pos.x > -5.0 && pos.x < -3.4, inDiceZ = pos.z > -5.3 && pos.z < -3.7;
        if (inDiceX && inDiceZ) {
            if (pos.y - camOffset >= 0.7) { groundY = 0.8; }
            else {
                let dx1 = pos.x - (-5.0), dx2 = -3.4 - pos.x, dz1 = pos.z - (-5.3), dz2 = -3.7 - pos.z;
                let min = Math.min(dx1, dx2, dz1, dz2);
                if (min === dx1) pos.x -= dx1; else if (min === dx2) pos.x += dx2; else if (min === dz1) pos.z -= dz1; else pos.z += dz2;
            }
        }

        let dBj = Math.hypot(pos.x - 9.7, pos.z);
        if (dBj < 1.85 && dBj > 0.001) {
            if (pos.y - camOffset >= 0.7) { groundY = 0.8; }
            else { let push = 1.85 - dBj; pos.x += ((pos.x - 9.7) / dBj) * push; pos.z += (pos.z / dBj) * push; }
        }

        let dChillWheel = Math.hypot(pos.x, pos.z - 12.2);
        if (dChillWheel < 2.4 && dChillWheel > 0.001) {
            if (pos.y - camOffset >= 1.1) { groundY = 1.2; }
            else { let push = 2.4 - dChillWheel; pos.x += (pos.x / dChillWheel) * push; pos.z += ((pos.z - 12.2) / dChillWheel) * push; }
        }
        if (pos.x < -4.5 && pos.x > -6.1 && pos.z > 7.0 && pos.z < 16.6) pos.x = -4.5;

        resolveHouseCollisions(pos, 0.42);

        const outerDoor = houseDoors.OUTER;
        if (outerDoor && outerDoor.isOpen && outerDoorOpenedFrom) {
            if (outerDoorOpenedFrom === 'CORRIDOR' && pos.z < -14.3) {
                outerDoor.isOpen = false;
                outerDoorOpenedFrom = null;
                playDoorSound(false);
            } else if (outerDoorOpenedFrom === 'GARDEN' && pos.z > -10.3) {
                outerDoor.isOpen = false;
                outerDoorOpenedFrom = null;
                playDoorSound(false);
            }
        }

        if (gameState !== 'OUTER_DOOR') {
            const detectedRoom = getRoomAtPosition(pos.x, pos.z);
            if (detectedRoom !== gameState) {
                gameState = detectedRoom;
                updateCrosshair();
            }
        }

        const fogTargets = { CORRIDOR: 0.035, SECRET_ROOM: 0.025, CASINO_ROOM: 0.022, ATLAS_ROOM: 0.015, CHILL_ROOM: 0.012, GARDEN: 0.014 };
        const targetFog = housePowerOn ? (fogTargets[gameState] || 0.025) : Math.max(0.038, fogTargets[gameState] || 0.025);
        scene.fog.density += (targetFog - scene.fog.density) * Math.min(1.0, 4.0 * delta);

        let targetCamY = groundY + camOffset, isGrounded = (pos.y - targetCamY) <= 0.05;
        if (isGrounded && velocity.y <= 0) {
            velocity.y = 0; let spd = Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z);
            if (spd > 0.5) { headBobTimer += delta * (isCrouching ? 8 : 12); let targetBob = Math.sin(headBobTimer) * (isCrouching ? 0.04 : 0.08); currentBob += (targetBob - currentBob) * delta * 10; }
            else { currentBob += (0 - currentBob) * delta * 10; headBobTimer = 0; }
            pos.y = targetCamY + currentBob; if (!isCrouching) canJump = true;
        } else if (isCrouching && pos.y > targetCamY && velocity.y === 0) {
            pos.y -= 5 * delta; if (pos.y < targetCamY) pos.y = targetCamY;
        }

        if (foxGroup) {
            const playerPos = controls.getObject().position;
            const foxRoom = getRoomAtPosition(foxGroup.position.x, foxGroup.position.z);
            const playerRoom = getRoomAtPosition(playerPos.x, playerPos.z);

            let targetX = playerPos.x, targetZ = playerPos.z, stopDist = 2.0;

            if (foxRoom !== playerRoom && playerRoom !== 'OUTER_DOOR') {
                if (foxRoom !== 'CORRIDOR' && ROOM_PORTALS[foxRoom]) {
                    const p = ROOM_PORTALS[foxRoom], door = houseDoors[p.doorId];
                    if (door && door.isOpen) { targetX = p.outX; targetZ = p.outZ; stopDist = 0.25; }
                    else { targetX = p.inX; targetZ = p.inZ; stopDist = 0.5; }
                } else if (foxRoom === 'CORRIDOR' && ROOM_PORTALS[playerRoom]) {
                    const p = ROOM_PORTALS[playerRoom], door = houseDoors[p.doorId];
                    if (door && door.isOpen) { targetX = p.inX; targetZ = p.inZ; stopDist = 0.25; }
                    else { targetX = p.outX; targetZ = p.outZ; stopDist = 0.5; }
                }
            }

            const dx = targetX - foxGroup.position.x, dz = targetZ - foxGroup.position.z, distXZ = Math.hypot(dx, dz);
            if (distXZ > stopDist) {
                const targetYaw = Math.atan2(dx, dz);
                let diff = targetYaw - foxGroup.rotation.y;
                while (diff < -Math.PI) diff += Math.PI * 2;
                while (diff > Math.PI) diff -= Math.PI * 2;
                foxGroup.rotation.y += diff * Math.min(1.0, 5.0 * delta);

                const speed = 2.4 * delta;
                foxGroup.position.x += Math.sin(foxGroup.rotation.y) * speed;
                foxGroup.position.z += Math.cos(foxGroup.rotation.y) * speed;
                resolveHouseCollisions(foxGroup.position, 0.35);

                if (foxWalkAction && foxWalkAction.paused) foxWalkAction.paused = false;
            } else {
                if (foxWalkAction && !foxWalkAction.paused) foxWalkAction.paused = true;
                if (foxRoom === playerRoom) {
                    const pdx = playerPos.x - foxGroup.position.x, pdz = playerPos.z - foxGroup.position.z;
                    if (Math.hypot(pdx, pdz) > 0.8) {
                        const targetYaw = Math.atan2(pdx, pdz);
                        let diff = targetYaw - foxGroup.rotation.y;
                        while (diff < -Math.PI) diff += Math.PI * 2;
                        while (diff > Math.PI) diff -= Math.PI * 2;
                        if (Math.abs(diff) > 0.15) foxGroup.rotation.y += diff * Math.min(1.0, 3.0 * delta);
                    }
                }
            }
        }

        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        const intersects = raycaster.intersectObjects(objects);
        const wallHits = raycaster.intersectObjects(wallOccluders);
        const interactText = document.getElementById('interactText');

        const hit = intersects.length > 0 ? intersects[0] : null;
        const nearestWallDist = wallHits.length > 0 ? wallHits[0].distance : Infinity;

        if (hit && hit.distance < 6.0 && nearestWallDist >= hit.distance - 0.05) {
            interactTarget = hit.object;
            const targetType = interactTarget.userData.type || (interactTarget.parent && interactTarget.parent.userData.type);
            if (targetType === 'PICKUP_TABLET') {
                interactText.style.display = 'block';
                interactText.innerText = '[ E: Tableti Al ]';
            } else if (targetType === 'PICKUP_FLASHLIGHT') {
                interactText.style.display = 'block';
                interactText.innerText = '[ E: El Fenerini Al ]';
            } else if (targetType === 'TOGGLE_BREAKER') {
                interactText.style.display = 'block';
                interactText.innerText = housePowerOn ? '[ E / Tıkla: Şalteri İndir ]' : '[ E / Tıkla: Şalteri Aç ]';
            } else if (targetType === 'ROLL_3D_DICE') {
                interactText.style.display = 'block';
                interactText.innerText = hasWonBlackjack ? '[ Zarları At ]' : '[ Önce Blackjack Kazan ]';
            } else if (targetType === 'TOGGLE_COMMERCIAL_FRIDGE') {
                interactText.style.display = 'block';
                interactText.innerText = '[ Dolabı Aç ]';
            } else {
                interactText.style.display = 'none';
            }
        } else {
            interactTarget = null;
            interactText.style.display = 'none';
            if (!isDrawing && !isDrawingBlackboard) isDraggingWheel = false;
        }
    }

    prevTime = time;

    updateRoomVisibility();

    const secretVisible = !!(roomGroups.SECRET_ROOM && roomGroups.SECRET_ROOM.visible);
    const chillVisible = !!(roomGroups.CHILL_ROOM && roomGroups.CHILL_ROOM.visible);

    if (robotButtonsGroup && secretVisible) robotButtonsGroup.lookAt(camera.position);

    let targetWheel = activeWheelType === 'WHEEL_CHILL' ? chillWheelMesh : wheelMesh;
    if (targetWheel) {
        if (isDraggingWheel) {
            targetWheel.rotation.y += (activeWheelType === 'WHEEL_CHILL' ? chillVelocity : horrorVelocity);
            if (activeWheelType === 'WHEEL_CHILL') chillVelocity *= 0.85; else horrorVelocity *= 0.85;
        } else {
            const oldRot = targetWheel.rotation.y; let currentVel = activeWheelType === 'WHEEL_CHILL' ? chillVelocity : horrorVelocity;
            targetWheel.rotation.y += currentVel; currentVel *= 0.992;
            if (activeWheelType === 'WHEEL_CHILL') chillVelocity = currentVel; else horrorVelocity = currentVel;
            let isSpinning = activeWheelType === 'WHEEL_CHILL' ? isChillSpinning : isHorrorSpinning;
            if (isSpinning) {
                let list = activeWheelType === 'WHEEL_CHILL' ? chillGames : allGames; const slice = (2 * Math.PI) / list.length;
                if (Math.floor(oldRot / slice) !== Math.floor(targetWheel.rotation.y / slice)) playTickSound();
            }
            if (isSpinning && Math.abs(currentVel) < 0.0005) {
                if (activeWheelType === 'WHEEL_CHILL') { chillVelocity = 0; isChillSpinning = false; calculateWinningGame('CHILL'); }
                else { horrorVelocity = 0; isHorrorSpinning = false; calculateWinningGame('HORROR'); }
            }
        }
    }

    if (window.fridgeDoorHinge) {
        let targetFridgeAngle = window.isFridgeOpen ? Math.PI / 1.8 : 0;
        window.currentFridgeAngle += (targetFridgeAngle - window.currentFridgeAngle) * 10 * delta;
        window.fridgeDoorHinge.rotation.y = window.currentFridgeAngle;
    }

    if (window.ovenDoorHinge) {
        let targetOvenAngle = window.isOvenOpen ? -Math.PI / 2.2 : 0;
        window.currentOvenAngle += (targetOvenAngle - window.currentOvenAngle) * 10 * delta;
        window.ovenDoorHinge.rotation.z = window.currentOvenAngle;
    }

    const cameraWorldPos = new THREE.Vector3(); camera.getWorldPosition(cameraWorldPos);
    if (time > nextJitterTime) { eyeJitter.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 3); nextJitterTime = time + 200 + Math.random() * 1000; }
    eyeTarget.lerp(cameraWorldPos.clone().add(eyeJitter), 0.15);

    if (eyeGroup && secretVisible) eyeGroup.lookAt(eyeTarget);
    if (smileyGroup && chillVisible) smileyGroup.lookAt(eyeTarget);
    if (secretVisible) updateScreen(time);

    if (chillVisible) chillScreens.forEach(mat => mat.color.setHex(0xffffff));

    renderer.render(scene, camera);
}

init();
animate();

window.isFridgeOpen = false;
window.isOvenOpen = false;
window.currentFridgeAngle = 0;
window.currentOvenAngle = 0;
let isDrawingBlackboard = false;
let blackboardMode = 'chalk';
let lastBoardUV = null;

let playerCharacter = null;
let playerCrouch = 0;
let playerLastGroundY = 0;
let foxCurrentRoom = 'CORRIDOR';
let interiorHiddenGardenMeshes = [];
const _playerCamEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _eyeWorldPos = new THREE.Vector3();
const _eyeDesiredTarget = new THREE.Vector3();
const _cameraWorldPos = new THREE.Vector3();
const _centerNDC = new THREE.Vector2(0, 0);
const _rayObjectsBuf = [];
const _rayOccludersBuf = [];
let _interactTextEl = null;

// Bahçedeyken geçerli dış cephe + çit çarpışma kutuları (room-garden.js ile birebir uyumlu)
const GARDEN_EXTERIOR_BOXES = [
    // Evin dış kabuğu
    { minX: -2.7, maxX: -1.0, minZ: -12.25, maxZ: -12.0 },
    { minX: 1.0, maxX: 2.7, minZ: -12.25, maxZ: -12.0 },
    { minX: 2.55, maxX: 7.78, minZ: -12.05, maxZ: -6.0 },
    { minX: -9.35, maxX: -2.55, minZ: -12.85, maxZ: -6.0 },
    { minX: -14.95, maxX: -2.55, minZ: -6.25, maxZ: 6.25 },
    { minX: 2.55, maxX: 14.95, minZ: -6.25, maxZ: 6.25 },
    { minX: -6.25, maxX: 6.25, minZ: 6.0, maxZ: 18.45 },
    // Bahçe Çevre Çitleri
    { minX: -22.0, maxX: 22.0, minZ: -24.6, maxZ: -24.0 },
    { minX: -22.0, maxX: 22.0, minZ: 24.0, maxZ: 24.6 },
    { minX: -21.6, maxX: -21.0, minZ: -24.6, maxZ: 24.6 },
    { minX: 21.0, maxX: 21.6, minZ: -24.6, maxZ: 24.6 }
];

// Evin içindeyken geçerli iç mekan duvar kutuları
const INTERIOR_WALL_BOXES = [
    // Koridor Kuzey duvarı (Dış Kapı X: -1..+1 boşluğu hariç)
    { minX: -2.7, maxX: -1.0, minZ: -12.25, maxZ: -12.0 },
    { minX: 1.0, maxX: 2.7, minZ: -12.25, maxZ: -12.0 },
    // Koridor Batı bölmesi (Atlas z:-8.2..-6.4 ve Secret z:-1..+1 kapıları hariç)
    { minX: -2.7, maxX: -2.5, minZ: -12.6, maxZ: -8.2 },
    { minX: -2.7, maxX: -2.5, minZ: -6.4, maxZ: -1.0 },
    { minX: -2.7, maxX: -2.5, minZ: 1.0, maxZ: 10.0 },
    // Koridor Doğu bölmesi (Tuvalet z:-8.2..-6.4 ve Casino z:-1..+1 kapıları hariç)
    { minX: 2.5, maxX: 2.7, minZ: -12.6, maxZ: -8.2 },
    { minX: 2.5, maxX: 2.7, minZ: -6.4, maxZ: -1.0 },
    { minX: 2.5, maxX: 2.7, minZ: 1.0, maxZ: 6.2 },
    // L-Koridor dikey kol güney ucu (Chill kapısı X: -1..+1 hariç)
    { minX: -6.2, maxX: -1.0, minZ: 9.8, maxZ: 10.0 },
    { minX: 1.0, maxX: 6.2, minZ: 9.8, maxZ: 10.0 },
    // L-Koridor yatay kol (kısaltıldı: x: 2.5..11.5, z: 6.2..9.8) -> EXTRA1 (8.7..10.5) ve EXTRA2 (6.5..8.3) kapıları hariç
    { minX: 2.5, maxX: 8.7, minZ: 6.0, maxZ: 6.2 },
    { minX: 10.5, maxX: 11.7, minZ: 6.0, maxZ: 6.2 },
    { minX: 2.5, maxX: 6.5, minZ: 9.8, maxZ: 10.0 },
    { minX: 8.3, maxX: 11.7, minZ: 9.8, maxZ: 10.0 },
    { minX: 11.5, maxX: 11.7, minZ: 6.0, maxZ: 7.0 },
    { minX: 11.5, maxX: 11.7, minZ: 9.0, maxZ: 10.0 },
    // Atlas Odası dış duvarları ve yatak engeli
    { minX: -9.35, maxX: -2.5, minZ: -12.85, maxZ: -12.6 },
    { minX: -9.35, maxX: -9.1, minZ: -12.85, maxZ: -6.0 },
    { minX: -9.10, maxX: -5.00, minZ: -12.60, maxZ: -10.50 },
    // Atlas ile Secret Odası arası duvar
    { minX: -14.95, maxX: -2.5, minZ: -6.25, maxZ: -6.0 },
    // Tuvalet Odası duvarları & eşyalar (x: 2.7..7.5, z: -11.8..-6.2)
    { minX: 2.5, maxX: 7.7, minZ: -12.0, maxZ: -11.8 },
    { minX: 2.5, maxX: 7.7, minZ: -6.2, maxZ: -6.0 },
    { minX: 7.5, maxX: 7.7, minZ: -12.0, maxZ: -6.0 },
    { minX: 5.35, maxX: 7.5, minZ: -7.55, maxZ: -6.2 },
    { minX: 6.75, maxX: 7.5, minZ: -10.95, maxZ: -9.45 },
    { minX: 3.75, maxX: 4.45, minZ: -11.8, maxZ: -10.95 },
    // Secret Room dış duvarları
    { minX: -14.95, maxX: -14.7, minZ: -6.25, maxZ: 6.25 },
    { minX: -14.95, maxX: -2.5, minZ: 6.0, maxZ: 6.25 },
    // Chill Room dış duvarları (z: 10.0..22.0)
    { minX: -6.25, maxX: -6.0, minZ: 9.8, maxZ: 22.25 },
    { minX: 6.0, maxX: 6.25, minZ: 9.8, maxZ: 22.25 },
    { minX: -6.25, maxX: 6.25, minZ: 22.0, maxZ: 22.25 },
    // Bodrum merdiven boşluğu duvarları (x: 11.5..16.9, z: 6.8..9.2)
    { minX: 11.5, maxX: 16.9, minZ: 6.6, maxZ: 6.8 },
    { minX: 11.5, maxX: 16.9, minZ: 9.2, maxZ: 9.4 },
  // Bodrum ana oda üst/doğu duvarları & eşyalar (güney/batı duvarı büyük Canlı Oda ile çakışmasın diye BASEMENT_WALL_BOXES içine alındı)
    { minX: 16.5, maxX: 16.7, minZ: 2.8, maxZ: 6.8 },
    { minX: 16.5, maxX: 26.9, minZ: 2.8, maxZ: 3.0 },
    { minX: 26.7, maxX: 26.9, minZ: 2.8, maxZ: 13.2 },
    { minX: 23.8, maxX: 26.7, minZ: 11.2, maxZ: 13.0 },
    { minX: 24.8, maxX: 26.7, minZ: 3.4, maxZ: 5.8 },
    { minX: 17.0, maxX: 18.2, minZ: 3.3, maxZ: 4.5 }
];

// Oda bazlı çarpışma kutuları (Casino ve EXTRA_ROOM_1, EXTRA_ROOM_2 ve BASEMENT güvenle ayrılır)
const BASEMENT_WALL_BOXES = [
    { minX: 16.5, maxX: 16.7, minZ: 9.2, maxZ: 13.2 },
    { minX: 16.5, maxX: 26.9, minZ: 13.0, maxZ: 13.2 }
];

const CASINO_WALL_BOXES = [
    { minX: 2.5, maxX: 14.95, minZ: -6.25, maxZ: -6.0 },
    { minX: 14.7, maxX: 14.95, minZ: -6.25, maxZ: 6.25 },
    { minX: 2.5, maxX: 14.95, minZ: 6.0, maxZ: 6.25 }
];

const EXTRA_ROOM_1_BOXES = [
    { minX: 6.6, maxX: 6.8, minZ: 0.8, maxZ: 6.2 },
    { minX: 11.8, maxX: 12.0, minZ: 0.8, maxZ: 6.2 },
    { minX: 6.6, maxX: 12.0, minZ: 0.8, maxZ: 1.0 },
    { minX: 6.6, maxX: 8.7, minZ: 6.0, maxZ: 6.2 },
    { minX: 10.5, maxX: 12.0, minZ: 6.0, maxZ: 6.2 }
];

// Canlı Oda (10.67m x 6.0m x 11.0m, x: 6.2..16.87, z: 10.0..21.0)
const EXTRA_ROOM_2_BOXES = [
    { minX: 6.0,   maxX: 6.2,   minZ: 9.8,  maxZ: 21.2 },
    { minX: 16.87, maxX: 17.07, minZ: 9.8,  maxZ: 21.2 },
    { minX: 6.0,   maxX: 17.07, minZ: 19.8, maxZ: 21.2 },
    { minX: 6.0,   maxX: 6.5,   minZ: 9.8,  maxZ: 10.0 },
    { minX: 8.3,   maxX: 17.07, minZ: 9.8,  maxZ: 10.0 }
];
const ROOM_EDGES = {
    GARDEN:      [{ next: 'CORRIDOR', doorId: 'OUTER',    fromX: 0.0,  fromZ: -13.2, toX: 0.0,  toZ: -11.0 }],
    ATLAS_ROOM:  [{ next: 'CORRIDOR', doorId: 'ATLAS',    fromX: -3.5, fromZ: -7.3,  toX: -1.6, toZ: -7.3 }],
    TOILET_ROOM: [{ next: 'CORRIDOR', doorId: 'TOILET',   fromX: 3.5,  fromZ: -7.3,  toX: 1.6,  toZ: -7.3 }],
    SECRET_ROOM: [{ next: 'CORRIDOR', doorId: 'SECRET',   fromX: -3.5, fromZ: 0.0,   toX: -1.6, toZ: 0.0 }],
    CASINO_ROOM: [{ next: 'CORRIDOR', doorId: 'CASINO',   fromX: 3.5,  fromZ: 0.0,   toX: 1.6,  toZ: 0.0 }],
    CHILL_ROOM:   [{ next: 'CORRIDOR', doorId: 'CHILL',    fromX: 0.0,  fromZ: 10.8,  toX: 0.0,  toZ: 8.9 }],
    EXTRA_ROOM_1: [{ next: 'CORRIDOR', doorId: 'EXTRA1',   fromX: 9.6,  fromZ: 5.2,   toX: 9.6,  toZ: 7.0 }],
    EXTRA_ROOM_2: [{ next: 'CORRIDOR', doorId: 'EXTRA2',   fromX: 7.4,  fromZ: 10.8,  toX: 7.4,  toZ: 9.0 }],
    BASEMENT:     [{ next: 'CORRIDOR', doorId: 'BASEMENT', fromX: 12.5, fromZ: 8.0,   toX: 10.6, toZ: 8.0 }],
    CORRIDOR: [
        { next: 'GARDEN',       doorId: 'OUTER',    fromX: 0.0,  fromZ: -11.0, toX: 0.0,  toZ: -13.2 },
        { next: 'ATLAS_ROOM',   doorId: 'ATLAS',    fromX: -1.6, fromZ: -7.3,  toX: -3.5, toZ: -7.3 },
        { next: 'TOILET_ROOM',  doorId: 'TOILET',   fromX: 1.6,  fromZ: -7.3,  toX: 3.5,  toZ: -7.3 },
        { next: 'SECRET_ROOM',  doorId: 'SECRET',   fromX: -1.6, fromZ: 0.0,   toX: -3.5, toZ: 0.0 },
        { next: 'CASINO_ROOM',  doorId: 'CASINO',   fromX: 1.6,  fromZ: 0.0,   toX: 3.5,  toZ: 0.0 },
        { next: 'CHILL_ROOM',   doorId: 'CHILL',    fromX: 0.0,  fromZ: 8.9,   toX: 0.0,  toZ: 10.8 },
        { next: 'EXTRA_ROOM_1', doorId: 'EXTRA1',   fromX: 9.6,  fromZ: 7.0,   toX: 9.6,  toZ: 5.2 },
        { next: 'EXTRA_ROOM_2', doorId: 'EXTRA2',   fromX: 7.4,  fromZ: 9.0,   toX: 7.4,  toZ: 10.8 },
        { next: 'BASEMENT',     doorId: 'BASEMENT', fromX: 10.6, fromZ: 8.0,   toX: 12.5, toZ: 8.0 }
    ]
};

function getNextRoomStep(fromRoom, toRoom) {
    if (fromRoom === toRoom || !ROOM_EDGES[fromRoom]) return null;
    const visited = new Set([fromRoom]);
    const queue = [];
    for (const edge of ROOM_EDGES[fromRoom]) {
        if (edge.next === toRoom) return edge;
        visited.add(edge.next);
        queue.push({ room: edge.next, firstEdge: edge });
    }
    while (queue.length > 0) {
        const cur = queue.shift();
        const edges = ROOM_EDGES[cur.room] || [];
        for (const edge of edges) {
            if (visited.has(edge.next)) continue;
            if (edge.next === toRoom) return cur.firstEdge;
            visited.add(edge.next);
            queue.push({ room: edge.next, firstEdge: cur.firstEdge });
        }
    }
    return null;
}

function getRoomAtPosition(x, z, currentRoom) {
    if (currentRoom === 'GARDEN') {
        if (Math.abs(x) <= 1.25 && z >= -12.1 && z <= -10.5) return 'CORRIDOR';
        return 'GARDEN';
    }
    if (currentRoom === 'ATLAS_ROOM') {
        if (x >= -2.6 && z >= -8.3 && z <= -6.3) return 'CORRIDOR';
        return 'ATLAS_ROOM';
    }
    if (currentRoom === 'TOILET_ROOM') {
        if (x <= 2.6 && z >= -8.3 && z <= -6.3) return 'CORRIDOR';
        return 'TOILET_ROOM';
    }
    if (currentRoom === 'SECRET_ROOM') {
        if (x >= -2.6 && Math.abs(z) <= 1.25) return 'CORRIDOR';
        return 'SECRET_ROOM';
    }
    if (currentRoom === 'CASINO_ROOM') {
        if (x <= 2.6 && Math.abs(z) <= 1.25) return 'CORRIDOR';
        return 'CASINO_ROOM';
    }
    if (currentRoom === 'CHILL_ROOM') {
        if (z <= 9.9 && Math.abs(x) <= 1.25) return 'CORRIDOR';
        return 'CHILL_ROOM';
    }
    if (currentRoom === 'EXTRA_ROOM_1') {
        if (z >= 6.1 && x >= 8.5 && x <= 10.7) return 'CORRIDOR';
        return 'EXTRA_ROOM_1';
    }
    if (currentRoom === 'EXTRA_ROOM_2') {
        if (z <= 9.9 && x >= 6.3 && x <= 8.5) return 'CORRIDOR';
        return 'EXTRA_ROOM_2';
    }
    if (currentRoom === 'BASEMENT') {
        if (x <= 11.6 && z >= 6.7 && z <= 9.3) return 'CORRIDOR';
        return 'BASEMENT';
    }
    if (currentRoom === 'CORRIDOR') {
        if (z < -12.1 && Math.abs(x) <= 1.35) return 'GARDEN';
        if (x < -2.6 && z >= -8.3 && z <= -6.3) return 'ATLAS_ROOM';
        if (x > 2.6 && z >= -8.3 && z <= -6.3) return 'TOILET_ROOM';
        if (x < -2.6 && Math.abs(z) <= 1.25) return 'SECRET_ROOM';
        if (x > 2.6 && Math.abs(z) <= 1.25) return 'CASINO_ROOM';
        if (z > 9.9 && Math.abs(x) <= 1.25) return 'CHILL_ROOM';
        if (z < 6.1 && x >= 8.5 && x <= 10.7) return 'EXTRA_ROOM_1';
        if (z > 9.9 && x >= 6.3 && x <= 8.5) return 'EXTRA_ROOM_2';
        if (x > 11.6 && z >= 6.7 && z <= 9.3) return 'BASEMENT';
        return 'CORRIDOR';
    }
    if (z < -12.1 && Math.abs(x) <= 1.35) return 'GARDEN';
    if (x >= -2.6 && x <= 2.6 && z >= -12.1 && z <= 9.9) return 'CORRIDOR';
    if (x > 2.6 && x <= 11.6 && z >= 6.1 && z <= 9.9) return 'CORRIDOR';
    if (x < -2.6 && x >= -14.8 && z >= -6.1 && z <= 6.1) return 'SECRET_ROOM';
    if (x < -2.6 && x >= -9.2 && z < -6.1 && z >= -12.7) return 'ATLAS_ROOM';
    if (x > 2.6 && x <= 7.6 && z >= -11.9 && z <= -6.1) return 'TOILET_ROOM';
    if (x >= 6.7 && x <= 11.9 && z >= 0.9 && z < 6.1) return 'EXTRA_ROOM_1';
    if (x >= 6.1 && x <= 17.0 && z > 9.9 && z <= 21.1) return 'EXTRA_ROOM_2';
    if (x > 2.6 && x <= 14.8 && z >= -6.1 && z <= 6.1) return 'CASINO_ROOM';
    if (x >= -6.1 && x <= 6.1 && z > 9.9 && z <= 22.1) return 'CHILL_ROOM';
    if (x > 11.6 && x <= 26.8 && z >= 2.9 && z <= 13.1) return 'BASEMENT';
    return currentRoom || 'CORRIDOR';
}

function getFloorHeightAt(x, z, roomName) {
    if (roomName === 'GARDEN' || roomName === 'EXTRA_ROOM_2') return 0;
    if (x >= 11.7 && x < 16.7 && z >= 6.6 && z <= 9.4) {
        return -3.0 * ((x - 11.7) / 5.0);
    }
    if (x >= 16.7 && z >= 2.8 && z <= 13.2) {
        return -3.0;
    }
    return 0;
}

function isObjectChainVisible(obj) {
    let cur = obj;
    while (cur) {
        if (cur.visible === false) return false;
        cur = cur.parent;
    }
    return true;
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

function resolveHouseCollisions(pos, r, isGarden, roomName) {
    const boxes = isGarden ? GARDEN_EXTERIOR_BOXES : INTERIOR_WALL_BOXES;
    const activeRoom = roomName || gameState;
    const roomExtraBoxes = isGarden ? null
        : (activeRoom === 'CASINO_ROOM' ? CASINO_WALL_BOXES
        : (activeRoom === 'EXTRA_ROOM_1' ? EXTRA_ROOM_1_BOXES
        : (activeRoom === 'EXTRA_ROOM_2' ? EXTRA_ROOM_2_BOXES : null)));

    for (let iter = 0; iter < 2; iter++) {
        for (let i = 0; i < boxes.length; i++) {
            resolveCircleAABB(pos, r, boxes[i]);
        }
        if (!isGarden && activeRoom !== 'EXTRA_ROOM_2') {
            for (let i = 0; i < BASEMENT_WALL_BOXES.length; i++) {
                resolveCircleAABB(pos, r, BASEMENT_WALL_BOXES[i]);
            }
        }
        if (roomExtraBoxes) {
            for (let i = 0; i < roomExtraBoxes.length; i++) {
                resolveCircleAABB(pos, r, roomExtraBoxes[i]);
            }
        }
        if (isGarden && window.gardenObstacleBoxes) {
            for (let i = 0; i < window.gardenObstacleBoxes.length; i++) {
                resolveCircleAABB(pos, r, window.gardenObstacleBoxes[i]);
            }
        }
        for (const key in houseDoors) {
            if (isGarden && key !== 'OUTER') continue;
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
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.1 * masterVolume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    osc.start(); osc.stop(audioCtx.currentTime + 0.05);
}

function playDoorSound(isOpening) {
    if (!soundEnabled || !audioCtx || audioCtx.state === 'suspended') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination); osc.type = 'sine';
    osc.frequency.setValueAtTime(isOpening ? 140 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(isOpening ? 95 : 70, now + 0.22);
    gain.gain.setValueAtTime(0.12 * masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.start(now); osc.stop(now + 0.24);
}

function playBreakerSound(powerOn) {
    if (!soundEnabled || !audioCtx || audioCtx.state === 'suspended') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(powerOn ? 90 : 160, now);
    osc.frequency.exponentialRampToValueAtTime(powerOn ? 220 : 45, now + 0.18);
    gain.gain.setValueAtTime(0.18 * masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
    osc.start(now); osc.stop(now + 0.20);
}

function playFlashlightSound() {
    if (!soundEnabled || !audioCtx || audioCtx.state === 'suspended') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination); osc.type = 'square';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(450, now + 0.04);
    gain.gain.setValueAtTime(0.08 * masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.start(now); osc.stop(now + 0.045);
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

function syncRoomLights() {
    for (const key in roomLights) {
        const list = roomLights[key];
        const vis = !!(roomGroups[key] && roomGroups[key].visible);
        const on = housePowerOn && vis;
        for (let i = 0; i < list.length; i++) {
            const entry = list[i];
            if (entry.light) entry.light.intensity = on ? entry.baseIntensity : 0;
            if (entry.emissiveMat) entry.emissiveMat.emissiveIntensity = on ? entry.baseEmissive : 0;
        }
    }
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
    syncRoomLights();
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

function placeEyeInHorrorWheel() {
    if (isHorrorWheelEyePlaced) return;
    if (!window.livingRoom || !window.livingRoom.isHoldingEye()) {
        showScreenMessage("Çalışmıyor");
        return;
    }
    window.livingRoom.consumeEye();
    isHorrorWheelEyePlaced = true;
    if (eyeGroup) eyeGroup.visible = true;
    if (window.horrorSocketHole) window.horrorSocketHole.visible = false;
    if (window.horrorEyeSocketHitbox) {
        const idx = objects.indexOf(window.horrorEyeSocketHitbox);
        if (idx !== -1) objects.splice(idx, 1);
    }
    playDoorSound(true);
    playTickSound();
    showScreenMessage("GÖZ YERLEŞTİRİLDİ! KORKU ÇARKI ARTIK ÇALIŞIYOR!");
}

function drawPalette() {
    for (let y = 0; y < 2; y++) {
        for (let x = 0; x < 8; x++) {
            let idx = y * 8 + x;
            drawCtx.fillStyle = paletteColors[idx];
            drawCtx.fillRect(x * 64, y * 64, 64, 64);
            drawCtx.strokeStyle = '#222';
            drawCtx.lineWidth = 2;
            drawCtx.strokeRect(x * 64, y * 64, 64, 64);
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
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.min(20, Math.floor(dist / 4)));
    for (let i = 0; i <= steps; i++) {
        const t = steps === 0 ? 0 : i / steps;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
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
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
}

function updateCrosshair() {
    const ch = document.getElementById('crosshair');
    if (gameState === 'CHILL_ROOM') {
        ch.style.backgroundImage = "url('code/hello.png')";
        ch.style.backgroundColor = 'transparent';
        ch.style.width = '30px';
        ch.style.height = '30px';
        ch.style.borderRadius = '0';
        ch.style.boxShadow = 'none';
    } else {
        ch.style.backgroundImage = 'none';
        ch.style.backgroundColor = 'rgba(255,200,100,0.8)';
        ch.style.width = '6px';
        ch.style.height = '6px';
        ch.style.borderRadius = '50%';
        ch.style.boxShadow = '0 0 8px rgba(255,200,100,0.5)';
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

function setDoorVisible(doorId, vis) {
    const d = houseDoors[doorId];
    if (!d) return;
    if (d.frameGroup) d.frameGroup.visible = vis;
    if (d.pivot) d.pivot.visible = vis;
}

function updateRoomVisibility() {
    const outerOpen    = !!(houseDoors.OUTER && houseDoors.OUTER.progress > 0.015);
    const secretOpen   = !!(houseDoors.SECRET && houseDoors.SECRET.progress > 0.015);
    const casinoOpen   = !!(houseDoors.CASINO && houseDoors.CASINO.progress > 0.015);
    const chillOpen    = !!(houseDoors.CHILL && houseDoors.CHILL.progress > 0.015);
    const atlasOpen    = !!(houseDoors.ATLAS && houseDoors.ATLAS.progress > 0.015);
    const toiletOpen   = !!(houseDoors.TOILET && houseDoors.TOILET.progress > 0.015);
    const basementOpen = !!(houseDoors.BASEMENT && (houseDoors.BASEMENT.isOpen || houseDoors.BASEMENT.progress > 0.005));
    const extra1Open   = !!(houseDoors.EXTRA1 && (houseDoors.EXTRA1.isOpen || houseDoors.EXTRA1.progress > 0.005));
    const extra2Open   = !!(houseDoors.EXTRA2 && (houseDoors.EXTRA2.isOpen || houseDoors.EXTRA2.progress > 0.005));

    const pPos = controls.getObject().position;
    const peekingAtlasWindow = (gameState === 'GARDEN' && pPos.x < -8.8 && pPos.z < -4.0 && pPos.z > -15.0);

    // Doğu koridor kanadı: oda içindeyken diğer odalar tamamen gizlenir, koridorda arkaya bakınca kapılar & Chill/Korku görünür
    const inEastRoom = (gameState === 'EXTRA_ROOM_1') || (gameState === 'EXTRA_ROOM_2') || (gameState === 'BASEMENT');
    const inEastCorridor = (gameState === 'CORRIDOR' && pPos.x > 2.6 && pPos.z >= 6.0);

    const corridorReachable = (gameState === 'CORRIDOR') ||
        (gameState === 'GARDEN' && outerOpen) ||
        (gameState === 'SECRET_ROOM' && secretOpen) ||
        (gameState === 'CASINO_ROOM' && casinoOpen) ||
        (gameState === 'CHILL_ROOM' && chillOpen) ||
        (gameState === 'ATLAS_ROOM' && atlasOpen) ||
        (gameState === 'TOILET_ROOM' && toiletOpen) ||
        (gameState === 'EXTRA_ROOM_1' && extra1Open) ||
        (gameState === 'EXTRA_ROOM_2' && extra2Open) ||
        (gameState === 'BASEMENT' && basementOpen);

    if (roomGroups.CORRIDOR) roomGroups.CORRIDOR.visible = corridorReachable;
    if (roomGroups.SECRET_ROOM) roomGroups.SECRET_ROOM.visible = !inEastRoom && ((gameState === 'SECRET_ROOM') || (corridorReachable && secretOpen));
    if (roomGroups.CASINO_ROOM) roomGroups.CASINO_ROOM.visible = !inEastRoom && !inEastCorridor && ((gameState === 'CASINO_ROOM') || (corridorReachable && casinoOpen));
    if (roomGroups.CHILL_ROOM) roomGroups.CHILL_ROOM.visible = !inEastRoom && ((gameState === 'CHILL_ROOM') || (corridorReachable && chillOpen));
    if (roomGroups.ATLAS_ROOM) roomGroups.ATLAS_ROOM.visible = !inEastRoom && !inEastCorridor && ((gameState === 'ATLAS_ROOM') || (corridorReachable && atlasOpen) || peekingAtlasWindow);
    if (roomGroups.TOILET_ROOM) roomGroups.TOILET_ROOM.visible = !inEastRoom && !inEastCorridor && ((gameState === 'TOILET_ROOM') || (corridorReachable && toiletOpen));

    const canSeeEastRooms = inEastRoom || inEastCorridor || (gameState === 'CORRIDOR' && pPos.z > 4.5);
    if (roomGroups.EXTRA_ROOM_1) roomGroups.EXTRA_ROOM_1.visible = (gameState === 'EXTRA_ROOM_1') || (canSeeEastRooms && corridorReachable && extra1Open);
    if (roomGroups.EXTRA_ROOM_2) roomGroups.EXTRA_ROOM_2.visible = (gameState === 'EXTRA_ROOM_2') || (canSeeEastRooms && corridorReachable && extra2Open);
    if (roomGroups.BASEMENT) roomGroups.BASEMENT.visible = (gameState === 'BASEMENT') || (canSeeEastRooms && corridorReachable && basementOpen);

    const canSeeGardenThroughFrontDoor = !inEastRoom && !inEastCorridor && (gameState === 'CORRIDOR' && outerOpen && pPos.z < 5.0 && pPos.x < 3.0);
    if (roomGroups.GARDEN_MAIN) {
        roomGroups.GARDEN_MAIN.visible = (gameState === 'GARDEN') || canSeeGardenThroughFrontDoor;
    }
    if (roomGroups.GARDEN_WINDOW) {
        roomGroups.GARDEN_WINDOW.visible = (gameState === 'GARDEN') || canSeeGardenThroughFrontDoor || !!(roomGroups.ATLAS_ROOM && roomGroups.ATLAS_ROOM.visible);
    }

    const insideHouse = (gameState !== 'GARDEN');
    const corridorDoorsVis = insideHouse ? corridorReachable : outerOpen;
    setDoorVisible('TOILET', corridorDoorsVis || gameState === 'TOILET_ROOM');
    setDoorVisible('CHILL', corridorDoorsVis || gameState === 'CHILL_ROOM');
    setDoorVisible('SECRET', insideHouse || outerOpen);
    setDoorVisible('CASINO', insideHouse || outerOpen);
    setDoorVisible('ATLAS', insideHouse || outerOpen);
    setDoorVisible('EXTRA1', insideHouse && (canSeeEastRooms || gameState === 'CORRIDOR'));
    setDoorVisible('EXTRA2', insideHouse && (canSeeEastRooms || gameState === 'CORRIDOR'));
    setDoorVisible('BASEMENT', insideHouse && (canSeeEastRooms || gameState === 'CORRIDOR'));

    for (let i = 0; i < interiorHiddenGardenMeshes.length; i++) {
        interiorHiddenGardenMeshes[i].visible = (gameState === 'GARDEN');
    }

    if (foxGroup) {
        if (foxCurrentRoom === 'GARDEN') {
            foxGroup.visible = !!(roomGroups.GARDEN_MAIN && roomGroups.GARDEN_MAIN.visible);
        } else {
            foxGroup.visible = !!(roomGroups[foxCurrentRoom] && roomGroups[foxCurrentRoom].visible);
        }
    }

    syncRoomLights();
}

function onMouseDown(e) {
    if (!controls.isLocked) return;
    if (gameState === 'EXTRA_ROOM_2' && window.livingRoom && e.button === 0) {
        const tType = interactTarget && (interactTarget.userData.type || (interactTarget.parent && interactTarget.parent.userData.type));
        if (tType !== 'TOGGLE_DOOR' && window.livingRoom.onMouseDown(e)) return;
    }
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
        } else if (type === 'HORROR_EYE_SOCKET') {
            placeEyeInHorrorWheel();
        } else if (type === 'ROBOT_ACTION_BTN') {
            playTickSound();
            window.playRobotAction(interactTarget.userData.actionKey);
        } else if (type === 'TOGGLE_COMMERCIAL_FRIDGE') {
            playTickSound();
            if (window.commercialFridgeAction) window.commercialFridgeAction.stop().reset().play();
        } else if (type && type.startsWith('WHEEL')) {
            if (type === 'WHEEL_HORROR' && !isHorrorWheelEyePlaced) {
                if (window.livingRoom && window.livingRoom.isHoldingEye()) placeEyeInHorrorWheel();
                else showScreenMessage("Çalışmıyor");
            } else {
                isDraggingWheel = true; winningGame = null; activeWheelType = type;
            }
        } else if (type === 'BJ_DECK') {
            if (window.bjPhysicalDeckClick) window.bjPhysicalDeckClick();
        } else if (type === 'BJ_PLAYER_HAND') {
            if (window.bjPhysicalStandClick) window.bjPhysicalStandClick();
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
                if (ticks > 15) {
                    clearInterval(rollInterval);
                    isRollingDice = false;
                    luckyBonus = (v1 + v2) * 2;
                    showScreenMessage(`ŞANSIN %${luckyBonus} ARTTI!`);
                }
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
    if (window.livingRoom) window.livingRoom.onMouseUp();
}

function calculateWinningGame(type) {
    if (type === 'HORROR') {
        const pool = (typeof gameList !== 'undefined' && gameList.length > 0) ? gameList : allGames;
        let validList = pool.filter(g => g.type !== 'error');
        if (validList.length === 0) validList = allGames;

        let index = Math.floor(Math.random() * validList.length);
        if (luckyBonus > 0) {
            if (Math.random() * 100 < luckyBonus) {
                const favIndices = [];
                validList.forEach((g, i) => { if (favoriteGames.includes(g.name)) favIndices.push(i); });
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
            chillScreenCtx.textAlign = "center"; chillScreenCtx.textBaseline = "middle";
            chillScreenCtx.fillText(chillWonGame.name, 512, 446);
            chillScreenTex.needsUpdate = true;
        };
        img.onerror = () => {
            chillScreenCtx.fillStyle = '#ffb3c6'; chillScreenCtx.fillRect(0, 0, 1024, 512);
            chillScreenCtx.fillStyle = '#000'; chillScreenCtx.font = "bold 60px 'Special Elite', cursive";
            chillScreenCtx.textAlign = "center"; chillScreenCtx.textBaseline = "middle";
            chillScreenCtx.fillText(chillWonGame.name, 512, 256);
            chillScreenTex.needsUpdate = true;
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
            textScreenCtx.font = "bold 100px 'Courier New', monospace";
            textScreenCtx.fillStyle = Math.random() > 0.2 ? '#ff2222' : '#ffffff';
            textScreenCtx.fillText(["SPINNING...", "SEARCHING...", "ANALYZING..."][Math.floor(Math.random() * 3)], 512, 256);
        } else {
            textScreenCtx.font = "bold 100px 'Courier New', monospace";
            textScreenCtx.fillStyle = '#ff2222';
            textScreenCtx.fillText(isHorrorWheelEyePlaced ? "SPIN THE WHEEL" : "ÇALIŞMIYOR", 512, 256);
        }

        imageScreenCtx.fillStyle = '#0a0000'; imageScreenCtx.fillRect(0, 0, 1024, 512);
        if (winningGame && cachedGameImage.complete) {
            imageScreenCtx.drawImage(cachedGameImage, 0, 0, 1024, 512);
        } else {
            imageScreenCtx.font = "bold 80px 'Courier New', monospace";
            imageScreenCtx.fillStyle = '#ff2222';
            imageScreenCtx.textAlign = "center";
            imageScreenCtx.fillText(["NO SIGNAL", "SYSTEM ERROR", "AWAITING..."][Math.floor(Math.random() * 3)], 512, 256);
        }
        textScreenTex.needsUpdate = true;
        imageScreenTex.needsUpdate = true;
    }
}

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060913);
    scene.fog = new THREE.FogExp2(0x060913, 0.032);
    camera = new THREE.PerspectiveCamera(userFov, window.innerWidth / window.innerHeight, 0.1, 1000);
    scene.add(new THREE.AmbientLight(0x3a3228, 1.0));
    const mainLight = new THREE.PointLight(0xf0b050, 1.3, 20);
    mainLight.position.set(0, 4.0, 0);
    scene.add(mainLight);
    housePoweredLights.push({ light: mainLight, baseIntensity: 1.3 });

    flashlightSpot = new THREE.SpotLight(0xfff4d6, 0, 28, Math.PI / 5.2, 0.45, 1.1);
    flashlightSpot.position.set(0.18, -0.15, -0.05);
    const flashTarget = new THREE.Object3D();
    flashTarget.position.set(0, -0.1, -10);
    camera.add(flashlightSpot);
    camera.add(flashTarget);
    flashlightSpot.target = flashTarget;

    if (typeof window.createCharacter === 'function') {
        playerCharacter = window.createCharacter(THREE, { isPlayer: true });
        playerCharacter.scale.setScalar(1.24);
        if (playerCharacter.userData && playerCharacter.userData.headGroup) {
            playerCharacter.userData.headGroup.visible = false;
        }
        scene.add(playerCharacter);
    }

    window.onBeforeMirrorRender = function () {
        if (playerCharacter && playerCharacter.userData && playerCharacter.userData.headGroup) {
            playerCharacter.userData.headGroup.visible = true;
        }
    };

    window.onAfterMirrorRender = function () {
        if (playerCharacter && playerCharacter.userData && playerCharacter.userData.headGroup) {
            playerCharacter.userData.headGroup.visible = false;
        }
    };

    controls = new THREE.PointerLockControls(camera, document.body);
    const blocker = document.getElementById('blocker');

   window.startGameFromTvMenu = function () {
        window.isTvMenuOpen = false;
        window._ignoreUnlockUntil = performance.now() + 600;
        initAudio();
        isFirstStart = false;
        if (blocker) blocker.style.display = 'none';
        try { if (!controls.isLocked) controls.lock(); } catch (e) {}
        if (typeof window.flushGltfWarmup === 'function') window.flushGltfWarmup();
    };

    document.body.addEventListener('click', function () {
        if (window.isTvMenuOpen || activeModal || isTabletOpen || gameState === 'OUTER_DOOR') return;
        if (!controls.isLocked) {
            initAudio();
            if (isFirstStart) {
                isFirstStart = false;
                if (blocker) blocker.style.display = 'none';
            }
            controls.lock();
        }
    });

    controls.addEventListener('lock', function () { blocker.style.display = 'none'; });
    controls.addEventListener('unlock', function () {
        isDraggingWheel = false; isDrawing = false; lastDrawUV = null; isDrawingBlackboard = false; lastBoardUV = null;
        if (window.livingRoom) window.livingRoom.onMouseUp();
        releasePointerAndRestoreCursor();
        if (window.isTvMenuOpen || gameState === 'OUTER_DOOR' || isFirstStart || isTabletOpen) return;
        if (performance.now() < (window._ignoreUnlockUntil || 0)) return;
        if (!activeModal) openModal('escMenuUI');
    });

    window.addEventListener('blur', releasePointerAndRestoreCursor);
    document.addEventListener('visibilitychange', () => { if (document.hidden) releasePointerAndRestoreCursor(); });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) releasePointerAndRestoreCursor(); });
    document.addEventListener('pointerlockerror', releasePointerAndRestoreCursor);

    scene.add(controls.getObject());
    controls.getObject().position.set(0, 2.0, 5);

    document.addEventListener('keydown', e => {
        if (window.isTvMenuOpen) return;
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
            else if (type === 'HORROR_EYE_SOCKET' || (type === 'WHEEL_HORROR' && !isHorrorWheelEyePlaced)) placeEyeInHorrorWheel();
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
            let eu = new THREE.Euler(0, 0, 0, 'YXZ');
            eu.setFromQuaternion(camera.quaternion);
            eu.y -= mx * 0.002 * (userSens - 1);
            eu.x -= my * 0.002 * (userSens - 1);
            eu.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, eu.x));
           camera.quaternion.setFromEuler(eu);

            if (gameState === 'EXTRA_ROOM_2' && window.livingRoom) {
                window.livingRoom.onMouseMove();
            }

            if (isDraggingWheel) {
                if (activeWheelType === 'WHEEL_HORROR' && isHorrorWheelEyePlaced) { horrorVelocity += mx * 0.005; isHorrorSpinning = true; winningGame = null; }
                else if (activeWheelType === 'WHEEL_CHILL') { chillVelocity += mx * 0.005; isChillSpinning = true; chillWonGame = null; }
            }
            if (isDrawing) {
                raycaster.setFromCamera(_centerNDC, camera);
                let ins = raycaster.intersectObjects(chillWalls);
                if (ins.length > 0) {
                    let targetWall = ins[0].object, uv = ins[0].uv, ctx = targetWall.userData.ctx, tex = targetWall.userData.tex;
                    let cW = ctx.canvas.width, cH = ctx.canvas.height, cX = uv.x * cW, cY = (1 - uv.y) * cH;
                    ctx.strokeStyle = currentColor;
                    ctx.lineWidth = Math.max(2, Math.round(cW * (20 / 2048)));
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    if (lastDrawUV && (lastDrawUV.wall === targetWall || lastDrawUV.tex === tex)) ctx.moveTo(lastDrawUV.x, lastDrawUV.y);
                    else ctx.moveTo(cX, cY);
                    ctx.lineTo(cX, cY);
                    ctx.stroke();
                    tex.needsUpdate = true;
                    lastDrawUV = { x: cX, y: cY, wall: targetWall, tex: tex };
                } else {
                    lastDrawUV = null;
                }
            }
            if (isDrawingBlackboard && window.atlasBlackboardMesh) {
                raycaster.setFromCamera(_centerNDC, camera);
                let ins = raycaster.intersectObject(window.atlasBlackboardMesh);
                if (ins.length > 0 && ins[0].distance < 6.5 && ins[0].uv) {
                    const ud = window.atlasBlackboardMesh.userData;
                    if (ud && ud.ctx && ud.tex) {
                        const w = ud.canvas ? ud.canvas.width : ud.ctx.canvas.width;
                        const h = ud.canvas ? ud.canvas.height : ud.ctx.canvas.height;
                        const cX = ins[0].uv.x * w, cY = (1 - ins[0].uv.y) * h;
                        const prevX = lastBoardUV ? lastBoardUV.x : cX;
                        const prevY = lastBoardUV ? lastBoardUV.y : cY;
                        if (blackboardMode === 'erase') eraseChalkStroke(ud.ctx, prevX, prevY, cX, cY);
                        else drawChalkStroke(ud.ctx, prevX, prevY, cX, cY);
                        ud.tex.needsUpdate = true;
                        lastBoardUV = { x: cX, y: cY };
                    }
                } else {
                    lastBoardUV = null;
                }
            }
        }
    });

    document.getElementById('inpSens').value = userSens;
    document.getElementById('inpFov').value = userFov;
    document.getElementById('inpVol').value = masterVolume;
    document.getElementById('inpSens').addEventListener('input', e => { userSens = parseFloat(e.target.value); localStorage.setItem('atl_sens', userSens); });
    document.getElementById('inpFov').addEventListener('input', e => { userFov = parseInt(e.target.value); camera.fov = userFov; camera.updateProjectionMatrix(); localStorage.setItem('atl_fov', userFov); });
    document.getElementById('inpVol').addEventListener('input', e => { masterVolume = parseFloat(e.target.value); localStorage.setItem('atl_vol', masterVolume); });

    document.querySelectorAll('.ui-modal input[type="radio"],.ui-modal input[type="checkbox"]').forEach(el => {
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
    if (typeof buildToiletRoom === 'function') buildToiletRoom();
    if (typeof buildLCorridorAndBasement === 'function') buildLCorridorAndBasement();
    if (typeof buildLivingRoom === 'function') buildLivingRoom();
    if (typeof buildGarden === 'function') buildGarden();

    if (roomGroups.GARDEN_MAIN) {
        const _b = new THREE.Box3();
        roomGroups.GARDEN_MAIN.updateMatrixWorld(true);
        roomGroups.GARDEN_MAIN.traverse(obj => {
            if (!obj.isMesh) return;
            _b.setFromObject(obj);
            const cx = (_b.min.x + _b.max.x) * 0.5;
            const cz = (_b.min.z + _b.max.z) * 0.5;
            const sz = _b.max.z - _b.min.z;
            if (Math.abs(cz - 18.38) < 0.15 && sz < 0.3 && Math.abs(cx) < 6.4) {
                interiorHiddenGardenMeshes.push(obj);
            }
        });
    }

    initFox();
    updateInventoryUI();
    applyFilters();
    updateRoomVisibility();

    window.dvdX = 50; window.dvdY = 50; window.dvdVx = 1.5; window.dvdVy = 1.0; window.dvdColor = '#ff2222';
    raycaster = new THREE.Raycaster();
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('contextmenu', e => { if (controls.isLocked) e.preventDefault(); });

    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('gameCanvas').appendChild(renderer.domElement);
    _interactTextEl = document.getElementById('interactText');

    // Sabit duvar/zemin/tavan matrislerini dondur (her kare yeniden hesaplama maliyetini kaldır)
   freezeStaticMatrices();
    prewarmScene();
    if (typeof window.flushGltfWarmup === 'function') window.flushGltfWarmup();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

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

    if (housePowerOn && isDiscoMode && secretRoomLight) {
        const hue = (time * 0.001) % 1;
        secretRoomLight.color.setHSL(hue, 1, 0.5);
        secretRoomLight.intensity = 2.5;
    }

    playerCrouch += ((isCrouching ? 1 : 0) - playerCrouch) * Math.min(1.0, 12.0 * delta);
    const currentCamOffset = THREE.MathUtils.lerp(2.0, 1.58, playerCrouch);
    let playerMoveSpeed = 0;
    let playerGrounded = true;

    if (controls.isLocked === true) {
        velocity.x -= velocity.x * 10.0 * delta;
        velocity.z -= velocity.z * 10.0 * delta;
        velocity.y -= 40.0 * delta;
        direction.z = Number(moveForward) - Number(moveBackward);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize();
        const speedMult = isCrouching ? 20.0 : 50.0;
        if (moveForward || moveBackward) velocity.z -= direction.z * speedMult * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * speedMult * delta;
        controls.moveRight(-velocity.x * delta);
        controls.moveForward(-velocity.z * delta);
        controls.getObject().position.y += (velocity.y * delta);

        let pos = controls.getObject().position, camOffset = currentCamOffset;
        const isInGarden = (gameState === 'GARDEN');
        let groundY = getFloorHeightAt(pos.x, pos.z, gameState);

        if (!isInGarden) {
            let dSecretWheel = Math.hypot(pos.x - (-8.7), pos.z);
            if (dSecretWheel < 2.4 && dSecretWheel > 0.001) {
                if (pos.y - camOffset >= 1.1) groundY = 1.2;
                else {
                    let push = 2.4 - dSecretWheel;
                    pos.x += ((pos.x - (-8.7)) / dSecretWheel) * push;
                    pos.z += (pos.z / dSecretWheel) * push;
                }
            }
            let inDiceX = pos.x > -5.0 && pos.x < -3.4, inDiceZ = pos.z > -5.3 && pos.z < -3.7;
            if (inDiceX && inDiceZ) {
                if (pos.y - camOffset >= 0.7) groundY = 0.8;
                else {
                    let dx1 = pos.x - (-5.0), dx2 = -3.4 - pos.x, dz1 = pos.z - (-5.3), dz2 = -3.7 - pos.z;
                    let min = Math.min(dx1, dx2, dz1, dz2);
                    if (min === dx1) pos.x -= dx1;
                    else if (min === dx2) pos.x += dx2;
                    else if (min === dz1) pos.z -= dz1;
                    else pos.z += dz2;
                }
            }
            let dBj = Math.hypot(pos.x - 9.7, pos.z);
            if (dBj < 1.85 && dBj > 0.001) {
                if (pos.y - camOffset >= 0.7) groundY = 0.8;
                else {
                    let push = 1.85 - dBj;
                    pos.x += ((pos.x - 9.7) / dBj) * push;
                    pos.z += (pos.z / dBj) * push;
                }
            }
            let dChillWheel = Math.hypot(pos.x, pos.z - 16.0);
            if (dChillWheel < 2.4 && dChillWheel > 0.001) {
                if (pos.y - camOffset >= 1.1) groundY = 1.2;
                else {
                    let push = 2.4 - dChillWheel;
                    pos.x += (pos.x / dChillWheel) * push;
                    pos.z += ((pos.z - 16.0) / dChillWheel) * push;
                }
            }
            if (pos.x < -4.5 && pos.x > -6.1 && pos.z > 10.8 && pos.z < 20.4) pos.x = -4.5;
        }

        resolveHouseCollisions(pos, 0.42, isInGarden, gameState);
        groundY = Math.max(groundY, getFloorHeightAt(pos.x, pos.z, gameState));
        playerLastGroundY = groundY;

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
            const detectedRoom = getRoomAtPosition(pos.x, pos.z, gameState);
            if (detectedRoom !== gameState) {
                gameState = detectedRoom;
                updateCrosshair();
            }
        }

        const fogTargets = {
            CORRIDOR: 0.032, SECRET_ROOM: 0.025, CASINO_ROOM: 0.022,
            ATLAS_ROOM: 0.015, TOILET_ROOM: 0.016, CHILL_ROOM: 0.012,
            EXTRA_ROOM_1: 0.022, EXTRA_ROOM_2: 0.014,
            BASEMENT: 0.022, GARDEN: 0.014
        };
        const targetFog = housePowerOn ? (fogTargets[gameState] || 0.025) : Math.max(0.038, fogTargets[gameState] || 0.025);
        scene.fog.density += (targetFog - scene.fog.density) * Math.min(1.0, 4.0 * delta);

        let targetCamY = groundY + camOffset;
        let isGrounded = (pos.y - targetCamY) <= 0.05;
        let spd = Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z);
        playerMoveSpeed = spd * 0.72;
        playerGrounded = isGrounded;

        if (isGrounded && velocity.y <= 0) {
            velocity.y = 0;
            if (spd > 0.5) {
                headBobTimer += delta * (isCrouching ? 8 : 12);
                let targetBob = Math.sin(headBobTimer) * (isCrouching ? 0.04 : 0.08);
                currentBob += (targetBob - currentBob) * delta * 10;
            } else {
                currentBob += (0 - currentBob) * delta * 10;
                headBobTimer = 0;
            }
            pos.y = targetCamY + currentBob;
            if (!isCrouching) canJump = true;
        } else if (isCrouching && pos.y > targetCamY && velocity.y === 0) {
            pos.y -= 5 * delta;
            if (pos.y < targetCamY) pos.y = targetCamY;
        }

        if (foxGroup) {
            const playerPos = controls.getObject().position;
            foxCurrentRoom = getRoomAtPosition(foxGroup.position.x, foxGroup.position.z, foxCurrentRoom);
            const playerRoom = gameState;
            let targetX = playerPos.x, targetZ = playerPos.z, stopDist = 2.0;

            if (foxCurrentRoom !== playerRoom && playerRoom !== 'OUTER_DOOR') {
                const step = getNextRoomStep(foxCurrentRoom, playerRoom);
                if (step) {
                    const door = houseDoors[step.doorId];
                    if (door && door.isOpen) {
                        targetX = step.toX; targetZ = step.toZ; stopDist = 0.25;
                    } else {
                        targetX = step.fromX; targetZ = step.fromZ; stopDist = 0.5;
                    }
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
                resolveHouseCollisions(foxGroup.position, 0.35, foxCurrentRoom === 'GARDEN', foxCurrentRoom);
                if (foxWalkAction && foxWalkAction.paused) foxWalkAction.paused = false;
            } else {
                if (foxWalkAction && !foxWalkAction.paused) foxWalkAction.paused = true;
                if (foxCurrentRoom === playerRoom) {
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
            const targetFoxY = getFloorHeightAt(foxGroup.position.x, foxGroup.position.z, foxCurrentRoom);
            foxGroup.position.y += (targetFoxY - foxGroup.position.y) * Math.min(1.0, 12.0 * delta);
        }

        raycaster.setFromCamera(_centerNDC, camera);
        _rayObjectsBuf.length = 0;
        for (let i = 0; i < objects.length; i++) {
            if (isObjectChainVisible(objects[i])) _rayObjectsBuf.push(objects[i]);
        }
        _rayOccludersBuf.length = 0;
        for (let i = 0; i < wallOccluders.length; i++) {
            if (isObjectChainVisible(wallOccluders[i])) _rayOccludersBuf.push(wallOccluders[i]);
        }
        const intersects = raycaster.intersectObjects(_rayObjectsBuf);
        const wallHits = raycaster.intersectObjects(_rayOccludersBuf);
        const interactText = _interactTextEl || (_interactTextEl = document.getElementById('interactText'));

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
           } else if (targetType === 'TOGGLE_DOOR') {
                interactText.style.display = 'none';
            } else if (targetType === 'TOGGLE_BREAKER') {
                interactText.style.display = 'block';
                interactText.innerText = housePowerOn ? '[ E / Tıkla: Şalteri İndir ]' : '[ E / Tıkla: Şalteri Aç ]';
            } else if (targetType === 'HORROR_EYE_SOCKET') {
                interactText.style.display = 'block';
                interactText.innerText = (window.livingRoom && window.livingRoom.isHoldingEye()) ? '[ Gözü Yerleştir ]' : 'Çalışmıyor';
            } else if (targetType === 'WHEEL_HORROR' && !isHorrorWheelEyePlaced) {
                interactText.style.display = 'block';
                interactText.innerText = (window.livingRoom && window.livingRoom.isHoldingEye()) ? '[ Gözü Yerleştir ]' : 'Çalışmıyor';
            } else if (targetType === 'ROLL_3D_DICE') {
                interactText.style.display = 'block';
                interactText.innerText = hasWonBlackjack ? '[ Zarları At ]' : '[ Önce Blackjack Kazan ]';
            } else if (targetType === 'TOGGLE_COMMERCIAL_FRIDGE') {
                interactText.style.display = 'block';
                interactText.innerText = '[ Dolabı Aç ]';
            } else if (targetType === 'BJ_DECK' || targetType === 'BJ_PLAYER_HAND') {
                const txt = window.getBjInteractText ? window.getBjInteractText(targetType) : '';
                if (txt) {
                    interactText.style.display = 'block';
                    interactText.innerText = txt;
                } else {
                    interactText.style.display = 'none';
                }
            } else {
                interactText.style.display = 'none';
            }
        } else {
            interactTarget = null;
            interactText.style.display = 'none';
            if (!isDrawing && !isDrawingBlackboard) isDraggingWheel = false;
        }
    }

    if (playerCharacter) {
        const pPos = controls.getObject().position;
        const feetY = Math.max(playerLastGroundY, pPos.y - currentCamOffset - currentBob);
        _playerCamEuler.setFromQuaternion(camera.quaternion);
        const forwardX = -Math.sin(_playerCamEuler.y);
        const forwardZ = -Math.cos(_playerCamEuler.y);
        const backOffset = 0.14 + 0.24 * playerCrouch;

        playerCharacter.position.set(
            pPos.x - forwardX * backOffset,
            feetY,
            pPos.z - forwardZ * backOffset
        );
        playerCharacter.rotation.y = _playerCamEuler.y + Math.PI;

        if (playerCharacter.userData && typeof playerCharacter.userData.update === 'function') {
            playerCharacter.userData.update(delta, {
                isMoving: playerMoveSpeed > 0.25,
                moveSpeed: playerMoveSpeed,
                isGrounded: playerGrounded,
                crouch: playerCrouch,
                headPitch: _playerCamEuler.x
            });
        }
    }

    prevTime = time;
    updateRoomVisibility();

    const secretVisible = !!(roomGroups.SECRET_ROOM && roomGroups.SECRET_ROOM.visible);
    const chillVisible = !!(roomGroups.CHILL_ROOM && roomGroups.CHILL_ROOM.visible);

    if (robotButtonsGroup && secretVisible) robotButtonsGroup.lookAt(camera.position);

    let targetWheel = activeWheelType === 'WHEEL_CHILL' ? chillWheelMesh : wheelMesh;
    const canSpinTarget = (activeWheelType === 'WHEEL_CHILL') || isHorrorWheelEyePlaced;
    if (targetWheel && canSpinTarget) {
        if (isDraggingWheel) {
            targetWheel.rotation.y += (activeWheelType === 'WHEEL_CHILL' ? chillVelocity : horrorVelocity);
            if (activeWheelType === 'WHEEL_CHILL') chillVelocity *= 0.85; else horrorVelocity *= 0.85;
        } else {
            const oldRot = targetWheel.rotation.y;
            let currentVel = activeWheelType === 'WHEEL_CHILL' ? chillVelocity : horrorVelocity;
            targetWheel.rotation.y += currentVel;
            currentVel *= 0.992;
            if (activeWheelType === 'WHEEL_CHILL') chillVelocity = currentVel; else horrorVelocity = currentVel;
            let isSpinning = activeWheelType === 'WHEEL_CHILL' ? isChillSpinning : isHorrorSpinning;
            if (isSpinning) {
                let list = activeWheelType === 'WHEEL_CHILL' ? chillGames : allGames;
                const slice = (2 * Math.PI) / list.length;
                if (Math.floor(oldRot / slice) !== Math.floor(targetWheel.rotation.y / slice)) playTickSound();
            }
            if (isSpinning && Math.abs(currentVel) < 0.0005) {
                if (activeWheelType === 'WHEEL_CHILL') {
                    chillVelocity = 0; isChillSpinning = false; calculateWinningGame('CHILL');
                } else {
                    horrorVelocity = 0; isHorrorSpinning = false; calculateWinningGame('HORROR');
                }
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

    if (window.updatePhysicalBlackjack) {
        window.updatePhysicalBlackjack(delta);
    }

    const cameraWorldPos = _cameraWorldPos;
    camera.getWorldPosition(cameraWorldPos);

    if (time > smileyNextJitterTime) {
        smileyJitter.set((Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 2.5);
        smileyNextJitterTime = time + 300 + Math.random() * 1000;
    }
    smileyTarget.lerp(_eyeDesiredTarget.copy(cameraWorldPos).add(smileyJitter), 0.12);
    if (smileyGroup && chillVisible) smileyGroup.lookAt(smileyTarget);

    const isHorrorWheelActive = (activeWheelType === 'WHEEL_HORROR') &&
        (isHorrorSpinning || isDraggingWheel || Math.abs(horrorVelocity) > 0.0005);

    eyeSeizureIntensity = isHorrorWheelActive
        ? Math.min(1.0, eyeSeizureIntensity + delta * 3.5)
        : Math.max(0.0, eyeSeizureIntensity - delta * 1.4);

    if (eyeGroup && secretVisible && isHorrorWheelEyePlaced) {
        eyeGroup.getWorldPosition(_eyeWorldPos);

        if (eyeSeizureIntensity > 0.08) {
            if (time > eyeNextSaccadeTime) {
                if (Math.random() < 0.28) {
                    eyeSaccadeOffset.copy(cameraWorldPos).sub(_eyeWorldPos);
                } else {
                    eyeSaccadeOffset.set(
                        (Math.random() - 0.5) * 6.5,
                        -0.2 + Math.random() * 4.5,
                        (Math.random() - 0.5) * 6.5
                    );
                }
                eyeNextSaccadeTime = time + 120 + Math.random() * 200;
            }
            _eyeDesiredTarget.copy(_eyeWorldPos).add(eyeSaccadeOffset);
            eyeTarget.lerp(_eyeDesiredTarget, 0.26);
        } else {
            if (time > nextJitterTime) {
                if (Math.random() < 0.78) {
                    eyeJitter.set((Math.random() - 0.5) * 0.18, (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.18);
                } else {
                    eyeJitter.set((Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 2.2);
                }
                nextJitterTime = time + 400 + Math.random() * 1400;
            }
            _eyeDesiredTarget.copy(cameraWorldPos).add(eyeJitter);
            eyeTarget.lerp(_eyeDesiredTarget, 0.35);
        }

        eyeGroup.lookAt(eyeTarget);

        if (eyeBallGroup) {
            if (eyeSeizureIntensity > 0.01) {
                const s = time * 0.015, amp = eyeSeizureIntensity;
                eyeBallGroup.rotation.set(
                    (Math.sin(s * 1.3) * 0.22 + Math.cos(s * 3.1) * 0.11) * amp,
                    (Math.cos(s * 1.7) * 0.25 + Math.sin(s * 3.5) * 0.11) * amp,
                    (Math.sin(s * 2.1) * 0.45 + Math.cos(s * 4.3) * 0.15) * amp
                );
                eyeBallGroup.position.set(
                    Math.sin(s * 5.7) * 0.012 * amp,
                    Math.cos(s * 6.3) * 0.012 * amp,
                    Math.sin(s * 4.9) * 0.008 * amp
                );
            } else {
                eyeBallGroup.rotation.set(Math.sin(time * 0.023) * 0.004, Math.cos(time * 0.029) * 0.004, 0);
                eyeBallGroup.position.set(0, 0, 0);
            }
        }

        if (eyePupilMesh) {
            if (eyeSeizureIntensity > 0.08) {
                if (time > eyeNextPupilTime) {
                    eyePupilTarget = Math.random() > 0.45 ? (1.16 + Math.random() * 0.24) : (0.45 + Math.random() * 0.18);
                    eyeNextPupilTime = time + 140 + Math.random() * 220;
                }
                const nextScale = THREE.MathUtils.lerp(eyePupilMesh.scale.x, eyePupilTarget, 0.22);
                eyePupilMesh.scale.set(nextScale, nextScale, 1);
            } else {
                const idlePupil = 0.86 + Math.sin(time * 0.0025) * 0.07;
                const nextScale = THREE.MathUtils.lerp(eyePupilMesh.scale.x, idlePupil, 0.1);
                eyePupilMesh.scale.set(nextScale, nextScale, 1);
            }
        }

        if (eyeScleraMat) {
            eyeScleraMat.color.setRGB(1.0, 1.0 - eyeSeizureIntensity * 0.28, 1.0 - eyeSeizureIntensity * 0.30);
        }

        if (eyeBlinkUniforms) {
            if (eyeBlinkState === 0 && time > eyeNextBlinkTime) {
                eyeBlinkState = 1;
                eyeBlinkProgress = 0;
            } else if (eyeBlinkState === 1) {
                eyeBlinkProgress += delta * 14.0;
                if (eyeBlinkProgress >= 1.0) {
                    eyeBlinkProgress = 1.0;
                    eyeBlinkState = 2;
                }
            } else if (eyeBlinkState === 2) {
                eyeBlinkProgress -= delta * 9.5;
                if (eyeBlinkProgress <= 0.0) {
                    eyeBlinkProgress = 0.0;
                    eyeBlinkState = 0;
                    eyeNextBlinkTime = time + (eyeSeizureIntensity > 0.15
                        ? (450 + Math.random() * 900)
                        : (Math.random() < 0.18 ? 140 : (2200 + Math.random() * 3500)));
                }
            }

            eyeBlinkUniforms.uBlink.value = eyeBlinkProgress * eyeBlinkProgress * (3 - 2 * eyeBlinkProgress);
            eyeBlinkUniforms.uLightScale.value = housePowerOn ? 1.0 : 0.18;
            eyeBlinkUniforms.uSeizure.value = eyeSeizureIntensity;
        }
    }

    if (secretVisible) updateScreen(time);
    if (chillVisible) chillScreens.forEach(mat => mat.color.setHex(0xffffff));
    if (window.livingRoom) window.livingRoom.update(delta);

    renderer.render(scene, camera);
}

function freezeStaticMatrices() {
    for (let i = 0; i < wallOccluders.length; i++) {
        const m = wallOccluders[i];
        if (!m || (m.userData && m.userData.type === 'TOGGLE_DOOR')) continue;
        m.updateMatrix();
        m.matrixAutoUpdate = false;
    }
}

function prewarmScene() {
    if (!renderer || !scene || !camera) return;
    const savedVis = {};
    for (const key in roomGroups) {
        if (roomGroups[key]) {
            savedVis[key] = roomGroups[key].visible;
            roomGroups[key].visible = true;
        }
    }
    const savedDoorVis = {};
    for (const dId in houseDoors) {
        const d = houseDoors[dId];
        savedDoorVis[dId] = {
            f: d.frameGroup ? d.frameGroup.visible : true,
            p: d.pivot ? d.pivot.visible : true
        };
        setDoorVisible(dId, true);
    }

    // Tüm GLSL shader programlarını ve benzersiz dokuları tek seferde GPU'ya ısıt
    try {
        renderer.compile(scene, camera);
    } catch (e) {}

    if (typeof renderer.initTexture === 'function') {
        const warmed = new Set();
        scene.traverse(obj => {
            if (!obj.isMesh || !obj.material) return;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (let i = 0; i < mats.length; i++) {
                const m = mats[i];
                if (!m) continue;
                const texKeys = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'emissiveMap'];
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

    // Başlangıç ekranı altındayken 1 gizli ısıtma karesi çiz (Atlas aynası/Reflector dahil her şey hazır olur)
    const pObj = controls.getObject();
    const savedPosX = pObj.position.x, savedPosY = pObj.position.y, savedPosZ = pObj.position.z;
    const savedQuat = camera.quaternion.clone();
    try {
        renderer.render(scene, camera);
        // Atlas gardırop aynasını da mesafe sınırı içinde 1 kez ısıt
        pObj.position.set(-5.0, 1.8, -10.5);
        camera.lookAt(-3.1, 1.68, -11.0);
        renderer.render(scene, camera);
    } catch (e) {}
    pObj.position.set(savedPosX, savedPosY, savedPosZ);
    camera.quaternion.copy(savedQuat);

    for (const key in savedVis) {
        if (roomGroups[key]) roomGroups[key].visible = savedVis[key];
    }
    for (const dId in savedDoorVis) {
        const d = houseDoors[dId];
        if (d.frameGroup) d.frameGroup.visible = savedDoorVis[dId].f;
        if (d.pivot) d.pivot.visible = savedDoorVis[dId].p;
    }
    updateRoomVisibility();
}

init();
animate();

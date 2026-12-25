function buildCasinoRoom() {
    const wallTex = createRetroWallTexture('#2e3a2e'); const floorTex = createFloorTexture('#1a0f05', '#110a02'); const ceilTex = createCeilingTexture();
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, bumpMap: wallTex, bumpScale: 0.03, side: THREE.DoubleSide, roughness: 0.8, metalness: 0.1 });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, bumpMap: floorTex, bumpScale: 0.02, roughness: 0.3 });

    const casinoGroup = new THREE.Group();
    casinoGroup.position.set(8.7, 0, 0);
    casinoGroup.rotation.y = Math.PI / 2;
    scene.add(casinoGroup);
    roomGroups.CASINO_ROOM = casinoGroup;

    const cx = 0, cz = 0;

    // Işık scene üzerinde tutulur (oda gizlenince shader yeniden derlenmez)
    const light = new THREE.PointLight(0xffddaa, 1.25, 13);
    light.position.set(8.7, 4.0, 0);
    scene.add(light);
    const casinoLightEntry = { light: light, baseIntensity: 1.25 };
    housePoweredLights.push(casinoLightEntry);
    (roomLights.CASINO_ROOM = roomLights.CASINO_ROOM || []).push(casinoLightEntry);
    addCeilingLamp(casinoGroup, cx, 4.45, cz);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, cz); casinoGroup.add(floor); wallOccluders.push(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.9 }));
    ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, 4.5, cz); casinoGroup.add(ceil); wallOccluders.push(ceil);

    const wGeo = new THREE.PlaneGeometry(12, 4.5);

    buildWallWithDoorways(casinoGroup, 12, 4.5, cx, cz - 6, 0, wallMat, [
        { u0: -1.0, u1: 1.0, h: 3.2 }
    ]);

    const w2 = new THREE.Mesh(wGeo, wallMat); w2.position.set(cx, 2.25, cz + 6); w2.rotation.y = Math.PI; casinoGroup.add(w2); wallOccluders.push(w2);
    const w3 = new THREE.Mesh(wGeo, wallMat); w3.position.set(cx - 6, 2.25, cz); w3.rotation.y = Math.PI / 2; casinoGroup.add(w3); wallOccluders.push(w3);
    const w4 = new THREE.Mesh(wGeo, wallMat); w4.position.set(cx + 6, 2.25, cz); w4.rotation.y = -Math.PI / 2; casinoGroup.add(w4); wallOccluders.push(w4);
    addTrims(casinoGroup, cx, cz, 'north');

    const woodFrameTex = createWoodTexture('#2a1508', '10,5,0');

    const textureLoader = new THREE.TextureLoader();
    const tabloMat1 = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.5 });
    textureLoader.load('code/tablo1.png', function(tex) { tabloMat1.map = tex; tabloMat1.needsUpdate = true; });
    const tablo1Mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.8), tabloMat1); tablo1Mesh.position.set(cx - 5.9, 2.35, cz); tablo1Mesh.rotation.y = Math.PI / 2; casinoGroup.add(tablo1Mesh);
    const tFrame1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.0, 0.05), new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.5 })); tFrame1.position.set(cx - 5.95, 2.35, cz); tFrame1.rotation.y = Math.PI / 2; casinoGroup.add(tFrame1);

    // Blackjack Masası
    const feltTex = createFeltTexture('#0a4a1a');
    const bjTable = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 64), new THREE.MeshStandardMaterial({ map: feltTex, roughness: 0.9 }));
    bjTable.position.set(cx, 0.8, cz + 1);
    casinoGroup.add(bjTable);
    const leatherTex = createLeatherTexture('#1a0d05');
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.15, 32, 64), new THREE.MeshStandardMaterial({ map: leatherTex, roughness: 0.7 })); rim.position.set(cx, 0.85, cz + 1); rim.rotation.x = Math.PI / 2; casinoGroup.add(rim);
    const pLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.6, 0.8, 64), new THREE.MeshStandardMaterial({ map: woodFrameTex, roughness: 0.7 })); pLeg.position.set(cx, 0.4, cz + 1); casinoGroup.add(pLeg);
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 64), new THREE.MeshStandardMaterial({ map: leatherTex, roughness: 0.8 })); pBase.position.set(cx, 0.05, cz + 1); casinoGroup.add(pBase);

    // Fiziksel Blackjack Materyalleri & Ortadaki Deste
    const cardBackTex = createCardBackTexture();
    const cardBackMat = new THREE.MeshStandardMaterial({ map: cardBackTex, roughness: 0.75 });
    const cardEdgeMat = new THREE.MeshStandardMaterial({ color: 0xebe6d8, roughness: 0.85 });
    const deckSideMat = new THREE.MeshStandardMaterial({ color: 0xdcd6c4, roughness: 0.9 });
    const cardFrontMats = {};

    function getCardFrontMat(card) {
        const key = card.v + card.s;
        if (!cardFrontMats[key]) {
            const hexCol = (card.color === 'red') ? '#d00' : '#111';
            const tex = createCardTexture(key, hexCol);
            cardFrontMats[key] = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 });
        }
        return cardFrontMats[key];
    }

    // Ortadaki Kart Destesi (Dokununca kart çeker)
    const deckZ = cz + 0.62;
    const deckStackMat = [deckSideMat, deckSideMat, cardBackMat, cardBackMat, deckSideMat, deckSideMat];
    const deckStackMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.34), deckStackMat);
    deckStackMesh.position.set(cx, 0.89, deckZ);
    deckStackMesh.rotation.y = Math.PI + 0.08;
    casinoGroup.add(deckStackMesh);

    const deckHitbox = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.16, 0.46),
        new THREE.MeshBasicMaterial({ visible: false })
    );
    deckHitbox.position.set(cx, 0.91, deckZ);
    deckHitbox.userData = { type: 'BJ_DECK' };
    casinoGroup.add(deckHitbox);
    objects.push(deckHitbox);

    // Fiziksel Blackjack Oyun Durumu
    const cardGeo = new THREE.BoxGeometry(0.24, 0.018, 0.34);
    let bjPlayerCardMeshes = [];
    let bjDealerCardMeshes = [];
    let bjDealerHoleHidden = true;
    let bjIsDealerDrawing = false;
    let bjRoundOverTime = 0;
    let bjRoundId = 0;

    function calcBjScore(hand) {
        let score = 0, aces = 0;
        for (let i = 0; i < hand.length; i++) {
            score += hand[i].w;
            if (hand[i].v === 'A') aces++;
        }
        while (score > 21 && aces > 0) {
            score -= 10;
            aces--;
        }
        return score;
    }

    function createShuffledDeck() {
        const suits = ['♥', '♦', '♣', '♠'];
        const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
        const newDeck = [];
        for (let s of suits) {
            for (let v of values) {
                let w = parseInt(v);
                if (v === 'J' || v === 'Q' || v === 'K') w = 10;
                if (v === 'A') w = 11;
                newDeck.push({ v: v, s: s, w: w, color: (s === '♥' || s === '♦') ? 'red' : 'black' });
            }
        }
        for (let i = newDeck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = newDeck[i];
            newDeck[i] = newDeck[j];
            newDeck[j] = tmp;
        }
        return newDeck;
    }

    function layoutHand(who) {
        const list = (who === 'player') ? bjPlayerCardMeshes : bjDealerCardMeshes;
        const count = list.length;
        if (count === 0) return;

        // Hem oyuncu hem kurapiye kartları kapı tarafına yakın konumlanır
        const baseZ = (who === 'player') ? (cz + 0.05) : (cz + 1.18);
        const spacing = count <= 4 ? 0.27 : Math.min(0.27, 1.32 / (count - 1));

        for (let i = 0; i < count; i++) {
            const m = list[i];
            const offset = ((count - 1) * 0.5 - i);
            const tx = cx + offset * spacing;
            const ty = 0.862 + i * 0.0025;
            const tz = (who === 'player')
                ? (baseZ + Math.abs(offset) * 0.025)
                : (baseZ - Math.abs(offset) * 0.015);
            m.userData.targetPos.set(tx, ty, tz);
            if (m.userData.animT >= 1 && m.userData.flipT >= 1) {
                m.userData.reposition = true;
            }
        }
    }

    function spawnPhysicalCard(who, card, isFaceDown, instant) {
        const frontMat = getCardFrontMat(card);
        const mats = [cardEdgeMat, cardEdgeMat, frontMat, cardBackMat, cardEdgeMat, cardEdgeMat];
        const mesh = new THREE.Mesh(cardGeo, mats);

        const startPos = new THREE.Vector3(cx, 0.94, deckZ);
        const targetRotZ = isFaceDown ? Math.PI : 0;
        const tiltY = Math.PI + (Math.random() - 0.5) * 0.08;

        mesh.rotation.order = 'YXZ';
        mesh.rotation.y = tiltY;
        mesh.rotation.z = instant ? targetRotZ : Math.PI;
        mesh.position.copy(startPos);

        mesh.userData = {
            type: (who === 'player') ? 'BJ_PLAYER_HAND' : 'BJ_DEALER_CARD',
            startPos: startPos.clone(),
            targetPos: startPos.clone(),
            startRotZ: Math.PI,
            targetRotZ: targetRotZ,
            animT: instant ? 1 : 0,
            flipT: 1,
            flipStartZ: targetRotZ,
            reposition: false
        };

        casinoGroup.add(mesh);
        if (who === 'player') {
            bjPlayerCardMeshes.push(mesh);
            objects.push(mesh);
        } else {
            bjDealerCardMeshes.push(mesh);
        }

        layoutHand(who);
        if (instant) {
            mesh.position.copy(mesh.userData.targetPos);
        }
        return mesh;
    }

    function clearPhysicalBlackjack() {
        bjPlayerCardMeshes.forEach(m => {
            casinoGroup.remove(m);
            const idx = objects.indexOf(m);
            if (idx !== -1) objects.splice(idx, 1);
        });
        bjDealerCardMeshes.forEach(m => {
            casinoGroup.remove(m);
        });
        bjPlayerCardMeshes = [];
        bjDealerCardMeshes = [];
    }

    function flipDealerHoleCard(instant) {
        if (!bjDealerHoleHidden) return;
        bjDealerHoleHidden = false;
        const holeMesh = bjDealerCardMeshes[1];
        if (holeMesh) {
            if (instant) {
                holeMesh.rotation.z = 0;
                holeMesh.userData.targetRotZ = 0;
                holeMesh.userData.flipT = 1;
            } else {
                holeMesh.userData.flipStartZ = holeMesh.rotation.z;
                holeMesh.userData.targetRotZ = 0;
                holeMesh.userData.flipT = 0;
            }
        }
    }

    function initPhysicalBlackjack(instant = false) {
        bjRoundId++;
        bjIsDealerDrawing = false;
        bjGameOver = false;
        bjDealerHoleHidden = true;

        clearPhysicalBlackjack();

        deck = createShuffledDeck();
        playerHand = [deck.pop(), deck.pop()];
        dealerHand = [deck.pop(), deck.pop()];

        spawnPhysicalCard('player', playerHand[0], false, instant);
        spawnPhysicalCard('player', playerHand[1], false, instant);
        spawnPhysicalCard('dealer', dealerHand[0], false, instant);
        spawnPhysicalCard('dealer', dealerHand[1], true, instant);
    }

    window.bjPhysicalDeckClick = function () {
        if (bjIsDealerDrawing) return;
        if (bjGameOver) {
            if (performance.now() - bjRoundOverTime > 450) {
                initPhysicalBlackjack(false);
                playTickSound();
            }
            return;
        }
        if (deck.length === 0) deck = createShuffledDeck();
        const card = deck.pop();
        playerHand.push(card);
        spawnPhysicalCard('player', card, false, false);
        playTickSound();

        const pScore = calcBjScore(playerHand);
        if (pScore > 21) {
            flipDealerHoleCard(false);
            bjGameOver = true;
            bjRoundOverTime = performance.now();
            showScreenMessage('BUST! KAYBETTİN.');
        }
    };

    window.bjPhysicalStandClick = function () {
        if (bjIsDealerDrawing) return;
        if (bjGameOver) {
            if (performance.now() - bjRoundOverTime > 450) {
                initPhysicalBlackjack(false);
                playTickSound();
            }
            return;
        }

        const activeRound = bjRoundId;
        bjIsDealerDrawing = true;
        flipDealerHoleCard(false);
        playTickSound();

        const stepDealer = () => {
            if (activeRound !== bjRoundId) return;

            if (calcBjScore(dealerHand) < 17) {
                if (deck.length === 0) deck = createShuffledDeck();
                const card = deck.pop();
                dealerHand.push(card);
                spawnPhysicalCard('dealer', card, false, false);
                playTickSound();
                setTimeout(stepDealer, 420);
                return;
            }

            bjIsDealerDrawing = false;
            bjGameOver = true;
            bjRoundOverTime = performance.now();

            const p = calcBjScore(playerHand);
            const d = calcBjScore(dealerHand);

            if (d > 21 || p > d) {
                hasWonBlackjack = true;
                showScreenMessage('KAZANDIN! Zar Masası Kilidi Açıldı!');
            } else if (p === d) {
                showScreenMessage('BERABERE!');
            } else {
                showScreenMessage('KASA KAZANDI.');
            }
        };

        setTimeout(stepDealer, 420);
    };

    window.getBjInteractText = function (targetType) {
        if (bjIsDealerDrawing) return '[ Kurapiye Oynuyor... ]';
        if (bjGameOver) return '[ Tıkla: Yeni El Dağıt ]';
        const pScore = calcBjScore(playerHand);
        if (targetType === 'BJ_DECK') return `[ Tıkla: Kart Çek (Sen: ${pScore}) ]`;
        if (targetType === 'BJ_PLAYER_HAND') return `[ Tıkla: Kabul Et (Sen: ${pScore}) ]`;
        return '';
    };

    window.updatePhysicalBlackjack = function (delta) {
        const allCards = bjPlayerCardMeshes.concat(bjDealerCardMeshes);
        for (let i = 0; i < allCards.length; i++) {
            const m = allCards[i];
            const ud = m.userData;
            if (ud.animT < 1) {
                ud.animT = Math.min(1, ud.animT + delta * 3.0);
                const s = ud.animT * ud.animT * (3 - 2 * ud.animT);
                m.position.lerpVectors(ud.startPos, ud.targetPos, s);
                m.position.y += Math.sin(s * Math.PI) * 0.14;
                m.rotation.z = THREE.MathUtils.lerp(ud.startRotZ, ud.targetRotZ, s);
            } else if (ud.flipT < 1) {
                ud.flipT = Math.min(1, ud.flipT + delta * 3.4);
                const s = ud.flipT * ud.flipT * (3 - 2 * ud.flipT);
                m.position.x = ud.targetPos.x;
                m.position.z = ud.targetPos.z;
                m.position.y = ud.targetPos.y + Math.sin(s * Math.PI) * 0.10;
                m.rotation.z = THREE.MathUtils.lerp(ud.flipStartZ, ud.targetRotZ, s);
            } else if (ud.reposition) {
                m.position.lerp(ud.targetPos, Math.min(1, delta * 10));
                if (m.position.distanceToSquared(ud.targetPos) < 0.00001) {
                    m.position.copy(ud.targetPos);
                    ud.reposition = false;
                }
            }
        }
    };

    initPhysicalBlackjack(true);

    // Ticari Buzdolabı (Tek kutu hitbox ile optimize edilmiş raycast)
    window.commercialFridgeAction = null;
    const fridgeHitbox = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 3.2, 1.0),
        new THREE.MeshBasicMaterial({ visible: false })
    );
    fridgeHitbox.position.set(cx + 4.9, 1.6, cz - 2.0);
    fridgeHitbox.userData = { type: 'TOGGLE_COMMERCIAL_FRIDGE' };
    casinoGroup.add(fridgeHitbox);
    objects.push(fridgeHitbox);

    loadModelNormalized(KH_URL + '/CommercialRefrigerator/glTF-Binary/CommercialRefrigerator.glb', 3.2, (fridge, gltf) => {
        fridge.position.set(cx + 4.9, 0, cz - 2.0);
        fridge.rotation.y = -Math.PI / 2;
        casinoGroup.add(fridge);

        if (gltf.animations && gltf.animations.length > 0) {
            const fridgeMixer = new THREE.AnimationMixer(gltf.scene);
            roomMixers.push({ mixer: fridgeMixer, room: 'CASINO_ROOM' });
            window.commercialFridgeAction = fridgeMixer.clipAction(gltf.animations[0]);
            window.commercialFridgeAction.setLoop(THREE.LoopOnce);
            window.commercialFridgeAction.clampWhenFinished = true;
        }
    });

    // Kadife Kanepe & Koltuklar
    loadModelNormalized(KH_URL + '/GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb', 4.40, (sofa) => {
        sofa.position.set(cx - 4.8, 0, cz);
        sofa.rotation.y = Math.PI / 2;
        casinoGroup.add(sofa);
    });

    loadModelNormalized(KH_URL + '/ChairDamaskPurplegold/glTF-Binary/ChairDamaskPurplegold.glb', 1.15, (chairL) => {
        chairL.position.set(cx - 1.85, 0, cz + 1.0);
        chairL.rotation.y = Math.PI / 2;
        casinoGroup.add(chairL);
    });
    loadModelNormalized(KH_URL + '/ChairDamaskPurplegold/glTF-Binary/ChairDamaskPurplegold.glb', 1.15, (chairR) => {
        chairR.position.set(cx + 1.85, 0, cz + 1.0);
        chairR.rotation.y = -Math.PI / 2;
        casinoGroup.add(chairR);
    });

    // Michelle (Dans)
    loadModelNormalized(TJ_URL + '/Michelle.glb', 1.98, (mGroup, gltf) => {
        mGroup.position.set(cx - 2.6, 0, cz + 3.2);
        mGroup.rotation.y = Math.PI / 4;
        casinoGroup.add(mGroup);

        if (gltf.animations && gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(gltf.scene);
            roomMixers.push({ mixer: mixer, room: 'CASINO_ROOM' });
            const danceClip = gltf.animations.find(c => c.name.toLowerCase().includes('dance')) || gltf.animations[0];
            const act = mixer.clipAction(danceClip);
            act.setLoop(THREE.LoopRepeat);
            act.play();
        }
    });

    // Genç Kadın (HVGirl)
    loadModelNormalized(BB_URL + '/HVGirl.glb', 1.75, (gGroup, gltf) => {
        gGroup.position.set(cx + 2.6, 0, cz + 3.2);
        gGroup.rotation.y = -Math.PI / 4;
        casinoGroup.add(gGroup);

        if (gltf.animations && gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(gltf.scene);
            roomMixers.push({ mixer: mixer, room: 'CASINO_ROOM' });
            const danceClip = gltf.animations.find(c => {
                const n = c.name.toLowerCase();
                return n.includes('samba') || n.includes('dance');
            }) || gltf.animations[0];
            const act = mixer.clipAction(danceClip);
            act.setLoop(THREE.LoopRepeat);
            act.play();
        }
    }, 0.105);

    // Uzaylı Büstü (Alien)
    const alienX = cx - 4.8, alienZ = cz + 4.8;
    const alienAngle = Math.atan2(cx - alienX, (cz + 1.0) - alienZ);
    const alienPedestal = createPedestal(casinoGroup, alienX, alienZ, alienAngle);
    loadModelNormalized(BB_URL + '/alien.glb', 1.25, (alienGroup, gltf) => {
        alienGroup.position.set(alienX, alienPedestal.topY, alienZ);
        alienGroup.rotation.y = alienAngle;
        casinoGroup.add(alienGroup);

        if (gltf.animations && gltf.animations.length > 0) {
            const alienMixer = new THREE.AnimationMixer(gltf.scene);
            roomMixers.push({ mixer: alienMixer, room: 'CASINO_ROOM' });
            const idleClip = gltf.animations.find(c => c.name.toLowerCase().includes('idle')) || gltf.animations[0];
            const alienAction = alienMixer.clipAction(idleClip);
            alienAction.setLoop(THREE.LoopRepeat);
            alienAction.play();
        }
    });
}

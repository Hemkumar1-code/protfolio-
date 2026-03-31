import * as THREE from 'three';

// 1. Scene Setup
const scene = new THREE.Scene();
const bgColor = new THREE.Color('#ffb38a');
scene.background = bgColor;
scene.fog = new THREE.Fog(bgColor, 50, 200);

// Default FOV is 25 for Isometric view.
const camera = new THREE.PerspectiveCamera(25, window.innerWidth / window.innerHeight, 0.1, 500);

// MiniMap Orthographic Camera
const mapSize = 250; 
const mapCamera = new THREE.OrthographicCamera(-60, 60, 60, -60, 0.1, 1000); 

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// 2. Lighting
const ambientLight = new THREE.AmbientLight('#ffccaa', 0.9);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight('#ffffff', 1.8);
dirLight.position.set(50, 80, 40);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 4096;
dirLight.shadow.mapSize.height = 4096;
dirLight.shadow.camera.near = 0.5;
dirLight.shadow.camera.far = 200;
const d = 80;
dirLight.shadow.camera.left = -d; dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d; dirLight.shadow.camera.bottom = -d;
dirLight.shadow.bias = -0.001;
scene.add(dirLight);

// 3. Environment & Colliders
const envGroup = new THREE.Group();
scene.add(envGroup);

const colliders = [];

const groundMat = new THREE.MeshLambertMaterial({ color: '#f2a67d' });
const groundGeo = new THREE.PlaneGeometry(400, 400);
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
envGroup.add(ground);

const trunkMat = new THREE.MeshLambertMaterial({ color: '#7a4e28', flatShading: true });
const leafColors = ['#ff6b6b', '#ff9f43', '#feca57', '#e15f41', '#d35400'];

const pineGeo1 = new THREE.ConeGeometry(2.5, 3, 7);
const pineGeo2 = new THREE.ConeGeometry(2.0, 3, 7);
const pineGeo3 = new THREE.ConeGeometry(1.5, 3, 7);
const fluffyGeo = new THREE.DodecahedronGeometry(1.8, 0);

function createPineTree(x, z, color) {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 2, 6), trunkMat);
    trunk.position.y = 1; trunk.castShadow = true; trunk.receiveShadow = true;
    group.add(trunk);
    const leafMat = new THREE.MeshLambertMaterial({ color: color, flatShading: true });
    const layer1 = new THREE.Mesh(pineGeo1, leafMat); layer1.position.y = 2.5; layer1.castShadow = true; layer1.receiveShadow = true;
    const layer2 = new THREE.Mesh(pineGeo2, leafMat); layer2.position.y = 4.0; layer2.castShadow = true; layer2.receiveShadow = true;
    const layer3 = new THREE.Mesh(pineGeo3, leafMat); layer3.position.y = 5.5; layer3.castShadow = true; layer3.receiveShadow = true;
    group.add(layer1, layer2, layer3);
    group.position.set(x, 0, z);
    const s = 0.7 + Math.random() * 0.5; group.scale.set(s, s, s);
    return group;
}

function createFluffyTree(x, z, color) {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 3, 6), trunkMat);
    trunk.position.y = 1.5; trunk.castShadow = true; trunk.receiveShadow = true;
    group.add(trunk);
    const leafMat = new THREE.MeshLambertMaterial({ color: color, flatShading: true });
    const pos = [[0, 3.5, 0], [0.8, 3.0, 0.8], [-0.8, 3.0, 0.8], [0, 3.0, -1]];
    pos.forEach(p => {
        const leaf = new THREE.Mesh(fluffyGeo, leafMat); leaf.position.set(...p);
        leaf.rotation.set(Math.random(), Math.random(), Math.random());
        leaf.castShadow = true; leaf.receiveShadow = true; group.add(leaf);
    });
    group.position.set(x, 0, z);
    const s = 0.8 + Math.random() * 0.6; group.scale.set(s, s, s);
    return group;
}

const grassGeo = new THREE.ConeGeometry(0.2, 0.6, 3);
const grassMat = new THREE.MeshLambertMaterial({ color: '#e67e22', flatShading: true });
function createGrass(x, z) {
    const group = new THREE.Group();
    for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(grassGeo, grassMat);
        blade.position.set((Math.random() - 0.5) * 0.5, 0.3, (Math.random() - 0.5) * 0.5);
        blade.rotation.set((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4);
        blade.castShadow = true; group.add(blade);
    }
    group.position.set(x, 0, z);
    return group;
}

const rockGeo = new THREE.DodecahedronGeometry(0.6, 0);
const rockMat = new THREE.MeshLambertMaterial({ color: '#bdc3c7', flatShading: true });

for (let i = 0; i < 350; i++) {
    const x = (Math.random() - 0.5) * 200;
    const z = (Math.random() - 0.5) * 200;
    if (Math.abs(x) < 8 || Math.abs(z) < 8) { if (Math.abs(x) < 8 && Math.abs(z) < 20) continue; }
    if (x > -45 && x < -25) continue; // river clearance

    const type = Math.random();
    const c = leafColors[Math.floor(Math.random() * leafColors.length)];
    if (type > 0.8) {
        envGroup.add(createPineTree(x, z, c));
        colliders.push({ pos: new THREE.Vector3(x, 0, z), radius: 1.0 });
    } else if (type > 0.5) {
        envGroup.add(createFluffyTree(x, z, c));
        colliders.push({ pos: new THREE.Vector3(x, 0, z), radius: 1.0 });
    } else if (type > 0.2) {
        envGroup.add(createGrass(x, z));
    } else {
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.position.set(x, 0.3, z); rock.rotation.set(Math.random(), Math.random(), Math.random());
        const sX = 1 + Math.random() * 1.5; const sZ = 1 + Math.random() * 1.5;
        rock.scale.set(sX, 0.5, sZ); rock.castShadow = true; rock.receiveShadow = true;
        envGroup.add(rock);
        colliders.push({ pos: new THREE.Vector3(x, 0, z), radius: Math.max(sX, sZ) * 0.6 });
    }
}

// River Depth
const riverMat = new THREE.MeshLambertMaterial({ color: '#74b9ff', transparent: true, opacity: 0.85 });
const river = new THREE.Mesh(new THREE.PlaneGeometry(15, 400), riverMat);
river.rotation.x = -Math.PI / 2;
river.position.set(-35, 0.05, 0);
river.receiveShadow = true;
envGroup.add(river);

// -------------------------------------------------------------
// 4. Toy Car Model + Detailed Interior
// -------------------------------------------------------------
const car = new THREE.Group();
scene.add(car);
const yOffset = 0.5;

const chassisMat = new THREE.MeshLambertMaterial({ color: '#2b2b2b', flatShading: true });
const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 4.2), chassisMat);
chassis.position.y = 1.0 + yOffset; chassis.castShadow = true; chassis.receiveShadow = true; car.add(chassis);

const bodyMat = new THREE.MeshLambertMaterial({ color: '#eb3b5a', flatShading: true });
const carBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 4.0), bodyMat);
carBody.position.y = 1.6 + yOffset; carBody.castShadow = true; carBody.receiveShadow = true; car.add(carBody);

// INTERIOR ELEMENTS (High-Tech Mercedes Truck Vibe)
const interiorGroup = new THREE.Group();
car.add(interiorGroup);

// Ambient Neon Lights for the footwell and cabin
const interiorLight = new THREE.PointLight('#0abde3', 1.5, 4); // Neon Blue
interiorLight.position.set(0, 2.4, 0.2);
interiorGroup.add(interiorLight);

const roofLight = new THREE.PointLight('#ff9ff3', 0.5, 3); // Soft pink top
roofLight.position.set(0, 3.1, 0.2);
interiorGroup.add(roofLight);

// Dashboard Base (Chunky Truck Style)
const dashGeo = new THREE.BoxGeometry(2.2, 0.45, 0.5);
const dashMat = new THREE.MeshLambertMaterial({ color: '#1e1e1e', flatShading: true });
const dash = new THREE.Mesh(dashGeo, dashMat);
dash.position.set(0, 2.65, 0.7);
interiorGroup.add(dash);

// Ambient Pink LED strips traversing the dashboard
const stripGeo = new THREE.BoxGeometry(2.22, 0.02, 0.02);
const pinkGlow = new THREE.MeshBasicMaterial({ color: '#ff3f34' });
const dashStrip = new THREE.Mesh(stripGeo, pinkGlow);
dashStrip.position.set(0, 2.70, 0.45);
interiorGroup.add(dashStrip);

// Interior Door Panels (Closes the open gap on left/right sides)
const doorPanelGeo = new THREE.BoxGeometry(0.1, 0.6, 1.5);
const leftDoor = new THREE.Mesh(doorPanelGeo, dashMat);
leftDoor.position.set(-1.05, 2.5, 0.1);
interiorGroup.add(leftDoor);
const rightDoor = new THREE.Mesh(doorPanelGeo, dashMat);
rightDoor.position.set(1.05, 2.5, 0.1);
interiorGroup.add(rightDoor);

// Door glowing strips matching dash
const doorStripGeo = new THREE.BoxGeometry(0.02, 0.02, 1.5);
const leftStrip = new THREE.Mesh(doorStripGeo, pinkGlow);
leftStrip.position.set(-0.99, 2.7, 0.1);
interiorGroup.add(leftStrip);
const rightStrip = new THREE.Mesh(doorStripGeo, pinkGlow);
rightStrip.position.set(0.99, 2.7, 0.1);
interiorGroup.add(rightStrip);

// Massive Dual Digital Display Screen
const screenGeo = new THREE.BoxGeometry(0.9, 0.22, 0.04);
const screenMat = new THREE.MeshBasicMaterial({ color: '#00d2d3' }); // bright cyan
const dashScreen = new THREE.Mesh(screenGeo, screenMat);
dashScreen.position.set(-0.1, 2.85, 0.55);
dashScreen.rotation.x = -0.1;
interiorGroup.add(dashScreen);

// Circular Flowing AC Vents (3 in center)
const ventGeo = new THREE.TorusGeometry(0.04, 0.015, 8, 16);
const ventMat = new THREE.MeshBasicMaterial({ color: '#48dbfb' });
for (let i = 0; i < 3; i++) {
    const vent = new THREE.Mesh(ventGeo, ventMat);
    vent.position.set(-0.15 + i * 0.15, 2.65, 0.44);
    vent.rotation.x = Math.PI / 2;
    interiorGroup.add(vent);
}

// Steering Wheel
const swGeo = new THREE.TorusGeometry(0.18, 0.035, 16, 24);
const swMat = new THREE.MeshLambertMaterial({ color: '#2d3436', flatShading: true });
const steeringWheel = new THREE.Mesh(swGeo, swMat);
steeringWheel.position.set(-0.45, 2.75, 0.35);
steeringWheel.rotation.x = -Math.PI / 8;

// Modern Steering Hub & Spokes
const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16), new THREE.MeshLambertMaterial({ color: '#636e72' }));
hub.rotation.x = Math.PI / 2;
const spokeGeo = new THREE.BoxGeometry(0.02, 0.18, 0.02);
const sMat = new THREE.MeshLambertMaterial({ color: '#636e72' });
const spoke1 = new THREE.Mesh(spokeGeo, sMat); spoke1.position.y = -0.09;
const spoke2 = new THREE.Mesh(spokeGeo, sMat); spoke2.position.set(0.08, 0.02, 0); spoke2.rotation.z = Math.PI / 3;
const spoke3 = new THREE.Mesh(spokeGeo, sMat); spoke3.position.set(-0.08, 0.02, 0); spoke3.rotation.z = -Math.PI / 3;
steeringWheel.add(hub, spoke1, spoke2, spoke3);
interiorGroup.add(steeringWheel);

const stCol = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3), dashMat);
stCol.position.set(-0.45, 2.70, 0.50);
stCol.rotation.x = Math.PI / 3;
interiorGroup.add(stCol);

// Center Console & Gears (illuminated borders)
const gearBase = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.7), new THREE.MeshLambertMaterial({ color: '#111' }));
gearBase.position.set(0, 2.50, 0.2);
interiorGroup.add(gearBase);
const consoleStrip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.72), pinkGlow);
consoleStrip.position.set(0, 2.62, 0.2);
interiorGroup.add(consoleStrip);

const gearStickGroup = new THREE.Group();
gearStickGroup.position.set(0, 2.65, 0.2);
interiorGroup.add(gearStickGroup);
const gearStick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.20), new THREE.MeshLambertMaterial({ color: '#bdc3c7' }));
gearStick.position.y = 0.10;
gearStickGroup.add(gearStick);
const gearKnob = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.1), new THREE.MeshLambertMaterial({ color: '#2d3436' }));
gearKnob.position.y = 0.20;
gearStickGroup.add(gearKnob);

const cabinGroup = new THREE.Group();
cabinGroup.position.set(0, 2.3 + yOffset, -0.2);
car.add(cabinGroup);
const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 2.2), bodyMat);
cabinBase.receiveShadow = true; cabinGroup.add(cabinBase);

const roof = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 1.8), bodyMat);
roof.position.set(0, 0.5, 0); roof.castShadow = true; roof.receiveShadow = true; cabinGroup.add(roof);

// Windows
const winMat = new THREE.MeshLambertMaterial({ color: '#1e272e', flatShading: true, transparent: true, opacity: 0.8 });
const frontWin = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.6), winMat);
frontWin.position.set(0, 0.1, 1.11); cabinGroup.add(frontWin);
const rearWin = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.6), winMat);
rearWin.position.set(0, 0.1, -1.11); rearWin.rotation.y = Math.PI; cabinGroup.add(rearWin);
const sideWinGeo = new THREE.PlaneGeometry(1.2, 0.6);
const leftWin = new THREE.Mesh(sideWinGeo, winMat); leftWin.position.set(-0.91, 0.1, 0); leftWin.rotation.y = -Math.PI / 2; cabinGroup.add(leftWin);
const rightWin = new THREE.Mesh(sideWinGeo, winMat); rightWin.position.set(0.91, 0.1, 0); rightWin.rotation.y = Math.PI / 2; cabinGroup.add(rightWin);

// Fenders & Bumpers
const flFender = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 1.4), chassisMat); flFender.position.set(-1.1, 1.5 + yOffset, 1.3); flFender.castShadow = true; car.add(flFender);
const frFender = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 1.4), chassisMat); frFender.position.set(1.1, 1.5 + yOffset, 1.3); frFender.castShadow = true; car.add(frFender);
const rlFender = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 1.4), chassisMat); rlFender.position.set(-1.1, 1.5 + yOffset, -1.3); rlFender.castShadow = true; car.add(rlFender);
const rrFender = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 1.4), chassisMat); rrFender.position.set(1.1, 1.5 + yOffset, -1.3); rrFender.castShadow = true; car.add(rrFender);

const pipeMat = new THREE.MeshLambertMaterial({ color: '#d1ccc0' });
const bullBar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2), pipeMat); bullBar1.rotation.z = Math.PI / 2; bullBar1.position.set(0, 1.2 + yOffset, 2.3); bullBar1.castShadow = true; car.add(bullBar1);
const bullBar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2), pipeMat); bullBar2.rotation.z = Math.PI / 2; bullBar2.position.set(0, 1.6 + yOffset, 2.3); bullBar2.castShadow = true; car.add(bullBar2);
const hlGeo = new THREE.BoxGeometry(0.4, 0.3, 0.1); const hlMat = new THREE.MeshBasicMaterial({ color: '#ffffe0' });
const hlLeft = new THREE.Mesh(hlGeo, hlMat); hlLeft.position.set(-0.7, 1.6 + yOffset, 2.01); car.add(hlLeft);
const hlRight = new THREE.Mesh(hlGeo, hlMat); hlRight.position.set(0.7, 1.6 + yOffset, 2.01); car.add(hlRight);
const tailLightOffMat = new THREE.MeshLambertMaterial({ color: '#440000' }); const tailLightOnMat = new THREE.MeshBasicMaterial({ color: '#ff0000' });
const tlGeo = new THREE.BoxGeometry(0.5, 0.3, 0.1);
const tlLeft = new THREE.Mesh(tlGeo, tailLightOffMat); tlLeft.position.set(-0.8, 1.6 + yOffset, -2.01); car.add(tlLeft);
const tlRight = new THREE.Mesh(tlGeo, tailLightOffMat); tlRight.position.set(0.8, 1.6 + yOffset, -2.01); car.add(tlRight);
const exhaustMat = new THREE.MeshLambertMaterial({ color: '#555555' });
const exhaustL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.6), exhaustMat); exhaustL.rotation.x = Math.PI / 2; exhaustL.position.set(-0.6, 1.0 + yOffset, -2.2); car.add(exhaustL);
const exhaustR = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.6), exhaustMat); exhaustR.rotation.x = Math.PI / 2; exhaustR.position.set(0.6, 1.0 + yOffset, -2.2); car.add(exhaustR);
const spoilerSupportL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.3), chassisMat); spoilerSupportL.position.set(-0.7, 2.1 + yOffset, -1.8); car.add(spoilerSupportL);
const spoilerSupportR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.3), chassisMat); spoilerSupportR.position.set(0.7, 2.1 + yOffset, -1.8); car.add(spoilerSupportR);
const spoilerBoard = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.6), bodyMat); spoilerBoard.position.set(0, 2.3 + yOffset, -1.9); spoilerBoard.rotation.x = -0.1; spoilerBoard.castShadow = true; car.add(spoilerBoard);

// Wheels
const tireGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.5, 14); const rimGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.52, 10);
const tireMat = new THREE.MeshLambertMaterial({ color: '#111111', flatShading: true }); const rimMat = new THREE.MeshLambertMaterial({ color: '#bdc3c7', flatShading: true });

const fL = new THREE.Group(); fL.position.set(-1.4, 0.75, 1.3); car.add(fL);
const fR = new THREE.Group(); fR.position.set(1.4, 0.75, 1.3); car.add(fR);
const rL = new THREE.Group(); rL.position.set(-1.4, 0.75, -1.3); car.add(rL);
const rR = new THREE.Group(); rR.position.set(1.4, 0.75, -1.3); car.add(rR);

const wheels = []; const wheelParents = [fL, fR, rL, rR];
wheelParents.forEach((parent) => {
    const tire = new THREE.Mesh(tireGeo, tireMat); tire.rotation.z = Math.PI / 2;
    tire.castShadow = true; tire.receiveShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat); rim.rotation.z = Math.PI / 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.6), new THREE.MeshLambertMaterial({ color: '#333' })); bolt.rotation.z = Math.PI / 2;
    parent.add(tire, rim, bolt);
    wheels.push(tire); wheels.push(rim);
});

// Dust / Water splash particles
const dustParticles = [];
const dustGeo = new THREE.BoxGeometry(0.3, 0.3, 0.3);
const dustMatColor = new THREE.MeshBasicMaterial({ color: '#f2a67d' });
for (let i = 0; i < 30; i++) {
    const p = new THREE.Mesh(dustGeo, dustMatColor.clone()); p.visible = false; scene.add(p);
    dustParticles.push({ mesh: p, life: 0, maxLife: 30, vel: new THREE.Vector3() });
}
let dustIndex = 0;

const cameraOffset = new THREE.Vector3(-35, 35, -35);

const keys = { w: false, a: false, s: false, d: false, arrowup: false, arrowleft: false, arrowdown: false, arrowright: false, c: false };
let isFirstPerson = false; let lastCPress = 0;

window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (keys.hasOwnProperty(k)) {
        if (k === 'c' && Date.now() - lastCPress > 300) { isFirstPerson = !isFirstPerson; lastCPress = Date.now(); }
        keys[k] = true;
    }
});
window.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); if (keys.hasOwnProperty(k)) keys[k] = false; });

let speed = 0; const maxSpeed = 0.40; const acceleration = 0.01; const friction = 0.008;
let steeringAngle = 0; const maxSteering = 0.55;

const carTargetPos = new THREE.Vector3(); const cameraTarget = new THREE.Vector3();
const carRadius = 1.0;
const carFrontOffset = new THREE.Vector3(); const carRearOffset = new THREE.Vector3();

let bodyRoll = 0; let bodyPitch = 0;

function animate() {
    requestAnimationFrame(animate);

    const forward = keys.w || keys.arrowup;
    const reverse = keys.s || keys.arrowdown;
    const left = keys.a || keys.arrowleft;
    const right = keys.d || keys.arrowright;
    let inWater = false;
    let waterResistance = 1.0;
    let targetSink = 0;

    if (car.position.x > -42.5 && car.position.x < -27.5) {
        inWater = true;
        waterResistance = 0.6;
        targetSink = -0.5;
    }

    if (forward) {
        speed += acceleration * waterResistance;
        if (speed > maxSpeed * waterResistance) speed = maxSpeed * waterResistance;
    } else if (reverse) {
        speed -= acceleration * waterResistance;
        if (speed < (-maxSpeed / 1.5) * waterResistance) speed = (-maxSpeed / 1.5) * waterResistance;
    } else {
        if (speed > 0) { speed -= friction; if (speed < 0) speed = 0; }
        else if (speed < 0) { speed += friction; if (speed > 0) speed = 0; }
    }

    if (speed !== 0) {
        if (left) steeringAngle += 0.05;
        if (right) steeringAngle -= 0.05;
    }

    if (!left && !right) steeringAngle *= 0.8;
    if (steeringAngle > maxSteering) steeringAngle = maxSteering;
    if (steeringAngle < -maxSteering) steeringAngle = -maxSteering;

    wheelParents[0].rotation.y = steeringAngle; wheelParents[1].rotation.y = steeringAngle;
    steeringWheel.rotation.z = -steeringAngle * 4;

    if (speed < -0.05 || reverse) { gearStickGroup.rotation.x = THREE.MathUtils.lerp(gearStickGroup.rotation.x, -0.4, 0.2); }
    else { gearStickGroup.rotation.x = THREE.MathUtils.lerp(gearStickGroup.rotation.x, 0.2, 0.2); }

    car.rotateY(steeringAngle * speed * 0.15);
    car.translateZ(speed);
    carFrontOffset.set(0, 0, 1.2).applyMatrix4(car.matrixWorld);
    carRearOffset.set(0, 0, -1.2).applyMatrix4(car.matrixWorld);

    for (let c of colliders) {
        const minDist = c.radius + carRadius;
        let dxF = carFrontOffset.x - c.pos.x; let dzF = carFrontOffset.z - c.pos.z; let distF = Math.sqrt(dxF * dxF + dzF * dzF);
        let dxR = carRearOffset.x - c.pos.x; let dzR = carRearOffset.z - c.pos.z; let distR = Math.sqrt(dxR * dxR + dzR * dzR);

        if (distF < minDist) {
            const overlap = minDist - distF;
            car.position.x += (dxF / distF) * overlap * 1.0; car.position.z += (dzF / distF) * overlap * 1.0; speed *= 0.5;
        }
        if (distR < minDist) {
            const overlap = minDist - distR;
            car.position.x += (dxR / distR) * overlap * 1.0; car.position.z += (dzR / distR) * overlap * 1.0; speed *= 0.5;
        }
    }

    const rollSpeed = speed * (1 / 0.75);
    wheels.forEach(w => w.rotation.x += rollSpeed);
    let targetY = targetSink;
    if (Math.abs(speed) > 0.01 && !inWater) {
        targetY += Math.sin(Date.now() * 0.03) * 0.06;
    }
    car.position.y = THREE.MathUtils.lerp(car.position.y, targetY, 0.15);

    if (Math.abs(speed) > 0.01) {
        bodyPitch = THREE.MathUtils.lerp(bodyPitch, speed * 0.10, 0.1);
        bodyRoll = THREE.MathUtils.lerp(bodyRoll, -steeringAngle * speed * 0.25, 0.1);
    } else {
        bodyPitch = THREE.MathUtils.lerp(bodyPitch, 0, 0.1);
        bodyRoll = THREE.MathUtils.lerp(bodyRoll, 0, 0.1);
    }

    chassis.rotation.set(bodyPitch, 0, bodyRoll); carBody.rotation.set(bodyPitch, 0, bodyRoll);
    cabinGroup.rotation.set(bodyPitch, 0, bodyRoll); interiorGroup.rotation.set(bodyPitch, 0, bodyRoll);
    flFender.rotation.set(bodyPitch, 0, bodyRoll); frFender.rotation.set(bodyPitch, 0, bodyRoll);
    rlFender.rotation.set(bodyPitch, 0, bodyRoll); rrFender.rotation.set(bodyPitch, 0, bodyRoll);
    bullBar1.rotation.set(bodyPitch, 0, bodyRoll + Math.PI / 2); bullBar2.rotation.set(bodyPitch, 0, bodyRoll + Math.PI / 2);
    spoilerSupportL.rotation.set(bodyPitch, 0, bodyRoll); spoilerSupportR.rotation.set(bodyPitch, 0, bodyRoll);
    spoilerBoard.rotation.set(bodyPitch - 0.1, 0, bodyRoll);
    exhaustL.rotation.set(bodyPitch + Math.PI / 2, 0, bodyRoll); exhaustR.rotation.set(bodyPitch + Math.PI / 2, 0, bodyRoll);

    if (speed < -0.05 || reverse) { tlLeft.material = tailLightOnMat; tlRight.material = tailLightOnMat; }
    else { tlLeft.material = tailLightOffMat; tlRight.material = tailLightOffMat; }

    if (Math.abs(speed) > 0.1 && Math.random() > 0.5) {
        const p = dustParticles[dustIndex];
        p.mesh.visible = true; p.life = 0;
        p.mesh.material.color.set(inWater ? '#74b9ff' : '#f2a67d');

        const spawnPos = new THREE.Vector3((Math.random() - 0.5), 0.5, speed > 0 ? -2.5 : 2.5);
        spawnPos.applyMatrix4(car.matrixWorld);
        p.mesh.position.copy(spawnPos);
        p.vel.set((Math.random() - 0.5) * 0.2, (inWater ? 0.3 : 0.1) + Math.random() * 0.2, (Math.random() - 0.5) * 0.2);
        dustIndex = (dustIndex + 1) % dustParticles.length;
    }

    dustParticles.forEach(p => {
        if (p.mesh.visible) {
            p.mesh.position.add(p.vel); p.life++;
            const s = Math.max(0, 1 - (p.life / p.maxLife));
            p.mesh.scale.set(s, s, s); p.mesh.rotation.x += 0.1; p.mesh.rotation.y += 0.1;
            if (p.life >= p.maxLife) p.mesh.visible = false;
        }
    });
    if (isFirstPerson) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 70, 0.15);
        camera.updateProjectionMatrix();
        const fpOffsetLocal = new THREE.Vector3(-0.45, 3.10, -0.45);
        const fpOffset = fpOffsetLocal.applyMatrix4(interiorGroup.matrixWorld);
        const fpLookAtLocal = new THREE.Vector3(-0.45, 2.95, 10);
        const fpLookAt = fpLookAtLocal.applyMatrix4(interiorGroup.matrixWorld);
        camera.position.copy(fpOffset);
        camera.lookAt(fpLookAt);
    } else {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 25, 0.15);
        camera.updateProjectionMatrix();

        car.getWorldPosition(carTargetPos);
        const idealPos = new THREE.Vector3().copy(carTargetPos).add(cameraOffset);
        camera.position.lerp(idealPos, 0.08);
        cameraTarget.lerp(carTargetPos, 0.08);
        camera.lookAt(cameraTarget);
    }

    // MAP CAMERA UPDATE
    mapCamera.position.x = car.position.x;
    mapCamera.position.z = car.position.z;
    mapCamera.position.y = 200; // Sky-high view
    mapCamera.lookAt(car.position.x, 0, car.position.z);
    mapCamera.up.set(0, 0, -1); // make Z North

    // Render configuration for MiniMap
    renderer.setScissorTest(true);

    // 1. Render Main Scene
    renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
    renderer.setScissor(0, 0, window.innerWidth, window.innerHeight);
    renderer.render(scene, camera);

    // 2. Render MiniMap (Top Right Corner)
    const padRight = 20; 
    const padTop = 20;
    // Add 4px to account for the border thickness so it perfectly sits inside the div
    renderer.setViewport(window.innerWidth - mapSize - padRight - 4, window.innerHeight - mapSize - padTop - 4, mapSize, mapSize);
    renderer.setScissor(window.innerWidth - mapSize - padRight - 4, window.innerHeight - mapSize - padTop - 4, mapSize, mapSize);
    renderer.render(scene, mapCamera);

    // reset
    renderer.setScissorTest(false);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();

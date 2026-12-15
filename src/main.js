
/* ============================================================
   WINTER WONDERLAND — CINEMATIC THREE.JS CHRISTMAS SCENE
   Integrated environment, decorated tree, presents, lamps,
   drifting snowfall, and mountain-launched fireworks.
   ============================================================ */

import * as THREE from 'three';

// ------------------------------------------------------------
// 1. SCENE, CAMERA, AND RENDERER
// ------------------------------------------------------------
const container = document.getElementById('winter-scene');
if (!container) throw new Error('Missing #winter-scene. Check index.html.');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#030817');
scene.fog = new THREE.FogExp2('#09182b', 0.0032);

const camera = new THREE.PerspectiveCamera(
    43,
    window.innerWidth / window.innerHeight,
    0.1,
    400
);

function updateResponsiveCamera() {
    const width = window.innerWidth;
    const height = Math.max(window.innerHeight, 1);
    const aspect = width / height;

    camera.aspect = aspect;

    if (aspect < 1.0) {
        const t = THREE.MathUtils.clamp((1.0 - aspect) / 0.58, 0, 1);
        camera.fov = THREE.MathUtils.lerp(43, 56, t);
        camera.position.set(0, THREE.MathUtils.lerp(10.5, 11.4, t), THREE.MathUtils.lerp(34, 44, t));
    } else {
        camera.fov = 43;
        camera.position.set(0, 10.5, 34);
    }

    camera.lookAt(0, 4.1, -7);
    camera.updateProjectionMatrix();
}

updateResponsiveCamera();

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
container.appendChild(renderer.domElement);

// ------------------------------------------------------------
// 2. LIGHTING
// ------------------------------------------------------------
scene.add(new THREE.AmbientLight('#8faaca', 0.48));
scene.add(new THREE.HemisphereLight('#c6dcf5', '#17263a', 0.72));

const moonLight = new THREE.DirectionalLight('#c5d9f5', 1.45);
moonLight.position.set(-18, 28, -20);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(1536, 1536);
moonLight.shadow.camera.left = -38;
moonLight.shadow.camera.right = 38;
moonLight.shadow.camera.top = 38;
moonLight.shadow.camera.bottom = -30;
moonLight.shadow.bias = -0.00025;
scene.add(moonLight);

// ------------------------------------------------------------
// 3. MOON AND STAR FIELD
// ------------------------------------------------------------
const moonGroup = new THREE.Group();

const moon = new THREE.Mesh(
    new THREE.SphereGeometry(2.05, 48, 48),
    new THREE.MeshStandardMaterial({
        color: '#fff2d0',
        emissive: '#ffe5a3',
        emissiveIntensity: 1.35,
        roughness: 1
    })
);
moonGroup.add(moon);

const moonGlow = new THREE.Mesh(
    new THREE.SphereGeometry(3.0, 40, 40),
    new THREE.MeshBasicMaterial({
        color: '#b8d5ff',
        transparent: true,
        opacity: 0.075,
        side: THREE.BackSide,
        depthWrite: false
    })
);
moonGroup.add(moonGlow);

const moonHalo = new THREE.Mesh(
    new THREE.SphereGeometry(4.5, 40, 40),
    new THREE.MeshBasicMaterial({
        color: '#7398d5',
        transparent: true,
        opacity: 0.028,
        side: THREE.BackSide,
        depthWrite: false
    })
);
moonGroup.add(moonHalo);

moonGroup.position.set(-20, 20, -48);
scene.add(moonGroup);

const moonPointLight = new THREE.PointLight('#c5dcff', 58, 78);
moonPointLight.position.copy(moonGroup.position);
scene.add(moonPointLight);

function getPointScale() {
    return window.innerHeight * renderer.getPixelRatio() * 0.5;
}

function createSoftCircleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.45, 'rgba(240, 248, 255, 0.85)');
    grad.addColorStop(1, 'rgba(240, 248, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

const softCircleTexture = createSoftCircleTexture();

function createStars() {
    const count = 1050;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
        const j = i * 3;
        positions[j] = THREE.MathUtils.randFloat(-105, 105);
        positions[j + 1] = THREE.MathUtils.randFloat(10, 78);
        positions[j + 2] = THREE.MathUtils.randFloat(-110, -24);
        sizes[i] = THREE.MathUtils.randFloat(0.6, 1.8);
        phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
    );
    geometry.setAttribute(
        'aSize',
        new THREE.BufferAttribute(sizes, 1)
    );
    geometry.setAttribute(
        'aPhase',
        new THREE.BufferAttribute(phases, 1)
    );

    const material = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uScale: { value: getPointScale() },
            uColor: { value: new THREE.Color('#dceaff') },
            uFogColor: { value: scene.fog.color },
            uFogDensity: { value: scene.fog.density }
        },
        vertexShader: `
            uniform float uTime;
            uniform float uScale;
            attribute float aSize;
            attribute float aPhase;
            varying float vAlpha;
            varying float vFogDepth;

            void main() {
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_Position = projectionMatrix * mvPosition;
                vAlpha = 0.56 + 0.34 * sin(uTime * 1.45 + aPhase);
                vFogDepth = -mvPosition.z;
                gl_PointSize = clamp(0.15 * aSize * uScale / max(-mvPosition.z, 1.0), 1.0, 6.0);
            }
        `,
        fragmentShader: `
            uniform vec3 uColor;
            uniform vec3 uFogColor;
            uniform float uFogDensity;
            varying float vAlpha;
            varying float vFogDepth;

            void main() {
                vec2 uv = gl_PointCoord - vec2(0.5);
                float dist = length(uv);
                if (dist > 0.5) discard;
                float edge = smoothstep(0.5, 0.08, dist);
                float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
                vec3 col = mix(uColor, uFogColor, clamp(fogFactor, 0.0, 1.0));
                gl_FragColor = vec4(col, edge * vAlpha);
            }
        `,
        transparent: true,
        depthWrite: false
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);
    return points;
}

const stars = createStars();

// ------------------------------------------------------------
// 4. MOUNTAIN RANGES
// ------------------------------------------------------------
function sampleMountainRidge(peaks) {
    const path = new THREE.Path();
    path.moveTo(peaks[0][0], peaks[0][1]);

    for (let i = 0; i < peaks.length - 1; i++) {
        const a = peaks[i];
        const b = peaks[i + 1];

        path.quadraticCurveTo(
            (a[0] + b[0]) / 2,
            Math.max(a[1], b[1]) + 1.4,
            b[0],
            b[1]
        );
    }

    return path.getPoints(12);
}

function evalRidgeHeight(samples, x) {
    if (x <= samples[0].x) return samples[0].y;
    const last = samples[samples.length - 1];
    if (x >= last.x) return last.y;

    for (let i = 0; i < samples.length - 1; i++) {
        const p0 = samples[i];
        const p1 = samples[i + 1];
        if (x >= p0.x && x <= p1.x) {
            const span = p1.x - p0.x;
            const t = span > 0 ? (x - p0.x) / span : 0;
            return THREE.MathUtils.lerp(p0.y, p1.y, t);
        }
    }
    return last.y;
}

function createMountainLayer({
    peaks,
    color,
    depth,
    opacity = 1
}) {
    const samples = sampleMountainRidge(peaks);
    const xSegs = 96;
    const yRows = 8;
    const positions = [];
    const colors = [];
    const indices = [];

    const baseCol = new THREE.Color('#0b1728');
    const midCol = new THREE.Color(color);
    const snowCol = new THREE.Color('#7093b8');
    const tmpCol = new THREE.Color();

    for (let iy = 0; iy <= yRows; iy++) {
        const s = iy / yRows;
        for (let ix = 0; ix <= xSegs; ix++) {
            const u = ix / xSegs;
            const x = THREE.MathUtils.lerp(-115, 115, u);
            const ridgeY = evalRidgeHeight(samples, x);
            const y = THREE.MathUtils.lerp(-9, ridgeY, s);

            // 3D forward slope and alpine ridge spurs so moonlight shades the facets.
            const spur = Math.sin(x * 0.13 + depth * 0.35) * Math.sin(s * Math.PI) * 2.1;
            const z = (1 - s) * 10.5 + spur;
            positions.push(x, y, z);

            tmpCol.copy(baseCol).lerp(midCol, THREE.MathUtils.smoothstep(s, 0.0, 0.65));
            const snowLine =
                THREE.MathUtils.smoothstep(s, 0.56, 0.96) *
                THREE.MathUtils.smoothstep(ridgeY, 2.5, 12.5);
            const moonSide = THREE.MathUtils.clamp(0.65 - x * 0.004, 0.35, 1.0);
            tmpCol.lerp(snowCol, snowLine * 0.52 * moonSide);
            colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
        }
    }

    const rowStride = xSegs + 1;
    for (let iy = 0; iy < yRows; iy++) {
        for (let ix = 0; ix < xSegs; ix++) {
            const a = iy * rowStride + ix;
            const b = a + 1;
            const c = a + rowStride;
            const d = c + 1;
            indices.push(a, b, c);
            indices.push(b, d, c);
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
            color: '#ffffff',
            vertexColors: true,
            roughness: 0.96,
            metalness: 0,
            transparent: opacity < 1,
            opacity,
            side: THREE.DoubleSide
        })
    );

    mesh.position.set(0, -2.1, depth);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
}

const farPeaks = [
    [-110, 3], [-91, 10], [-75, 6], [-55, 15], [-34, 7],
    [-12, 16], [10, 8], [31, 17], [53, 7], [76, 14],
    [96, 8], [112, 12]
];

const middlePeaks = [
    [-112, 0], [-91, 6], [-70, 2], [-48, 11], [-26, 3],
    [-4, 9], [18, 3], [41, 12], [64, 4], [87, 10], [112, 3]
];

const nearPeaks = [
    [-115, -1], [-91, 4], [-68, 0], [-45, 7], [-22, 1],
    [2, 6], [26, 1], [49, 7], [73, 1], [96, 5], [115, 0]
];

createMountainLayer({
    peaks: farPeaks,
    color: '#14243b',
    depth: -72
});

createMountainLayer({
    peaks: middlePeaks,
    color: '#1b3049',
    depth: -57,
    opacity: 0.98
});

createMountainLayer({
    peaks: nearPeaks,
    color: '#223951',
    depth: -43,
    opacity: 0.97
});

function addSnowCap(x, y, z, width, rotation = 0) {
    const shape = new THREE.Shape();

    shape.moveTo(-width / 2, 0);
    shape.quadraticCurveTo(-width * 0.18, width * 0.17, 0, width * 0.23);
    shape.quadraticCurveTo(width * 0.2, width * 0.12, width / 2, 0);
    shape.quadraticCurveTo(width * 0.18, width * 0.04, 0, -width * 0.015);
    shape.quadraticCurveTo(-width * 0.2, width * 0.06, -width / 2, 0);

    const cap = new THREE.Mesh(
        new THREE.ShapeGeometry(shape),
        new THREE.MeshBasicMaterial({
            color: '#a9c4df',
            transparent: true,
            opacity: 0.42,
            side: THREE.DoubleSide,
            depthWrite: false
        })
    );

    cap.position.set(x, y, z);
    cap.rotation.z = rotation;
    scene.add(cap);
}

addSnowCap(-21, 13.2, -71.8, 7, -0.12);
addSnowCap(31, 14.1, -71.8, 8, 0.08);
addSnowCap(-47, 8.7, -56.8, 5, -0.1);
addSnowCap(43, 9.5, -56.8, 6, 0.1);

// ------------------------------------------------------------
// 5. SNOW TERRAIN
// ------------------------------------------------------------
function terrainHeight(x, z) {
    const foothillRise =
        THREE.MathUtils.smoothstep(-z, 18, 62) *
        (2.3 + Math.sin(x * 0.055) * 0.45);

    return -2.45
        + foothillRise
        + Math.sin(x * 0.035 + z * 0.018) * 0.22
        + Math.cos(x * 0.052 - z * 0.025) * 0.16
        + Math.exp(-((x + 22) ** 2) / 900 - ((z - 18) ** 2) / 650) * 0.72
        + Math.exp(-((x - 24) ** 2) / 1100 - ((z - 28) ** 2) / 800) * 0.62
        + Math.exp(-((x - 2) ** 2) / 1700 - ((z - 47) ** 2) / 1200) * 0.42;
}

function createSnowTerrain() {
    const geometry = new THREE.PlaneGeometry(210, 190, 150, 140);
    const positions = geometry.attributes.position;
    const colors = [];

    const shadow = new THREE.Color('#607995');
    const snow = new THREE.Color('#b7cbe0');
    const highlight = new THREE.Color('#e5effa');
    const foothillShadow = new THREE.Color('#28415c');

    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const localY = positions.getY(i);
        const worldZ = 25 - localY;
        const h = terrainHeight(x, worldZ) + 2.45;

        positions.setZ(i, h);

        const mix = THREE.MathUtils.clamp(
            0.55 + h * 0.11 +
            Math.sin(x * 0.08 + worldZ * 0.04) * 0.035,
            0.28,
            0.95
        );

        const c = shadow.clone().lerp(snow, mix);

        if (h > 0.7) {
            c.lerp(highlight, Math.min(0.28, (h - 0.7) * 0.12));
        }

        const farBlend = THREE.MathUtils.smoothstep(-worldZ, 20, 56);
        c.lerp(foothillShadow, farBlend * 0.78);

        colors.push(c.r, c.g, c.b);
    }

    geometry.setAttribute(
        'color',
        new THREE.Float32BufferAttribute(colors, 3)
    );

    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        vertexColors: true,
        roughness: 0.96,
        metalness: 0
    });

    const ground = new THREE.Mesh(geometry, material);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -2.45, 25);
    ground.receiveShadow = true;
    scene.add(ground);

    return ground;
}

const terrain = createSnowTerrain();

// ------------------------------------------------------------
// 6. CHRISTMAS TREE — LARGE CENTRAL HERO OBJECT
// ------------------------------------------------------------
const tree = new THREE.Group();
tree.position.set(0, -1.65, 3.0);
tree.scale.set(1.24, 1.12, 1.18);
scene.add(tree);

const trunkMaterial = new THREE.MeshStandardMaterial({
    color: '#59351f',
    roughness: 0.95
});

const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43, 0.58, 2.35, 18),
    trunkMaterial
);

trunk.position.y = 0.05;
trunk.castShadow = true;
tree.add(trunk);

const branchMaterials = [
    new THREE.MeshStandardMaterial({ color: '#0b4027', roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: '#105333', roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: '#17613a', roughness: 0.9 })
];

const tiers = [
    { y: 1.35, h: 3.55, r: 4.05 },
    { y: 2.75, h: 3.45, r: 3.55 },
    { y: 4.15, h: 3.30, r: 3.02 },
    { y: 5.55, h: 3.10, r: 2.52 },
    { y: 6.90, h: 2.90, r: 2.02 },
    { y: 8.15, h: 2.65, r: 1.48 },
    { y: 9.25, h: 2.35, r: 0.92 }
];


const branchLayers = [];

tiers.forEach((tier, i) => {
    // Each tier gets its own pivot at the bottom of the branch layer.
    const pivot = new THREE.Group();
    pivot.position.y = tier.y - tier.h / 2;
    tree.add(pivot);

    const layer = new THREE.Mesh(
        new THREE.ConeGeometry(tier.r, tier.h, 32, 5),
        branchMaterials[i % branchMaterials.length]
    );

    // Move the cone above its pivot so it swings from its base.
    layer.position.y = tier.h / 2 + tier.h * 0.12;
    layer.castShadow = true;
    layer.receiveShadow = true;
    pivot.add(layer);

    branchLayers.push({
        pivot,
        phase: i * 0.91,
        sway: 0.025 + i * 0.004
    });
});

// Snow dusting attached to each independently moving branch tier.
const snowRimMaterial = new THREE.MeshStandardMaterial({
    color: '#eaf4ff',
    roughness: 1,
    transparent: true,
    opacity: 0.65
});

for (const [idx, tier] of tiers.entries()) {
    const points = [];
    const rimFrac = 0.028;
    const yRimLocal = tier.h * (0.12 + rimFrac);

    for (let i = 0; i < 80; i++) {
        const a = (i / 80) * Math.PI * 2;
        const r = tier.r * (1 - rimFrac) * (0.988 + 0.015 * Math.sin(a * 6 + idx * 1.4));

        points.push(
            new THREE.Vector3(
                Math.cos(a) * r,
                yRimLocal,
                Math.sin(a) * r
            )
        );
    }

    const curve = new THREE.CatmullRomCurve3(points, true);

    const rim = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 96, 0.026, 6, true),
        snowRimMaterial
    );

    branchLayers[idx].pivot.add(rim);
}

// Delicate scalloped snow caps hugging only the upper outer edge of each tier.
let treeSnowAmount = 0.35;
const treeSnowPatches = [];
const treeSnowMantles = [];
const snowMantleMaterial = new THREE.MeshStandardMaterial({
    color: '#e8f2ff',
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity: 0.84
});

for (const [idx, tier] of tiers.entries()) {
    const pivot = branchLayers[idx].pivot;
    const aSegs = 56;
    const sSegs = 4;
    const basePositions = [];
    const fullPositions = [];
    const indices = [];

    for (let iy = 0; iy <= sSegs; iy++) {
        const s = iy / sSegs;
        for (let ix = 0; ix <= aSegs; ix++) {
            const a = (ix / aSegs) * Math.PI * 2;
            const lobe =
                0.026 * Math.sin(a * 6 + idx * 1.4) +
                0.014 * Math.cos(a * 11 - idx * 0.9);
            const uMin = 0.014 + 0.008 * Math.sin(a * 6 + idx * 1.4);
            const uMax = 0.115 + lobe;
            const u = THREE.MathUtils.lerp(uMin, uMax, s);

            const rCone = tier.r * (1 - u);
            const yCone = tier.h * (0.12 + u);
            const cosA = Math.cos(a);
            const sinA = Math.sin(a);

            // Surface-hugging zero-snow position.
            basePositions.push(
                cosA * (rCone + 0.004),
                yCone + 0.003,
                sinA * (rCone + 0.004)
            );

            // Thin, natural snow cap along the outer bough lip (keeps green foliage clear).
            const drift =
                Math.sin(s * Math.PI) * (0.02 + 0.009 * Math.sin(a * 6 + idx * 1.4)) +
                (1 - s) * 0.012;

            fullPositions.push(
                cosA * (rCone + 0.008 + drift * 0.8),
                yCone + 0.008 + drift * 0.65,
                sinA * (rCone + 0.008 + drift * 0.8)
            );
        }
    }

    const rowStride = aSegs + 1;
    for (let iy = 0; iy < sSegs; iy++) {
        for (let ix = 0; ix < aSegs; ix++) {
            const a = iy * rowStride + ix;
            const b = a + 1;
            const c = a + rowStride;
            const d = c + 1;
            indices.push(a, c, b);
            indices.push(b, c, d);
        }
    }

    const mantleGeometry = new THREE.BufferGeometry();
    mantleGeometry.setIndex(indices);
    const posArray = new Float32Array(fullPositions);
    mantleGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    mantleGeometry.computeVertexNormals();

    const mantleMesh = new THREE.Mesh(mantleGeometry, snowMantleMaterial);
    mantleMesh.receiveShadow = true;
    pivot.add(mantleMesh);

    treeSnowMantles.push({
        mesh: mantleMesh,
        posAttr: mantleGeometry.attributes.position,
        basePositions: new Float32Array(basePositions),
        fullPositions: new Float32Array(fullPositions)
    });

    // Register outer-bough anchor points for gust snow-shedding particle bursts.
    const anchorCount = Math.max(5, 9 - idx);
    for (let p = 0; p < anchorCount; p++) {
        const angle = (p / anchorCount) * Math.PI * 2 + idx * 0.47;
        const u = 0.075;
        const r = tier.r * (1 - u);
        treeSnowPatches.push({
            tierIdx: idx,
            localPos: new THREE.Vector3(
                Math.cos(angle) * r,
                tier.h * (0.12 + u),
                Math.sin(angle) * r
            )
        });
    }
}

function getTierIndexForY(treeY) {
    let bestIdx = 0;
    let bestDist = Infinity;

    for (let i = 0; i < tiers.length; i++) {
        const centerY = tiers[i].y + tiers[i].h * 0.12;
        const dist = Math.abs(treeY - centerY);
        if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
        }
    }

    return bestIdx;
}

function attachToTier(object, treeY = object.position.y) {
    const idx = getTierIndexForY(treeY);
    const pivot = branchLayers[idx].pivot;
    object.position.y -= pivot.position.y;
    pivot.add(object);
    return idx;
}




// ------------------------------------------------------------
// 7. GOLDEN GARLAND
// ------------------------------------------------------------
const garlandPoints = [];
const garlandTurns = 7.6;

for (let i = 0; i <= 520; i++) {
    const t = i / 520;
    const a = t * Math.PI * 2 * garlandTurns;
    const y = 0.95 + t * 10.35;
    const radius = 3.92 * (1 - t) + 0.10;

    garlandPoints.push(
        new THREE.Vector3(
            Math.cos(a) * radius,
            y,
            Math.sin(a) * radius
        )
    );
}

const garlandGeometry = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(garlandPoints),
    280,
    0.052,
    8,
    false
);

const garland = new THREE.Mesh(
    garlandGeometry,
    new THREE.MeshStandardMaterial({
        color: '#f4c65d',
        emissive: '#9c6418',
        emissiveIntensity: 0.42,
        metalness: 0.78,
        roughness: 0.25
    })
);

tree.add(garland);

// Precompute smooth tier bindings so the spiral garland flexes with the branches.
const garlandPosAttr = garlandGeometry.attributes.position;
const garlandBasePositions = new Float32Array(garlandPosAttr.array);
const garlandVertexCount = garlandPosAttr.count;
const garlandTierLow = new Uint8Array(garlandVertexCount);
const garlandTierHigh = new Uint8Array(garlandVertexCount);
const garlandTierBlend = new Float32Array(garlandVertexCount);
const tierMidHeights = tiers.map((tier) => tier.y + tier.h * 0.12);

for (let v = 0; v < garlandVertexCount; v++) {
    const by = garlandBasePositions[v * 3 + 1];
    let low = 0;
    let high = 0;
    let blend = 0;

    if (by <= tierMidHeights[0]) {
        low = 0;
        high = 0;
    } else if (by >= tierMidHeights[tierMidHeights.length - 1]) {
        low = tierMidHeights.length - 1;
        high = low;
    } else {
        for (let t = 0; t < tierMidHeights.length - 1; t++) {
            if (by >= tierMidHeights[t] && by <= tierMidHeights[t + 1]) {
                low = t;
                high = t + 1;
                blend = (by - tierMidHeights[t]) / (tierMidHeights[t + 1] - tierMidHeights[t]);
                break;
            }
        }
    }

    garlandTierLow[v] = low;
    garlandTierHigh[v] = high;
    garlandTierBlend[v] = blend;
}

// ------------------------------------------------------------
// 8. FAIRY LIGHTS — INDEPENDENT TWINKLE AND FLICKER
// ------------------------------------------------------------
const bulbPalette = [
    '#ff3434',
    '#ffd447',
    '#35e5a0',
    '#4b9bff',
    '#e77cff',
    '#fff0d0'
];

const bulbs = [];
const bulbGeometry = new THREE.SphereGeometry(0.105, 12, 12);

for (let i = 0; i < 132; i++) {
    const t = i / 132;
    const a = t * Math.PI * 2 * 7.0 + 0.2;
    const y = 1.0 + t * 10.0;
    const r = 4.00 * (1 - t) + 0.12;
    const color = bulbPalette[i % bulbPalette.length];

    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.25,
        roughness: 0.3
    });

    const bulb = new THREE.Mesh(bulbGeometry, material);
    bulb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    attachToTier(bulb, y);

    bulbs.push({
        mesh: bulb,
        phase: Math.random() * Math.PI * 2,
        speed: THREE.MathUtils.randFloat(1.2, 3.8),
        base: THREE.MathUtils.randFloat(0.65, 1.35),
        twinkle: Math.random() > 0.58
    });
}

// ------------------------------------------------------------
// 9. BAUBLES, HANGING BELLS, CANDY CANES, AND PEPPERMINTS
// ------------------------------------------------------------
const ornamentColors = [
    '#c92335',
    '#f1c35b',
    '#d9e7f2',
    '#a91f32',
    '#2f9a68'
];

const ornaments = [];
const baubleBallGeometries = new Map();
const baubleCapGeometries = new Map();
const baubleMaterials = new Map();
const baubleCapMaterial = new THREE.MeshStandardMaterial({
    color: '#d8b45d',
    metalness: 0.8,
    roughness: 0.25
});
const baubleThreadGeometry = new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6);
const baubleThreadMaterial = new THREE.MeshStandardMaterial({ color: '#d8c18b' });

function createBauble(x, y, z, color, radius = 0.22) {
    const group = new THREE.Group();

    if (!baubleBallGeometries.has(radius)) {
        baubleBallGeometries.set(radius, new THREE.SphereGeometry(radius, 20, 20));
        baubleCapGeometries.set(
            radius,
            new THREE.CylinderGeometry(radius * 0.19, radius * 0.23, radius * 0.22, 10)
        );
    }

    if (!baubleMaterials.has(color)) {
        baubleMaterials.set(
            color,
            new THREE.MeshStandardMaterial({
                color,
                metalness: 0.72,
                roughness: 0.2
            })
        );
    }

    const ball = new THREE.Mesh(
        baubleBallGeometries.get(radius),
        baubleMaterials.get(color)
    );

    ball.castShadow = true;
    group.add(ball);

    const cap = new THREE.Mesh(
        baubleCapGeometries.get(radius),
        baubleCapMaterial
    );

    cap.position.y = radius * 0.95;
    group.add(cap);

    const thread = new THREE.Mesh(baubleThreadGeometry, baubleThreadMaterial);

    thread.position.y = radius + 0.12;
    group.add(thread);

    group.position.set(x, y, z);
    attachToTier(group, y);
    ornaments.push(group);

    return group;
}

const ornamentRows = [
    { y: 1.95, r: 3.48, n: 13 },
    { y: 3.35, r: 3.00, n: 12 },
    { y: 4.75, r: 2.58, n: 11 },
    { y: 6.15, r: 2.15, n: 9 },
    { y: 7.55, r: 1.68, n: 8 },
    { y: 8.85, r: 1.15, n: 7 }
];

ornamentRows.forEach((row, ri) => {
    for (let i = 0; i < row.n; i++) {
        const a = (i / row.n) * Math.PI * 2 + ri * 0.31;

        createBauble(
            Math.cos(a) * row.r,
            row.y,
            Math.sin(a) * row.r,
            ornamentColors[(i + ri) % ornamentColors.length],
            i % 3 === 0 ? 0.25 : 0.19
        );
    }
});

// Golden jingle bells.
const bells = [];
const bellGoldMaterial = new THREE.MeshStandardMaterial({
    color: '#f4c24e',
    metalness: 0.82,
    roughness: 0.2
});
const bellBodyGeometry = new THREE.SphereGeometry(0.17, 18, 16);
const bellOpeningGeometry = new THREE.TorusGeometry(0.145, 0.035, 8, 18);
const bellClapperGeometry = new THREE.SphereGeometry(0.045, 10, 10);
const bellLoopGeometry = new THREE.TorusGeometry(0.055, 0.018, 6, 12);

function createBell(x, y, z, scale = 1) {
    const bell = new THREE.Group();

    // Offset internal parts so the top loop sits at the pivot origin (0, 0, 0).
    const body = new THREE.Mesh(bellBodyGeometry, bellGoldMaterial);
    body.scale.set(1, 1.12, 1);
    body.position.y = -0.19;
    bell.add(body);

    const opening = new THREE.Mesh(bellOpeningGeometry, bellGoldMaterial);
    opening.position.y = -0.3;
    bell.add(opening);

    const clapper = new THREE.Mesh(bellClapperGeometry, bellGoldMaterial);
    clapper.position.y = -0.37;
    bell.add(clapper);

    const loop = new THREE.Mesh(bellLoopGeometry, bellGoldMaterial);
    loop.position.y = 0;
    bell.add(loop);

    bell.position.set(x, y + 0.17 * scale, z);
    bell.scale.setScalar(scale);
    attachToTier(bell, y);

    bells.push({
        mesh: bell,
        phase: Math.random() * Math.PI * 2
    });
}

createBell(-2.65, 2.65, 1.45, 1.0);
createBell(2.45, 4.35, 1.3, 0.92);
createBell(-1.65, 6.25, 1.05, 0.85);
createBell(1.05, 8.05, 0.65, 0.82);
createBell(0.2, 3.55, 2.45, 0.78);

// Candy canes: white curved tubes with red bands.
const candyCaneWhiteMaterial = new THREE.MeshStandardMaterial({
    color: '#fff5e9',
    roughness: 0.35
});
const candyCaneRedMaterial = new THREE.MeshStandardMaterial({
    color: '#d92535',
    roughness: 0.35
});
const candyCanePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.42, 0),
    new THREE.Vector3(0, 0.92, 0),
    new THREE.Vector3(0.02, 1.25, 0),
    new THREE.Vector3(0.18, 1.43, 0),
    new THREE.Vector3(0.42, 1.39, 0),
    new THREE.Vector3(0.5, 1.18, 0)
]);
const candyCaneTubeGeometry = new THREE.TubeGeometry(candyCanePath, 48, 0.105, 10, false);
const candyCaneBandGeometry = new THREE.TorusGeometry(0.105, 0.027, 6, 14);

function createCandyCane(x, y, z, scale = 1, rotation = 0) {
    const cane = new THREE.Group();

    const white = new THREE.Mesh(candyCaneTubeGeometry, candyCaneWhiteMaterial);
    cane.add(white);

    for (let i = 0; i < 6; i++) {
        const band = new THREE.Mesh(candyCaneBandGeometry, candyCaneRedMaterial);
        band.position.set(0, 0.18 + i * 0.17, 0);
        band.rotation.x = Math.PI / 2;
        cane.add(band);
    }

    cane.position.set(x, y, z);
    cane.scale.setScalar(scale);
    cane.rotation.z = rotation;
    attachToTier(cane, y);

    return cane;
}

createCandyCane(-2.95, 3.2, 1.25, 0.78, -0.18);
createCandyCane(2.75, 5.0, 1.05, 0.72, 0.2);
createCandyCane(-1.45, 7.1, 0.65, 0.62, -0.12);
createCandyCane(1.2, 2.0, 2.25, 0.7, 0.15);

// Peppermint discs with alternating red and white details.
const peppermintBaseGeometry = new THREE.CylinderGeometry(0.25, 0.25, 0.105, 32);
const peppermintBaseMaterial = new THREE.MeshStandardMaterial({
    color: '#fff5ed',
    roughness: 0.32
});
const peppermintStripeGeometry = new THREE.BoxGeometry(0.075, 0.018, 0.29);
const peppermintStripeMaterial = new THREE.MeshStandardMaterial({
    color: '#d92d3b',
    roughness: 0.35
});

function createPeppermint(x, y, z, scale = 1) {
    const group = new THREE.Group();

    const base = new THREE.Mesh(peppermintBaseGeometry, peppermintBaseMaterial);
    base.rotation.x = Math.PI / 2;
    group.add(base);

    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const stripe = new THREE.Mesh(peppermintStripeGeometry, peppermintStripeMaterial);

        stripe.position.set(
            Math.cos(a) * 0.035,
            0.065,
            Math.sin(a) * 0.035
        );

        stripe.rotation.y = -a * 0.55;
        group.add(stripe);
    }

    group.position.set(x, y, z);
    group.scale.setScalar(scale);
    group.rotation.y = Math.random() * Math.PI;
    attachToTier(group, y);

    return group;
}

createPeppermint(-1.9, 4.4, 1.7, 0.8);
createPeppermint(1.65, 6.65, 1.0, 0.72);
createPeppermint(-0.65, 8.25, 0.75, 0.62);

// Small lollipops.
const lollipopStickGeometry = new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8);
const lollipopStickMaterial = new THREE.MeshStandardMaterial({ color: '#fff0dc' });
const lollipopSweetGeometry = new THREE.SphereGeometry(0.22, 20, 20);

function createLollipop(x, y, z, color, scale = 1) {
    const group = new THREE.Group();

    const stick = new THREE.Mesh(lollipopStickGeometry, lollipopStickMaterial);
    stick.position.y = -0.34;
    group.add(stick);

    const sweet = new THREE.Mesh(
        lollipopSweetGeometry,
        new THREE.MeshStandardMaterial({
            color,
            roughness: 0.24,
            metalness: 0.08
        })
    );

    sweet.position.y = 0.08;
    group.add(sweet);

    group.position.set(x, y, z);
    group.scale.setScalar(scale);
    attachToTier(group, y);
}

createLollipop(2.05, 3.45, 1.5, '#e83b50', 0.85);
createLollipop(-2.05, 6.0, 0.9, '#f2c64e', 0.78);

// ------------------------------------------------------------
// 10. GOLDEN STAR TOPPER
// ------------------------------------------------------------
function makeStarShape(outer, inner, points = 5) {
    const shape = new THREE.Shape();

    for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;

        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
    }

    shape.closePath();
    return shape;
}

const starMaterial = new THREE.MeshStandardMaterial({
    color: '#ffdf83',
    emissive: '#ffbd39',
    emissiveIntensity: 2.4,
    metalness: 0.55,
    roughness: 0.2
});

const treeStar = new THREE.Mesh(
    new THREE.ExtrudeGeometry(
        makeStarShape(0.82, 0.36),
        {
            depth: 0.16,
            bevelEnabled: true,
            bevelSegments: 3,
            bevelSize: 0.045,
            bevelThickness: 0.045
        }
    ),
    starMaterial
);

treeStar.position.set(0, 11.45, 0);
attachToTier(treeStar, 11.45);

const starLight = new THREE.PointLight('#ffd66d', 34, 16);
starLight.position.set(0, 11.8, 0.55);
attachToTier(starLight, 11.45);

// ------------------------------------------------------------
// 11. PRESENTS — PLACED IN FRONT OF TREE AND ABOVE SNOW
// ------------------------------------------------------------
const giftStyles = [
    { body: '#a91f32', ribbon: '#f5d27c' },
    { body: '#15533a', ribbon: '#e8c15d' },
    { body: '#d2a13d', ribbon: '#fff0c5' },
    { body: '#243f78', ribbon: '#e0edff' },
    { body: '#79283c', ribbon: '#f7e5bd' },
    { body: '#8e3d22', ribbon: '#f5d27c' }
];

const presents = [];

function createPresent(x, z, size, styleIndex, rotation = 0) {
    const style = giftStyles[styleIndex % giftStyles.length];
    const group = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
        color: style.body,
        roughness: 0.42,
        metalness: 0.08
    });

    const ribbonMat = new THREE.MeshStandardMaterial({
        color: style.ribbon,
        roughness: 0.28,
        metalness: 0.45,
        emissive: style.ribbon,
        emissiveIntensity: 0.08
    });

    const h = size * 0.72;

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(size, h, size),
        bodyMat
    );

    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const lid = new THREE.Mesh(
        new THREE.BoxGeometry(size * 1.08, size * 0.14, size * 1.08),
        bodyMat
    );

    lid.position.y = h + size * 0.04;
    lid.castShadow = true;
    group.add(lid);

    const ribbonA = new THREE.Mesh(
        new THREE.BoxGeometry(size * 0.15, h + size * 0.15, size * 1.02),
        ribbonMat
    );

    ribbonA.position.y = h / 2 + size * 0.04;
    group.add(ribbonA);

    const ribbonB = new THREE.Mesh(
        new THREE.BoxGeometry(size * 1.02, h + size * 0.15, size * 0.15),
        ribbonMat
    );

    ribbonB.position.y = h / 2 + size * 0.04;
    group.add(ribbonB);

    // Two bow loops and a centre knot.
    for (const side of [-1, 1]) {
        const loop = new THREE.Mesh(
            new THREE.TorusGeometry(size * 0.13, size * 0.035, 8, 18),
            ribbonMat
        );

        loop.position.set(side * size * 0.12, h + size * 0.2, 0);
        loop.scale.set(1, 0.68, 1);
        group.add(loop);
    }

    const knot = new THREE.Mesh(
        new THREE.SphereGeometry(size * 0.065, 10, 10),
        ribbonMat
    );

    knot.position.y = h + size * 0.17;
    group.add(knot);

    group.position.set(x, terrainHeight(x, z) + 0.025, z);
    group.rotation.y = rotation;
    scene.add(group);
    presents.push(group);

    return group;
}

// Compact, balanced semicircle in front of the tree.
createPresent(-5.0, 8.0, 1.28, 0, -0.12);
createPresent(5.0, 8.0, 1.24, 1, 0.15);
createPresent(-3.45, 9.7, 1.02, 2, 0.12);
createPresent(3.45, 9.7, 1.04, 3, -0.1);
createPresent(-1.25, 10.9, 0.82, 4, 0.08);
createPresent(1.25, 10.9, 0.80, 5, -0.08);

// ------------------------------------------------------------
// 12. TWO MATCHING VINTAGE STREETLIGHTS
// ------------------------------------------------------------
const streetlights = [];

function createStreetlight(x, z) {
    const group = new THREE.Group();

    const iron = new THREE.MeshStandardMaterial({
        color: '#172832',
        metalness: 0.72,
        roughness: 0.3
    });

    const brass = new THREE.MeshStandardMaterial({
        color: '#c49a4c',
        metalness: 0.82,
        roughness: 0.24
    });

    const glass = new THREE.MeshStandardMaterial({
        color: '#ffda91',
        emissive: '#ffb84d',
        emissiveIntensity: 2.1,
        transparent: true,
        opacity: 0.92
    });

    const groundY = terrainHeight(x, z);

    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.62, 0.28, 18),
        iron
    );

    base.position.y = 0.14;
    group.add(base);

    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.15, 5.7, 16),
        iron
    );

    pole.position.y = 3.0;
    pole.castShadow = true;
    group.add(pole);

    for (const y of [0.55, 5.3, 5.75]) {
        const collar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16),
            brass
        );

        collar.position.y = y;
        group.add(collar);
    }

    const lantern = new THREE.Group();

    const glassBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 1.0, 0.78),
        glass
    );

    lantern.add(glassBox);

    for (const [fx, fz] of [
        [-0.39, -0.39],
        [0.39, -0.39],
        [-0.39, 0.39],
        [0.39, 0.39]
    ]) {
        const post = new THREE.Mesh(
            new THREE.BoxGeometry(0.065, 1.12, 0.065),
            iron
        );

        post.position.set(fx, 0, fz);
        lantern.add(post);
    }

    const roof = new THREE.Mesh(
        new THREE.ConeGeometry(0.68, 0.58, 4),
        iron
    );

    roof.position.y = 0.78;
    roof.rotation.y = Math.PI / 4;
    lantern.add(roof);

    const foot = new THREE.Mesh(
        new THREE.ConeGeometry(0.5, 0.3, 4),
        iron
    );

    foot.position.y = -0.65;
    foot.rotation.y = Math.PI / 4;
    lantern.add(foot);

    const finial = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 12, 12),
        brass
    );

    finial.position.y = 1.12;
    lantern.add(finial);

    lantern.position.y = 5.55;
    group.add(lantern);

    const lamp = new THREE.PointLight('#ffbd68', 62, 17, 2);
    lamp.position.set(0, 5.5, 0);
    group.add(lamp);

    group.position.set(x, groundY, z);
    scene.add(group);

    streetlights.push({ group, lamp, glass });
}

createStreetlight(-8.2, 8.2);
createStreetlight(8.2, 8.2);

// Warm light pool near the tree.
const treeWarmLight = new THREE.PointLight('#f5c96d', 15, 20);
treeWarmLight.position.set(0, 4, 8);
scene.add(treeWarmLight);

// ------------------------------------------------------------
// 13. CONTINUOUS 3D SNOWFALL WITH DRIFT AND GUSTS
// ------------------------------------------------------------
const snowCount = 850;
const snowPositions = new Float32Array(snowCount * 3);
const snowSizes = new Float32Array(snowCount);
const snowSpeeds = new Float32Array(snowCount);
const snowDrifts = new Float32Array(snowCount);
const snowPhases = new Float32Array(snowCount);

for (let i = 0; i < snowCount; i++) {
    const j = i * 3;

    snowPositions[j] = THREE.MathUtils.randFloat(-34, 34);
    snowPositions[j + 1] = THREE.MathUtils.randFloat(-2, 34);
    snowPositions[j + 2] = THREE.MathUtils.randFloat(-42, 30);

    snowSizes[i] = THREE.MathUtils.randFloat(0.65, 1.85);
    snowSpeeds[i] = THREE.MathUtils.randFloat(1.0, 3.6);
    snowDrifts[i] = THREE.MathUtils.randFloat(-0.45, 0.45);
    snowPhases[i] = Math.random() * Math.PI * 2;
}

const snowGeometry = new THREE.BufferGeometry();

snowGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(snowPositions, 3)
);
snowGeometry.setAttribute(
    'aSize',
    new THREE.BufferAttribute(snowSizes, 1)
);

const snowMaterial = new THREE.ShaderMaterial({
    uniforms: {
        uScale: { value: getPointScale() },
        uOpacity: { value: 0.86 },
        uMap: { value: softCircleTexture },
        uColor: { value: new THREE.Color('#f4f8ff') },
        uFogColor: { value: scene.fog.color },
        uFogDensity: { value: scene.fog.density }
    },
    vertexShader: `
        uniform float uScale;
        attribute float aSize;
        varying float vFogDepth;

        void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mvPosition;
            vFogDepth = -mvPosition.z;
            gl_PointSize = clamp(0.24 * aSize * uScale / max(-mvPosition.z, 1.0), 1.2, 18.0);
        }
    `,
    fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uColor;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform float uOpacity;
        varying float vFogDepth;

        void main() {
            vec4 tex = texture2D(uMap, gl_PointCoord);
            float alpha = tex.a * uOpacity;
            if (alpha < 0.01) discard;
            float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
            vec3 col = mix(uColor * tex.rgb, uFogColor, clamp(fogFactor, 0.0, 1.0));
            gl_FragColor = vec4(col, alpha);
        }
    `,
    transparent: true,
    depthWrite: false
});

const snowfall = new THREE.Points(snowGeometry, snowMaterial);
snowfall.frustumCulled = false;
scene.add(snowfall);

let wind = 0;
let baseWind = 0;
let targetBaseWind = 0;
let nextBaseWindChange = 0;
let gustDirection = 1;
let gustStrength = 0;
let gustDuration = 3.6;
let gustElapsed = 0;
let gustActive = false;
let nextGustTime = 7.5;
let blizzard = 0;

// Snow particles blown off the Christmas tree during strong wind gusts.
const gustSnowCapacity = 220;
const gustSnowPositions = new Float32Array(gustSnowCapacity * 3);
const gustSnowVelocities = [];
const gustSnowLives = new Float32Array(gustSnowCapacity);
const gustSnowMaxLives = new Float32Array(gustSnowCapacity);

for (let i = 0; i < gustSnowCapacity; i++) {
    gustSnowVelocities.push(new THREE.Vector3());
    gustSnowLives[i] = 0;
    gustSnowMaxLives[i] = 1;
}

const gustSnowGeometry = new THREE.BufferGeometry();
gustSnowGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(gustSnowPositions, 3)
);
gustSnowGeometry.setDrawRange(0, 0);

const gustSnowMaterial = new THREE.PointsMaterial({
    color: '#eef6ff',
    map: softCircleTexture,
    size: 0.24,
    transparent: true,
    opacity: 0.85,
    alphaTest: 0.01,
    sizeAttenuation: true,
    depthWrite: false
});

const treeGustSnow = new THREE.Points(gustSnowGeometry, gustSnowMaterial);
treeGustSnow.frustumCulled = false;
tree.add(treeGustSnow);

// ------------------------------------------------------------
// 14. FIREWORKS — LAUNCH FROM MOUNTAIN RIDGE, BEHIND TREE
// ------------------------------------------------------------
const rockets = [];
const fireworkParticles = [];
let nextFireworkTime = 1.8;
const rocketGeometry = new THREE.SphereGeometry(0.15, 8, 8);

const fireworkColors = [
    '#ffcf62',
    '#ff526d',
    '#6bdcff',
    '#c18aff',
    '#7df0b0',
    '#fff0d2'
];

function ridgeHeightAt(x) {
    const waves =
        3.1 +
        Math.sin(x * 0.105) * 1.6 +
        Math.cos(x * 0.19) * 0.85;

    return Math.max(2.0, waves);
}

function launchRocket() {
    // Launch to left/right of the tree silhouette so explosions stay clear in the sky.
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * THREE.MathUtils.randFloat(10, 27);
    const y = ridgeHeightAt(x);
    const z = THREE.MathUtils.randFloat(-50, -45);

    const targetY = THREE.MathUtils.randFloat(15.5, 23.0);

    const color = new THREE.Color(
        fireworkColors[
            Math.floor(Math.random() * fireworkColors.length)
        ]
    );

    const material = new THREE.MeshBasicMaterial({ color });

    const mesh = new THREE.Mesh(rocketGeometry, material);

    mesh.position.set(x, y, z);
    scene.add(mesh);

    const trailPositions = new Float32Array([x, y, z, x, y, z]);
    const trailGeometry = new THREE.BufferGeometry();
    trailGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(trailPositions, 3)
    );

    const trail = new THREE.Line(
        trailGeometry,
        new THREE.LineBasicMaterial({
            color,
            transparent: true,
            opacity: 0.85
        })
    );

    scene.add(trail);

    rockets.push({
        mesh,
        trail,
        trailPositions,
        color,
        targetY,
        velocity: THREE.MathUtils.randFloat(8.8, 11.8),
        previous: mesh.position.clone()
    });
}

function explodeFirework(position, color) {
    const count = Math.floor(
        THREE.MathUtils.randFloat(65, 105)
    );

    const secondary = Math.random() > 0.55;

    for (let i = 0; i < count; i++) {
        const direction = new THREE.Vector3(
            THREE.MathUtils.randFloatSpread(2),
            THREE.MathUtils.randFloatSpread(2),
            THREE.MathUtils.randFloatSpread(1.1)
        ).normalize();

        const speed = THREE.MathUtils.randFloat(
            2.0,
            secondary ? 7.5 : 6.0
        );
        const life = THREE.MathUtils.randFloat(1.1, 2.0);

        fireworkParticles.push({
            position: position.clone(),
            velocity: direction.multiplyScalar(speed),
            color: color.clone(),
            life,
            maxLife: life,
            size: THREE.MathUtils.randFloat(0.055, 0.105),
            gravity: THREE.MathUtils.randFloat(2.2, 4.5)
        });
    }
}

const fireworkCapacity = 1600;
const fireworkPositions = new Float32Array(fireworkCapacity * 3);
const fireworkColorsArray = new Float32Array(fireworkCapacity * 3);
const fireworkSizes = new Float32Array(fireworkCapacity);

const fireworkGeometry = new THREE.BufferGeometry();

fireworkGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(fireworkPositions, 3)
);

fireworkGeometry.setAttribute(
    'color',
    new THREE.BufferAttribute(fireworkColorsArray, 3)
);

fireworkGeometry.setAttribute(
    'aSize',
    new THREE.BufferAttribute(fireworkSizes, 1)
);

const fireworkMaterial = new THREE.ShaderMaterial({
    uniforms: {
        uScale: { value: getPointScale() }
    },
    vertexShader: `
        uniform float uScale;
        attribute vec3 color;
        attribute float aSize;
        varying vec3 vColor;

        void main() {
            vColor = color;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mvPosition;
            gl_PointSize = clamp(aSize * 6.4 * uScale / max(-mvPosition.z, 1.0), 2.5, 22.0);
        }
    `,
    fragmentShader: `
        varying vec3 vColor;

        void main() {
            vec2 uv = gl_PointCoord - vec2(0.5);
            float dist = length(uv);
            if (dist > 0.5) discard;
            float glow = smoothstep(0.5, 0.02, dist);
            float core = pow(glow, 0.72);
            gl_FragColor = vec4(vColor * (0.45 + core * 0.95), core);
        }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
});

const fireworkDisplay = new THREE.Points(
    fireworkGeometry,
    fireworkMaterial
);
fireworkDisplay.frustumCulled = false;

scene.add(fireworkDisplay);


// ------------------------------------------------------------
// 15. SANTA'S MOONLIGHT FLIGHT
// ------------------------------------------------------------

const santaFlight = new THREE.Group();
scene.add(santaFlight);

const santaSilhouetteBaseEmissive = 0.42;
const santaSilhouette = new THREE.MeshStandardMaterial({
    color: '#1b3152',
    emissive: '#223e66',
    emissiveIntensity: santaSilhouetteBaseEmissive,
    roughness: 0.75,
    metalness: 0.15
});

function santaPart(parent, geometry, x, y, z, sx = 1, sy = 1, sz = 1) {
    const mesh = new THREE.Mesh(geometry, santaSilhouette);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);
    return mesh;
}

function santaRod(parent, start, end, radius = 0.045) {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const direction = new THREE.Vector3().subVectors(b, a);

    const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, direction.length(), 7),
        santaSilhouette
    );

    rod.position.copy(a).add(b).multiplyScalar(0.5);
    rod.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize()
    );

    parent.add(rod);
    return rod;
}

// Santa's sleigh body.
const sleigh = new THREE.Group();
santaFlight.add(sleigh);

santaPart(
    sleigh,
    new THREE.SphereGeometry(0.7, 16, 12),
    -1.5, 0.15, 0,
    1.8, 0.55, 0.65
);

santaPart(
    sleigh,
    new THREE.BoxGeometry(1.7, 0.12, 0.9),
    -1.5, -0.18, 0
);

// Sleigh runners.
for (const side of [-0.38, 0.38]) {
    const runner = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.5, -0.42, side),
        new THREE.Vector3(-2.1, -0.48, side),
        new THREE.Vector3(-0.9, -0.48, side),
        new THREE.Vector3(-0.25, -0.3, side),
        new THREE.Vector3(-0.1, -0.05, side)
    ]);

    sleigh.add(new THREE.Mesh(
        new THREE.TubeGeometry(runner, 28, 0.055, 7, false),
        santaSilhouette
    ));
}

// Santa's body and head.
santaPart(
    sleigh,
    new THREE.SphereGeometry(0.43, 16, 12),
    -1.55, 0.75, 0,
    0.85, 1.05, 0.8
);

santaPart(
    sleigh,
    new THREE.SphereGeometry(0.28, 16, 12),
    -1.5, 1.35, 0
);

// Santa's hat.
santaPart(
    sleigh,
    new THREE.ConeGeometry(0.25, 0.62, 10),
    -1.48, 1.75, 0
);

// Four reindeer in two pairs (lead reindeer at front x = 3.2 is Rudolph).
const reindeer = [];
let rudolphNoseLight = null;
const rudolphNoseBaseIntensity = 1.4;

function createReindeer(x, z, isRudolph = false) {
    const deer = new THREE.Group();
    deer.position.set(x, 0, z);
    santaFlight.add(deer);

    // Body.
    santaPart(
        deer,
        new THREE.SphereGeometry(0.42, 14, 10),
        0, 0.42, 0,
        1.35, 0.75, 0.65
    );

    // Neck and head.
    santaRod(deer, [0.28, 0.55, 0], [0.58, 1.0, 0], 0.13);

    santaPart(
        deer,
        new THREE.SphereGeometry(0.2, 12, 10),
        0.68, 1.08, 0,
        1.0, 1.1, 0.85
    );

    // Rudolph's glowing red nose on the lead reindeer only.
    if (isRudolph) {
        const noseMaterial = new THREE.MeshStandardMaterial({
            color: '#ff2424',
            emissive: '#ff1414',
            emissiveIntensity: 3.0,
            roughness: 0.25,
            transparent: true,
            opacity: 1
        });

        const nose = new THREE.Mesh(
            new THREE.SphereGeometry(0.105, 16, 12),
            noseMaterial
        );

        nose.position.set(0.87, 1.03, 0);
        deer.add(nose);

        const noseGlow = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: softCircleTexture,
                color: '#ff2e2e',
                transparent: true,
                opacity: 0.88,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        noseGlow.position.copy(nose.position);
        noseGlow.scale.set(0.72, 0.72, 1);
        deer.add(noseGlow);

        rudolphNoseLight = new THREE.PointLight('#ff2222', rudolphNoseBaseIntensity, 3.0);
        rudolphNoseLight.position.copy(nose.position);
        deer.add(rudolphNoseLight);
    }

    // Four legs pivoted cleanly from their hip/shoulder joints.
    for (const side of [-1, 1]) {
        for (const front of [-1, 1]) {
            const legX = front === 1 ? 0.28 : -0.27;
            const legZ = side * 0.2;

            const hip = new THREE.Group();
            hip.position.set(legX, 0.35, legZ);
            deer.add(hip);

            santaRod(
                hip,
                [0, 0, 0],
                [0.08, -0.47, 0],
                0.045
            );

            reindeer.push({ leg: hip, phase: side * 0.8 + front });
        }
    }

    // Antlers.
    santaRod(deer, [0.59, 1.2, -0.09], [0.52, 1.65, -0.12], 0.045);
    santaRod(deer, [0.52, 1.45, -0.12], [0.3, 1.62, -0.12], 0.035);
    santaRod(deer, [0.52, 1.45, -0.12], [0.7, 1.68, -0.12], 0.035);

    santaRod(deer, [0.59, 1.2, 0.09], [0.52, 1.65, 0.12], 0.045);
    santaRod(deer, [0.52, 1.45, 0.12], [0.3, 1.62, 0.12], 0.035);
    santaRod(deer, [0.52, 1.45, 0.12], [0.7, 1.68, 0.12], 0.035);

    return deer;
}

createReindeer(0.2, 0, false);
createReindeer(1.7, -0.35, false);
createReindeer(1.7, 0.35, false);
createReindeer(3.2, 0, true);

// Harness connecting the reindeer to the sleigh.
santaRod(santaFlight, [-0.2, 0.0, 0], [0.2, 0.45, 0], 0.035);
santaRod(santaFlight, [-0.2, 0.0, 0], [3.4, 0.45, 0], 0.035);

// Subtle golden magical trail behind Santa's sleigh.
const trailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.5, 0.05, 0),
    new THREE.Vector3(-3.2, 0.22, 0.05),
    new THREE.Vector3(-4.0, 0.08, 0),
    new THREE.Vector3(-4.8, -0.12, -0.04)
]);

const trailMaterial = new THREE.MeshBasicMaterial({
    color: '#ffd879',
    transparent: true,
    opacity: 0.48
});

const santaTrail = new THREE.Mesh(
    new THREE.TubeGeometry(trailCurve, 40, 0.025, 6, false),
    trailMaterial
);

santaFlight.add(santaTrail);

// Flight placement: slightly in front of the moon.
santaFlight.position.set(-38, 19.8, -43.5);
santaFlight.scale.setScalar(1.25);
santaFlight.visible = false;

const santaFlightDuration = 16;
const santaFlightInterval = 25;
const santaFadeDuration = 2.5;
const santaMaterialEntries = [];
const seenSantaMaterials = new Set();

santaFlight.traverse((object) => {
    if ((!object.isMesh && !object.isSprite) || !object.material) return;

    const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

    materials.forEach((material) => {
        if (seenSantaMaterials.has(material)) return;
        seenSantaMaterials.add(material);

        const baseOpacity = material.opacity;
        material.transparent = true;
        material.opacity = 0;
        material.depthWrite = false;

        santaMaterialEntries.push({ material, baseOpacity });
    });
});


// ------------------------------------------------------------
// 16. ANIMATION
// ------------------------------------------------------------
let lastFrameTime = performance.now();
let elapsed = 0;

function updateSnow(delta, time) {
    if (time > nextBaseWindChange) {
        targetBaseWind = THREE.MathUtils.randFloat(-0.38, 0.38);
        nextBaseWindChange = time + THREE.MathUtils.randFloat(5.0, 9.0);
    }

    baseWind = THREE.MathUtils.damp(baseWind, targetBaseWind, 0.42, delta);

    if (!gustActive && time >= nextGustTime) {
        gustActive = true;
        gustElapsed = 0;
        gustDuration = THREE.MathUtils.randFloat(6.2, 8.6);
        gustDirection = Math.random() > 0.5 ? 1 : -1;
        nextGustTime = time + gustDuration + THREE.MathUtils.randFloat(9.5, 15.0);
    }

    let targetGust = 0;
    if (gustActive) {
        gustElapsed += delta;
        const progress = gustElapsed / gustDuration;
        if (progress >= 1) {
            gustActive = false;
        } else {
            // Raised cosine envelope for gradual build-up and smooth decay.
            targetGust = 0.5 * (1 - Math.cos(Math.PI * 2 * progress)) * 1.38;
        }
    }

    gustStrength = THREE.MathUtils.damp(gustStrength, targetGust, 1.65, delta);
    wind = THREE.MathUtils.damp(wind, baseWind + gustDirection * gustStrength, 1.85, delta);

    blizzard = THREE.MathUtils.damp(
        blizzard,
        THREE.MathUtils.clamp(Math.abs(wind) * 0.52, 0.06, 0.78),
        0.65,
        delta
    );

    for (let i = 0; i < snowCount; i++) {
        const j = i * 3;

        snowPositions[j] += (
            snowDrifts[i] +
            wind * (0.75 + snowSpeeds[i] * 0.35)
        ) * delta;

        snowPositions[j + 1] -= (
            snowSpeeds[i] + blizzard * 1.65
        ) * delta;

        snowPositions[j + 2] +=
            Math.sin(time * 0.8 + snowPhases[i]) * 0.14 * delta;

        if (snowPositions[j] < -36) snowPositions[j] = 36;
        if (snowPositions[j] > 36) snowPositions[j] = -36;

        if (snowPositions[j + 2] < -42) snowPositions[j + 2] = 30;
        if (snowPositions[j + 2] > 30) snowPositions[j + 2] = -42;

        if (snowPositions[j + 1] < -3) {
            snowPositions[j + 1] = THREE.MathUtils.randFloat(28, 35);
            snowPositions[j] = THREE.MathUtils.randFloat(-34, 34);
            snowPositions[j + 2] = THREE.MathUtils.randFloat(-42, 30);
        }
    }

    snowGeometry.attributes.position.needsUpdate = true;
    snowMaterial.uniforms.uOpacity.value = 0.78 + blizzard * 0.18;
}

function updateTreeGustSnow(delta, gustIntensity) {
    if (gustIntensity > 0.35 && treeSnowAmount > 0.08 && treeSnowPatches.length > 0) {
        let spawns = Math.min(4, Math.ceil(gustIntensity * 3));
        for (let i = 0; i < gustSnowCapacity && spawns > 0; i++) {
            if (gustSnowLives[i] <= 0) {
                const patch =
                    treeSnowPatches[Math.floor(Math.random() * treeSnowPatches.length)];
                const pivotY = branchLayers[patch.tierIdx].pivot.position.y;
                const j = i * 3;

                gustSnowPositions[j] =
                    patch.localPos.x + THREE.MathUtils.randFloatSpread(0.28);
                gustSnowPositions[j + 1] =
                    patch.localPos.y + pivotY + THREE.MathUtils.randFloatSpread(0.15);
                gustSnowPositions[j + 2] =
                    patch.localPos.z + THREE.MathUtils.randFloatSpread(0.28);

                gustSnowVelocities[i].set(
                    wind * THREE.MathUtils.randFloat(2.2, 4.0) +
                        THREE.MathUtils.randFloatSpread(0.5),
                    THREE.MathUtils.randFloat(0.25, 1.5),
                    THREE.MathUtils.randFloatSpread(1.1)
                );

                const life = THREE.MathUtils.randFloat(0.75, 1.45);
                gustSnowLives[i] = life;
                gustSnowMaxLives[i] = life;
                spawns--;
            }
        }
    }

    let activeCount = 0;
    for (let i = 0; i < gustSnowCapacity; i++) {
        if (gustSnowLives[i] > 0) {
            gustSnowLives[i] -= delta;
            if (gustSnowLives[i] <= 0) continue;

            const v = gustSnowVelocities[i];
            v.x += wind * 1.4 * delta;
            v.y -= 1.85 * delta;

            const j = i * 3;
            gustSnowPositions[j] += v.x * delta;
            gustSnowPositions[j + 1] += v.y * delta;
            gustSnowPositions[j + 2] += v.z * delta;

            const k = activeCount * 3;
            if (k !== j) {
                gustSnowPositions[k] = gustSnowPositions[j];
                gustSnowPositions[k + 1] = gustSnowPositions[j + 1];
                gustSnowPositions[k + 2] = gustSnowPositions[j + 2];
                gustSnowVelocities[activeCount].copy(v);
                gustSnowLives[activeCount] = gustSnowLives[i];
                gustSnowMaxLives[activeCount] = gustSnowMaxLives[i];
                gustSnowLives[i] = 0;
            }
            activeCount++;
        }
    }

    gustSnowGeometry.setDrawRange(0, activeCount);
    if (activeCount > 0) {
        gustSnowGeometry.attributes.position.needsUpdate = true;
    }
}

function updateFireworks(delta, time) {
    if (time >= nextFireworkTime) {
        launchRocket();
        nextFireworkTime = time + THREE.MathUtils.randFloat(2.8, 5.2);
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i];

        rocket.previous.copy(rocket.mesh.position);
        rocket.mesh.position.y += rocket.velocity * delta;
        rocket.velocity -= 1.0 * delta;

        rocket.trailPositions[0] = rocket.previous.x;
        rocket.trailPositions[1] = rocket.previous.y;
        rocket.trailPositions[2] = rocket.previous.z;
        rocket.trailPositions[3] = rocket.mesh.position.x;
        rocket.trailPositions[4] = rocket.mesh.position.y;
        rocket.trailPositions[5] = rocket.mesh.position.z;
        rocket.trail.geometry.attributes.position.needsUpdate = true;

        if (
            rocket.mesh.position.y >= rocket.targetY ||
            rocket.velocity <= 0
        ) {
            explodeFirework(
                rocket.mesh.position.clone(),
                rocket.color
            );

            scene.remove(rocket.mesh);
            scene.remove(rocket.trail);

            rocket.mesh.material.dispose();
            rocket.trail.geometry.dispose();
            rocket.trail.material.dispose();

            rockets.splice(i, 1);
        }
    }

    for (let i = fireworkParticles.length - 1; i >= 0; i--) {
        const p = fireworkParticles[i];

        p.life -= delta;
        p.velocity.y -= p.gravity * delta;
        p.position.addScaledVector(p.velocity, delta);
        p.velocity.multiplyScalar(0.985);

        if (p.life <= 0) {
            fireworkParticles.splice(i, 1);
        }
    }

    const count = Math.min(
        fireworkParticles.length,
        fireworkCapacity
    );

    for (let i = 0; i < count; i++) {
        const p = fireworkParticles[i];
        const j = i * 3;

        fireworkPositions[j] = p.position.x;
        fireworkPositions[j + 1] = p.position.y;
        fireworkPositions[j + 2] = p.position.z;

        const fade = Math.max(0, p.life / p.maxLife);

        fireworkColorsArray[j] = p.color.r * fade;
        fireworkColorsArray[j + 1] = p.color.g * fade;
        fireworkColorsArray[j + 2] = p.color.b * fade;

        fireworkSizes[i] = p.size * (0.55 + fade * 0.75);
    }

    fireworkGeometry.setDrawRange(0, count);
    fireworkGeometry.attributes.position.needsUpdate = true;
    fireworkGeometry.attributes.color.needsUpdate = true;
    fireworkGeometry.attributes.aSize.needsUpdate = true;
}

const tierCosZ = new Float32Array(tiers.length);
const tierSinZ = new Float32Array(tiers.length);
const tierCosX = new Float32Array(tiers.length);
const tierSinX = new Float32Array(tiers.length);

let animationFrameId = null;

function animate() {
    animationFrameId = requestAnimationFrame(animate);

    if (document.hidden) return;

    const now = performance.now();
    const delta = Math.min(Math.max((now - lastFrameTime) * 0.001, 0), 0.033);
    lastFrameTime = now;
    elapsed += delta;

    // Moon glow.
    moonGlow.material.opacity =
        0.072 + Math.sin(elapsed * 0.65) * 0.009;

    stars.rotation.y = elapsed * 0.0009;
    stars.material.uniforms.uTime.value = elapsed;

    // Independent flickering and twinkling lights.
    bulbs.forEach(bulb => {
        const wave = 0.5 + 0.5 * Math.sin(
            elapsed * bulb.speed + bulb.phase
        );

        const randomTwinkle = bulb.twinkle
            ? wave
            : 0.35 + wave * 0.28;

        bulb.mesh.material.emissiveIntensity =
            bulb.base * (0.55 + randomTwinkle * 1.05);
    });

    // Tree topper glow.
    treeStar.rotation.y = Math.sin(elapsed * 0.55) * 0.08;

    starMaterial.emissiveIntensity =
        2.15 + Math.sin(elapsed * 2.0) * 0.55;

    starLight.intensity =
        31 + Math.sin(elapsed * 2.0) * 6;

    // Update snow & wind first so tree sway and snow shedding react smoothly.
    updateSnow(delta, elapsed);

    const gustIntensity = THREE.MathUtils.smoothstep(
        Math.max(gustStrength, Math.abs(wind)),
        0.65,
        1.28
    );

    // Whole tree responds gently to the breeze and gusts.
    tree.rotation.z =
        Math.sin(elapsed * 0.45) * 0.007 - wind * 0.013;
    tree.rotation.x =
        Math.cos(elapsed * 0.38) * 0.005 + Math.abs(wind) * 0.004;

    // Individual branch tier movement (synchronized with decorations).
    branchLayers.forEach((branch, i) => {
        const gustFlutter = gustIntensity > 0.05
            ? Math.sin(elapsed * (4.8 + i * 0.65) + branch.phase) * 0.011 * gustIntensity
            : 0;
        const windLean = -wind * (0.011 + i * 0.0026);

        const rz =
            Math.sin(elapsed * 1.15 + branch.phase) * branch.sway * 0.75 +
            windLean +
            gustFlutter;

        const rx =
            Math.cos(elapsed * 0.92 + branch.phase) * branch.sway * 0.5 +
            Math.cos(elapsed * 2.4 + branch.phase) * Math.abs(wind) * 0.005;

        branch.pivot.rotation.z = rz;
        branch.pivot.rotation.x = rx;

        tierCosZ[i] = Math.cos(rz);
        tierSinZ[i] = Math.sin(rz);
        tierCosX[i] = Math.cos(rx);
        tierSinX[i] = Math.sin(rx);
    });

    // Keep the golden spiral garland deformed smoothly with the tier sways.
    const garlandArr = garlandPosAttr.array;
    for (let v = 0; v < garlandVertexCount; v++) {
        const idx3 = v * 3;
        const bx = garlandBasePositions[idx3];
        const by = garlandBasePositions[idx3 + 1];
        const bz = garlandBasePositions[idx3 + 2];

        const l = garlandTierLow[v];
        const h = garlandTierHigh[v];
        const t = garlandTierBlend[v];

        const py = THREE.MathUtils.lerp(
            branchLayers[l].pivot.position.y,
            branchLayers[h].pivot.position.y,
            t
        );
        const cz = THREE.MathUtils.lerp(tierCosZ[l], tierCosZ[h], t);
        const sz = THREE.MathUtils.lerp(tierSinZ[l], tierSinZ[h], t);
        const cx = THREE.MathUtils.lerp(tierCosX[l], tierCosX[h], t);
        const sx = THREE.MathUtils.lerp(tierSinX[l], tierSinX[h], t);

        const dy = by - py;
        const y1 = dy * cx - bz * sx;
        const z1 = dy * sx + bz * cx;

        garlandArr[idx3] = bx * cz - y1 * sz;
        garlandArr[idx3 + 1] = bx * sz + y1 * cz + py;
        garlandArr[idx3 + 2] = z1;
    }
    garlandPosAttr.needsUpdate = true;

    // Jingle bells respond to wind from their hanging loops.
    bells.forEach(bell => {
        bell.mesh.rotation.z =
            Math.sin(elapsed * 1.7 + bell.phase) *
            (0.05 + Math.abs(wind) * 0.028);
    });

    // Warm streetlight flicker.
    streetlights.forEach((lamp, i) => {
        lamp.lamp.intensity =
            60 + Math.sin(elapsed * (2.3 + i * 0.25) + i) * 2.2;

        lamp.glass.emissiveIntensity =
            1.85 + Math.sin(elapsed * 2.1 + i) * 0.16;
    });

    // Snow slowly builds up on the upper branch edges, then gusts gradually blow it away.
    const snowTarget = THREE.MathUtils.lerp(1.0, 0.03, gustIntensity);
    const snowRate = THREE.MathUtils.lerp(0.095, 1.35, gustIntensity);

    treeSnowAmount = THREE.MathUtils.damp(
        treeSnowAmount,
        snowTarget,
        snowRate,
        delta
    );

    const showSnow = treeSnowAmount > 0.025;
    treeSnowMantles.forEach((mantle) => {
        mantle.mesh.visible = showSnow;
        if (!showSnow) return;

        const arr = mantle.posAttr.array;
        const base = mantle.basePositions;
        const full = mantle.fullPositions;
        for (let i = 0; i < arr.length; i++) {
            arr[i] = base[i] + (full[i] - base[i]) * treeSnowAmount;
        }
        mantle.posAttr.needsUpdate = true;
    });

    snowMantleMaterial.opacity = THREE.MathUtils.clamp(treeSnowAmount * 0.88, 0, 0.84);
    snowRimMaterial.opacity = 0.12 + 0.55 * treeSnowAmount;

    updateTreeGustSnow(delta, gustIntensity);
    updateFireworks(delta, elapsed);

    // Santa flies across the moon with smooth fading.
    const flightTime = elapsed % santaFlightInterval;

    if (flightTime < santaFlightDuration) {
        const progress = flightTime / santaFlightDuration;

        santaFlight.visible = true;

        santaFlight.position.x = THREE.MathUtils.lerp(-38, 38, progress);

        santaFlight.position.y =
            19.8 + Math.sin(progress * Math.PI * 2) * 0.45;

        santaFlight.rotation.z =
            Math.sin(elapsed * 2.2) * 0.025;

        // Smooth fade in and fade out.
        const fadeIn = THREE.MathUtils.smoothstep(
            progress,
            0,
            santaFadeDuration / santaFlightDuration
        );

        const fadeOut = 1 - THREE.MathUtils.smoothstep(
            progress,
            1 - santaFadeDuration / santaFlightDuration,
            1
        );

        const opacity = Math.min(fadeIn, fadeOut);

        santaMaterialEntries.forEach(({ material, baseOpacity }) => {
            material.opacity = baseOpacity * opacity;
            if (material === santaSilhouette) {
                material.emissiveIntensity = santaSilhouetteBaseEmissive * opacity;
                material.transparent = opacity < 0.99;
                material.depthWrite = opacity >= 0.99;
            }
        });

        if (rudolphNoseLight) {
            rudolphNoseLight.intensity = rudolphNoseBaseIntensity * opacity;
        }

        // Reindeer leg movement.
        reindeer.forEach((item, i) => {
            item.leg.rotation.z =
                Math.sin(elapsed * 7 + item.phase + i) * 0.32;
        });
    } else {
        santaFlight.visible = false;
    }

    renderer.render(scene, camera);
}

// ------------------------------------------------------------
// 17. RESPONSIVE RESIZING AND VISIBILITY
// ------------------------------------------------------------
function handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
    );

    updateResponsiveCamera();

    const pointScale = getPointScale();
    stars.material.uniforms.uScale.value = pointScale;
    snowMaterial.uniforms.uScale.value = pointScale;
    fireworkMaterial.uniforms.uScale.value = pointScale;
}

window.addEventListener('resize', handleResize);

// Pause animation while the browser tab is hidden.
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (animationFrameId !== null) {
            cancelAnimationFrame(animationFrameId);
        }
        animationFrameId = null;
    } else if (animationFrameId === null) {
        lastFrameTime = performance.now();
        animate();
    }
});

// ------------------------------------------------------------
// 17. START APPLICATION
// ------------------------------------------------------------
animate();

console.log(
    '❄️ Winter Wonderland — complete 3D Christmas scene initialized.'
);

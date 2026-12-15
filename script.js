
// ======================================================
// WINTER WONDERLAND
// Cinematic Christmas Night Experience
// ======================================================

const canvas = document.getElementById("winterCanvas");
const ctx = canvas.getContext("2d");

let W, H, DPR;

let snowflakes = [];
let wind = 0;
let blizzardIntensity = 0;

// ======================================================
// CANVAS SETUP
// ======================================================

function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);

    W = window.innerWidth;
    H = window.innerHeight;

    canvas.width = W * DPR;
    canvas.height = H * DPR;

    canvas.style.width = W + "px";
    canvas.style.height = H + "px";

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

window.addEventListener("resize", resize);
resize();

const treeX = () => W * 0.5;
const groundY = () => H * 0.87;
const treeHeight = () => Math.min(H * 0.57, W * 0.49);

// ======================================================
// RANDOM HELPERS
// ======================================================

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function choose(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// ======================================================
// SNOWFALL AND BLIZZARDS
// ======================================================

class Snowflake {
    constructor(initial = false) {
        this.reset(initial);
    }

    reset(initial = false) {
        this.x = random(0, W);
        this.y = initial ? random(0, H) : -15;

        this.radius = random(0.6, 3.4);
        this.baseSpeed = random(0.5, 1.7);
        this.drift = random(-0.35, 0.35);
        this.opacity = random(0.3, 0.95);
        this.sway = random(0, Math.PI * 2);
    }

    update(time) {
        const sway =
            Math.sin(time * 0.0015 + this.sway) * 0.45;

        const windEffect =
            wind * (0.5 + this.radius * 0.35);

        this.x += this.drift + sway + windEffect;

        this.y +=
            this.baseSpeed +
            blizzardIntensity * 3.2;

        // Horizontal wrapping
        if (this.x < -20) {
            this.x = W + 20;
        } else if (this.x > W + 20) {
            this.x = -20;
        }

        // Recycle flakes after they leave the bottom.
        if (this.y > H + 20) {
            this.y = -15;
            this.x = random(0, W);
        }
    }

    draw() {
        ctx.save();

        ctx.globalAlpha = this.opacity;

        if (blizzardIntensity > 0.4) {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);

            ctx.lineTo(
                this.x - wind * 2.5,
                this.y - (4 + blizzardIntensity * 13)
            );

            ctx.strokeStyle = "#e8f5ff";
            ctx.lineWidth = this.radius;
            ctx.lineCap = "round";
            ctx.stroke();
        } else {
            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y,
                this.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#ffffff";
            ctx.shadowBlur = 9;
            ctx.shadowColor = "#c9eaff";
            ctx.fill();
        }

        ctx.restore();
    }
}

for (let i = 0; i < 240; i++) {
    snowflakes.push(new Snowflake(true));
}

// ======================================================
// DYNAMIC WEATHER CONTROLLER
// ======================================================

let weatherTargetWind = 0;
let weatherTargetBlizzard = 0;
let nextWeatherShift = 0;
let lastWeatherTime = 0;

function updateWeather(time) {
    const delta = lastWeatherTime === 0
        ? 1
        : Math.min(
            2.5,
            Math.max(0.25, (time - lastWeatherTime) / 16.67)
        );

    lastWeatherTime = time;

    if (time >= nextWeatherShift) {
        // Mostly gentle wind, with occasional strong gusts.
        weatherTargetWind = random(-0.75, 0.75);

        weatherTargetBlizzard = Math.random() < 0.18
            ? random(0.45, 1)
            : random(0, 0.18);

        nextWeatherShift = time + random(3500, 7500);
    }

    const smoothing = 1 - Math.pow(0.94, delta);

    wind += (weatherTargetWind - wind) * smoothing;

    blizzardIntensity +=
        (weatherTargetBlizzard - blizzardIntensity) * smoothing;
}

function drawSnow(time) {
    updateWeather(time);

    // Increase snowfall density during stronger weather.
    const desiredCount =
        240 + Math.round(blizzardIntensity * 70);

    while (snowflakes.length < desiredCount) {
        snowflakes.push(new Snowflake(true));
    }

    while (snowflakes.length > desiredCount) {
        snowflakes.pop();
    }

    snowflakes.forEach(flake => {
        flake.update(time);
        flake.draw();
    });
}

// ======================================================
// BACKGROUND AND ENVIRONMENT
// ======================================================

function drawBackground(time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);

    gradient.addColorStop(0, "#030817");
    gradient.addColorStop(0.45, "#091a35");
    gradient.addColorStop(0.75, "#142d49");
    gradient.addColorStop(1, "#1c3955");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Distant stars
    for (let i = 0; i < 90; i++) {
        const x = (i * 137.5) % W;
        const y = (i * 83.7) % (H * 0.68);

        const pulse =
            0.4 + 0.6 * Math.sin(time * 0.001 + i);

        ctx.globalAlpha = pulse * 0.65;
        ctx.fillStyle = "#dcecff";

        ctx.beginPath();
        ctx.arc(
            x,
            y,
            i % 3 === 0 ? 1.5 : 0.8,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Moon
    const moonX = W * 0.82;
    const moonY = H * 0.23;
    const moonSize = Math.min(40, W * 0.045);

    ctx.save();

    ctx.beginPath();
    ctx.arc(moonX, moonY, moonSize, 0, Math.PI * 2);

    ctx.fillStyle = "#fff4d0";
    ctx.shadowBlur = 55;
    ctx.shadowColor = "#dceaff";
    ctx.fill();

    ctx.restore();

    // Distant winter mountains
    ctx.fillStyle = "#10243b";

    ctx.beginPath();
    ctx.moveTo(0, H * 0.73);

    ctx.quadraticCurveTo(
        W * 0.22, H * 0.59,
        W * 0.48, H * 0.75
    );

    ctx.quadraticCurveTo(
        W * 0.76, H * 0.61,
        W, H * 0.72
    );

    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();

    // Snowy foreground hills
    ctx.fillStyle = "#cbdff1";

    ctx.beginPath();
    ctx.moveTo(0, H * 0.87);

    ctx.quadraticCurveTo(
        W * 0.25, H * 0.83,
        W * 0.5, H * 0.87
    );

    ctx.quadraticCurveTo(
        W * 0.75, H * 0.82,
        W, H * 0.87
    );

    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();

    // Foreground snow highlights
    ctx.fillStyle = "rgba(255,255,255,0.55)";

    ctx.beginPath();
    ctx.moveTo(0, H * 0.885);

    ctx.quadraticCurveTo(
        W * 0.5, H * 0.86,
        W, H * 0.885
    );

    ctx.lineTo(W, H * 0.91);

    ctx.quadraticCurveTo(
        W * 0.5, H * 0.89,
        0, H * 0.91
    );

    ctx.fill();
}

// ======================================================
// STREETLIGHTS
// ======================================================

function drawStreetlight(x, y, time, scale = 1) {
    ctx.save();

    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const flicker =
        0.93 + Math.sin(time * 0.004 + x) * 0.04;

    // Light glow on snowy ground
    const groundGlow = ctx.createRadialGradient(
        0, -5, 5,
        0, -5, 110
    );

    groundGlow.addColorStop(
        0,
        `rgba(255,205,105,${0.2 * flicker})`
    );

    groundGlow.addColorStop(
        1,
        "rgba(255,205,105,0)"
    );

    ctx.fillStyle = groundGlow;

    ctx.beginPath();
    ctx.ellipse(0, 0, 110, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lamp post
    ctx.fillStyle = "#18242c";

    ctx.fillRect(-4, -155, 8, 155);
    ctx.fillRect(-15, -155, 30, 5);

    // Decorative base
    ctx.fillRect(-10, -9, 20, 9);

    // Curved lamp arm
    ctx.strokeStyle = "#27343c";
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.moveTo(0, -155);
    ctx.quadraticCurveTo(0, -185, 20, -185);
    ctx.stroke();

    // Lantern frame
    ctx.fillStyle = "#28353b";
    ctx.fillRect(11, -195, 20, 31);

    // Lantern glass
    ctx.fillStyle = `rgba(255,222,145,${flicker})`;
    ctx.shadowBlur = 30;
    ctx.shadowColor = "#ffc65d";

    ctx.fillRect(14, -192, 14, 24);

    ctx.shadowBlur = 0;

    // Lantern roof
    ctx.beginPath();
    ctx.moveTo(8, -195);
    ctx.lineTo(34, -195);
    ctx.lineTo(29, -203);
    ctx.lineTo(13, -203);
    ctx.closePath();

    ctx.fillStyle = "#303d42";
    ctx.fill();

    // Lantern top
    ctx.fillRect(18, -207, 6, 5);

    // Warm light beam
    ctx.beginPath();
    ctx.moveTo(13, -166);
    ctx.lineTo(-52, 0);
    ctx.lineTo(95, 0);
    ctx.lineTo(28, -166);
    ctx.closePath();

    const beam = ctx.createLinearGradient(
        0, -160, 0, 0
    );

    beam.addColorStop(
        0,
        `rgba(255,210,130,${0.08 * flicker})`
    );

    beam.addColorStop(
        1,
        "rgba(255,210,130,0)"
    );

    ctx.fillStyle = beam;
    ctx.fill();

    ctx.restore();
}

// Two streetlights framing the scene.
function drawStreetlights(time) {
    const scale = Math.max(0.48, Math.min(0.88, H / 900));
    const y = groundY() + 1;

    drawStreetlight(W * 0.105, y, time, scale);
    drawStreetlight(W * 0.895, y, time, scale);
}

// ======================================================
// CHRISTMAS TREE LIGHTS
// ======================================================

const lights = [];

function createLights() {
    lights.length = 0;

    const colors = [
        "#ffe28a",
        "#ff5476",
        "#69dfff",
        "#ffffff",
        "#aaff9a"
    ];

    for (let i = 0; i < 105; i++) {
        const y = random(0.1, 0.91);

        lights.push({
            x: random(-1, 1) * y * 0.37,
            y,
            radius: random(1.3, 2.7),
            color: choose(colors),
            phase: random(0, Math.PI * 2),
            speed: random(1, 3)
        });
    }
}

createLights();



// ======================================================
// STAR DRAWING
// ======================================================

function drawStar(x, y, outer, inner, points = 5) {
    ctx.beginPath();

    for (let i = 0; i < points * 2; i++) {
        const angle =
            -Math.PI / 2 + i * Math.PI / points;

        const radius = i % 2 === 0 ? outer : inner;

        const px = x + Math.cos(angle) * radius;
        const py = y + Math.sin(angle) * radius;

        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }

    ctx.closePath();
    ctx.fill();
}

// ======================================================
// CHRISTMAS TREE
// ======================================================

function drawTree(time) {
    const x = treeX();
    const base = groundY();
    const height = treeHeight();
    const top = base - height;

    // Ground shadow
    ctx.save();

    ctx.beginPath();
    ctx.ellipse(
        x, base + 4,
        height * 0.43, 13,
        0, 0, Math.PI * 2
    );

    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fill();

    ctx.restore();

    // Trunk
    ctx.fillStyle = "#54321f";

    ctx.fillRect(
        x - 13,
        base - height * 0.16,
        26,
        height * 0.16
    );

    // Layered branches
    for (let layer = 0; layer < 6; layer++) {
        const start =
            top + height * (0.08 + layer * 0.125);

        const end = Math.min(
            base - height * 0.06,
            start + height * 0.34
        );

        const width =
            height * (0.13 + layer * 0.055);

        const gradient = ctx.createLinearGradient(
            x - width, start,
            x + width, end
        );

        gradient.addColorStop(0, "#063c29");
        gradient.addColorStop(0.35, "#087347");
        gradient.addColorStop(0.65, "#108b4d");
        gradient.addColorStop(1, "#03432b");

        ctx.save();

        ctx.beginPath();
        ctx.moveTo(x, start);

        ctx.bezierCurveTo(
            x - width * 0.4, start + height * 0.08,
            x - width * 0.75, end - height * 0.08,
            x - width, end
        );

        ctx.quadraticCurveTo(
            x - width * 0.5, end - height * 0.04,
            x, end + height * 0.015
        );

        ctx.quadraticCurveTo(
            x + width * 0.5, end - height * 0.04,
            x + width, end
        );

        ctx.bezierCurveTo(
            x + width * 0.75, end - height * 0.08,
            x + width * 0.4, start + height * 0.08,
            x, start
        );

        ctx.closePath();

        ctx.fillStyle = gradient;
        ctx.shadowBlur = 14;
        ctx.shadowColor = "rgba(0,70,35,0.4)";
        ctx.fill();

        ctx.strokeStyle = "rgba(120,210,140,0.12)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    }

    // ==================================================
    // SPIRAL GOLDEN GARLAND
    // ==================================================

    ctx.save();
    ctx.beginPath();

    const garlandPoints = [];

    for (let i = 0; i <= 280; i++) {
        const t = i / 280;
        const yRatio = 0.16 + t * 0.73;

        const widthAtY =
            height * yRatio * 0.41;

        const wave = Math.sin(t * Math.PI * 12);

        const px = x + wave * widthAtY * 0.88;
        const py = top + height * yRatio;

        garlandPoints.push({ x: px, y: py });

        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }

    ctx.strokeStyle = "#d7a34c";
    ctx.lineWidth = 3;
    ctx.shadowBlur = 12;
    ctx.shadowColor = "#ffd36c";
    ctx.stroke();

    ctx.restore();

    // Tiny LEDs along the garland
    garlandPoints.forEach((point, i) => {
        if (i % 9 !== 0) return;

        const pulse =
            (Math.sin(time * 0.004 + i * 0.3) + 1) / 2;

        const color = [
            "#ffe28a",
            "#ff6684",
            "#79dfff",
            "#aaff9c"
        ][Math.floor(i / 9) % 4];

        ctx.save();

        ctx.globalAlpha = 0.3 + pulse * 0.7;
        ctx.fillStyle = color;
        ctx.shadowBlur = 9 + pulse * 14;
        ctx.shadowColor = color;

        ctx.beginPath();
        ctx.arc(
            point.x,
            point.y,
            1.8 + pulse * 1.2,
            0,
            Math.PI * 2
        );

        ctx.fill();
        ctx.restore();
    });

    // ==================================================
    // BAUBLES
    // ==================================================

    const decorations = [
        [-0.12, 0.28, "#e84048"],
        [0.12, 0.32, "#eac15b"],
        [-0.23, 0.43, "#d9a94e"],
        [0.22, 0.46, "#d83c54"],
        [-0.09, 0.56, "#e8c56b"],
        [0.13, 0.61, "#b72e43"],
        [-0.29, 0.68, "#c5dce9"],
        [0.28, 0.71, "#e7b64f"],
        [-0.12, 0.78, "#d73e49"],
        [0.11, 0.82, "#e8d18a"]
    ];

    decorations.forEach(([bx, by, color]) => {
        const px = x + bx * height;
        const py = top + by * height;

        const gradient = ctx.createRadialGradient(
            px - 2, py - 3, 1,
            px, py, 7
        );

        gradient.addColorStop(0, "#ffffff");
        gradient.addColorStop(0.3, color);
        gradient.addColorStop(1, "#48231e");

        ctx.save();

        ctx.fillStyle = gradient;
        ctx.shadowBlur = 10;
        ctx.shadowColor = color;

        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });

    // ==================================================
    // GOLDEN BELLS
    // ==================================================

    [
        [-0.2, 0.38],
        [0.19, 0.55],
        [-0.15, 0.72]
    ].forEach(([bx, by]) => {
        const px = x + bx * height;
        const py = top + by * height;

        ctx.save();

        ctx.fillStyle = "#f5c75b";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#ffcf62";

        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillRect(px - 4, py + 3, 8, 3);

        ctx.restore();
    });

    // ==================================================
    // INDEPENDENT TWINKLING LED LIGHTS
    // ==================================================

    lights.forEach(light => {
        const px = x + light.x * height;
        const py = top + light.y * height;

        const pulse =
            (Math.sin(
                time * 0.003 * light.speed + light.phase
            ) + 1) / 2;

        const radius =
            light.radius * (0.75 + pulse * 0.5);

        ctx.save();

        ctx.globalAlpha = 0.2 + pulse * 0.8;
        ctx.fillStyle = light.color;
        ctx.shadowBlur = 12 + pulse * 18;
        ctx.shadowColor = light.color;

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });

    // ==================================================
    // GLOWING TREE STAR
    // ==================================================

    const starPulse =
        0.9 + Math.sin(time * 0.003) * 0.12;

    ctx.save();

    // The first branch begins at 8% of tree height.
    // The star's bottom point meets this exact position.
    const treeTipY = top + height * 0.08;

    ctx.translate(x, treeTipY - 21);
    ctx.scale(starPulse, starPulse);

    ctx.shadowBlur = 35;
    ctx.shadowColor = "#ffe58a";
    ctx.fillStyle = "#fff2a6";

    drawStar(0, 0, 21, 9);

    // Star sparkle rays
    ctx.strokeStyle = "rgba(255,240,180,0.85)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-29, 0);
    ctx.lineTo(29, 0);
    ctx.moveTo(0, -29);
    ctx.lineTo(0, 29);
    ctx.stroke();

    ctx.restore();
}

// ======================================================
// CHRISTMAS PRESENTS
// ======================================================

function drawPresent(x, y, size, color, ribbonColor) {
    ctx.save();

    // Present shadow
    ctx.fillStyle = "rgba(0,0,0,0.3)";

    ctx.beginPath();
    ctx.ellipse(
        x + size * 0.08,
        y + size * 0.9,
        size * 0.62,
        size * 0.13,
        0, 0, Math.PI * 2
    );

    ctx.fill();

    // Box gradient
    const boxGradient = ctx.createLinearGradient(
        x - size / 2,
        y,
        x + size / 2,
        y + size
    );

    boxGradient.addColorStop(0, color);
    boxGradient.addColorStop(0.5, color);
    boxGradient.addColorStop(1, "#351b25");

    ctx.fillStyle = boxGradient;
    ctx.shadowBlur = 12;
    ctx.shadowColor = color;

    ctx.fillRect(
        x - size / 2,
        y + size * 0.15,
        size,
        size * 0.72
    );

    // Lid
    ctx.fillStyle = color;

    ctx.fillRect(
        x - size * 0.57,
        y + size * 0.08,
        size * 1.14,
        size * 0.17
    );

    // Vertical ribbon
    ctx.fillStyle = ribbonColor;

    ctx.fillRect(
        x - size * 0.09,
        y + size * 0.08,
        size * 0.18,
        size * 0.79
    );

    // Horizontal ribbon
    ctx.fillRect(
        x - size * 0.57,
        y + size * 0.13,
        size * 1.14,
        size * 0.1
    );

    // Bow
    ctx.strokeStyle = ribbonColor;
    ctx.lineWidth = size * 0.09;
    ctx.lineCap = "round";

    ctx.beginPath();

    ctx.ellipse(
        x - size * 0.13,
        y - size * 0.02,
        size * 0.17,
        size * 0.12,
        -0.4, 0, Math.PI * 2
    );

    ctx.ellipse(
        x + size * 0.13,
        y - size * 0.02,
        size * 0.17,
        size * 0.12,
        0.4, 0, Math.PI * 2
    );

    ctx.stroke();

    ctx.restore();
}

// ======================================================
// PRESENT DISPLAY
// ======================================================

function drawPresents() {
    const base = groundY();

    const presents = [
        {
            x: W * 0.34,
            size: 42,
            color: "#b82036",
            ribbon: "#f5d16b"
        },
        {
            x: W * 0.39,
            size: 34,
            color: "#176b45",
            ribbon: "#e9d5a0"
        },
        {
            x: W * 0.65,
            size: 47,
            color: "#9e2037",
            ribbon: "#f3d36b"
        },
        {
            x: W * 0.71,
            size: 31,
            color: "#d39a36",
            ribbon: "#fff0c1"
        }
    ];

    presents.forEach(present => {
        drawPresent(
            present.x,
            base - present.size * 0.85,
            present.size,
            present.color,
            present.ribbon
        );
    });
}



// ======================================================
// FIREWORK LAUNCH POINTS ON THE MOUNTAIN RIDGE
// ======================================================

// These calculations follow the same two quadratic curves
// used by the mountain silhouette in drawBackground().

function getMountainLaunchPoint() {
    const useLeftSide = Math.random() < 0.5;
    const t = random(0.12, 0.88);

    let x;
    let y;

    if (useLeftSide) {
        // First mountain curve
        const x0 = 0;
        const y0 = H * 0.73;

        const cx = W * 0.22;
        const cy = H * 0.59;

        const x1 = W * 0.48;
        const y1 = H * 0.75;

        x =
            (1 - t) * (1 - t) * x0 +
            2 * (1 - t) * t * cx +
            t * t * x1;

        y =
            (1 - t) * (1 - t) * y0 +
            2 * (1 - t) * t * cy +
            t * t * y1;

    } else {
        // Second mountain curve
        const x0 = W * 0.48;
        const y0 = H * 0.75;

        const cx = W * 0.76;
        const cy = H * 0.61;

        const x1 = W;
        const y1 = H * 0.72;

        x =
            (1 - t) * (1 - t) * x0 +
            2 * (1 - t) * t * cx +
            t * t * x1;

        y =
            (1 - t) * (1 - t) * y0 +
            2 * (1 - t) * t * cy +
            t * t * y1;
    }

    // Start just above the mountain ridge.
    return {
        x,
        y: y - 3
    };
}

// ======================================================
// FIREWORK ROCKET
// ======================================================

class Rocket {
    constructor() {
        const launchPoint = getMountainLaunchPoint();

        this.x = launchPoint.x;
        this.y = launchPoint.y;

        this.startX = this.x;
        this.startY = this.y;

        this.targetY = random(H * 0.13, H * 0.43);

        this.speed = random(3.5, 6);
        this.angle = -Math.PI / 2 + random(-0.12, 0.12);

        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;

        this.trail = [];
        this.exploded = false;

        this.color = choose([
            "#ffcf66",
            "#ff6688",
            "#7ce6ff",
            "#d8a0ff",
            "#ffffff",
            "#aaff9c"
        ]);
    }

    update() {
        if (this.exploded) return;

        this.trail.push({
            x: this.x,
            y: this.y
        });

        if (this.trail.length > 12) {
            this.trail.shift();
        }

        this.x += this.vx;
        this.y += this.vy;

        // Slight upward acceleration
        this.vy -= 0.025;

        if (this.y <= this.targetY) {
            this.exploded = true;

            createExplosion(
                this.x,
                this.y,
                this.color
            );
        }
    }

    draw() {
        if (this.exploded) return;

        // Rocket trail
        ctx.save();

        for (let i = 0; i < this.trail.length; i++) {
            const point = this.trail[i];
            const alpha = i / this.trail.length;

            ctx.globalAlpha = alpha * 0.7;
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 12;
            ctx.shadowColor = this.color;

            ctx.beginPath();

            ctx.arc(
                point.x,
                point.y,
                1.5 + alpha * 1.5,
                0,
                Math.PI * 2
            );

            ctx.fill();
        }

        // Rocket head
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// ======================================================
// FIREWORK PARTICLES
// ======================================================

class FireworkParticle {
    constructor(x, y, color, angle, speed) {
        this.x = x;
        this.y = y;

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.color = color;

        this.alpha = 1;
        this.decay = random(0.009, 0.019);

        this.gravity = 0.045;
        this.friction = 0.985;

        this.size = random(1.3, 3.1);

        this.twinkle = random(0, Math.PI * 2);
    }

    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;

        this.vy += this.gravity;

        this.x += this.vx;
        this.y += this.vy;

        this.alpha -= this.decay;
        this.twinkle += 0.15;
    }

    draw() {
        if (this.alpha <= 0) return;

        const pulse =
            0.65 + Math.sin(this.twinkle) * 0.35;

        ctx.save();

        ctx.globalAlpha = Math.max(0, this.alpha) * pulse;

        ctx.fillStyle = this.color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    }
}

// ======================================================
// FIREWORK EXPLOSIONS
// ======================================================

const rockets = [];
const particles = [];

function createExplosion(x, y, color) {
    const particleCount = Math.floor(random(65, 105));

    // Main circular burst
    for (let i = 0; i < particleCount; i++) {
        const angle =
            (Math.PI * 2 * i) / particleCount +
            random(-0.08, 0.08);

        const speed = random(1.5, 5.5);

        particles.push(
            new FireworkParticle(
                x,
                y,
                color,
                angle,
                speed
            )
        );
    }

    // Extra inner sparkle burst
    for (let i = 0; i < 22; i++) {
        const angle = random(0, Math.PI * 2);
        const speed = random(0.5, 2.5);

        particles.push(
            new FireworkParticle(
                x,
                y,
                "#fff4c2",
                angle,
                speed
            )
        );
    }
}

// ======================================================
// FIREWORK SCHEDULING
// ======================================================

let lastRocketTime = 0;
let nextRocketDelay = random(900, 1800);

function updateFireworks(time) {
    // Launch rockets at varying intervals
    if (time - lastRocketTime > nextRocketDelay) {
        rockets.push(new Rocket());

        lastRocketTime = time;
        nextRocketDelay = random(900, 2200);
    }

    // Update rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
        rockets[i].update();

        if (rockets[i].exploded) {
            rockets.splice(i, 1);
        }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();

        if (particles[i].alpha <= 0) {
            particles.splice(i, 1);
        }
    }
}

function drawFireworks() {
    rockets.forEach(rocket => rocket.draw());
    particles.forEach(particle => particle.draw());
}

// ======================================================
// MAIN ANIMATION LOOP
// ======================================================

let animationFrame = 0;

function animate(time = 0) {
    animationFrame = requestAnimationFrame(animate);

    // Clear canvas
    ctx.clearRect(0, 0, W, H);

    // Background and scenery
    drawBackground(time);

    // Streetlights
    drawStreetlights(time);

    // Fireworks appear behind the tree
    updateFireworks(time);
    drawFireworks();

    // Christmas tree
    drawTree(time);

    // Presents
    drawPresents();

    // Snowfall in the foreground
    drawSnow(time);
}

// ======================================================
// START
// ======================================================

animate();

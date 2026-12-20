// ======================================
// HARPOON CAPSTAN
// HTML5 CANVAS GAME
// ======================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let currentLevel = 0;
let gameState = "playing";
let time = 0;
let beat = 0;

const gravity = 0.7;

// PLAYER
const player = {
    x: 60,
    y: 430,
    width: 28,
    height: 38,
    speed: 5,
    velocityY: 0,
    jumping: false
};

// INPUT
const keys = {};

document.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;

    if (event.code === "Space") {
        event.preventDefault();
        jump();
    }

    if (event.key.toLowerCase() === "e") {
        activateShard();
    }

    if (event.key.toLowerCase() === "r") {
        restartGame();
    }

    if (event.key.toLowerCase() === "n" &&
        gameState === "won") {
        nextLevel();
    }
});

document.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

// LEVEL DATA
const levels = [
    {
        name: "First Reflection",
        tempo: 70,
        platforms: 4,
        crumble: false
    },
    {
        name: "Split Rhythm",
        tempo: 90,
        platforms: 5,
        crumble: true
    },
    {
        name: "Threefold Echo",
        tempo: 105,
        platforms: 6,
        crumble: true
    },
    {
        name: "Changing Symphony",
        tempo: 120,
        platforms: 7,
        crumble: true
    },
    {
        name: "Final Resonance",
        tempo: 140,
        platforms: 8,
        crumble: true
    }
];

let platforms = [];
let shards = [];
let floorTiles = [];

let exit = {
    x: 880,
    y: 450,
    width: 35,
    height: 65
};

// CREATE LEVEL
function createLevel() {

    const level = levels[currentLevel];

    platforms = [];
    shards = [];
    floorTiles = [];

    player.x = 60;
    player.y = 430;
    player.velocityY = 0;
    player.jumping = false;

    gameState = "playing";
    time = 0;
    beat = 0;

    // Starting platform
    platforms.push({
        x: 0,
        y: 520,
        width: 190,
        height: 80,
        moving: false
    });

    // Rhythm platforms
    for (let i = 0; i < level.platforms; i++) {

        let x = 210 + i * 90;
        let y = 430 - (i % 2) * 55;

        platforms.push({
            x: x,
            y: y,
            baseY: y,
            width: 85,
            height: 15,
            moving: true,
            phase: i
        });

        // Symmetry shards
        if (i % 2 === 0) {
            shards.push({
                x: x + 40,
                y: y - 65,
                active: false
            });
        }
    }

    // Crumbling floor
    if (level.crumble) {

        for (let i = 0; i < 5; i++) {

            floorTiles.push({
                x: 200 + i * 48,
                y: 520,
                width: 45,
                height: 14,
                timer: -1,
                broken: false
            });
        }
    }

    // Ending platform
    platforms.push({
        x: 825,
        y: 520,
        width: 135,
        height: 80,
        moving: false
    });
}

// JUMP
function jump() {

    if (!player.jumping && gameState === "playing") {

        player.velocityY = -13;
        player.jumping = true;
    }
}

// SYMMETRY SHARD
function activateShard() {

    for (let shard of shards) {

        let distance = Math.hypot(
            player.x - shard.x,
            player.y - shard.y
        );

        if (distance < 85) {

            shard.active = !shard.active;

            platforms.forEach(platform => {
                if (platform.moving) {
                    platform.phase += Math.PI;
                }
            });

            break;
        }
    }
}

// UPDATE PLAYER
function updatePlayer() {

    if (keys["a"] || keys["arrowleft"]) {
        player.x -= player.speed;
    }

    if (keys["d"] || keys["arrowright"]) {
        player.x += player.speed;
    }

    player.x = Math.max(
        0,
        Math.min(WIDTH - player.width, player.x)
    );

    player.velocityY += gravity;
    player.y += player.velocityY;

    player.jumping = true;

    // Platform collision
    for (let platform of platforms) {

        if (
            player.velocityY >= 0 &&
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width &&
            player.y + player.height >= platform.y &&
            player.y + player.height - player.velocityY <= platform.y + 8
        ) {

            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.jumping = false;
        }
    }

    // Crumbling tile collision
    for (let tile of floorTiles) {

        if (
            !tile.broken &&
            player.velocityY >= 0 &&
            player.x + player.width > tile.x &&
            player.x < tile.x + tile.width &&
            player.y + player.height >= tile.y &&
            player.y + player.height - player.velocityY <= tile.y + 8
        ) {

            player.y = tile.y - player.height;
            player.velocityY = 0;
            player.jumping = false;

            if (tile.timer < 0) {
                tile.timer = 0;
            }
        }
    }

    if (player.y > HEIGHT) {
        gameState = "lost";
    }

    // Exit collision
    if (
        player.x + player.width > exit.x &&
        player.x < exit.x + exit.width &&
        player.y + player.height > exit.y
    ) {
        gameState = "won";
    }
}

// UPDATE PLATFORMS
function updatePlatforms() {

    const level = levels[currentLevel];

    for (let platform of platforms) {

        if (platform.moving) {

            const frequency = level.tempo / 60;

            platform.y = platform.baseY +
                Math.sin(time * frequency + platform.phase) * 18;
        }
    }
}

// UPDATE CRUMBLING FLOORS
function updateFloor(delta) {

    for (let tile of floorTiles) {

        if (tile.timer >= 0 && !tile.broken) {

            tile.timer += delta;

            if (tile.timer >= 2) {
                tile.broken = true;
            }
        }
    }
}

// DRAW BACKGROUND
function drawBackground() {

    ctx.fillStyle = "#11152b";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Rose window
    ctx.save();
    ctx.translate(480, 245);

    for (let i = 0; i < 16; i++) {

        ctx.rotate(Math.PI / 8);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(100, -90, 0, -190);
        ctx.quadraticCurveTo(-100, -90, 0, 0);

        ctx.fillStyle =
            i % 2 === 0
                ? "rgba(80,180,190,0.18)"
                : "rgba(180,100,160,0.18)";

        ctx.fill();

        ctx.strokeStyle = "#bba779";
        ctx.stroke();
    }

    ctx.restore();

    // Decorative circles
    ctx.strokeStyle = "rgba(230,195,130,0.25)";
    ctx.lineWidth = 3;

    for (let r = 100; r < 230; r += 30) {

        ctx.beginPath();
        ctx.arc(480, 245, r, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// DRAW PLATFORMS
function drawPlatforms() {

    for (let platform of platforms) {

        ctx.fillStyle = platform.moving
            ? "#52bfc0"
            : "#454963";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.strokeStyle = "#d6e4db";
        ctx.strokeRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );
    }
}

// DRAW SHARDS
function drawShards() {

    for (let shard of shards) {

        ctx.save();
        ctx.translate(shard.x, shard.y);
        ctx.rotate(Math.PI / 4);

        ctx.fillStyle = shard.active
            ? "#8c83bc"
            : "#f1c76f";

        ctx.shadowColor = "#f1c76f";
        ctx.shadowBlur = 15;

        ctx.fillRect(-10, -10, 20, 20);

        ctx.restore();
    }
}

// DRAW CRUMBLING FLOOR
function drawFloor() {

    for (let tile of floorTiles) {

        if (!tile.broken) {

            ctx.fillStyle =
                tile.timer >= 0 ? "#d76d69" : "#9b6d72";

            ctx.fillRect(
                tile.x,
                tile.y,
                tile.width,
                tile.height
            );
        }
    }
}

// DRAW PLAYER
function drawPlayer() {

    ctx.fillStyle = "#f4e8d3";
    ctx.shadowColor = "#eac77e";
    ctx.shadowBlur = 12;

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#22243b";

    ctx.fillRect(
        player.x + 6,
        player.y + 10,
        5,
        5
    );

    ctx.fillRect(
        player.x + 17,
        player.y + 10,
        5,
        5
    );
}

// DRAW EXIT
function drawExit() {

    ctx.strokeStyle = "#c5a0ff";
    ctx.lineWidth = 5;

    ctx.beginPath();

    ctx.ellipse(
        exit.x + 17,
        exit.y + 30,
        17,
        30,
        0,
        0,
        Math.PI * 2
    );

    ctx.stroke();
}

// HUD
function drawHUD() {

    const level = levels[currentLevel];

    ctx.fillStyle = "#ffffff";
    ctx.font = "18px Arial";

    ctx.fillText(
        "HARPOON CAPSTAN",
        25,
        35
    );

    ctx.font = "14px Arial";

    ctx.fillText(
        "LEVEL: " + (currentLevel + 1) + " / 5",
        25,
        60
    );

    ctx.fillText(
        level.name,
        25,
        82
    );

    ctx.fillText(
        "TEMPO: " + level.tempo + " BPM",
        25,
        105
    );
}

// WIN / LOSE SCREEN
function drawGameState() {

    if (gameState === "playing") return;

    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = "center";
    ctx.fillStyle = "#f1cb82";
    ctx.font = "bold 36px Arial";

    if (gameState === "won") {

        ctx.fillText(
            "LEVEL COMPLETED!",
            WIDTH / 2,
            260
        );

        ctx.font = "18px Arial";

        ctx.fillText(
            "Press N for next level",
            WIDTH / 2,
            310
        );

    } else if (gameState === "lost") {

        ctx.fillText(
            "YOU FELL!",
            WIDTH / 2,
            260
        );

        ctx.font = "18px Arial";

        ctx.fillText(
            "Press R to restart",
            WIDTH / 2,
            310
        );
    }

    ctx.textAlign = "left";
}

// RESTART
function restartGame() {
    createLevel();
}

// NEXT LEVEL
function nextLevel() {

    if (currentLevel < levels.length - 1) {

        currentLevel++;
        createLevel();

    } else {

        gameState = "complete";
    }
}

// MAIN GAME LOOP
let previousTime = 0;

function gameLoop(timestamp) {

    const delta = Math.min(
        (timestamp - previousTime) / 1000,
        0.05
    );

    previousTime = timestamp;

    if (gameState === "playing") {

        time += delta;

        updatePlayer();
        updatePlatforms();
        updateFloor(delta);
    }

    drawBackground();
    drawPlatforms();
    drawFloor();
    drawShards();
    drawExit();
    drawPlayer();
    drawHUD();
    drawGameState();

    if (gameState === "complete") {

        ctx.fillStyle = "rgba(0,0,0,0.85)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        ctx.fillStyle = "#f1cb82";
        ctx.font = "bold 36px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "HARPOON CAPSTAN COMPLETED!",
            WIDTH / 2,
            HEIGHT / 2
        );

        ctx.font = "18px Arial";
        ctx.fillText(
            "Press R to play again",
            WIDTH / 2,
            HEIGHT / 2 + 45
        );

        ctx.textAlign = "left";
    }

    requestAnimationFrame(gameLoop);
}

// START GAME
createLevel();
requestAnimationFrame(gameLoop);
/* ==========================================
   GLOBAL CONFIGURATION & MAP DATA
   ========================================== */

export const TILE_SIZE = 80;
let waterFrame = 0; 

// We keep these non-solid so you can walk over items to pick them up
export const isSolidTile = (tile) => ["5", "6", "7", "8", "9", "2"].includes(tile);

export let mapLayout = [
    "22222222222222222222222222222222222222",
    "20000000000000000000000061010161000002",
    "20000600070111111111111111111111600002", 
    "2000000000010000000000000a1a0000000002",
    "2000000G00010000000000000a1a0000000002", 
    "2000000000010000000000000a1a0000000002", 
    "2111111111113330000000000a1a0000000002",
    "2515152215013330000000000a1a30C0000002",
    "2111112211113330000000009a1a0800000002",
    "25151522150133300000000111111111111112", 
    "2111112211113330000000000LRCGMW0000002", 
    "25151522150133300000000000000000000002",
    "2111111111111111110000000000000R000002", 
    "22222222222222222100000000000000000002",
    "22222222222222222100000000000000000002",
    "22222222222222222100000L00000000000002", 
    "22222222222222222100000000000000000002",
    "2222222222222aaaa100000000000000000002",
    "2200022222222aaaa100000000000000000002", 
    "22071111111111111100000000000000000002",
    "2200022222222aaaaa000W0000000000000002", 
    "2222222222222aaaaa00000000000000000002",
    "22222222222222222222222222222222222222"
].map(row => row.split(''));

// --- Assets ---
const grassTexture = new Image(); grassTexture.src = "Gyles.World/grass_tile.png"; 
const tallGrassTexture = new Image(); tallGrassTexture.src = "Gyles.World/tallgrass.png"; 
const pathTexture = new Image(); pathTexture.src = "Gyles.World/path.png"; 

function drawGrass(ctx, x, y, tile) {
    if (tile !== "2") {
        if (grassTexture.complete) ctx.drawImage(grassTexture, x, y, TILE_SIZE, TILE_SIZE);
        else { ctx.fillStyle = "#90ee90"; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE); }
    }
}

function drawTallGrass(ctx, x, y, col) {
    if (tallGrassTexture.complete) {
        ctx.save();
        const sway = Math.sin(waterFrame + (col * 0.5)) * 3;
        ctx.drawImage(tallGrassTexture, x + sway, y, TILE_SIZE, TILE_SIZE);
        ctx.restore();
    }
}

function drawPath(ctx, x, y, row, col) {
    const top = mapLayout[row - 1]?.[col] === "1";
    const bottom = mapLayout[row + 1]?.[col] === "1";
    const left = mapLayout[row][col - 1] === "1";
    const right = mapLayout[row][col + 1] === "1";
    const pad = 12, r = 25;

    const definePath = () => {
        ctx.beginPath();
        ctx.roundRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, r);
        if (top) ctx.rect(x + pad, y, TILE_SIZE - pad * 2, pad + 2);
        if (bottom) ctx.rect(x + pad, y + TILE_SIZE - pad - 2, TILE_SIZE - pad * 2, pad + 2);
        if (left) ctx.rect(x, y + pad, pad + 2, TILE_SIZE - pad * 2);
        if (right) ctx.rect(x + TILE_SIZE - pad - 2, y + pad, pad + 2, TILE_SIZE - pad * 2);
    };

    ctx.save();
    definePath();
    ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = -10; 
    ctx.fill(); 
    ctx.restore();

    ctx.save();
    definePath();
    ctx.clip(); 
    if (pathTexture.complete) ctx.drawImage(pathTexture, x, y, TILE_SIZE, TILE_SIZE);
    ctx.restore();
}

function drawWater(ctx, x, y) {
    ctx.fillStyle = "#3a82d0"; 
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.clip();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)"; 
    ctx.lineWidth = 2;
    ctx.lineCap = "round";

    for (let i = 0; i < 6; i++) {
        let spacing = TILE_SIZE / 6;
        let waveBaseY = y + (i * spacing);
        ctx.beginPath();
        for (let localX = 0; localX <= TILE_SIZE; localX += 5) {
            let waveX = x + localX;
            let angle = (waveX / 30) + waterFrame + (i * 0.8);
            let waveY = waveBaseY + Math.sin(angle) * 8;
            if (localX === 0) ctx.moveTo(waveX, waveY);
            else ctx.lineTo(waveX, waveY);
        }
        ctx.stroke();
    }
    ctx.restore();
}

const flowerTexture = new Image(); flowerTexture.src = "Gyles.World/flower.png";

function drawFlowers(ctx, x, y, col) {
    if (flowerTexture.complete) {
        ctx.save();
        const sway = Math.sin(waterFrame + (col * 0.3)) * 2;
        ctx.drawImage(flowerTexture, x + sway, y, TILE_SIZE, TILE_SIZE);
        ctx.restore();
    }
}

const HOUSE1_WIDTH = 150; const HOUSE1_HEIGHT = 150; 
const HOUSE2_WIDTH = 190; const HOUSE2_HEIGHT = 190; 
const HOUSE3_WIDTH = 180; const HOUSE3_HEIGHT = 180; 
const HOUSE4_WIDTH = 200; const HOUSE4_HEIGHT = 200; 
const HOUSE5_WIDTH = 180; const HOUSE5_HEIGHT = 180; 

const houseTexture = new Image(); houseTexture.src = "Gyles.World/house.png"; 
const house2Texture = new Image(); house2Texture.src = "Gyles.World/house2.webp"; 
const house3Texture = new Image(); house3Texture.src = "Gyles.World/house3.png";
const house4Texture = new Image(); house4Texture.src = "Gyles.World/shophouse.png";
const house5Texture = new Image(); house5Texture.src = "Gyles.World/house5.png";

function drawHouseLayer(ctx, x, y, tile, col) {
    if (!["5", "6", "7", "8", "9"].includes(tile)) return;

    let img = houseTexture;
    let w = HOUSE1_WIDTH, h = HOUSE1_HEIGHT;

    if (tile === "6") { img = house2Texture; w = HOUSE2_WIDTH; h = HOUSE2_HEIGHT; }
    else if (tile === "7") { img = house3Texture; w = HOUSE3_WIDTH; h = HOUSE3_HEIGHT; }
    else if (tile === "8") { img = house4Texture; w = HOUSE4_WIDTH; h = HOUSE4_HEIGHT; }
    else if (tile === "9") { img = house5Texture; w = HOUSE5_WIDTH; h = HOUSE5_HEIGHT; }

    const offX = (TILE_SIZE - w) / 2;
    const offY = TILE_SIZE - h; 

    if (img.complete) {
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
        ctx.shadowBlur = 15;
        ctx.shadowOffsetY = -15; 
        ctx.drawImage(img, x + offX, y + offY, w, h);
        ctx.restore();
    }

    let label = "";
    if (tile === "5") label = "Balay Ni Carl";
    else if (tile === "6") label = "Balay Ni Reggie";
    else if (tile === "7") label = "Balay Ni Selwyn";
    else if (tile === "8") label = "Shop House";
    else if (tile === "9") label = "Balay Ni Nene";

    if (label) {
        ctx.font = "bold 14px Arial";
        const tw = ctx.measureText(label).width;
        const houseCenterX = x + offX + (w / 2);
        const lx = Math.floor(houseCenterX - (tw / 2));
        const ly = y + offY - 20; 
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(lx - 6, ly - 15, tw + 12, 22);
        ctx.fillStyle = "white";
        ctx.textAlign = "left";
        ctx.fillText(label, lx, ly);
    }
}

export function drawWorld(ctx, camX, camY) {
    ctx.imageSmoothingEnabled = true;
    waterFrame += 0.05;

    for (let row = 0; row < mapLayout.length; row++) {
        for (let col = 0; col < mapLayout[row].length; col++) {
            const tile = mapLayout[row][col];
            const x = Math.floor(col * TILE_SIZE - camX);
            const y = Math.floor(row * TILE_SIZE - camY);

            drawGrass(ctx, x, y, tile);
            if (tile === "a") drawFlowers(ctx, x, y, col);
            if (tile === "3") drawTallGrass(ctx, x, y, col);
            if (tile === "1") drawPath(ctx, x, y, row, col);
            if (tile === "2") drawWater(ctx, x, y);
        }
    }

    for (let row = 0; row < mapLayout.length; row++) {
        for (let col = 0; col < mapLayout[row].length; col++) {
            const tile = mapLayout[row][col];
            const x = Math.floor(col * TILE_SIZE - camX);
            const y = Math.floor(row * TILE_SIZE - camY);
            if (col > 0 && mapLayout[row][col - 1] === tile) continue;
            if (row > 0 && mapLayout[row - 1][col] === tile) continue;
            drawHouseLayer(ctx, x, y, tile, col);
        }
    }
}
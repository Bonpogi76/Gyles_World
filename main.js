import { TILE_SIZE, mapLayout, drawWorld } from './world.js';
import { Player } from './player.js';
import { drawLoot, droppedItems, spawnLoot } from './loots.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const playerImg = new Image();
playerImg.src = 'Soldier.png'; 
const switchSound = new Audio('switch.mp3'); 
switchSound.volume = 0.2; 

const player = new Player(playerImg, switchSound);

function initLootSpawning() {
    const itemMap = {'C':'carrot','G':'gold','M':'mushroom','R':'rock','L':'log','W':'wheat'};
    for (let row = 0; row < mapLayout.length; row++) {
        for (let col = 0; col < mapLayout[row].length; col++) {
            const char = mapLayout[row][col];
            if (itemMap[char]) {
                spawnLoot(itemMap[char], col * TILE_SIZE + TILE_SIZE/2, row * TILE_SIZE + TILE_SIZE/2);
                mapLayout[row][col] = '0';
            }
        }
    }
}
initLootSpawning();

const keys = {};
window.addEventListener('keydown', e => { 
    const k = e.key.toLowerCase(); 
    keys[k] = true; 
    // Handle Shop entry separate from inventory pickup
    if (k === 'e') {
        const col = Math.floor(player.x / TILE_SIZE);
        const row = Math.floor(player.y / TILE_SIZE);
        if (mapLayout[row] && mapLayout[row][col] === "8") {
            window.location.href = 'shopfolder/shop.html';
        }
    }
    if (k === 'f') player.useSkill(); 
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

// NEW: Function to draw the "Press E" prompt on screen
function drawPickupPrompt() {
    let nearItem = false;
    for (const item of droppedItems) {
        if (Math.hypot(player.x - item.x, player.y - item.y) < player.grabRange) {
            nearItem = true;
            break;
        }
    }

    if (nearItem) {
        ctx.save();
        ctx.font = "bold 22px Arial";
        ctx.textAlign = "center";
        ctx.shadowBlur = 8;
        ctx.shadowColor = "black";
        
        if (player.inventory.length < 5) {
            ctx.fillStyle = "white";
            ctx.fillText("Press [E] to Pick Up", canvas.width / 2, canvas.height / 2 + 80);
        } else {
            ctx.fillStyle = "#ff4d4d";
            ctx.fillText("Inventory Full!", canvas.width / 2, canvas.height / 2 + 80);
        }
        ctx.restore();
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const camX = Math.floor(player.x - canvas.width / 2);
    const camY = Math.floor(player.y - canvas.height / 2);

    drawWorld(ctx, camX, camY);
    drawLoot(ctx, camX, camY); 
    player.update(keys, mapLayout, droppedItems); 
    player.draw(ctx, canvas);
    
    // Draw the prompt last so it's on top of everything
    drawPickupPrompt();

    requestAnimationFrame(animate);
}

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
playerImg.onload = animate;
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});
/* loots.js */
import { TILE_SIZE } from './world.js';

export const lootSheet = new Image();
lootSheet.src = 'loots.png'; 

// Updated for the 3x2 grid (128x128 pixels per item)
export const lootAtlas = {
    "carrot":   { sx: 0,   sy: 0,   sw: 128, sh: 128 }, 
    "wheat":    { sx: 128, sy: 0,   sw: 128, sh: 128 },
    "log":      { sx: 256, sy: 0,   sw: 128, sh: 128 }, 
    "gold":     { sx: 0,   sy: 128, sw: 128, sh: 128 },
    "mushroom": { sx: 128, sy: 128, sw: 128, sh: 128 },
    "rock":     { sx: 256, sy: 128, sw: 128, sh: 128 }
};

export let droppedItems = [];

export function spawnLoot(type, worldX, worldY) {
    if (lootAtlas[type]) {
        droppedItems.push({
            type: type,
            x: worldX,
            y: worldY,
            id: Date.now() + Math.random()
        });
    }
}

export function drawLoot(ctx, camX, camY) {
    droppedItems.forEach(item => {
        const atlas = lootAtlas[item.type];
        const screenX = Math.floor(item.x - camX);
        const screenY = Math.floor(item.y - camY);
        const bob = Math.sin(Date.now() / 300) * 5;

        if (lootSheet.complete && lootSheet.naturalWidth !== 0) {
            const drawSize = 50; 
            ctx.drawImage(
                lootSheet,
                atlas.sx, atlas.sy, atlas.sw, atlas.sh,
                screenX - drawSize / 2, 
                screenY - drawSize / 2 + bob,
                drawSize, drawSize 
            );
        } else {
            ctx.fillStyle = "red";
            ctx.fillRect(screenX - 10, screenY - 10 + bob, 20, 20);
        }
    });
}
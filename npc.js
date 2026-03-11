import { TILE_SIZE } from './world.js';

export class NPC {
    // 1. Add spriteImg to the constructor
    constructor(col, row, text, spriteImg) {
        this.x = col * TILE_SIZE;
        this.y = row * TILE_SIZE;
        this.text = text;
        this.isHit = 0;
        this.sprite = spriteImg; // Store the image
        
        // Sprite dimensions (adjust these to match your actual NPC image size)
        this.sw = 100; 
        this.sh = 100;
        this.scale = 1.6; // Matches your player's scale
    }

    draw(ctx, camX, camY) {
        // Draw the NPC relative to the camera
        const screenX = Math.floor(this.x - camX);
        const screenY = Math.floor(this.y - camY);

        // 2. Add visual feedback if hit (flashes red)
        if (this.isHit > 0) {
            ctx.fillStyle = 'red';
            ctx.globalAlpha = 0.5;
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.globalAlpha = 1.0;
            this.isHit--;
        }

        // 3. Draw the NPC image
        if (this.sprite && this.sprite.complete) {
            const dw = this.sw * this.scale;
            const dh = this.sh * this.scale;

            ctx.drawImage(
                this.sprite,
                0, 0, this.sw, this.sh, // Source: first frame of the image
                Math.floor(screenX + (TILE_SIZE - dw) / 2), // Centered on tile
                Math.floor(screenY + TILE_SIZE - dh),       // Feet on ground
                dw, dh
            );
        } else {
            // Fallback: Yellow square if image hasn't loaded
            ctx.fillStyle = '#ffff00';
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 2;
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
        }
    }
}
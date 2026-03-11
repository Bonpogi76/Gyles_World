import { TILE_SIZE } from './world.js';
import { lootAtlas, lootSheet } from './loots.js';

export class Player {
    constructor(spriteImg, switchSound) {
        this.name = "NeniL_The_Great";
        this.level = 1;
        
        // --- LIFE / HEALTH STATS ---
        this.hp = 100;       
        this.maxHp = 100;    
        
        this.sprite = spriteImg;
        this.x = TILE_SIZE * 5; 
        this.y = TILE_SIZE * 5;
        this.baseSpeed = 6; 
        this.sw = 100; this.sh = 100;
        this.scale = 1.6;
        this.frameX = 0; this.gameFrame = 0;
        this.facingLeft = false;
        this.hitbox = 35;

        this.selectedSlot = 0; 
        this.switchSound = switchSound;
        this.slotPopScale = 1.0;

        this.bumpOffset = 0; 
        this.inventory = []; 
        this.grabRange = 60;

        // --- ATTACK & SKILL STATES ---
        this.isAttacking = false;
        this.isUsingSkill = false;
        this.actionFrameLimit = 6; 
    }

    attack() {
        if (!this.isAttacking && !this.isUsingSkill) {
            this.isAttacking = true;
            this.frameX = 0;
        }
    }

    useSkill() {
        if (!this.isAttacking && !this.isUsingSkill) {
            this.isUsingSkill = true;
            this.frameX = 0;
        }
    }

    handleGrabbing(droppedItems, eKeyPressed) {
        if (!droppedItems || !eKeyPressed) return;
        for (let i = droppedItems.length - 1; i >= 0; i--) {
            const item = droppedItems[i];
            const dist = Math.hypot(this.x - item.x, this.y - item.y);
            if (dist < this.grabRange) {
                if (this.inventory.length < 5) {
                    this.inventory.push(item.type);
                    droppedItems.splice(i, 1);
                    if (this.switchSound) {
                        this.switchSound.currentTime = 0;
                        this.switchSound.play().catch(() => {});
                    }
                }
            }
        }
    }

    update(keys, map, droppedItems) {
        this.handleGrabbing(droppedItems, keys['e']);

        const previousSlot = this.selectedSlot;
        if (keys['1']) this.selectedSlot = 0;
        if (keys['2']) this.selectedSlot = 1;
        if (keys['3']) this.selectedSlot = 2;
        if (keys['4']) this.selectedSlot = 3;
        if (keys['5']) this.selectedSlot = 4;

        if (previousSlot !== this.selectedSlot) {
            if (this.switchSound) {
                this.switchSound.currentTime = 0;
                this.switchSound.play().catch(() => {});
            }
            this.slotPopScale = 1.3;
        }
        this.slotPopScale = Math.max(1.0, this.slotPopScale - 0.05);

        if (this.isAttacking || this.isUsingSkill) {
            if (this.gameFrame % 6 === 0) {
                this.frameX++;
                if (this.frameX >= this.actionFrameLimit) {
                    this.isAttacking = false;
                    this.isUsingSkill = false;
                    this.frameX = 0;
                }
            }
            this.gameFrame++;
            return;
        }

        let dx = 0, dy = 0;
        if (keys.w) dy -= 1;
        if (keys.s) dy += 1;
        if (keys.a) { dx -= 1; this.facingLeft = true; }
        if (keys.d) { dx += 1; this.facingLeft = false; }

        if (dx !== 0 && dy !== 0) {
            const len = Math.sqrt(dx * dx + dy * dy);
            dx /= len; dy /= len;
        }

        const gridX = Math.floor(this.x / TILE_SIZE);
        const gridY = Math.floor(this.y / TILE_SIZE);
        let speedMult = (map[gridY] && map[gridY][gridX] === "3") ? 0.6 : 1.0;

        const moveX = dx * this.baseSpeed * speedMult;
        const moveY = dy * this.baseSpeed * speedMult;

        if (!this.checkCollision(this.x + moveX, this.y, map)) this.x += moveX;
        if (!this.checkCollision(this.x, this.y + moveY, map)) this.y += moveY;

        if (dx !== 0 || dy !== 0) {
            if (this.gameFrame % 10 === 0) this.frameX = (this.frameX + 1) % 6;
            this.gameFrame++;
        } else { this.frameX = 0; }
    }

    checkCollision(nx, ny, map) {
        const half = this.hitbox / 2;
        const corners = [{x: nx-half, y: ny-half}, {x: nx+half, y: ny-half}, {x: nx-half, y: ny+half}, {x: nx+half, y: ny+half}];
        for (let c of corners) {
            const gx = Math.floor(c.x / TILE_SIZE);
            const gy = Math.floor(c.y / TILE_SIZE);
            if (!map[gy] || !map[gy][gx]) return true;
            const tile = map[gy][gx];
            if (["2", "5", "6", "7", "8", "9"].includes(tile)) return true;
        }
        return false;
    }

    draw(ctx, canvas) {
        const screenX = canvas.width / 2;
        const screenY = canvas.height / 2;
        const dw = this.sw * this.scale;
        const dh = this.sh * this.scale;
        let bob = (this.frameX !== 0 && !this.isAttacking && !this.isUsingSkill) ? Math.sin(this.gameFrame * 0.2) * 4 : 0;

        // --- PROFESSIONAL OVERHEAD UI ---
        ctx.save();
        
        const nameText = this.name;
        const levelText = `Lv.${this.level}`;
        ctx.font = "bold 13px Inter, Arial";
        
        // Measure text for dynamic border alignment
        const nameWidth = ctx.measureText(nameText).width;
        const levelWidth = ctx.measureText(levelText).width;
        const padding = 12;
        const gap = 2;
        
        const totalUIWidth = nameWidth + levelWidth + gap + (padding * 2);
        const uiHeight = 25;
        const uiY = screenY - (dh / 3) - 50;
        const uiX = screenX - totalUIWidth / 2;

        // 1. Draw Professional Background (The Border/Plate)
        ctx.fillStyle = "rgba(15, 15, 15, 0.75)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(uiX, uiY, totalUIWidth, uiHeight, 8);
        ctx.fill();
        ctx.stroke();

        // 2. Draw Name
        ctx.textAlign = "left";
        ctx.fillStyle = "white";
        ctx.fillText(nameText, uiX + padding, uiY + 16);

        // 3. Draw Level (Highlighted)
        ctx.fillStyle = "#FFD700"; // Gold color for Level
        ctx.fillText(levelText, uiX + padding + nameWidth + gap, uiY + 16);

        // 4. Draw Professional Life Bar
        const barW = totalUIWidth - (padding * 2);
        const barH = 8;
        const barX = uiX + padding;
        const barY = uiY + 33;

        // Bar Background
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        ctx.fillRect(barX, barY, barW, barH);

        // Bar Foreground (Life)
        const hpRatio = Math.max(0, this.hp / this.maxHp);
        // Color gradient: Green -> Yellow -> Red
        let hpColor = "#2ecc71";
        if (hpRatio < 0.6) hpColor = "#f1c40f";
        if (hpRatio < 0.25) hpColor = "#e74c3c";
        
        ctx.fillStyle = hpColor;
        ctx.fillRect(barX, barY, barW * hpRatio, barH);

        ctx.restore();

        // --- PLAYER SPRITE ---
        ctx.save();
        ctx.translate(screenX, screenY);
        if (this.facingLeft) ctx.scale(-1, 1);
        
        if (this.sprite.complete) {
            let sourceY = 0;
            if (this.isAttacking) sourceY = this.sh;
            else if (this.isUsingSkill) sourceY = this.sh * 2;

            ctx.drawImage(
                this.sprite, 
                this.frameX * this.sw, sourceY, 
                this.sw, this.sh, 
                Math.floor(-dw / 2), 
                Math.floor(-dh + TILE_SIZE / 2 + bob), 
                dw, dh
            );
        }
        ctx.restore();

        // --- HOTBAR UI ---
        const slotSize = 54; 
        const hotbarPadding = 10;
        const barTotalWidth = (slotSize * 5) + (hotbarPadding * 4);
        const startX = (canvas.width - barTotalWidth) / 2;
        const startY = canvas.height - slotSize - 30;

        const currentItem = this.inventory[this.selectedSlot];
        if (currentItem) {
            ctx.save();
            ctx.font = "bold 18px Arial";
            ctx.fillStyle = "#FFD700";
            ctx.textAlign = "center";
            ctx.fillText(currentItem.toUpperCase(), canvas.width / 2, startY - 15);
            ctx.restore();
        }

        for (let i = 0; i < 5; i++) {
            const isSelected = (this.selectedSlot === i);
            const sSize = isSelected ? slotSize * this.slotPopScale : slotSize;
            const bx = startX + i * (slotSize + hotbarPadding) - (sSize - slotSize)/2;
            const by = startY - (sSize - slotSize)/2;

            ctx.fillStyle = isSelected ? "rgba(255, 215, 0, 0.3)" : "rgba(0, 0, 0, 0.6)";
            ctx.strokeStyle = isSelected ? "#FFD700" : "white";
            ctx.lineWidth = isSelected ? 3 : 1;
            ctx.beginPath();
            ctx.roundRect(bx, by, sSize, sSize, 8);
            ctx.fill();
            ctx.stroke();

            const type = this.inventory[i];
            if (type && lootAtlas[type] && lootSheet.complete) {
                const a = lootAtlas[type];
                const iconPadding = 6; 
                ctx.drawImage(lootSheet, a.sx, a.sy, a.sw, a.sh, bx + iconPadding, by + iconPadding, sSize - (iconPadding * 2), sSize - (iconPadding * 2));
            }
        }
    }
}
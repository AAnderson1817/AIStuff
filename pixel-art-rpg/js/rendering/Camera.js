/**
 * Camera system with smooth following and deadzone
 */
import { GameConfig } from '../data/GameConfig.js';

export class Camera {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.x = 0;
        this.y = 0;
        this.targetX = 0;
        this.targetY = 0;

        // Map bounds (set when map is loaded)
        this.mapWidth = 0;
        this.mapHeight = 0;

        // Camera settings
        this.smoothing = GameConfig.CAMERA_SMOOTHING;
        this.deadzone = GameConfig.CAMERA_DEADZONE;
    }

    /**
     * Follow a target (usually the player)
     * @param {Object} target - Target with position {x, y}
     */
    follow(target) {
        if (!target || !target.position) return;

        const centerX = target.position.x - this.width / 2;
        const centerY = target.position.y - this.height / 2;

        // Apply deadzone
        const dx = centerX - this.targetX;
        const dy = centerY - this.targetY;

        if (Math.abs(dx) > this.deadzone) {
            this.targetX += dx - Math.sign(dx) * this.deadzone;
        }

        if (Math.abs(dy) > this.deadzone) {
            this.targetY += dy - Math.sign(dy) * this.deadzone;
        }

        // Clamp to map bounds
        this.targetX = Math.max(0, Math.min(this.targetX, this.mapWidth - this.width));
        this.targetY = Math.max(0, Math.min(this.targetY, this.mapHeight - this.height));
    }

    /**
     * Update camera position with smoothing
     * @param {number} dt - Delta time
     */
    update(dt) {
        // Smooth camera movement
        const lerpFactor = 1 - Math.pow(1 - this.smoothing, dt * 60);

        this.x += (this.targetX - this.x) * lerpFactor;
        this.y += (this.targetY - this.y) * lerpFactor;

        // Round to avoid sub-pixel rendering
        this.x = Math.round(this.x);
        this.y = Math.round(this.y);
    }

    /**
     * Set map bounds for camera clamping
     * @param {number} width - Map width in pixels
     * @param {number} height - Map height in pixels
     */
    setMapBounds(width, height) {
        this.mapWidth = width;
        this.mapHeight = height;
    }

    /**
     * Convert world coordinates to screen coordinates
     * @param {number} worldX - World X coordinate
     * @param {number} worldY - World Y coordinate
     * @returns {{x: number, y: number}}
     */
    worldToScreen(worldX, worldY) {
        return {
            x: worldX - this.x,
            y: worldY - this.y
        };
    }

    /**
     * Convert screen coordinates to world coordinates
     * @param {number} screenX - Screen X coordinate
     * @param {number} screenY - Screen Y coordinate
     * @returns {{x: number, y: number}}
     */
    screenToWorld(screenX, screenY) {
        return {
            x: screenX + this.x,
            y: screenY + this.y
        };
    }

    /**
     * Check if a rectangle is visible on screen
     * @param {number} x - Rectangle X
     * @param {number} y - Rectangle Y
     * @param {number} width - Rectangle width
     * @param {number} height - Rectangle height
     * @returns {boolean}
     */
    isVisible(x, y, width, height) {
        return !(
            x + width < this.x ||
            x > this.x + this.width ||
            y + height < this.y ||
            y > this.y + this.height
        );
    }

    /**
     * Get camera bounds
     * @returns {{left: number, right: number, top: number, bottom: number}}
     */
    getBounds() {
        return {
            left: this.x,
            right: this.x + this.width,
            top: this.y,
            bottom: this.y + this.height
        };
    }

    /**
     * Snap camera to position immediately (no smoothing)
     * @param {number} x - X position
     * @param {number} y - Y position
     */
    snapTo(x, y) {
        this.x = x;
        this.y = y;
        this.targetX = x;
        this.targetY = y;
    }

    /**
     * Shake the camera (for effects)
     * @param {number} intensity - Shake intensity
     * @param {number} duration - Shake duration in seconds
     */
    shake(intensity, duration) {
        // TODO: Implement camera shake
        // This would add a temporary offset to the camera position
    }
}

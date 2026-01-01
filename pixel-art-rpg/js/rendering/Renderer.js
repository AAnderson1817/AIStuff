/**
 * Main rendering engine
 */
import { GameConfig } from '../data/GameConfig.js';
import { Camera } from './Camera.js';
import { LightingSystem } from './LightingSystem.js';

export class Renderer {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.camera = new Camera(width, height);
        this.lighting = new LightingSystem(width, height);
    }

    /**
     * Render the game world
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} world - World object to render
     */
    render(ctx, world) {
        if (!world) return;

        // Update camera to follow player
        if (world.player) {
            this.camera.follow(world.player);
        }

        // Save context state
        ctx.save();

        // Apply camera transform
        ctx.translate(-this.camera.x, -this.camera.y);

        // Render map layers
        if (world.map) {
            this.renderMap(ctx, world.map);
        }

        // Render entities
        this.renderEntities(ctx, world);

        // Restore context
        ctx.restore();

        // Render lighting overlay (screen space)
        this.lighting.render(ctx);

        // Render UI elements in screen space
        this.renderUI(ctx, world);
    }

    /**
     * Render the map
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} map - Map object
     */
    renderMap(ctx, map) {
        if (!map || !map.layers) return;

        const bounds = this.camera.getBounds();
        const tileSize = GameConfig.TILE_SIZE;

        // Calculate visible tile range
        const startX = Math.max(0, Math.floor(bounds.left / tileSize));
        const startY = Math.max(0, Math.floor(bounds.top / tileSize));
        const endX = Math.min(map.width, Math.ceil(bounds.right / tileSize));
        const endY = Math.min(map.height, Math.ceil(bounds.bottom / tileSize));

        // Render each layer
        for (const layer of map.layers) {
            if (!layer.visible || layer.name === 'collision') continue;

            this.renderLayer(ctx, layer, map, startX, startY, endX, endY);
        }
    }

    /**
     * Render a single map layer
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} layer - Layer data
     * @param {Object} map - Map object
     * @param {number} startX - Start tile X
     * @param {number} startY - Start tile Y
     * @param {number} endX - End tile X
     * @param {number} endY - End tile Y
     */
    renderLayer(ctx, layer, map, startX, startY, endX, endY) {
        const tileSize = GameConfig.TILE_SIZE;
        const tileset = map.tileset;

        if (!tileset || !tileset.image) {
            // Render placeholder tiles
            this.renderPlaceholderLayer(ctx, layer, map, startX, startY, endX, endY);
            return;
        }

        for (let y = startY; y < endY; y++) {
            for (let x = startX; x < endX; x++) {
                const index = y * map.width + x;
                const tileId = layer.data[index];

                if (tileId === 0 || tileId === undefined) continue;

                // Calculate tile position in tileset
                const tileX = (tileId - 1) % tileset.columns;
                const tileY = Math.floor((tileId - 1) / tileset.columns);

                // Draw tile
                ctx.drawImage(
                    tileset.image,
                    tileX * tileSize,
                    tileY * tileSize,
                    tileSize,
                    tileSize,
                    x * tileSize,
                    y * tileSize,
                    tileSize,
                    tileSize
                );
            }
        }
    }

    /**
     * Render placeholder tiles (colored rectangles) when no tileset is loaded
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} layer - Layer data
     * @param {Object} map - Map object
     * @param {number} startX - Start tile X
     * @param {number} startY - Start tile Y
     * @param {number} endX - End tile X
     * @param {number} endY - End tile Y
     */
    renderPlaceholderLayer(ctx, layer, map, startX, startY, endX, endY) {
        const tileSize = GameConfig.TILE_SIZE;

        // Choose color based on layer name
        const colors = {
            ground: '#4a5f4a',
            overlay: '#6b8e6b',
            decorations: '#8fbc8f'
        };

        const baseColor = colors[layer.name] || '#5a5a5a';

        for (let y = startY; y < endY; y++) {
            for (let x = startX; x < endX; x++) {
                const index = y * map.width + x;
                const tileId = layer.data[index];

                if (tileId === 0 || tileId === undefined) continue;

                // Vary color slightly based on tile ID
                const variation = (tileId % 3) * 10;
                ctx.fillStyle = this.adjustColor(baseColor, variation);

                ctx.fillRect(
                    x * tileSize,
                    y * tileSize,
                    tileSize,
                    tileSize
                );

                // Draw grid
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
                ctx.strokeRect(
                    x * tileSize,
                    y * tileSize,
                    tileSize,
                    tileSize
                );
            }
        }
    }

    /**
     * Adjust hex color brightness
     * @param {string} color - Hex color
     * @param {number} amount - Amount to adjust (-255 to 255)
     * @returns {string} Adjusted hex color
     */
    adjustColor(color, amount) {
        const clamp = (val) => Math.min(255, Math.max(0, val));
        const hex = color.replace('#', '');
        const r = clamp(parseInt(hex.substr(0, 2), 16) + amount);
        const g = clamp(parseInt(hex.substr(2, 2), 16) + amount);
        const b = clamp(parseInt(hex.substr(4, 2), 16) + amount);
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    /**
     * Render all entities
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} world - World object
     */
    renderEntities(ctx, world) {
        const entities = world.getAllEntities();

        // Sort entities by Y position for proper depth
        entities.sort((a, b) => a.position.y - b.position.y);

        for (const entity of entities) {
            if (this.camera.isVisible(
                entity.position.x - entity.width / 2,
                entity.position.y - entity.height / 2,
                entity.width,
                entity.height
            )) {
                entity.render(ctx);

                // Debug: render collision boxes
                if (GameConfig.SHOW_COLLISION_BOXES) {
                    this.renderCollisionBox(ctx, entity);
                }
            }
        }
    }

    /**
     * Render entity collision box (debug)
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} entity - Entity object
     */
    renderCollisionBox(ctx, entity) {
        if (!entity.collider) return;

        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 1;
        ctx.strokeRect(
            entity.collider.x,
            entity.collider.y,
            entity.collider.width,
            entity.collider.height
        );
    }

    /**
     * Render UI elements
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} world - World object
     */
    renderUI(ctx, world) {
        // UI rendering is mostly handled by HTML/CSS overlays
        // This could be used for HUD elements like health bars, minimaps, etc.
    }

    /**
     * Update renderer
     * @param {number} dt - Delta time
     */
    update(dt) {
        this.camera.update(dt);
        this.lighting.update(dt);
    }

    /**
     * Get camera reference
     * @returns {Camera}
     */
    getCamera() {
        return this.camera;
    }

    /**
     * Get lighting system reference
     * @returns {LightingSystem}
     */
    getLighting() {
        return this.lighting;
    }
}

/**
 * Collision detection system
 */
import { GameConfig } from '../data/GameConfig.js';

export class CollisionSystem {
    constructor(map) {
        this.map = map;
        this.collisionLayer = null;

        if (map && map.layers) {
            this.collisionLayer = map.layers.find(layer => layer.name === 'collision');
        }
    }

    /**
     * Check if an entity is colliding with the world
     * @param {Entity} entity - Entity to check
     * @returns {boolean}
     */
    checkCollision(entity) {
        // Check map bounds
        if (this.isOutOfBounds(entity)) {
            return true;
        }

        // Check collision layer
        if (this.collisionLayer) {
            if (this.checkTileCollision(entity)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if entity is out of map bounds
     * @param {Entity} entity - Entity to check
     * @returns {boolean}
     */
    isOutOfBounds(entity) {
        if (!this.map) return false;

        const bounds = entity.collider;
        const mapWidth = this.map.width * GameConfig.TILE_SIZE;
        const mapHeight = this.map.height * GameConfig.TILE_SIZE;

        return (
            bounds.x < 0 ||
            bounds.y < 0 ||
            bounds.x + bounds.width > mapWidth ||
            bounds.y + bounds.height > mapHeight
        );
    }

    /**
     * Check collision with tile layer
     * @param {Entity} entity - Entity to check
     * @returns {boolean}
     */
    checkTileCollision(entity) {
        if (!this.collisionLayer) return false;

        const tileSize = GameConfig.TILE_SIZE;
        const bounds = entity.collider;

        // Get tile range to check
        const startX = Math.floor(bounds.x / tileSize);
        const startY = Math.floor(bounds.y / tileSize);
        const endX = Math.floor((bounds.x + bounds.width) / tileSize);
        const endY = Math.floor((bounds.y + bounds.height) / tileSize);

        // Check each tile in range
        for (let y = startY; y <= endY; y++) {
            for (let x = startX; x <= endX; x++) {
                if (this.isTileSolid(x, y)) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Check if a tile is solid
     * @param {number} x - Tile X coordinate
     * @param {number} y - Tile Y coordinate
     * @returns {boolean}
     */
    isTileSolid(x, y) {
        if (!this.collisionLayer) return false;
        if (x < 0 || y < 0 || x >= this.map.width || y >= this.map.height) {
            return true; // Out of bounds = solid
        }

        const index = y * this.map.width + x;
        const tileId = this.collisionLayer.data[index];

        // Non-zero tiles in collision layer are solid
        return tileId !== 0 && tileId !== undefined;
    }

    /**
     * Check collision between two entities
     * @param {Entity} entity1 - First entity
     * @param {Entity} entity2 - Second entity
     * @returns {boolean}
     */
    checkEntityCollision(entity1, entity2) {
        if (!entity1.solid || !entity2.solid) return false;
        return entity1.collidesWith(entity2);
    }

    /**
     * Get all colliding tiles in a rectangle
     * @param {Object} rect - Rectangle {x, y, width, height}
     * @returns {Array<{x: number, y: number}>}
     */
    getCollidingTiles(rect) {
        const tiles = [];
        if (!this.collisionLayer) return tiles;

        const tileSize = GameConfig.TILE_SIZE;
        const startX = Math.floor(rect.x / tileSize);
        const startY = Math.floor(rect.y / tileSize);
        const endX = Math.floor((rect.x + rect.width) / tileSize);
        const endY = Math.floor((rect.y + rect.height) / tileSize);

        for (let y = startY; y <= endY; y++) {
            for (let x = startX; x <= endX; x++) {
                if (this.isTileSolid(x, y)) {
                    tiles.push({ x, y });
                }
            }
        }

        return tiles;
    }

    /**
     * Raycast from point to point
     * @param {Object} start - Start point {x, y}
     * @param {Object} end - End point {x, y}
     * @returns {boolean} True if ray hits a solid tile
     */
    raycast(start, end) {
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const steps = Math.ceil(distance / (GameConfig.TILE_SIZE / 2));

        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = Math.floor((start.x + dx * t) / GameConfig.TILE_SIZE);
            const y = Math.floor((start.y + dy * t) / GameConfig.TILE_SIZE);

            if (this.isTileSolid(x, y)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Update collision system with new map
     * @param {Object} map - New map
     */
    setMap(map) {
        this.map = map;
        this.collisionLayer = map ? map.layers.find(layer => layer.name === 'collision') : null;
    }
}

/**
 * Tileset class for managing tile graphics
 */
import { GameConfig } from '../data/GameConfig.js';

export class TileSet {
    constructor(image, tileSize = GameConfig.TILE_SIZE) {
        this.image = image;
        this.tileSize = tileSize;

        if (image) {
            this.columns = Math.floor(image.width / tileSize);
            this.rows = Math.floor(image.height / tileSize);
            this.totalTiles = this.columns * this.rows;
        } else {
            this.columns = 0;
            this.rows = 0;
            this.totalTiles = 0;
        }
    }

    /**
     * Get tile coordinates in the tileset
     * @param {number} tileId - Tile ID (1-indexed)
     * @returns {{x: number, y: number}}
     */
    getTileCoords(tileId) {
        if (tileId === 0) return { x: 0, y: 0 };

        const index = tileId - 1;
        return {
            x: index % this.columns,
            y: Math.floor(index / this.columns)
        };
    }

    /**
     * Draw a tile
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} tileId - Tile ID
     * @param {number} x - Destination X
     * @param {number} y - Destination Y
     */
    drawTile(ctx, tileId, x, y) {
        if (tileId === 0 || !this.image) return;

        const coords = this.getTileCoords(tileId);

        ctx.drawImage(
            this.image,
            coords.x * this.tileSize,
            coords.y * this.tileSize,
            this.tileSize,
            this.tileSize,
            x,
            y,
            this.tileSize,
            this.tileSize
        );
    }

    /**
     * Check if tileset has a valid image
     * @returns {boolean}
     */
    isValid() {
        return this.image !== null && this.totalTiles > 0;
    }
}

/**
 * Sprite sheet utility for parsing and rendering sprites
 */
export class SpriteSheet {
    constructor(image, spriteWidth, spriteHeight) {
        this.image = image;
        this.spriteWidth = spriteWidth;
        this.spriteHeight = spriteHeight;

        // Calculate grid dimensions
        this.columns = Math.floor(image.width / spriteWidth);
        this.rows = Math.floor(image.height / spriteHeight);
    }

    /**
     * Draw a sprite from the sheet
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} spriteX - Sprite column index
     * @param {number} spriteY - Sprite row index
     * @param {number} x - Destination X
     * @param {number} y - Destination Y
     * @param {number} width - Destination width (optional)
     * @param {number} height - Destination height (optional)
     */
    draw(ctx, spriteX, spriteY, x, y, width = null, height = null) {
        const sourceX = spriteX * this.spriteWidth;
        const sourceY = spriteY * this.spriteHeight;

        const destWidth = width || this.spriteWidth;
        const destHeight = height || this.spriteHeight;

        ctx.drawImage(
            this.image,
            sourceX, sourceY,
            this.spriteWidth, this.spriteHeight,
            Math.floor(x), Math.floor(y),
            destWidth, destHeight
        );
    }

    /**
     * Draw a sprite by index (left-to-right, top-to-bottom)
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} index - Sprite index
     * @param {number} x - Destination X
     * @param {number} y - Destination Y
     * @param {number} width - Destination width (optional)
     * @param {number} height - Destination height (optional)
     */
    drawByIndex(ctx, index, x, y, width = null, height = null) {
        const spriteX = index % this.columns;
        const spriteY = Math.floor(index / this.columns);
        this.draw(ctx, spriteX, spriteY, x, y, width, height);
    }

    /**
     * Get sprite coordinates by index
     * @param {number} index - Sprite index
     * @returns {{x: number, y: number}}
     */
    getCoords(index) {
        return {
            x: index % this.columns,
            y: Math.floor(index / this.columns)
        };
    }

    /**
     * Get total number of sprites
     * @returns {number}
     */
    getTotalSprites() {
        return this.columns * this.rows;
    }
}

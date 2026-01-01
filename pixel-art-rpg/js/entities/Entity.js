/**
 * Base entity class
 */
export class Entity {
    constructor(x, y, width, height) {
        this.position = { x, y };
        this.width = width;
        this.height = height;
        this.velocity = { x: 0, y: 0 };

        // Collision properties
        this.collider = {
            x: x - width / 2,
            y: y - height / 2,
            width,
            height
        };

        this.solid = true; // Can other entities collide with this?
        this.active = true;
        this.visible = true;

        // Sprite properties
        this.sprite = null;
        this.animationController = null;
    }

    /**
     * Update entity
     * @param {number} dt - Delta time in seconds
     */
    update(dt) {
        // Update position based on velocity
        this.position.x += this.velocity.x * dt;
        this.position.y += this.velocity.y * dt;

        // Update collider position
        this.updateCollider();

        // Update animation
        if (this.animationController) {
            this.animationController.update(dt);
        }
    }

    /**
     * Update collider to match entity position
     */
    updateCollider() {
        this.collider.x = this.position.x - this.width / 2;
        this.collider.y = this.position.y - this.height / 2;
    }

    /**
     * Render entity
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    render(ctx) {
        if (!this.visible) return;

        if (this.animationController) {
            // Render with animation controller
            const x = this.position.x - this.width / 2;
            const y = this.position.y - this.height / 2;
            this.animationController.render(ctx, x, y, this.width, this.height);
        } else if (this.sprite) {
            // Render static sprite
            const x = this.position.x - this.width / 2;
            const y = this.position.y - this.height / 2;
            ctx.drawImage(this.sprite, x, y, this.width, this.height);
        } else {
            // Render placeholder
            this.renderPlaceholder(ctx);
        }
    }

    /**
     * Render placeholder (colored rectangle)
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    renderPlaceholder(ctx) {
        const x = this.position.x - this.width / 2;
        const y = this.position.y - this.height / 2;

        ctx.fillStyle = this.getPlaceholderColor();
        ctx.fillRect(x, y, this.width, this.height);

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, this.width, this.height);
    }

    /**
     * Get placeholder color (override in subclasses)
     * @returns {string} Color
     */
    getPlaceholderColor() {
        return '#888888';
    }

    /**
     * Check collision with another entity
     * @param {Entity} other - Other entity
     * @returns {boolean}
     */
    collidesWith(other) {
        return !(
            this.collider.x + this.collider.width < other.collider.x ||
            this.collider.x > other.collider.x + other.collider.width ||
            this.collider.y + this.collider.height < other.collider.y ||
            this.collider.y > other.collider.y + other.collider.height
        );
    }

    /**
     * Check collision with a rectangle
     * @param {Object} rect - Rectangle {x, y, width, height}
     * @returns {boolean}
     */
    collidesWithRect(rect) {
        return !(
            this.collider.x + this.collider.width < rect.x ||
            this.collider.x > rect.x + rect.width ||
            this.collider.y + this.collider.height < rect.y ||
            this.collider.y > rect.y + rect.height
        );
    }

    /**
     * Get distance to another entity
     * @param {Entity} other - Other entity
     * @returns {number} Distance in pixels
     */
    distanceTo(other) {
        const dx = this.position.x - other.position.x;
        const dy = this.position.y - other.position.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Get direction to another entity
     * @param {Entity} other - Other entity
     * @returns {{x: number, y: number}} Normalized direction vector
     */
    directionTo(other) {
        const dx = other.position.x - this.position.x;
        const dy = other.position.y - this.position.y;
        const length = Math.sqrt(dx * dx + dy * dy);

        if (length === 0) return { x: 0, y: 0 };

        return {
            x: dx / length,
            y: dy / length
        };
    }

    /**
     * Set position
     * @param {number} x - X position
     * @param {number} y - Y position
     */
    setPosition(x, y) {
        this.position.x = x;
        this.position.y = y;
        this.updateCollider();
    }

    /**
     * Destroy entity
     */
    destroy() {
        this.active = false;
    }

    /**
     * Check if entity is active
     * @returns {boolean}
     */
    isActive() {
        return this.active;
    }
}

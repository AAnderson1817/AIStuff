/**
 * Player character
 */
import { Entity } from './Entity.js';
import { GameConfig } from '../data/GameConfig.js';
import { eventBus } from '../core/EventBus.js';

export class Player extends Entity {
    constructor(x, y) {
        super(x, y, GameConfig.PLAYER_SPRITE_SIZE, GameConfig.PLAYER_SPRITE_SIZE);

        this.speed = GameConfig.PLAYER_SPEED;
        this.direction = 'down'; // down, left, right, up
        this.moving = false;

        // Smaller collision box for better movement feel
        this.collider.width = this.width * 0.6;
        this.collider.height = this.height * 0.4;
        this.collider.x = this.position.x - this.collider.width / 2;
        this.collider.y = this.position.y - this.collider.height / 2 + this.height * 0.3;
    }

    /**
     * Update collider to match entity position (override for custom collider)
     */
    updateCollider() {
        this.collider.x = this.position.x - this.collider.width / 2;
        this.collider.y = this.position.y - this.collider.height / 2 + this.height * 0.3;
    }

    /**
     * Update player
     * @param {number} dt - Delta time
     * @param {Object} inputManager - Input manager
     * @param {Object} collisionSystem - Collision system
     */
    update(dt, inputManager, collisionSystem) {
        if (!inputManager) {
            super.update(dt);
            return;
        }

        // Get movement input
        const direction = inputManager.getMovementDirection();

        // Store old position for collision resolution
        const oldX = this.position.x;
        const oldY = this.position.y;

        // Update velocity
        this.velocity.x = direction.x * this.speed;
        this.velocity.y = direction.y * this.speed;

        // Update movement state
        this.moving = direction.x !== 0 || direction.y !== 0;

        // Update facing direction
        if (direction.x < 0) this.direction = 'left';
        else if (direction.x > 0) this.direction = 'right';
        else if (direction.y < 0) this.direction = 'up';
        else if (direction.y > 0) this.direction = 'down';

        // Update position
        super.update(dt);

        // Handle collisions
        if (collisionSystem) {
            if (collisionSystem.checkCollision(this)) {
                // Collision detected, try sliding
                this.position.x = oldX;
                this.updateCollider();

                if (!collisionSystem.checkCollision(this)) {
                    // Can slide vertically
                } else {
                    // Try sliding horizontally
                    this.position.x = oldX + direction.x * this.speed * dt;
                    this.position.y = oldY;
                    this.updateCollider();

                    if (collisionSystem.checkCollision(this)) {
                        // Can't move, reset to old position
                        this.position.x = oldX;
                        this.position.y = oldY;
                        this.updateCollider();
                    }
                }
            }
        }

        // Update animation
        this.updateAnimation();
    }

    /**
     * Update animation based on movement state
     */
    updateAnimation() {
        if (!this.animationController) return;

        const animName = this.moving
            ? `walk_${this.direction}`
            : `idle_${this.direction}`;

        this.animationController.play(animName);
    }

    /**
     * Setup player animations
     * @param {AnimationController} animController - Animation controller
     */
    setupAnimations(animController) {
        this.animationController = animController;

        const framesPerDir = GameConfig.FRAMES_PER_DIRECTION;
        const directions = GameConfig.SPRITE_DIRECTIONS;

        // Add walking animations for each direction
        animController.addRowAnimation('walk_down', directions.DOWN, framesPerDir);
        animController.addRowAnimation('walk_left', directions.LEFT, framesPerDir);
        animController.addRowAnimation('walk_right', directions.RIGHT, framesPerDir);
        animController.addRowAnimation('walk_up', directions.UP, framesPerDir);

        // Add idle animations (first frame of each direction)
        animController.addAnimation('idle_down', [{ x: 0, y: directions.DOWN }], 1000, false);
        animController.addAnimation('idle_left', [{ x: 0, y: directions.LEFT }], 1000, false);
        animController.addAnimation('idle_right', [{ x: 0, y: directions.RIGHT }], 1000, false);
        animController.addAnimation('idle_up', [{ x: 0, y: directions.UP }], 1000, false);

        // Start with idle down animation
        animController.play('idle_down');
    }

    /**
     * Get placeholder color
     * @returns {string}
     */
    getPlaceholderColor() {
        return '#4a9eff'; // Blue for player
    }

    /**
     * Get interaction point (in front of player)
     * @returns {{x: number, y: number}}
     */
    getInteractionPoint() {
        const offset = GameConfig.INTERACTION_RANGE;
        const point = { ...this.position };

        switch (this.direction) {
            case 'up':
                point.y -= offset;
                break;
            case 'down':
                point.y += offset;
                break;
            case 'left':
                point.x -= offset;
                break;
            case 'right':
                point.x += offset;
                break;
        }

        return point;
    }

    /**
     * Interact with the world
     */
    interact() {
        const interactionPoint = this.getInteractionPoint();
        eventBus.emit('playerInteract', {
            player: this,
            point: interactionPoint
        });
    }
}

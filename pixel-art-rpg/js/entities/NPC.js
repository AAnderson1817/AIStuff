/**
 * Non-player character
 */
import { Entity } from './Entity.js';
import { GameConfig } from '../data/GameConfig.js';

export class NPC extends Entity {
    constructor(x, y, config = {}) {
        super(x, y, config.width || 16, config.height || 16);

        this.name = config.name || 'NPC';
        this.dialogueId = config.dialogueId || null;
        this.portrait = config.portrait || null;

        // Movement behavior
        this.behavior = config.behavior || 'idle'; // idle, wander, patrol, follow
        this.wanderRadius = config.wanderRadius || 50;
        this.wanderTimer = 0;
        this.wanderDelay = 2000; // milliseconds between wander moves

        // Initial position for wandering
        this.homePosition = { x, y };

        // Patrol points
        this.patrolPoints = config.patrolPoints || [];
        this.currentPatrolIndex = 0;

        // Interaction
        this.interactable = true;
        this.lookAtPlayer = config.lookAtPlayer !== false;

        // Visual
        this.direction = 'down';
    }

    /**
     * Update NPC
     * @param {number} dt - Delta time
     * @param {Object} world - World reference
     */
    update(dt, world) {
        // Update behavior
        switch (this.behavior) {
            case 'wander':
                this.updateWander(dt);
                break;
            case 'patrol':
                this.updatePatrol(dt);
                break;
            case 'follow':
                this.updateFollow(dt, world);
                break;
            case 'idle':
            default:
                // Do nothing
                break;
        }

        // Look at player if they're nearby
        if (this.lookAtPlayer && world && world.player) {
            const distance = this.distanceTo(world.player);
            if (distance < 48) {
                this.faceEntity(world.player);
            }
        }

        // Update animation
        this.updateAnimation();

        super.update(dt);
    }

    /**
     * Update wandering behavior
     * @param {number} dt - Delta time
     */
    updateWander(dt) {
        this.wanderTimer += dt * 1000;

        if (this.wanderTimer >= this.wanderDelay) {
            this.wanderTimer = 0;

            // Choose random direction
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * this.wanderRadius;

            const targetX = this.homePosition.x + Math.cos(angle) * distance;
            const targetY = this.homePosition.y + Math.sin(angle) * distance;

            // Move towards target (simplified)
            const dx = targetX - this.position.x;
            const dy = targetY - this.position.y;
            const length = Math.sqrt(dx * dx + dy * dy);

            if (length > 0) {
                this.velocity.x = (dx / length) * 30; // Slow wandering speed
                this.velocity.y = (dy / length) * 30;
            }
        }
    }

    /**
     * Update patrol behavior
     * @param {number} dt - Delta time
     */
    updatePatrol(dt) {
        if (this.patrolPoints.length === 0) return;

        const target = this.patrolPoints[this.currentPatrolIndex];
        const dx = target.x - this.position.x;
        const dy = target.y - this.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 5) {
            // Reached patrol point
            this.currentPatrolIndex = (this.currentPatrolIndex + 1) % this.patrolPoints.length;
            this.velocity.x = 0;
            this.velocity.y = 0;
        } else {
            // Move towards patrol point
            this.velocity.x = (dx / distance) * 40;
            this.velocity.y = (dy / distance) * 40;
        }
    }

    /**
     * Update follow behavior
     * @param {number} dt - Delta time
     * @param {Object} world - World reference
     */
    updateFollow(dt, world) {
        if (!world || !world.player) return;

        const distance = this.distanceTo(world.player);
        const followDistance = 32;

        if (distance > followDistance) {
            const direction = this.directionTo(world.player);
            this.velocity.x = direction.x * 60;
            this.velocity.y = direction.y * 60;
        } else {
            this.velocity.x = 0;
            this.velocity.y = 0;
        }
    }

    /**
     * Face an entity
     * @param {Entity} entity - Entity to face
     */
    faceEntity(entity) {
        const dx = entity.position.x - this.position.x;
        const dy = entity.position.y - this.position.y;

        if (Math.abs(dx) > Math.abs(dy)) {
            this.direction = dx > 0 ? 'right' : 'left';
        } else {
            this.direction = dy > 0 ? 'down' : 'up';
        }
    }

    /**
     * Update animation based on movement
     */
    updateAnimation() {
        if (!this.animationController) return;

        const moving = this.velocity.x !== 0 || this.velocity.y !== 0;

        // Update direction based on velocity
        if (moving) {
            if (Math.abs(this.velocity.x) > Math.abs(this.velocity.y)) {
                this.direction = this.velocity.x > 0 ? 'right' : 'left';
            } else {
                this.direction = this.velocity.y > 0 ? 'down' : 'up';
            }
        }

        const animName = moving
            ? `walk_${this.direction}`
            : `idle_${this.direction}`;

        this.animationController.play(animName);
    }

    /**
     * Setup NPC animations (similar to player)
     * @param {AnimationController} animController - Animation controller
     */
    setupAnimations(animController) {
        this.animationController = animController;

        const framesPerDir = GameConfig.FRAMES_PER_DIRECTION;
        const directions = GameConfig.SPRITE_DIRECTIONS;

        // Walking animations
        animController.addRowAnimation('walk_down', directions.DOWN, framesPerDir);
        animController.addRowAnimation('walk_left', directions.LEFT, framesPerDir);
        animController.addRowAnimation('walk_right', directions.RIGHT, framesPerDir);
        animController.addRowAnimation('walk_up', directions.UP, framesPerDir);

        // Idle animations
        animController.addAnimation('idle_down', [{ x: 0, y: directions.DOWN }], 1000, false);
        animController.addAnimation('idle_left', [{ x: 0, y: directions.LEFT }], 1000, false);
        animController.addAnimation('idle_right', [{ x: 0, y: directions.RIGHT }], 1000, false);
        animController.addAnimation('idle_up', [{ x: 0, y: directions.UP }], 1000, false);

        animController.play('idle_down');
    }

    /**
     * Get placeholder color
     * @returns {string}
     */
    getPlaceholderColor() {
        return '#ff9a4a'; // Orange for NPCs
    }

    /**
     * Interact with NPC
     */
    interact() {
        if (this.dialogueId) {
            return {
                type: 'dialogue',
                dialogueId: this.dialogueId,
                npc: this
            };
        }
        return null;
    }

    /**
     * Check if player is in interaction range
     * @param {Player} player - Player entity
     * @returns {boolean}
     */
    canInteract(player) {
        const distance = this.distanceTo(player);
        return distance <= GameConfig.INTERACTION_RANGE && this.interactable;
    }
}

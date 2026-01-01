/**
 * Animation controller for sprite animations
 */
import { GameConfig } from '../data/GameConfig.js';

export class AnimationController {
    constructor(spriteSheet) {
        this.spriteSheet = spriteSheet;
        this.animations = new Map();
        this.currentAnimation = null;
        this.currentFrame = 0;
        this.frameTime = 0;
        this.playing = false;
        this.loop = true;
    }

    /**
     * Add an animation
     * @param {string} name - Animation name
     * @param {Array<{x: number, y: number}>} frames - Array of sprite coordinates
     * @param {number} speed - Frame duration in milliseconds
     * @param {boolean} loop - Whether animation should loop
     */
    addAnimation(name, frames, speed = GameConfig.DEFAULT_ANIMATION_SPEED, loop = true) {
        this.animations.set(name, {
            frames,
            speed,
            loop
        });
    }

    /**
     * Add a simple row-based animation (common for character sprites)
     * @param {string} name - Animation name
     * @param {number} row - Sprite sheet row
     * @param {number} frameCount - Number of frames
     * @param {number} speed - Frame duration in milliseconds
     * @param {boolean} loop - Whether animation should loop
     */
    addRowAnimation(name, row, frameCount, speed = GameConfig.DEFAULT_ANIMATION_SPEED, loop = true) {
        const frames = [];
        for (let i = 0; i < frameCount; i++) {
            frames.push({ x: i, y: row });
        }
        this.addAnimation(name, frames, speed, loop);
    }

    /**
     * Play an animation
     * @param {string} name - Animation name
     * @param {boolean} restart - Force restart if already playing
     */
    play(name, restart = false) {
        if (!this.animations.has(name)) {
            console.warn(`Animation "${name}" not found`);
            return;
        }

        if (this.currentAnimation === name && !restart) {
            return;
        }

        const animation = this.animations.get(name);
        this.currentAnimation = name;
        this.currentFrame = 0;
        this.frameTime = 0;
        this.loop = animation.loop;
        this.playing = true;
    }

    /**
     * Stop the current animation
     */
    stop() {
        this.playing = false;
        this.currentFrame = 0;
        this.frameTime = 0;
    }

    /**
     * Pause the current animation
     */
    pause() {
        this.playing = false;
    }

    /**
     * Resume the current animation
     */
    resume() {
        this.playing = true;
    }

    /**
     * Update animation state
     * @param {number} dt - Delta time in seconds
     */
    update(dt) {
        if (!this.playing || !this.currentAnimation) return;

        const animation = this.animations.get(this.currentAnimation);
        if (!animation) return;

        this.frameTime += dt * 1000; // Convert to milliseconds

        if (this.frameTime >= animation.speed) {
            this.frameTime -= animation.speed;
            this.currentFrame++;

            if (this.currentFrame >= animation.frames.length) {
                if (this.loop) {
                    this.currentFrame = 0;
                } else {
                    this.currentFrame = animation.frames.length - 1;
                    this.playing = false;
                }
            }
        }
    }

    /**
     * Render the current animation frame
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} width - Width (optional)
     * @param {number} height - Height (optional)
     */
    render(ctx, x, y, width = null, height = null) {
        if (!this.currentAnimation) return;

        const animation = this.animations.get(this.currentAnimation);
        if (!animation || !animation.frames[this.currentFrame]) return;

        const frame = animation.frames[this.currentFrame];
        this.spriteSheet.draw(ctx, frame.x, frame.y, x, y, width, height);
    }

    /**
     * Get the current frame sprite coordinates
     * @returns {{x: number, y: number}|null}
     */
    getCurrentFrame() {
        if (!this.currentAnimation) return null;

        const animation = this.animations.get(this.currentAnimation);
        if (!animation) return null;

        return animation.frames[this.currentFrame];
    }

    /**
     * Check if animation is playing
     * @returns {boolean}
     */
    isPlaying() {
        return this.playing;
    }

    /**
     * Check if animation has finished (for non-looping animations)
     * @returns {boolean}
     */
    isFinished() {
        if (!this.currentAnimation || this.loop) return false;

        const animation = this.animations.get(this.currentAnimation);
        return this.currentFrame >= animation.frames.length - 1;
    }

    /**
     * Set animation frame manually
     * @param {number} frame - Frame index
     */
    setFrame(frame) {
        if (!this.currentAnimation) return;

        const animation = this.animations.get(this.currentAnimation);
        if (!animation) return;

        this.currentFrame = Math.max(0, Math.min(frame, animation.frames.length - 1));
    }
}

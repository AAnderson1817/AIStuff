/**
 * Screen transition manager for fades and effects
 */
import { GameConfig } from '../data/GameConfig.js';
import { eventBus } from '../core/EventBus.js';

export class TransitionManager {
    constructor() {
        this.active = false;
        this.type = 'fade'; // fade, wipe, none
        this.direction = 'out'; // in, out
        this.progress = 0;
        this.duration = GameConfig.TRANSITION_DURATION;
        this.callback = null;

        this.color = '#000000';
        this.alpha = 0;
    }

    /**
     * Start a fade out transition
     * @param {number} duration - Duration in milliseconds
     * @param {Function} callback - Callback when transition completes
     */
    fadeOut(duration = null, callback = null) {
        this.startTransition('fade', 'out', duration, callback);
    }

    /**
     * Start a fade in transition
     * @param {number} duration - Duration in milliseconds
     * @param {Function} callback - Callback when transition completes
     */
    fadeIn(duration = null, callback = null) {
        this.startTransition('fade', 'in', duration, callback);
    }

    /**
     * Start a full fade transition (out then in)
     * @param {number} duration - Duration in milliseconds
     * @param {Function} midCallback - Callback at the middle of transition
     * @param {Function} endCallback - Callback when transition completes
     */
    fade(duration = null, midCallback = null, endCallback = null) {
        this.fadeOut(duration, () => {
            if (midCallback) midCallback();

            setTimeout(() => {
                this.fadeIn(duration, endCallback);
            }, 100);
        });
    }

    /**
     * Start a transition
     * @param {string} type - Transition type
     * @param {string} direction - Transition direction (in/out)
     * @param {number} duration - Duration in milliseconds
     * @param {Function} callback - Callback when complete
     */
    startTransition(type, direction, duration = null, callback = null) {
        this.active = true;
        this.type = type;
        this.direction = direction;
        this.progress = 0;
        this.duration = duration || this.duration;
        this.callback = callback;

        eventBus.emit('transitionStarted', { type, direction });
    }

    /**
     * Update transition
     * @param {number} dt - Delta time in seconds
     */
    update(dt) {
        if (!this.active) return;

        this.progress += (dt * 1000) / this.duration;

        if (this.progress >= 1) {
            this.progress = 1;
            this.complete();
        }

        // Update alpha based on direction
        if (this.direction === 'out') {
            this.alpha = this.progress;
        } else {
            this.alpha = 1 - this.progress;
        }
    }

    /**
     * Complete the transition
     */
    complete() {
        this.active = false;

        if (this.callback) {
            this.callback();
        }

        eventBus.emit('transitionCompleted', { type: this.type, direction: this.direction });
    }

    /**
     * Render transition overlay
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    render(ctx) {
        if (!this.active && this.alpha === 0) return;

        switch (this.type) {
            case 'fade':
                this.renderFade(ctx);
                break;
            case 'wipe':
                this.renderWipe(ctx);
                break;
        }
    }

    /**
     * Render fade transition
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    renderFade(ctx) {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.alpha;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.globalAlpha = 1;
    }

    /**
     * Render wipe transition
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    renderWipe(ctx) {
        const width = ctx.canvas.width;
        const height = ctx.canvas.height;

        let wipeWidth;
        if (this.direction === 'out') {
            wipeWidth = width * this.progress;
        } else {
            wipeWidth = width * (1 - this.progress);
        }

        ctx.fillStyle = this.color;
        ctx.fillRect(0, 0, wipeWidth, height);
    }

    /**
     * Set transition color
     * @param {string} color - Color (hex or rgb)
     */
    setColor(color) {
        this.color = color;
    }

    /**
     * Check if transition is active
     * @returns {boolean}
     */
    isActive() {
        return this.active;
    }

    /**
     * Skip to end of transition
     */
    skip() {
        if (!this.active) return;

        this.progress = 1;
        this.complete();
    }

    /**
     * Cancel transition
     */
    cancel() {
        this.active = false;
        this.progress = 0;
        this.alpha = 0;
        this.callback = null;
    }
}

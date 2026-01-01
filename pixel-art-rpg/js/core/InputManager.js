/**
 * Input management for keyboard and touch controls
 */
import { GameConfig } from '../data/GameConfig.js';
import { eventBus } from './EventBus.js';

export class InputManager {
    constructor() {
        this.keys = new Set();
        this.keysPressed = new Set();
        this.keysReleased = new Set();
        this.enabled = true;

        this.bindEvents();
    }

    /**
     * Bind keyboard events
     */
    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (!this.enabled) return;

            if (!this.keys.has(e.key)) {
                this.keysPressed.add(e.key);
                eventBus.emit('keyPressed', e.key);
            }
            this.keys.add(e.key);

            // Prevent default for game keys
            if (this.isGameKey(e.key)) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (!this.enabled) return;

            this.keys.delete(e.key);
            this.keysReleased.add(e.key);
            eventBus.emit('keyReleased', e.key);
        });

        // Prevent context menu on right click (for future mouse controls)
        window.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    /**
     * Check if a key is currently down
     * @param {string} key - Key to check
     * @returns {boolean}
     */
    isKeyDown(key) {
        return this.keys.has(key);
    }

    /**
     * Check if a key was pressed this frame
     * @param {string} key - Key to check
     * @returns {boolean}
     */
    isKeyPressed(key) {
        return this.keysPressed.has(key);
    }

    /**
     * Check if a key was released this frame
     * @param {string} key - Key to check
     * @returns {boolean}
     */
    isKeyReleased(key) {
        return this.keysReleased.has(key);
    }

    /**
     * Check if any key in an array is down
     * @param {Array<string>} keys - Array of keys to check
     * @returns {boolean}
     */
    isAnyKeyDown(keys) {
        return keys.some(key => this.isKeyDown(key));
    }

    /**
     * Check if any key in an array was pressed
     * @param {Array<string>} keys - Array of keys to check
     * @returns {boolean}
     */
    isAnyKeyPressed(keys) {
        return keys.some(key => this.isKeyPressed(key));
    }

    /**
     * Get movement direction from input
     * @returns {{x: number, y: number}}
     */
    getMovementDirection() {
        const direction = { x: 0, y: 0 };

        if (this.isAnyKeyDown(GameConfig.KEYS.UP)) direction.y -= 1;
        if (this.isAnyKeyDown(GameConfig.KEYS.DOWN)) direction.y += 1;
        if (this.isAnyKeyDown(GameConfig.KEYS.LEFT)) direction.x -= 1;
        if (this.isAnyKeyDown(GameConfig.KEYS.RIGHT)) direction.x += 1;

        // Normalize diagonal movement
        if (direction.x !== 0 && direction.y !== 0) {
            const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
            direction.x /= length;
            direction.y /= length;
        }

        return direction;
    }

    /**
     * Check if interact key was pressed
     * @returns {boolean}
     */
    isInteractPressed() {
        return this.isAnyKeyPressed(GameConfig.KEYS.INTERACT);
    }

    /**
     * Check if menu key was pressed
     * @returns {boolean}
     */
    isMenuPressed() {
        return this.isAnyKeyPressed(GameConfig.KEYS.MENU);
    }

    /**
     * Check if inventory key was pressed
     * @returns {boolean}
     */
    isInventoryPressed() {
        return this.isAnyKeyPressed(GameConfig.KEYS.INVENTORY);
    }

    /**
     * Check if a key is a game control key
     * @param {string} key - Key to check
     * @returns {boolean}
     */
    isGameKey(key) {
        return Object.values(GameConfig.KEYS).flat().includes(key);
    }

    /**
     * Clear frame-specific input states (call at end of frame)
     */
    update() {
        this.keysPressed.clear();
        this.keysReleased.clear();
    }

    /**
     * Enable input
     */
    enable() {
        this.enabled = true;
    }

    /**
     * Disable input
     */
    disable() {
        this.enabled = false;
        this.keys.clear();
        this.keysPressed.clear();
        this.keysReleased.clear();
    }

    /**
     * Clear all input state
     */
    clear() {
        this.keys.clear();
        this.keysPressed.clear();
        this.keysReleased.clear();
    }
}

/**
 * Interactive objects (signs, chests, doors, etc.)
 */
import { Entity } from './Entity.js';
import { GameConfig } from '../data/GameConfig.js';

export class InteractiveObject extends Entity {
    constructor(x, y, config = {}) {
        super(x, y, config.width || 16, config.height || 16);

        this.type = config.type || 'object'; // sign, chest, door, examine
        this.text = config.text || null;
        this.itemId = config.itemId || null; // For chests/pickups
        this.locked = config.locked || false;
        this.requiredItem = config.requiredItem || null; // Key needed to unlock

        this.interactable = true;
        this.interacted = false;
        this.consumed = false; // For one-time pickups

        // Visual states
        this.openSprite = config.openSprite || null;
        this.closedSprite = config.closedSprite || null;
        this.open = false;

        // Event trigger
        this.triggerId = config.triggerId || null;
    }

    /**
     * Interact with the object
     * @param {Object} player - Player entity
     * @param {Object} inventory - Inventory system
     * @returns {Object|null} Interaction result
     */
    interact(player, inventory) {
        if (!this.interactable || this.consumed) return null;

        const result = {
            type: this.type,
            object: this
        };

        switch (this.type) {
            case 'sign':
                result.message = this.text;
                result.action = 'message';
                break;

            case 'chest':
                if (this.locked) {
                    if (this.requiredItem && inventory && inventory.hasItem(this.requiredItem)) {
                        this.locked = false;
                        result.action = 'unlocked';
                    } else {
                        result.action = 'locked';
                        result.message = 'It\'s locked.';
                        return result;
                    }
                }

                if (!this.open) {
                    this.open = true;
                    this.interacted = true;

                    if (this.itemId) {
                        result.action = 'item';
                        result.itemId = this.itemId;
                    } else {
                        result.action = 'empty';
                        result.message = 'The chest is empty.';
                    }
                } else {
                    result.action = 'already_opened';
                    result.message = 'The chest is already open.';
                }
                break;

            case 'door':
                if (this.locked) {
                    if (this.requiredItem && inventory && inventory.hasItem(this.requiredItem)) {
                        this.locked = false;
                        this.open = true;
                        result.action = 'unlocked';
                        result.message = 'The door unlocks with a click.';
                    } else {
                        result.action = 'locked';
                        result.message = 'The door is locked.';
                    }
                } else {
                    this.open = !this.open;
                    result.action = this.open ? 'opened' : 'closed';
                }
                break;

            case 'pickup':
                if (this.itemId) {
                    result.action = 'pickup';
                    result.itemId = this.itemId;
                    this.consumed = true;
                    this.visible = false;
                }
                break;

            case 'examine':
                result.action = 'examine';
                result.message = this.text || 'You examine the object closely.';
                this.interacted = true;
                break;

            case 'trigger':
                if (this.triggerId) {
                    result.action = 'trigger';
                    result.triggerId = this.triggerId;
                    this.interacted = true;
                }
                break;

            default:
                result.action = 'examine';
                result.message = this.text || 'Nothing happens.';
                break;
        }

        return result;
    }

    /**
     * Render the object
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    render(ctx) {
        if (!this.visible) return;

        // Use different sprite based on open/closed state
        if (this.open && this.openSprite) {
            this.sprite = this.openSprite;
        } else if (!this.open && this.closedSprite) {
            this.sprite = this.closedSprite;
        }

        super.render(ctx);
    }

    /**
     * Get placeholder color based on type
     * @returns {string}
     */
    getPlaceholderColor() {
        const colors = {
            sign: '#8b6f47',      // Brown
            chest: '#d4af37',     // Gold
            door: '#654321',      // Dark brown
            pickup: '#00ff00',    // Green
            examine: '#9370db',   // Purple
            trigger: '#ff00ff'    // Magenta
        };

        return colors[this.type] || '#888888';
    }

    /**
     * Check if player can interact with this object
     * @param {Player} player - Player entity
     * @returns {boolean}
     */
    canInteract(player) {
        if (!this.interactable || this.consumed) return false;

        const distance = this.distanceTo(player);
        return distance <= GameConfig.INTERACTION_RANGE;
    }

    /**
     * Reset object state (for replayability)
     */
    reset() {
        this.interacted = false;
        this.consumed = false;
        this.open = false;
        this.locked = this.requiredItem !== null;
        this.visible = true;
    }
}

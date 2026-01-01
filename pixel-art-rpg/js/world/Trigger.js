/**
 * Trigger zones for events
 */
export class Trigger {
    constructor(config) {
        this.id = config.id;
        this.x = config.x;
        this.y = config.y;
        this.width = config.width;
        this.height = config.height;

        this.type = config.type || 'once'; // once, repeatable, continuous
        this.event = config.event || null; // Event ID to trigger
        this.condition = config.condition || null; // Condition function

        this.triggered = false;
        this.active = true;
    }

    /**
     * Check if an entity is within the trigger zone
     * @param {Entity} entity - Entity to check
     * @returns {boolean}
     */
    contains(entity) {
        const pos = entity.position;
        return (
            pos.x >= this.x &&
            pos.x <= this.x + this.width &&
            pos.y >= this.y &&
            pos.y <= this.y + this.height
        );
    }

    /**
     * Check if trigger should activate
     * @param {Entity} entity - Entity entering trigger
     * @param {Object} world - World state
     * @returns {boolean}
     */
    shouldTrigger(entity, world) {
        if (!this.active) return false;

        // Check if already triggered (for 'once' type)
        if (this.type === 'once' && this.triggered) {
            return false;
        }

        // Check if entity is in trigger zone
        if (!this.contains(entity)) {
            return false;
        }

        // Check condition if exists
        if (this.condition) {
            if (typeof this.condition === 'function') {
                return this.condition(entity, world);
            } else if (typeof this.condition === 'object') {
                // Check flag-based conditions
                return this.checkCondition(this.condition, world);
            }
        }

        return true;
    }

    /**
     * Check condition object
     * @param {Object} condition - Condition object
     * @param {Object} world - World state
     * @returns {boolean}
     */
    checkCondition(condition, world) {
        // Example condition format:
        // { flag: 'key_obtained', value: true }
        // { item: 'old_key' }

        if (condition.flag) {
            return world.flags && world.flags[condition.flag] === condition.value;
        }

        if (condition.item) {
            return world.inventory && world.inventory.hasItem(condition.item);
        }

        return true;
    }

    /**
     * Activate the trigger
     * @returns {Object} Trigger data
     */
    activate() {
        this.triggered = true;

        return {
            id: this.id,
            event: this.event,
            type: this.type
        };
    }

    /**
     * Reset trigger state
     */
    reset() {
        this.triggered = false;
    }

    /**
     * Enable trigger
     */
    enable() {
        this.active = true;
    }

    /**
     * Disable trigger
     */
    disable() {
        this.active = false;
    }

    /**
     * Get trigger bounds as rectangle
     * @returns {{x: number, y: number, width: number, height: number}}
     */
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

/**
 * Trigger manager for handling multiple triggers
 */
export class TriggerManager {
    constructor() {
        this.triggers = new Map();
    }

    /**
     * Add a trigger
     * @param {Trigger} trigger - Trigger to add
     */
    addTrigger(trigger) {
        this.triggers.set(trigger.id, trigger);
    }

    /**
     * Remove a trigger
     * @param {string} id - Trigger ID
     */
    removeTrigger(id) {
        this.triggers.delete(id);
    }

    /**
     * Get a trigger by ID
     * @param {string} id - Trigger ID
     * @returns {Trigger|null}
     */
    getTrigger(id) {
        return this.triggers.get(id) || null;
    }

    /**
     * Check all triggers for an entity
     * @param {Entity} entity - Entity to check
     * @param {Object} world - World state
     * @returns {Array} Array of activated triggers
     */
    checkTriggers(entity, world) {
        const activated = [];

        for (const trigger of this.triggers.values()) {
            if (trigger.shouldTrigger(entity, world)) {
                activated.push(trigger.activate());
            }
        }

        return activated;
    }

    /**
     * Reset all triggers
     */
    resetAll() {
        for (const trigger of this.triggers.values()) {
            trigger.reset();
        }
    }

    /**
     * Clear all triggers
     */
    clear() {
        this.triggers.clear();
    }

    /**
     * Load triggers from array
     * @param {Array} triggersData - Array of trigger configs
     */
    loadTriggers(triggersData) {
        this.clear();

        if (!triggersData) return;

        for (const data of triggersData) {
            const trigger = new Trigger(data);
            this.addTrigger(trigger);
        }
    }
}

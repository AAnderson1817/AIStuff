/**
 * World manager - handles map, entities, and game state
 */
import { Player } from '../entities/Player.js';
import { NPC } from '../entities/NPC.js';
import { InteractiveObject } from '../entities/InteractiveObject.js';
import { CollisionSystem } from './CollisionSystem.js';
import { TriggerManager } from './Trigger.js';
import { eventBus } from '../core/EventBus.js';

export class World {
    constructor() {
        this.map = null;
        this.player = null;
        this.npcs = [];
        this.objects = [];

        this.collisionSystem = null;
        this.triggerManager = new TriggerManager();

        // Game state flags
        this.flags = {};

        this.currentMap = null;
    }

    /**
     * Initialize world
     */
    async init() {
        // World initialization
        eventBus.on('playerInteract', (data) => this.handlePlayerInteraction(data));
    }

    /**
     * Load a map
     * @param {Map} map - Map to load
     */
    loadMap(map) {
        this.map = map;
        this.currentMap = map.name;

        // Clear existing entities
        this.npcs = [];
        this.objects = [];

        // Setup collision system
        this.collisionSystem = new CollisionSystem(map);

        // Load triggers
        this.triggerManager.loadTriggers(map.triggers);

        // Create player if not exists
        if (!this.player) {
            this.player = new Player(map.spawnPoint.x, map.spawnPoint.y);
        } else {
            // Move player to spawn point
            this.player.setPosition(map.spawnPoint.x, map.spawnPoint.y);
        }

        // Load NPCs
        this.loadNPCs(map.npcs);

        // Load interactive objects
        this.loadObjects(map.objects);

        eventBus.emit('mapLoaded', { map: map.name });
    }

    /**
     * Load NPCs from map data
     * @param {Array} npcsData - NPCs data
     */
    loadNPCs(npcsData) {
        if (!npcsData) return;

        for (const data of npcsData) {
            const npc = new NPC(data.x, data.y, data);
            this.npcs.push(npc);
        }
    }

    /**
     * Load interactive objects from map data
     * @param {Array} objectsData - Objects data
     */
    loadObjects(objectsData) {
        if (!objectsData) return;

        for (const data of objectsData) {
            const obj = new InteractiveObject(data.x, data.y, data);
            this.objects.push(obj);
        }
    }

    /**
     * Update world
     * @param {number} dt - Delta time
     * @param {Object} inputManager - Input manager
     */
    update(dt, inputManager) {
        // Update player
        if (this.player) {
            this.player.update(dt, inputManager, this.collisionSystem);

            // Check for interaction input
            if (inputManager && inputManager.isInteractPressed()) {
                this.player.interact();
            }

            // Check triggers
            const activatedTriggers = this.triggerManager.checkTriggers(this.player, this);
            for (const trigger of activatedTriggers) {
                eventBus.emit('triggerActivated', trigger);
            }
        }

        // Update NPCs
        for (const npc of this.npcs) {
            npc.update(dt, this);
        }

        // Update interactive objects
        for (const obj of this.objects) {
            obj.update(dt);
        }
    }

    /**
     * Handle player interaction
     * @param {Object} data - Interaction data
     */
    handlePlayerInteraction(data) {
        const { player, point } = data;

        // Check NPCs
        for (const npc of this.npcs) {
            if (npc.canInteract(player)) {
                const result = npc.interact();
                if (result) {
                    eventBus.emit('interaction', result);
                    return;
                }
            }
        }

        // Check interactive objects
        for (const obj of this.objects) {
            if (obj.canInteract(player)) {
                const result = obj.interact(player, this.inventory);
                if (result) {
                    eventBus.emit('interaction', result);
                    return;
                }
            }
        }
    }

    /**
     * Get all entities in the world
     * @returns {Array}
     */
    getAllEntities() {
        const entities = [];

        if (this.player) {
            entities.push(this.player);
        }

        entities.push(...this.npcs);
        entities.push(...this.objects);

        return entities;
    }

    /**
     * Get entities near a position
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} radius - Search radius
     * @returns {Array}
     */
    getEntitiesNear(x, y, radius) {
        const entities = this.getAllEntities();
        const nearby = [];

        for (const entity of entities) {
            const dx = entity.position.x - x;
            const dy = entity.position.y - y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance <= radius) {
                nearby.push(entity);
            }
        }

        return nearby;
    }

    /**
     * Set a game flag
     * @param {string} flag - Flag name
     * @param {*} value - Flag value
     */
    setFlag(flag, value) {
        this.flags[flag] = value;
        eventBus.emit('flagChanged', { flag, value });
    }

    /**
     * Get a game flag
     * @param {string} flag - Flag name
     * @returns {*}
     */
    getFlag(flag) {
        return this.flags[flag];
    }

    /**
     * Check if a flag is set
     * @param {string} flag - Flag name
     * @returns {boolean}
     */
    hasFlag(flag) {
        return this.flags[flag] !== undefined && this.flags[flag] !== false;
    }

    /**
     * Set player position
     * @param {Object} position - Position {x, y}
     */
    setPlayerPosition(position) {
        if (this.player) {
            this.player.setPosition(position.x, position.y);
        }
    }

    /**
     * Add an NPC to the world
     * @param {NPC} npc - NPC to add
     */
    addNPC(npc) {
        this.npcs.push(npc);
    }

    /**
     * Remove an NPC from the world
     * @param {NPC} npc - NPC to remove
     */
    removeNPC(npc) {
        const index = this.npcs.indexOf(npc);
        if (index > -1) {
            this.npcs.splice(index, 1);
        }
    }

    /**
     * Add an interactive object to the world
     * @param {InteractiveObject} obj - Object to add
     */
    addObject(obj) {
        this.objects.push(obj);
    }

    /**
     * Remove an interactive object from the world
     * @param {InteractiveObject} obj - Object to remove
     */
    removeObject(obj) {
        const index = this.objects.indexOf(obj);
        if (index > -1) {
            this.objects.splice(index, 1);
        }
    }

    /**
     * Clear the world
     */
    clear() {
        this.map = null;
        this.player = null;
        this.npcs = [];
        this.objects = [];
        this.flags = {};
        this.triggerManager.clear();
    }
}

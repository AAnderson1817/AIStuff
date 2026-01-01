/**
 * Save/load game state to localStorage
 */
import { GameConfig } from '../data/GameConfig.js';
import { eventBus } from './EventBus.js';

export class SaveManager {
    constructor() {
        this.currentSlot = 0;
        this.autoSaveEnabled = true;
        this.lastAutoSave = 0;
    }

    /**
     * Save game state to a specific slot
     * @param {number} slot - Save slot number
     * @param {Object} gameState - Game state to save
     * @returns {boolean} Success status
     */
    save(slot, gameState) {
        try {
            const saveData = {
                version: '1.0.0',
                timestamp: Date.now(),
                slot: slot,
                ...gameState
            };

            const key = GameConfig.SAVE_SLOT_KEY + slot;
            localStorage.setItem(key, JSON.stringify(saveData));

            console.log(`Game saved to slot ${slot}`);
            eventBus.emit('gameSaved', { slot, timestamp: saveData.timestamp });

            return true;
        } catch (error) {
            console.error('Failed to save game:', error);
            eventBus.emit('saveError', { error, slot });
            return false;
        }
    }

    /**
     * Load game state from a specific slot
     * @param {number} slot - Save slot number
     * @returns {Object|null} Loaded game state or null if not found
     */
    load(slot) {
        try {
            const key = GameConfig.SAVE_SLOT_KEY + slot;
            const data = localStorage.getItem(key);

            if (!data) {
                console.log(`No save data found in slot ${slot}`);
                return null;
            }

            const saveData = JSON.parse(data);
            console.log(`Game loaded from slot ${slot}`);
            eventBus.emit('gameLoaded', { slot, timestamp: saveData.timestamp });

            return saveData;
        } catch (error) {
            console.error('Failed to load game:', error);
            eventBus.emit('loadError', { error, slot });
            return null;
        }
    }

    /**
     * Delete a save slot
     * @param {number} slot - Save slot number
     * @returns {boolean} Success status
     */
    deleteSave(slot) {
        try {
            const key = GameConfig.SAVE_SLOT_KEY + slot;
            localStorage.removeItem(key);
            console.log(`Save slot ${slot} deleted`);
            eventBus.emit('saveDeleted', { slot });
            return true;
        } catch (error) {
            console.error('Failed to delete save:', error);
            return false;
        }
    }

    /**
     * Check if a save slot has data
     * @param {number} slot - Save slot number
     * @returns {boolean}
     */
    hasSave(slot) {
        const key = GameConfig.SAVE_SLOT_KEY + slot;
        return localStorage.getItem(key) !== null;
    }

    /**
     * Get save metadata for a slot
     * @param {number} slot - Save slot number
     * @returns {Object|null} Save metadata or null
     */
    getSaveMetadata(slot) {
        try {
            const key = GameConfig.SAVE_SLOT_KEY + slot;
            const data = localStorage.getItem(key);

            if (!data) return null;

            const saveData = JSON.parse(data);
            return {
                slot: slot,
                timestamp: saveData.timestamp,
                version: saveData.version,
                playerPosition: saveData.playerPosition,
                currentMap: saveData.currentMap,
                playtime: saveData.playtime || 0
            };
        } catch (error) {
            console.error('Failed to get save metadata:', error);
            return null;
        }
    }

    /**
     * Get all save slots with data
     * @returns {Array} Array of save metadata
     */
    getAllSaves() {
        const saves = [];
        for (let i = 0; i < 3; i++) { // Support 3 save slots
            if (this.hasSave(i)) {
                const metadata = this.getSaveMetadata(i);
                if (metadata) saves.push(metadata);
            }
        }
        return saves;
    }

    /**
     * Auto-save the game
     * @param {Object} gameState - Current game state
     */
    autoSave(gameState) {
        if (!this.autoSaveEnabled) return;

        const now = Date.now();
        if (now - this.lastAutoSave >= GameConfig.AUTO_SAVE_INTERVAL) {
            this.save(this.currentSlot, gameState);
            this.lastAutoSave = now;
            eventBus.emit('autoSaved', { slot: this.currentSlot });
        }
    }

    /**
     * Set the current save slot
     * @param {number} slot - Slot number
     */
    setCurrentSlot(slot) {
        this.currentSlot = slot;
    }

    /**
     * Enable or disable auto-save
     * @param {boolean} enabled - Auto-save state
     */
    setAutoSave(enabled) {
        this.autoSaveEnabled = enabled;
    }

    /**
     * Export save data as JSON string (for manual backup)
     * @param {number} slot - Save slot number
     * @returns {string|null}
     */
    exportSave(slot) {
        const key = GameConfig.SAVE_SLOT_KEY + slot;
        return localStorage.getItem(key);
    }

    /**
     * Import save data from JSON string
     * @param {number} slot - Save slot number
     * @param {string} data - JSON save data
     * @returns {boolean} Success status
     */
    importSave(slot, data) {
        try {
            // Validate JSON
            JSON.parse(data);

            const key = GameConfig.SAVE_SLOT_KEY + slot;
            localStorage.setItem(key, data);
            console.log(`Save imported to slot ${slot}`);
            return true;
        } catch (error) {
            console.error('Failed to import save:', error);
            return false;
        }
    }
}

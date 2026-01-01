/**
 * Map class for tilemap loading and management
 */
import { GameConfig } from '../data/GameConfig.js';
import { TileSet } from './TileSet.js';

export class Map {
    constructor() {
        this.width = 0;
        this.height = 0;
        this.tileSize = GameConfig.TILE_SIZE;
        this.layers = [];
        this.tileset = null;

        // Map metadata
        this.name = '';
        this.triggers = [];
        this.npcs = [];
        this.objects = [];
        this.spawnPoint = { x: 0, y: 0 };
    }

    /**
     * Load map from JSON data
     * @param {Object} mapData - Map JSON data
     * @param {Image} tilesetImage - Tileset image (optional)
     * @returns {Promise<Map>}
     */
    async load(mapData, tilesetImage = null) {
        this.width = mapData.width;
        this.height = mapData.height;
        this.tileSize = mapData.tileSize || GameConfig.TILE_SIZE;
        this.name = mapData.name || '';

        // Load layers
        this.layers = mapData.layers.map(layerData => ({
            name: layerData.name,
            data: layerData.data,
            visible: layerData.visible !== false,
            opacity: layerData.opacity || 1.0
        }));

        // Create tileset
        if (tilesetImage) {
            this.tileset = new TileSet(tilesetImage, this.tileSize);
        }

        // Load triggers
        this.triggers = mapData.triggers || [];

        // Load NPCs
        this.npcs = mapData.npcs || [];

        // Load objects
        this.objects = mapData.objects || [];

        // Spawn point
        this.spawnPoint = mapData.spawnPoint || { x: 100, y: 100 };

        return this;
    }

    /**
     * Get tile ID at position
     * @param {string} layerName - Layer name
     * @param {number} x - Tile X
     * @param {number} y - Tile Y
     * @returns {number|null}
     */
    getTile(layerName, x, y) {
        const layer = this.layers.find(l => l.name === layerName);
        if (!layer) return null;

        if (x < 0 || y < 0 || x >= this.width || y >= this.height) {
            return null;
        }

        const index = y * this.width + x;
        return layer.data[index] || 0;
    }

    /**
     * Set tile ID at position
     * @param {string} layerName - Layer name
     * @param {number} x - Tile X
     * @param {number} y - Tile Y
     * @param {number} tileId - Tile ID to set
     */
    setTile(layerName, x, y, tileId) {
        const layer = this.layers.find(l => l.name === layerName);
        if (!layer) return;

        if (x < 0 || y < 0 || x >= this.width || y >= this.height) {
            return;
        }

        const index = y * this.width + x;
        layer.data[index] = tileId;
    }

    /**
     * Get layer by name
     * @param {string} name - Layer name
     * @returns {Object|null}
     */
    getLayer(name) {
        return this.layers.find(l => l.name === name) || null;
    }

    /**
     * Get map size in pixels
     * @returns {{width: number, height: number}}
     */
    getPixelSize() {
        return {
            width: this.width * this.tileSize,
            height: this.height * this.tileSize
        };
    }

    /**
     * Convert world position to tile position
     * @param {number} x - World X
     * @param {number} y - World Y
     * @returns {{x: number, y: number}}
     */
    worldToTile(x, y) {
        return {
            x: Math.floor(x / this.tileSize),
            y: Math.floor(y / this.tileSize)
        };
    }

    /**
     * Convert tile position to world position (center of tile)
     * @param {number} x - Tile X
     * @param {number} y - Tile Y
     * @returns {{x: number, y: number}}
     */
    tileToWorld(x, y) {
        return {
            x: x * this.tileSize + this.tileSize / 2,
            y: y * this.tileSize + this.tileSize / 2
        };
    }

    /**
     * Check if tile coordinates are valid
     * @param {number} x - Tile X
     * @param {number} y - Tile Y
     * @returns {boolean}
     */
    isValidTile(x, y) {
        return x >= 0 && y >= 0 && x < this.width && y < this.height;
    }

    /**
     * Export map to JSON
     * @returns {Object}
     */
    toJSON() {
        return {
            width: this.width,
            height: this.height,
            tileSize: this.tileSize,
            name: this.name,
            layers: this.layers.map(layer => ({
                name: layer.name,
                data: layer.data,
                visible: layer.visible,
                opacity: layer.opacity
            })),
            triggers: this.triggers,
            npcs: this.npcs,
            objects: this.objects,
            spawnPoint: this.spawnPoint
        };
    }
}

/**
 * Create a simple demo map
 * @param {number} width - Map width in tiles
 * @param {number} height - Map height in tiles
 * @returns {Object} Map data
 */
export function createDemoMap(width = 20, height = 15) {
    const groundData = new Array(width * height).fill(0);
    const collisionData = new Array(width * height).fill(0);

    // Fill ground with grass (tile 1)
    groundData.fill(1);

    // Add border walls (tile 2 in collision layer)
    for (let x = 0; x < width; x++) {
        collisionData[x] = 1; // Top wall
        collisionData[(height - 1) * width + x] = 1; // Bottom wall
    }
    for (let y = 0; y < height; y++) {
        collisionData[y * width] = 1; // Left wall
        collisionData[y * width + (width - 1)] = 1; // Right wall
    }

    // Add some random obstacles
    for (let i = 0; i < 10; i++) {
        const x = Math.floor(Math.random() * (width - 4)) + 2;
        const y = Math.floor(Math.random() * (height - 4)) + 2;
        collisionData[y * width + x] = 1;
    }

    return {
        width,
        height,
        tileSize: GameConfig.TILE_SIZE,
        name: 'Demo Map',
        layers: [
            {
                name: 'ground',
                data: groundData,
                visible: true
            },
            {
                name: 'collision',
                data: collisionData,
                visible: false
            }
        ],
        triggers: [],
        npcs: [
            {
                id: 'elder',
                x: 160,
                y: 120,
                dialogueId: 'elder_intro',
                name: 'Wandering Elder'
            }
        ],
        objects: [
            {
                type: 'sign',
                x: 240,
                y: 80,
                text: 'Welcome to this quiet place...'
            }
        ],
        spawnPoint: { x: 100, y: 100 }
    };
}

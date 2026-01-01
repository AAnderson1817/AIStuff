/**
 * Main game class - handles game loop and state management
 */
import { GameConfig } from '../data/GameConfig.js';
import { eventBus } from './EventBus.js';

export class Game {
    constructor(canvas, systems) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Game systems
        this.assetLoader = systems.assetLoader;
        this.inputManager = systems.inputManager;
        this.saveManager = systems.saveManager;
        this.renderer = systems.renderer;
        this.world = systems.world;
        this.audioManager = systems.audioManager;
        this.dialogueSystem = systems.dialogueSystem;
        this.inventorySystem = systems.inventorySystem;
        this.transitionManager = systems.transitionManager;

        // Game state
        this.state = 'loading'; // loading, menu, playing, paused
        this.running = false;
        this.lastTime = 0;
        this.deltaTime = 0;
        this.playtime = 0;

        // FPS tracking
        this.fps = 0;
        this.frameCount = 0;
        this.fpsTime = 0;

        this.setupCanvas();
    }

    /**
     * Setup canvas properties
     */
    setupCanvas() {
        this.canvas.width = GameConfig.CANVAS_WIDTH;
        this.canvas.height = GameConfig.CANVAS_HEIGHT;

        // Disable image smoothing for pixel-perfect rendering
        this.ctx.imageSmoothingEnabled = false;
    }

    /**
     * Initialize the game
     */
    async init() {
        console.log('Initializing game...');

        try {
            this.state = 'loading';

            // Asset loading is handled externally
            // World initialization
            if (this.world) {
                await this.world.init();
            }

            this.state = 'menu';
            eventBus.emit('gameInitialized');

            console.log('Game initialized successfully');
        } catch (error) {
            console.error('Failed to initialize game:', error);
            this.state = 'error';
        }
    }

    /**
     * Start the game loop
     */
    start() {
        if (this.running) return;

        this.running = true;
        this.lastTime = performance.now();
        this.loop(this.lastTime);

        eventBus.emit('gameStarted');
        console.log('Game started');
    }

    /**
     * Stop the game loop
     */
    stop() {
        this.running = false;
        eventBus.emit('gameStopped');
        console.log('Game stopped');
    }

    /**
     * Main game loop
     * @param {number} currentTime - Current timestamp
     */
    loop(currentTime) {
        if (!this.running) return;

        // Calculate delta time
        this.deltaTime = Math.min((currentTime - this.lastTime) / 1000, GameConfig.MAX_DELTA);
        this.lastTime = currentTime;

        // Update FPS
        this.updateFPS(currentTime);

        // Update and render
        this.update(this.deltaTime);
        this.render();

        // Continue loop
        requestAnimationFrame((time) => this.loop(time));
    }

    /**
     * Update FPS counter
     * @param {number} currentTime - Current timestamp
     */
    updateFPS(currentTime) {
        this.frameCount++;
        if (currentTime >= this.fpsTime + 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsTime = currentTime;
        }
    }

    /**
     * Update game state
     * @param {number} dt - Delta time in seconds
     */
    update(dt) {
        // Update based on game state
        switch (this.state) {
            case 'playing':
                this.updatePlaying(dt);
                break;
            case 'paused':
                // Don't update game world when paused
                break;
            case 'menu':
                this.updateMenu(dt);
                break;
        }

        // Update input manager
        if (this.inputManager) {
            this.inputManager.update();
        }

        // Update transition manager
        if (this.transitionManager) {
            this.transitionManager.update(dt);
        }
    }

    /**
     * Update during gameplay
     * @param {number} dt - Delta time
     */
    updatePlaying(dt) {
        // Update playtime
        this.playtime += dt;

        // Update world
        if (this.world) {
            this.world.update(dt, this.inputManager);
        }

        // Update renderer
        if (this.renderer) {
            this.renderer.update(dt);
        }

        // Update dialogue system
        if (this.dialogueSystem && this.dialogueSystem.isActive()) {
            this.dialogueSystem.update(dt);
        }

        // Auto-save
        if (this.saveManager) {
            this.saveManager.autoSave(this.getSaveState());
        }

        // Handle pause
        if (this.inputManager && this.inputManager.isMenuPressed()) {
            this.pause();
        }

        // Handle inventory
        if (this.inputManager && this.inputManager.isInventoryPressed()) {
            this.toggleInventory();
        }
    }

    /**
     * Update menu state
     * @param {number} dt - Delta time
     */
    updateMenu(dt) {
        // Menu update logic
    }

    /**
     * Render the game
     */
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Render based on state
        switch (this.state) {
            case 'playing':
            case 'paused':
                this.renderPlaying();
                break;
            case 'menu':
                this.renderMenu();
                break;
            case 'loading':
                this.renderLoading();
                break;
        }

        // Render transition overlay
        if (this.transitionManager) {
            this.transitionManager.render(this.ctx);
        }

        // Render FPS
        if (GameConfig.SHOW_FPS) {
            this.renderFPS();
        }
    }

    /**
     * Render gameplay
     */
    renderPlaying() {
        if (this.renderer && this.world) {
            this.renderer.render(this.ctx, this.world);
        }
    }

    /**
     * Render menu
     */
    renderMenu() {
        // Menu rendering (handled by HTML/CSS UI)
    }

    /**
     * Render loading screen
     */
    renderLoading() {
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '20px monospace';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Loading...', this.canvas.width / 2, this.canvas.height / 2);
    }

    /**
     * Render FPS counter
     */
    renderFPS() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(5, 5, 80, 25);

        this.ctx.fillStyle = '#00ff00';
        this.ctx.font = '16px monospace';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`FPS: ${this.fps}`, 10, 22);
    }

    /**
     * Start playing (from menu)
     */
    startPlaying() {
        this.state = 'playing';
        if (this.audioManager) {
            this.audioManager.playMusic('main_theme');
        }
        eventBus.emit('gameplayStarted');
    }

    /**
     * Pause the game
     */
    pause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            eventBus.emit('gamePaused');
        } else if (this.state === 'paused') {
            this.state = 'playing';
            eventBus.emit('gameResumed');
        }
    }

    /**
     * Toggle inventory
     */
    toggleInventory() {
        if (this.inventorySystem) {
            this.inventorySystem.toggle();
        }
    }

    /**
     * Get current game state for saving
     * @returns {Object}
     */
    getSaveState() {
        return {
            playtime: this.playtime,
            playerPosition: this.world?.player?.position || { x: 0, y: 0 },
            currentMap: this.world?.currentMap || 'demo_map',
            inventory: this.inventorySystem?.getItems() || [],
            flags: this.world?.flags || {},
            timestamp: Date.now()
        };
    }

    /**
     * Load game state
     * @param {Object} saveState - Saved game state
     */
    loadSaveState(saveState) {
        if (saveState.playtime) this.playtime = saveState.playtime;

        if (this.world && saveState.playerPosition) {
            this.world.setPlayerPosition(saveState.playerPosition);
        }

        if (this.inventorySystem && saveState.inventory) {
            this.inventorySystem.loadItems(saveState.inventory);
        }

        if (this.world && saveState.flags) {
            this.world.flags = saveState.flags;
        }

        eventBus.emit('saveStateLoaded', saveState);
    }
}

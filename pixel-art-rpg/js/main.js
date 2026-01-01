/**
 * Main entry point - initializes and runs the game
 */
import { GameConfig } from './data/GameConfig.js';
import { Game } from './core/Game.js';
import { AssetLoader } from './core/AssetLoader.js';
import { InputManager } from './core/InputManager.js';
import { SaveManager } from './core/SaveManager.js';
import { Renderer } from './rendering/Renderer.js';
import { World } from './world/World.js';
import { Map, createDemoMap } from './world/Map.js';
import { AudioManager } from './systems/AudioManager.js';
import { DialogueSystem } from './systems/DialogueSystem.js';
import { InventorySystem } from './systems/InventorySystem.js';
import { TransitionManager } from './systems/TransitionManager.js';
import { eventBus } from './core/EventBus.js';
import { SpriteSheet } from './rendering/SpriteSheet.js';
import { AnimationController } from './rendering/AnimationController.js';

class GameApp {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.game = null;
        this.currentState = 'loading'; // loading, menu, playing

        // UI elements
        this.loadingScreen = document.getElementById('loading-screen');
        this.mainMenu = document.getElementById('main-menu');
        this.pauseMenu = document.getElementById('pause-menu');
        this.settingsMenu = document.getElementById('settings-menu');

        this.init();
    }

    /**
     * Initialize the application
     */
    async init() {
        console.log('Initializing game application...');

        // Create systems
        const assetLoader = new AssetLoader();
        const inputManager = new InputManager();
        const saveManager = new SaveManager();
        const renderer = new Renderer(GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);
        const world = new World();
        const audioManager = new AudioManager(assetLoader);
        const dialogueSystem = new DialogueSystem();
        const inventorySystem = new InventorySystem();
        const transitionManager = new TransitionManager();

        // Create game instance
        this.game = new Game(this.canvas, {
            assetLoader,
            inputManager,
            saveManager,
            renderer,
            world,
            audioManager,
            dialogueSystem,
            inventorySystem,
            transitionManager
        });

        this.systems = {
            assetLoader,
            inputManager,
            saveManager,
            renderer,
            world,
            audioManager,
            dialogueSystem,
            inventorySystem,
            transitionManager
        };

        // Setup event listeners
        this.setupEventListeners();

        // Load assets
        await this.loadAssets();

        // Load demo map
        await this.loadDemoMap();

        // Initialize game
        await this.game.init();

        // Hide loading screen and show main menu
        this.showMainMenu();

        console.log('Game application initialized');
    }

    /**
     * Load game assets
     */
    async loadAssets() {
        const { assetLoader } = this.systems;

        // Asset manifest (currently using placeholders)
        const manifest = {
            images: {
                // Placeholder: Add your actual sprite paths here
                // 'player_sprite': 'assets/sprites/player/player.png',
                // 'tileset': 'assets/tilesets/main_tileset.png',
            },
            audio: {
                // Placeholder: Add your actual audio paths here
                // 'main_theme': { path: 'assets/audio/music/main_theme.ogg', loop: true },
                // 'sfx_interact': 'assets/audio/sfx/interact.ogg',
            }
        };

        const progressBar = document.getElementById('loading-progress');
        const loadingText = document.getElementById('loading-text');

        await assetLoader.loadAssets(manifest, (progress) => {
            if (progressBar) {
                progressBar.style.width = `${progress * 100}%`;
            }
            if (loadingText) {
                loadingText.textContent = `Loading... ${Math.floor(progress * 100)}%`;
            }
        });

        // Load dialogue data
        try {
            await this.systems.dialogueSystem.loadFromFile('data/dialogues/demo_dialogue.json');
        } catch (error) {
            console.warn('Could not load dialogue data:', error);
        }

        console.log('Assets loaded');
    }

    /**
     * Load demo map
     */
    async loadDemoMap() {
        try {
            // Try to load from JSON file
            const response = await fetch('assets/maps/demo_map.json');
            const mapData = await response.json();

            const map = new Map();
            await map.load(mapData);

            this.systems.world.loadMap(map);
        } catch (error) {
            console.warn('Could not load map from file, creating demo map:', error);

            // Fallback: create procedural demo map
            const mapData = createDemoMap(20, 15);
            const map = new Map();
            await map.load(mapData);

            this.systems.world.loadMap(map);
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Main menu buttons
        document.getElementById('btn-new-game')?.addEventListener('click', () => {
            this.startNewGame();
        });

        document.getElementById('btn-continue')?.addEventListener('click', () => {
            this.continueGame();
        });

        document.getElementById('btn-settings')?.addEventListener('click', () => {
            this.showSettings();
        });

        // Pause menu buttons
        document.getElementById('btn-resume')?.addEventListener('click', () => {
            this.resumeGame();
        });

        document.getElementById('btn-save')?.addEventListener('click', () => {
            this.saveGame();
        });

        document.getElementById('btn-pause-settings')?.addEventListener('click', () => {
            this.showSettings();
        });

        document.getElementById('btn-quit')?.addEventListener('click', () => {
            this.quitToMenu();
        });

        // Settings buttons
        document.getElementById('btn-back')?.addEventListener('click', () => {
            this.hideSettings();
        });

        // Volume controls
        document.getElementById('music-volume')?.addEventListener('input', (e) => {
            this.systems.audioManager.setMusicVolume(e.target.value / 100);
        });

        document.getElementById('sfx-volume')?.addEventListener('input', (e) => {
            this.systems.audioManager.setSFXVolume(e.target.value / 100);
        });

        document.getElementById('ambience-volume')?.addEventListener('input', (e) => {
            this.systems.audioManager.setAmbienceVolume(e.target.value / 100);
        });

        // Inventory close button
        document.getElementById('btn-close-inventory')?.addEventListener('click', () => {
            this.systems.inventorySystem.close();
        });

        // Game events
        eventBus.on('gamePaused', () => this.showPauseMenu());
        eventBus.on('gameResumed', () => this.hidePauseMenu());

        eventBus.on('interaction', (data) => {
            this.handleInteraction(data);
        });

        eventBus.on('dialogueStarted', () => {
            // Disable player movement during dialogue
            this.systems.inputManager.disable();
        });

        eventBus.on('dialogueEnded', () => {
            // Re-enable player movement
            this.systems.inputManager.enable();
        });

        // Interaction key handling for dialogue advancement
        this.systems.inputManager.bindEvents();
        eventBus.on('keyPressed', (key) => {
            if (this.systems.dialogueSystem.isActive()) {
                if (GameConfig.KEYS.INTERACT.includes(key)) {
                    this.systems.dialogueSystem.advance();
                }
            }
        });

        // Check for existing saves
        this.checkForSaves();
    }

    /**
     * Handle entity interactions
     */
    handleInteraction(data) {
        const { type, object } = data;

        switch (type) {
            case 'dialogue':
                this.systems.dialogueSystem.startDialogue(data.dialogueId, {
                    npc: data.npc,
                    world: this.systems.world,
                    inventory: this.systems.inventorySystem
                });
                break;

            case 'item':
                if (this.systems.inventorySystem.addItem(data.itemId)) {
                    this.showMessage('Item Acquired', `You obtained: ${data.itemId}`);
                }
                break;

            case 'message':
                this.showMessage('', data.message);
                break;
        }
    }

    /**
     * Show a message box
     */
    showMessage(title, text) {
        const messageBox = document.getElementById('message-box');
        const messageTitle = document.getElementById('message-title');
        const messageText = document.getElementById('message-text');

        if (messageBox && messageText) {
            messageTitle.textContent = title;
            messageText.textContent = text;
            messageBox.classList.add('active');

            setTimeout(() => {
                messageBox.classList.remove('active');
            }, 3000);
        }
    }

    /**
     * Check for existing saves
     */
    checkForSaves() {
        const hasSave = this.systems.saveManager.hasSave(0);
        const continueBtn = document.getElementById('btn-continue');

        if (continueBtn) {
            continueBtn.disabled = !hasSave;
        }
    }

    /**
     * Start a new game
     */
    startNewGame() {
        this.hideMainMenu();
        this.currentState = 'playing';
        this.game.startPlaying();
        this.game.start();
    }

    /**
     * Continue from save
     */
    continueGame() {
        const saveData = this.systems.saveManager.load(0);

        if (saveData) {
            this.hideMainMenu();
            this.game.loadSaveState(saveData);
            this.currentState = 'playing';
            this.game.startPlaying();
            this.game.start();
        }
    }

    /**
     * Resume game from pause
     */
    resumeGame() {
        this.game.pause(); // Toggle pause
    }

    /**
     * Save the game
     */
    saveGame() {
        this.systems.saveManager.save(0, this.game.getSaveState());
        this.showMessage('Game Saved', 'Your progress has been saved.');
    }

    /**
     * Quit to main menu
     */
    quitToMenu() {
        this.game.stop();
        this.hidePauseMenu();
        this.showMainMenu();
        this.currentState = 'menu';
    }

    /**
     * Show main menu
     */
    showMainMenu() {
        this.loadingScreen?.classList.add('hidden');
        this.mainMenu?.classList.add('active');
    }

    /**
     * Hide main menu
     */
    hideMainMenu() {
        this.mainMenu?.classList.remove('active');
    }

    /**
     * Show pause menu
     */
    showPauseMenu() {
        this.pauseMenu?.classList.add('active');
    }

    /**
     * Hide pause menu
     */
    hidePauseMenu() {
        this.pauseMenu?.classList.remove('active');
    }

    /**
     * Show settings menu
     */
    showSettings() {
        this.settingsMenu?.classList.add('active');
    }

    /**
     * Hide settings menu
     */
    hideSettings() {
        this.settingsMenu?.classList.remove('active');
    }
}

// Start the application when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
    new GameApp();
});

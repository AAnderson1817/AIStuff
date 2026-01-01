/**
 * Global game configuration
 */
export const GameConfig = {
    // Display settings
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    TILE_SIZE: 16,

    // Game loop settings
    TARGET_FPS: 60,
    MAX_DELTA: 0.05, // Cap delta time to prevent spiral of death

    // Player settings
    PLAYER_SPEED: 100, // pixels per second
    PLAYER_SPRITE_SIZE: 16,

    // Camera settings
    CAMERA_SMOOTHING: 0.1, // Lower = smoother, higher = snappier
    CAMERA_DEADZONE: 32,

    // Lighting settings
    DAY_NIGHT_CYCLE_DURATION: 300, // seconds (5 minutes)
    NIGHT_OVERLAY_ALPHA: 0.5,

    // Audio settings
    MUSIC_VOLUME: 0.6,
    SFX_VOLUME: 0.8,
    AMBIENCE_VOLUME: 0.5,
    AUDIO_FADE_DURATION: 1000, // milliseconds

    // Interaction settings
    INTERACTION_RANGE: 24, // pixels

    // UI settings
    DIALOGUE_TEXT_SPEED: 50, // characters per second
    TRANSITION_DURATION: 500, // milliseconds

    // Save settings
    SAVE_SLOT_KEY: 'rpg_save_',
    AUTO_SAVE_INTERVAL: 30000, // milliseconds (30 seconds)

    // Animation settings
    DEFAULT_ANIMATION_SPEED: 200, // milliseconds per frame

    // Sprite sheet layout (standard format)
    SPRITE_DIRECTIONS: {
        DOWN: 0,
        LEFT: 1,
        RIGHT: 2,
        UP: 3
    },

    FRAMES_PER_DIRECTION: 4,

    // Input keys
    KEYS: {
        UP: ['ArrowUp', 'w', 'W'],
        DOWN: ['ArrowDown', 's', 'S'],
        LEFT: ['ArrowLeft', 'a', 'A'],
        RIGHT: ['ArrowRight', 'd', 'D'],
        INTERACT: ['e', 'E', ' '], // Space or E
        MENU: ['Escape', 'Tab'],
        INVENTORY: ['i', 'I']
    },

    // Debug settings
    DEBUG_MODE: false,
    SHOW_COLLISION_BOXES: false,
    SHOW_FPS: true
};

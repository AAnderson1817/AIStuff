# Atmospheric Pixel-Art RPG

A contemplative, exploration-focused browser-based RPG inspired by "Look Outside" - featuring melancholic storytelling, environmental narratives, and atmospheric pixel art.

## 🎮 Features

- **Top-down 2D perspective** with smooth tile-based movement
- **Player character** with 4-directional sprite animations
- **NPC interaction system** with branching dialogue
- **Inventory system** for key items and progression
- **Save/load functionality** using localStorage
- **Day/night cycle** with dynamic lighting
- **Ambient audio system** with layered background music
- **Screen transitions** with fade effects
- **Event trigger system** for story progression

## 🚀 Getting Started

### Quick Start

1. Open `index.html` in a modern web browser
2. Click "New Game" to start your journey
3. Use **WASD** or **Arrow Keys** to move
4. Press **E** or **Space** to interact
5. Press **I** to open inventory
6. Press **Esc** to pause

### Running a Local Server (Recommended)

For best results, serve the game through a local web server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000` in your browser.

## 📁 Project Structure

```
/pixel-art-rpg
├── index.html                  # Main HTML file
├── /css                        # Stylesheets
│   ├── main.css               # Core styles
│   ├── dialogue.css           # Dialogue system styles
│   ├── inventory.css          # Inventory UI styles
│   └── menus.css              # Menu screens
├── /js                         # JavaScript modules
│   ├── main.js                # Entry point
│   ├── /core                  # Core systems
│   │   ├── Game.js            # Main game loop
│   │   ├── AssetLoader.js     # Asset preloader
│   │   ├── InputManager.js    # Input handling
│   │   ├── SaveManager.js     # Save/load system
│   │   └── EventBus.js        # Event system
│   ├── /rendering             # Rendering systems
│   │   ├── Renderer.js        # Main renderer
│   │   ├── Camera.js          # Camera system
│   │   ├── SpriteSheet.js     # Sprite utilities
│   │   ├── AnimationController.js
│   │   └── LightingSystem.js  # Day/night cycle
│   ├── /entities              # Game entities
│   │   ├── Entity.js          # Base entity
│   │   ├── Player.js          # Player character
│   │   ├── NPC.js             # NPCs
│   │   └── InteractiveObject.js
│   ├── /world                 # World management
│   │   ├── World.js           # World manager
│   │   ├── Map.js             # Map loader
│   │   ├── TileSet.js         # Tileset handler
│   │   ├── CollisionSystem.js # Collision detection
│   │   └── Trigger.js         # Event triggers
│   ├── /systems               # Game systems
│   │   ├── DialogueSystem.js  # Dialogue engine
│   │   ├── InventorySystem.js # Inventory manager
│   │   ├── AudioManager.js    # Audio system
│   │   └── TransitionManager.js
│   └── /data                  # Configuration
│       ├── GameConfig.js      # Global settings
│       └── ItemDatabase.js    # Item definitions
├── /assets                    # Game assets
│   ├── /sprites               # Character sprites
│   ├── /tilesets              # Map tilesets
│   ├── /maps                  # Map JSON files
│   ├── /ui                    # UI graphics
│   ├── /audio                 # Music & SFX
│   └── /portraits             # Character portraits
└── /data                      # Game data
    ├── /dialogues             # Dialogue trees
    ├── /events                # Story events
    └── /maps                  # World config
```

## 🎨 Asset Guidelines

### Sprite Sheets

**Player/NPC Sprite Layout:**
```
Frame 1 | Frame 2 | Frame 3 | Frame 4  ← Down-facing
Frame 1 | Frame 2 | Frame 3 | Frame 4  ← Left-facing
Frame 1 | Frame 2 | Frame 3 | Frame 4  ← Right-facing
Frame 1 | Frame 2 | Frame 3 | Frame 4  ← Up-facing
```

**Specifications:**
- **Standard sizes:** 16x16, 32x32, or 48x48 pixels per frame
- **Format:** PNG with transparency
- **Rows:** 4 (one per direction: down, left, right, up)
- **Columns:** 4 (animation frames)

**Naming Convention:**
```
player_sprite.png
npc_elder.png
npc_merchant.png
```

### Tilesets

**Specifications:**
- **Tile size:** 16x16 pixels (configurable in GameConfig.js)
- **Format:** PNG
- **Layout:** Grid-based, left-to-right, top-to-bottom
- **Tile ID:** 1-indexed (0 = empty)

**Example:**
```
main_tileset.png    (256x256 = 16x16 grid of tiles)
```

### Audio

**Recommended Formats:**
- **Primary:** `.ogg` (best compression, wide support)
- **Fallback:** `.mp3` (universal compatibility)

**Naming Convention:**
```
/music
  - main_theme.ogg
  - exploration.ogg

/ambience
  - wind.ogg
  - distant_birds.ogg

/sfx
  - interact.ogg
  - footstep.ogg
```

### Portraits

**Specifications:**
- **Size:** 80x80 pixels
- **Format:** PNG
- **Naming:** `{character}_{expression}.png`

**Example:**
```
elder_neutral.png
elder_smile.png
elder_sad.png
```

## 🗺️ Creating Maps

### Using Tiled Map Editor

1. **Install Tiled:** Download from [mapeditor.org](https://www.mapeditor.org/)

2. **Create New Map:**
   - Map size: 20x15 tiles (or custom)
   - Tile size: 16x16 pixels
   - Orientation: Orthogonal

3. **Required Layers:**
   - `ground` - Base terrain layer
   - `collision` - Collision layer (non-zero = solid)
   - `overlay` (optional) - Decorative layer

4. **Export Settings:**
   - Format: JSON
   - Save to: `assets/maps/your_map.json`

### Manual Map Format

```json
{
  "name": "your_map",
  "width": 20,
  "height": 15,
  "tileSize": 16,
  "layers": [
    {
      "name": "ground",
      "visible": true,
      "data": [1, 1, 2, 3, ...]
    },
    {
      "name": "collision",
      "visible": false,
      "data": [0, 0, 1, 0, ...]
    }
  ],
  "triggers": [],
  "npcs": [],
  "objects": [],
  "spawnPoint": { "x": 100, "y": 100 }
}
```

## 💬 Creating Dialogues

### Dialogue Format

```json
{
  "dialogue_id": {
    "id": "dialogue_id",
    "nodes": {
      "start": {
        "name": "Character Name",
        "text": "Dialogue text here...",
        "portrait": "character_neutral",
        "next": "next_node_id"
      },
      "next_node_id": {
        "name": "Character Name",
        "text": "More dialogue...",
        "choices": [
          {
            "text": "Response option 1",
            "next": "node_if_chosen"
          },
          {
            "text": "Response option 2",
            "next": "different_node"
          }
        ]
      }
    }
  }
}
```

### Conditional Dialogue

```json
{
  "text": "Optional response",
  "condition": {
    "flag": "flag_name",
    "value": true
  },
  "next": "conditional_node"
}
```

### Dialogue Effects

```json
{
  "text": "Take this item",
  "effects": [
    {
      "type": "giveItem",
      "itemId": "old_key"
    },
    {
      "type": "setFlag",
      "flag": "received_key",
      "value": true
    }
  ],
  "next": "farewell"
}
```

## 🎯 Adding NPCs

### In Map JSON

```json
{
  "npcs": [
    {
      "id": "elder",
      "name": "Wandering Elder",
      "x": 160,
      "y": 120,
      "width": 16,
      "height": 16,
      "dialogueId": "elder_intro",
      "behavior": "idle",
      "lookAtPlayer": true,
      "portrait": "elder_neutral"
    }
  ]
}
```

### Behavior Types

- `idle` - Stands still
- `wander` - Random movement within radius
- `patrol` - Follows patrol points
- `follow` - Follows the player

## 📦 Adding Items

### In ItemDatabase.js

```javascript
export const ItemDatabase = {
    your_item: {
        id: 'your_item',
        name: 'Display Name',
        description: 'Item description...',
        type: 'key',  // key, document, tool, item
        stackable: false,
        sprite: 'items/your_item'
    }
};
```

## ⚡ Adding Triggers

```json
{
  "triggers": [
    {
      "id": "trigger_id",
      "x": 144,
      "y": 96,
      "width": 32,
      "height": 32,
      "type": "once",
      "event": "event_id",
      "condition": {
        "flag": "optional_flag",
        "value": true
      }
    }
  ]
}
```

**Trigger Types:**
- `once` - Fires one time only
- `repeatable` - Fires every time player enters
- `continuous` - Fires continuously while inside

## 🎮 Controls

| Action | Keys |
|--------|------|
| Move Up | W / Arrow Up |
| Move Down | S / Arrow Down |
| Move Left | A / Arrow Left |
| Move Right | D / Arrow Right |
| Interact | E / Space |
| Inventory | I |
| Menu | Escape / Tab |

## ⚙️ Configuration

Edit `js/data/GameConfig.js` to customize:

```javascript
export const GameConfig = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    TILE_SIZE: 16,
    PLAYER_SPEED: 100,
    DIALOGUE_TEXT_SPEED: 50,
    DAY_NIGHT_CYCLE_DURATION: 300,
    // ... and more
};
```

## 🔊 Audio System

### Playing Music

```javascript
audioManager.playMusic('main_theme', true); // with fade
audioManager.stopMusic(true);
```

### Playing Sound Effects

```javascript
audioManager.playSFX('interact', 0.8); // 80% volume
```

### Playing Ambience

```javascript
audioManager.playAmbience('wind', true);
audioManager.playAmbience('distant_birds', true);
```

## 💾 Save System

The game automatically saves every 30 seconds (configurable). Players can also:
- **Manual save:** Pause menu → Save Game
- **Save slots:** Supports 3 save slots
- **Storage:** Uses browser localStorage

### Save Data Structure

```javascript
{
    playtime: 1234,
    playerPosition: { x: 100, y: 100 },
    currentMap: 'demo_map',
    inventory: [{ itemId: 'old_key', quantity: 1 }],
    flags: { discovered_center: true },
    timestamp: 1234567890
}
```

## 🎨 Visual Style

The game uses a muted, desaturated color palette to create a melancholic atmosphere:

- **Ground tones:** #4a5f4a, #6b8e6b
- **UI backgrounds:** rgba(15, 15, 20, 0.95)
- **Text:** #e8e8e8
- **Accents:** #d4af37 (gold)

## 🐛 Debugging

Enable debug mode in `GameConfig.js`:

```javascript
DEBUG_MODE: true,
SHOW_COLLISION_BOXES: true,
SHOW_FPS: true
```

## 📊 Performance Considerations

- **Sprite sheets** are more efficient than individual images
- **Audio files** should be compressed (.ogg recommended)
- **Map size** affects performance (20x15 tiles is optimal)
- **Entity count** keep under 50 active entities
- **Lighting** is rendered every frame (optimize if needed)

## 🌐 Browser Compatibility

Tested on:
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

**Requirements:**
- Canvas API support
- ES6 Modules support
- localStorage support
- Web Audio API (optional, for advanced audio)

## 📝 License

This project template is provided as-is for educational and creative purposes.

## 🙏 Credits

**Inspired by:**
- "Look Outside" - for its contemplative atmosphere
- Classic pixel-art RPGs
- Environmental storytelling games

---

## 🚀 Next Steps

1. **Add your art:** Replace placeholder sprites with pixel art
2. **Compose music:** Add atmospheric soundtracks
3. **Write your story:** Create compelling dialogues and events
4. **Design maps:** Build your world with Tiled Map Editor
5. **Test & iterate:** Playtest and refine the experience

**Happy game development!** 🎮✨

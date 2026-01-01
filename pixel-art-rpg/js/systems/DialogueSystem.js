/**
 * Dialogue system for conversations with NPCs
 */
import { GameConfig } from '../data/GameConfig.js';
import { eventBus } from '../core/EventBus.js';

export class DialogueSystem {
    constructor() {
        this.currentDialogue = null;
        this.currentNode = null;
        this.dialogues = new Map();

        this.displayedText = '';
        this.fullText = '';
        this.charIndex = 0;
        this.textSpeed = GameConfig.DIALOGUE_TEXT_SPEED;
        this.timer = 0;

        this.active = false;
        this.waiting = false; // Waiting for player input
        this.finished = false;

        // UI elements
        this.boxElement = null;
        this.textElement = null;
        this.nameElement = null;
        this.portraitElement = null;
        this.choicesElement = null;

        this.setupUI();
    }

    /**
     * Setup UI elements
     */
    setupUI() {
        this.boxElement = document.getElementById('dialogue-box');
        this.textElement = document.getElementById('dialogue-text');
        this.nameElement = document.getElementById('dialogue-name');
        this.portraitElement = document.getElementById('dialogue-portrait');
        this.choicesElement = document.getElementById('dialogue-choices');
    }

    /**
     * Load dialogue data
     * @param {string} id - Dialogue ID
     * @param {Object} data - Dialogue data
     */
    loadDialogue(id, data) {
        this.dialogues.set(id, data);
    }

    /**
     * Start a dialogue
     * @param {string} dialogueId - Dialogue ID
     * @param {Object} context - Context data (NPC, world state, etc.)
     */
    startDialogue(dialogueId, context = {}) {
        const dialogue = this.dialogues.get(dialogueId);

        if (!dialogue) {
            console.warn(`Dialogue "${dialogueId}" not found`);
            return;
        }

        this.currentDialogue = dialogue;
        this.context = context;
        this.active = true;
        this.finished = false;

        // Start at the first node
        this.showNode('start');

        // Show dialogue box
        if (this.boxElement) {
            this.boxElement.classList.add('active');
        }

        eventBus.emit('dialogueStarted', { dialogueId });
    }

    /**
     * Show a dialogue node
     * @param {string} nodeId - Node ID
     */
    showNode(nodeId) {
        const node = this.currentDialogue.nodes[nodeId];

        if (!node) {
            console.warn(`Dialogue node "${nodeId}" not found`);
            this.endDialogue();
            return;
        }

        this.currentNode = node;
        this.fullText = node.text;
        this.displayedText = '';
        this.charIndex = 0;
        this.timer = 0;
        this.waiting = false;

        // Update name
        if (this.nameElement) {
            this.nameElement.textContent = node.name || this.context.npc?.name || '';
        }

        // Update portrait
        if (this.portraitElement && node.portrait) {
            this.portraitElement.style.backgroundImage = `url(assets/portraits/${node.portrait}.png)`;
            this.portraitElement.style.display = 'block';
        } else if (this.portraitElement) {
            this.portraitElement.style.display = 'none';
        }

        // Clear choices
        if (this.choicesElement) {
            this.choicesElement.innerHTML = '';
            this.choicesElement.style.display = 'none';
        }
    }

    /**
     * Update dialogue system
     * @param {number} dt - Delta time
     */
    update(dt) {
        if (!this.active) return;

        if (this.waiting) {
            // Waiting for player input
            return;
        }

        // Text scrolling
        if (this.charIndex < this.fullText.length) {
            this.timer += dt;

            const charsToShow = Math.floor(this.timer * this.textSpeed);
            this.charIndex = Math.min(this.charIndex + charsToShow, this.fullText.length);
            this.displayedText = this.fullText.substring(0, this.charIndex);

            if (charsToShow > 0) {
                this.timer = 0;
                if (this.textElement) {
                    this.textElement.textContent = this.displayedText;
                }
            }

            if (this.charIndex >= this.fullText.length) {
                this.onTextComplete();
            }
        }
    }

    /**
     * Called when text scrolling is complete
     */
    onTextComplete() {
        this.waiting = true;

        // Show choices if available
        if (this.currentNode.choices && this.currentNode.choices.length > 0) {
            this.showChoices();
        } else if (this.currentNode.next) {
            // Auto-advance or wait for input
        } else {
            // No next node, dialogue ends
            this.finished = true;
        }
    }

    /**
     * Show dialogue choices
     */
    showChoices() {
        if (!this.choicesElement || !this.currentNode.choices) return;

        this.choicesElement.innerHTML = '';
        this.choicesElement.style.display = 'block';

        for (let i = 0; i < this.currentNode.choices.length; i++) {
            const choice = this.currentNode.choices[i];

            // Check if choice is available (conditions)
            if (choice.condition && !this.checkCondition(choice.condition)) {
                continue;
            }

            const button = document.createElement('button');
            button.textContent = choice.text;
            button.classList.add('dialogue-choice');
            button.addEventListener('click', () => this.selectChoice(i));

            this.choicesElement.appendChild(button);
        }
    }

    /**
     * Select a dialogue choice
     * @param {number} index - Choice index
     */
    selectChoice(index) {
        const choice = this.currentNode.choices[index];

        if (!choice) return;

        // Execute choice effects
        if (choice.effects) {
            this.executeEffects(choice.effects);
        }

        // Go to next node
        if (choice.next) {
            this.showNode(choice.next);
        } else {
            this.endDialogue();
        }
    }

    /**
     * Advance dialogue (when player presses interact key)
     */
    advance() {
        if (!this.active) return;

        if (!this.waiting) {
            // Skip text scrolling
            this.charIndex = this.fullText.length;
            this.displayedText = this.fullText;
            if (this.textElement) {
                this.textElement.textContent = this.displayedText;
            }
            this.onTextComplete();
        } else if (this.finished) {
            // End dialogue
            this.endDialogue();
        } else if (this.currentNode.next && !this.currentNode.choices) {
            // Go to next node
            this.showNode(this.currentNode.next);
        } else if (!this.currentNode.choices) {
            // No next node, end dialogue
            this.endDialogue();
        }
    }

    /**
     * End the current dialogue
     */
    endDialogue() {
        this.active = false;
        this.currentDialogue = null;
        this.currentNode = null;

        // Hide dialogue box
        if (this.boxElement) {
            this.boxElement.classList.remove('active');
        }

        eventBus.emit('dialogueEnded');
    }

    /**
     * Check a condition
     * @param {Object} condition - Condition object
     * @returns {boolean}
     */
    checkCondition(condition) {
        // Example: { flag: 'met_elder', value: true }
        if (condition.flag) {
            return this.context.world?.getFlag(condition.flag) === condition.value;
        }

        if (condition.item) {
            return this.context.inventory?.hasItem(condition.item);
        }

        return true;
    }

    /**
     * Execute choice effects
     * @param {Array} effects - Array of effects
     */
    executeEffects(effects) {
        for (const effect of effects) {
            if (effect.type === 'setFlag') {
                this.context.world?.setFlag(effect.flag, effect.value);
            } else if (effect.type === 'giveItem') {
                this.context.inventory?.addItem(effect.itemId);
            } else if (effect.type === 'removeItem') {
                this.context.inventory?.removeItem(effect.itemId);
            }
        }
    }

    /**
     * Check if dialogue is active
     * @returns {boolean}
     */
    isActive() {
        return this.active;
    }

    /**
     * Load dialogue from JSON
     * @param {string} path - Path to dialogue JSON
     * @returns {Promise}
     */
    async loadFromFile(path) {
        try {
            const response = await fetch(path);
            const data = await response.json();

            for (const [id, dialogue] of Object.entries(data)) {
                this.loadDialogue(id, dialogue);
            }

            return true;
        } catch (error) {
            console.error('Failed to load dialogue:', error);
            return false;
        }
    }
}

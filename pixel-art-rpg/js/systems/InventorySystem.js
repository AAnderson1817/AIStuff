/**
 * Inventory management system
 */
import { getItem } from '../data/ItemDatabase.js';
import { eventBus } from '../core/EventBus.js';

export class InventorySystem {
    constructor() {
        this.items = new Map(); // itemId -> quantity
        this.maxSlots = 20;
        this.isOpen = false;

        // UI elements
        this.containerElement = null;
        this.gridElement = null;
        this.detailElement = null;

        this.setupUI();
    }

    /**
     * Setup UI elements
     */
    setupUI() {
        this.containerElement = document.getElementById('inventory-container');
        this.gridElement = document.getElementById('inventory-grid');
        this.detailElement = document.getElementById('inventory-detail');
    }

    /**
     * Add an item to inventory
     * @param {string} itemId - Item ID
     * @param {number} quantity - Quantity to add
     * @returns {boolean} Success
     */
    addItem(itemId, quantity = 1) {
        const itemData = getItem(itemId);

        if (!itemData) {
            console.warn(`Item "${itemId}" not found`);
            return false;
        }

        if (itemData.stackable) {
            // Stack with existing
            const current = this.items.get(itemId) || 0;
            this.items.set(itemId, current + quantity);
        } else {
            // Non-stackable items
            if (this.items.has(itemId)) {
                console.warn(`Non-stackable item "${itemId}" already in inventory`);
                return false;
            }

            if (this.items.size >= this.maxSlots) {
                console.warn('Inventory full');
                eventBus.emit('inventoryFull');
                return false;
            }

            this.items.set(itemId, 1);
        }

        this.updateUI();
        eventBus.emit('itemAdded', { itemId, quantity });

        return true;
    }

    /**
     * Remove an item from inventory
     * @param {string} itemId - Item ID
     * @param {number} quantity - Quantity to remove
     * @returns {boolean} Success
     */
    removeItem(itemId, quantity = 1) {
        if (!this.items.has(itemId)) {
            return false;
        }

        const current = this.items.get(itemId);
        const newQuantity = current - quantity;

        if (newQuantity <= 0) {
            this.items.delete(itemId);
        } else {
            this.items.set(itemId, newQuantity);
        }

        this.updateUI();
        eventBus.emit('itemRemoved', { itemId, quantity });

        return true;
    }

    /**
     * Check if inventory has an item
     * @param {string} itemId - Item ID
     * @param {number} quantity - Required quantity (default 1)
     * @returns {boolean}
     */
    hasItem(itemId, quantity = 1) {
        const current = this.items.get(itemId) || 0;
        return current >= quantity;
    }

    /**
     * Get item quantity
     * @param {string} itemId - Item ID
     * @returns {number}
     */
    getQuantity(itemId) {
        return this.items.get(itemId) || 0;
    }

    /**
     * Get all items
     * @returns {Array} Array of {itemId, quantity}
     */
    getItems() {
        const items = [];
        for (const [itemId, quantity] of this.items.entries()) {
            items.push({ itemId, quantity });
        }
        return items;
    }

    /**
     * Clear inventory
     */
    clear() {
        this.items.clear();
        this.updateUI();
        eventBus.emit('inventoryCleared');
    }

    /**
     * Open/close inventory UI
     */
    toggle() {
        this.isOpen = !this.isOpen;

        if (this.containerElement) {
            if (this.isOpen) {
                this.containerElement.classList.add('active');
                this.updateUI();
            } else {
                this.containerElement.classList.remove('active');
            }
        }

        eventBus.emit(this.isOpen ? 'inventoryOpened' : 'inventoryClosed');
    }

    /**
     * Open inventory
     */
    open() {
        if (!this.isOpen) {
            this.toggle();
        }
    }

    /**
     * Close inventory
     */
    close() {
        if (this.isOpen) {
            this.toggle();
        }
    }

    /**
     * Update inventory UI
     */
    updateUI() {
        if (!this.gridElement) return;

        this.gridElement.innerHTML = '';

        for (const [itemId, quantity] of this.items.entries()) {
            const itemData = getItem(itemId);
            if (!itemData) continue;

            const slot = document.createElement('div');
            slot.className = 'inventory-slot';
            slot.dataset.itemId = itemId;

            // Item icon (placeholder or actual sprite)
            const icon = document.createElement('div');
            icon.className = 'item-icon';
            icon.style.backgroundColor = this.getItemColor(itemData.type);
            slot.appendChild(icon);

            // Quantity badge for stackable items
            if (itemData.stackable && quantity > 1) {
                const badge = document.createElement('div');
                badge.className = 'item-quantity';
                badge.textContent = quantity;
                slot.appendChild(badge);
            }

            // Click to show details
            slot.addEventListener('click', () => this.showItemDetails(itemId));

            this.gridElement.appendChild(slot);
        }

        // Fill empty slots
        const emptySlots = this.maxSlots - this.items.size;
        for (let i = 0; i < emptySlots; i++) {
            const slot = document.createElement('div');
            slot.className = 'inventory-slot empty';
            this.gridElement.appendChild(slot);
        }
    }

    /**
     * Show item details
     * @param {string} itemId - Item ID
     */
    showItemDetails(itemId) {
        const itemData = getItem(itemId);
        if (!itemData || !this.detailElement) return;

        this.detailElement.innerHTML = `
            <h3>${itemData.name}</h3>
            <p class="item-type">${itemData.type}</p>
            <p class="item-description">${itemData.description}</p>
        `;

        this.detailElement.style.display = 'block';
    }

    /**
     * Get placeholder color for item type
     * @param {string} type - Item type
     * @returns {string}
     */
    getItemColor(type) {
        const colors = {
            key: '#d4af37',      // Gold
            document: '#f5f5dc', // Beige
            tool: '#708090',     // Slate gray
            item: '#90ee90'      // Light green
        };

        return colors[type] || '#888888';
    }

    /**
     * Load items from save data
     * @param {Array} items - Array of {itemId, quantity}
     */
    loadItems(items) {
        this.clear();

        for (const { itemId, quantity } of items) {
            this.items.set(itemId, quantity);
        }

        this.updateUI();
    }

    /**
     * Use/activate an item
     * @param {string} itemId - Item ID
     */
    useItem(itemId) {
        const itemData = getItem(itemId);
        if (!itemData) return;

        // Handle item effects
        if (itemData.effect) {
            eventBus.emit('itemUsed', { itemId, effect: itemData.effect });

            // Some items are consumed on use
            if (itemData.consumable) {
                this.removeItem(itemId);
            }
        }
    }

    /**
     * Get item count
     * @returns {number}
     */
    getItemCount() {
        return this.items.size;
    }

    /**
     * Check if inventory is full
     * @returns {boolean}
     */
    isFull() {
        return this.items.size >= this.maxSlots;
    }
}

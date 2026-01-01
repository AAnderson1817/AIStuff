/**
 * Item definitions database
 */
export const ItemDatabase = {
    // Key items for progression
    old_key: {
        id: 'old_key',
        name: 'Old Key',
        description: 'A rusted key, worn by time. What door might it open?',
        type: 'key',
        stackable: false,
        sprite: 'items/old_key'
    },

    journal_page: {
        id: 'journal_page',
        name: 'Torn Journal Page',
        description: 'A weathered page with faded writing. The words speak of someone who came before.',
        type: 'document',
        stackable: true,
        sprite: 'items/journal_page'
    },

    lantern: {
        id: 'lantern',
        name: 'Weathered Lantern',
        description: 'An old lantern that still holds a faint glow. It pushes back the darkness, if only a little.',
        type: 'tool',
        stackable: false,
        sprite: 'items/lantern',
        effect: {
            type: 'lighting',
            radius: 64
        }
    },

    flower: {
        id: 'flower',
        name: 'Wilted Flower',
        description: 'A single flower, barely clinging to life. Perhaps it meant something to someone.',
        type: 'item',
        stackable: true,
        sprite: 'items/flower'
    },

    photograph: {
        id: 'photograph',
        name: 'Faded Photograph',
        description: 'An old photograph. The faces are barely visible, but their smiles remain.',
        type: 'document',
        stackable: false,
        sprite: 'items/photograph'
    },

    // Quest items
    letter: {
        id: 'letter',
        name: 'Sealed Letter',
        description: 'An envelope, sealed and addressed to someone you don\'t recognize.',
        type: 'document',
        stackable: false,
        sprite: 'items/letter'
    }
};

/**
 * Get item by ID
 * @param {string} itemId - Item identifier
 * @returns {Object|null} Item data or null if not found
 */
export function getItem(itemId) {
    return ItemDatabase[itemId] || null;
}

/**
 * Get all items of a specific type
 * @param {string} type - Item type
 * @returns {Array} Array of items
 */
export function getItemsByType(type) {
    return Object.values(ItemDatabase).filter(item => item.type === type);
}

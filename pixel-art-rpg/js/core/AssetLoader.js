/**
 * Asset preloader for images and audio
 */
export class AssetLoader {
    constructor() {
        this.images = new Map();
        this.audio = new Map();
        this.loadProgress = 0;
        this.totalAssets = 0;
        this.loadedAssets = 0;
    }

    /**
     * Load an image
     * @param {string} key - Unique identifier for the image
     * @param {string} path - Path to image file
     * @returns {Promise<Image>}
     */
    loadImage(key, path) {
        return new Promise((resolve, reject) => {
            const img = new Image();

            img.onload = () => {
                this.images.set(key, img);
                this.loadedAssets++;
                this.updateProgress();
                resolve(img);
            };

            img.onerror = () => {
                console.warn(`Failed to load image: ${path}`);
                reject(new Error(`Failed to load image: ${path}`));
            };

            img.src = path;
        });
    }

    /**
     * Load an audio file
     * @param {string} key - Unique identifier for the audio
     * @param {string} path - Path to audio file
     * @param {boolean} loop - Whether the audio should loop
     * @returns {Promise<Audio>}
     */
    loadAudio(key, path, loop = false) {
        return new Promise((resolve, reject) => {
            const audio = new Audio();
            audio.loop = loop;

            audio.addEventListener('canplaythrough', () => {
                this.audio.set(key, audio);
                this.loadedAssets++;
                this.updateProgress();
                resolve(audio);
            }, { once: true });

            audio.addEventListener('error', () => {
                console.warn(`Failed to load audio: ${path}`);
                reject(new Error(`Failed to load audio: ${path}`));
            });

            audio.src = path;
        });
    }

    /**
     * Load multiple assets
     * @param {Object} manifest - Asset manifest { images: {}, audio: {} }
     * @param {Function} onProgress - Progress callback
     * @returns {Promise}
     */
    async loadAssets(manifest, onProgress = null) {
        const promises = [];

        // Count total assets
        this.totalAssets = 0;
        if (manifest.images) this.totalAssets += Object.keys(manifest.images).length;
        if (manifest.audio) this.totalAssets += Object.keys(manifest.audio).length;

        this.loadedAssets = 0;
        this.loadProgress = 0;
        this.onProgress = onProgress;

        // Load images
        if (manifest.images) {
            for (const [key, path] of Object.entries(manifest.images)) {
                promises.push(
                    this.loadImage(key, path).catch(err => {
                        console.warn(`Skipping failed image: ${key}`);
                    })
                );
            }
        }

        // Load audio
        if (manifest.audio) {
            for (const [key, config] of Object.entries(manifest.audio)) {
                const path = typeof config === 'string' ? config : config.path;
                const loop = typeof config === 'object' ? config.loop : false;

                promises.push(
                    this.loadAudio(key, path, loop).catch(err => {
                        console.warn(`Skipping failed audio: ${key}`);
                    })
                );
            }
        }

        await Promise.all(promises);
        return this;
    }

    /**
     * Update loading progress
     */
    updateProgress() {
        if (this.totalAssets > 0) {
            this.loadProgress = this.loadedAssets / this.totalAssets;
            if (this.onProgress) {
                this.onProgress(this.loadProgress);
            }
        }
    }

    /**
     * Get a loaded image
     * @param {string} key - Image key
     * @returns {Image|null}
     */
    getImage(key) {
        return this.images.get(key) || null;
    }

    /**
     * Get a loaded audio
     * @param {string} key - Audio key
     * @returns {Audio|null}
     */
    getAudio(key) {
        return this.audio.get(key) || null;
    }

    /**
     * Check if all assets are loaded
     * @returns {boolean}
     */
    isLoaded() {
        return this.loadedAssets === this.totalAssets && this.totalAssets > 0;
    }

    /**
     * Clear all loaded assets
     */
    clear() {
        this.images.clear();
        this.audio.clear();
        this.loadedAssets = 0;
        this.totalAssets = 0;
        this.loadProgress = 0;
    }
}

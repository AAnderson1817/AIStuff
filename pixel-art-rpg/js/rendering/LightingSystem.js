/**
 * Lighting system for day/night cycle and atmospheric effects
 */
import { GameConfig } from '../data/GameConfig.js';

export class LightingSystem {
    constructor(width, height) {
        this.width = width;
        this.height = height;

        // Time of day (0-1, where 0 is midnight, 0.5 is noon)
        this.timeOfDay = 0.25; // Start at dawn
        this.cycleDuration = GameConfig.DAY_NIGHT_CYCLE_DURATION;
        this.cycleEnabled = true;

        // Light sources
        this.lightSources = [];

        // Ambient light colors for different times
        this.timeColors = {
            night: { r: 20, g: 20, b: 40, a: 0.7 },      // Deep blue-black
            dawn: { r: 100, g: 80, b: 120, a: 0.3 },      // Purple-pink
            day: { r: 255, g: 255, b: 220, a: 0.0 },      // Bright yellow-white
            dusk: { r: 150, g: 100, b: 80, a: 0.4 },      // Orange-red
        };

        this.currentAmbient = { ...this.timeColors.day };
    }

    /**
     * Update lighting system
     * @param {number} dt - Delta time in seconds
     */
    update(dt) {
        if (this.cycleEnabled) {
            this.timeOfDay += dt / this.cycleDuration;
            if (this.timeOfDay >= 1) {
                this.timeOfDay -= 1;
            }
        }

        // Calculate ambient light based on time of day
        this.updateAmbientLight();
    }

    /**
     * Update ambient light color based on time of day
     */
    updateAmbientLight() {
        const time = this.timeOfDay;

        let color1, color2, blend;

        if (time < 0.25) {
            // Night to Dawn (0.0 - 0.25)
            color1 = this.timeColors.night;
            color2 = this.timeColors.dawn;
            blend = time / 0.25;
        } else if (time < 0.5) {
            // Dawn to Day (0.25 - 0.5)
            color1 = this.timeColors.dawn;
            color2 = this.timeColors.day;
            blend = (time - 0.25) / 0.25;
        } else if (time < 0.75) {
            // Day to Dusk (0.5 - 0.75)
            color1 = this.timeColors.day;
            color2 = this.timeColors.dusk;
            blend = (time - 0.5) / 0.25;
        } else {
            // Dusk to Night (0.75 - 1.0)
            color1 = this.timeColors.dusk;
            color2 = this.timeColors.night;
            blend = (time - 0.75) / 0.25;
        }

        // Interpolate colors
        this.currentAmbient = {
            r: Math.floor(color1.r + (color2.r - color1.r) * blend),
            g: Math.floor(color1.g + (color2.g - color1.g) * blend),
            b: Math.floor(color1.b + (color2.b - color1.b) * blend),
            a: color1.a + (color2.a - color1.a) * blend
        };
    }

    /**
     * Render lighting overlay
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    render(ctx) {
        // Draw ambient lighting overlay
        if (this.currentAmbient.a > 0) {
            ctx.fillStyle = `rgba(${this.currentAmbient.r}, ${this.currentAmbient.g}, ${this.currentAmbient.b}, ${this.currentAmbient.a})`;
            ctx.fillRect(0, 0, this.width, this.height);
        }

        // TODO: Render point light sources (lanterns, etc.)
        // This would use radial gradients or a lighting shader
    }

    /**
     * Add a light source
     * @param {number} x - World X position
     * @param {number} y - World Y position
     * @param {number} radius - Light radius
     * @param {Object} color - Light color {r, g, b}
     * @returns {string} Light ID
     */
    addLight(x, y, radius, color = { r: 255, g: 220, b: 150 }) {
        const id = `light_${Date.now()}_${Math.random()}`;
        this.lightSources.push({
            id,
            x,
            y,
            radius,
            color
        });
        return id;
    }

    /**
     * Remove a light source
     * @param {string} id - Light ID
     */
    removeLight(id) {
        this.lightSources = this.lightSources.filter(light => light.id !== id);
    }

    /**
     * Update light position
     * @param {string} id - Light ID
     * @param {number} x - New X position
     * @param {number} y - New Y position
     */
    updateLight(id, x, y) {
        const light = this.lightSources.find(l => l.id === id);
        if (light) {
            light.x = x;
            light.y = y;
        }
    }

    /**
     * Set time of day manually
     * @param {number} time - Time (0-1)
     */
    setTimeOfDay(time) {
        this.timeOfDay = Math.max(0, Math.min(1, time));
        this.updateAmbientLight();
    }

    /**
     * Get current time of day
     * @returns {number} Time (0-1)
     */
    getTimeOfDay() {
        return this.timeOfDay;
    }

    /**
     * Enable/disable day-night cycle
     * @param {boolean} enabled
     */
    setCycleEnabled(enabled) {
        this.cycleEnabled = enabled;
    }

    /**
     * Get readable time string
     * @returns {string}
     */
    getTimeString() {
        const hours = Math.floor(this.timeOfDay * 24);
        const minutes = Math.floor((this.timeOfDay * 24 % 1) * 60);
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }

    /**
     * Check if it's currently daytime
     * @returns {boolean}
     */
    isDaytime() {
        return this.timeOfDay >= 0.25 && this.timeOfDay < 0.75;
    }

    /**
     * Check if it's currently nighttime
     * @returns {boolean}
     */
    isNighttime() {
        return !this.isDaytime();
    }
}

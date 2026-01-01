/**
 * Audio management system for music and sound effects
 */
import { GameConfig } from '../data/GameConfig.js';

export class AudioManager {
    constructor(assetLoader) {
        this.assetLoader = assetLoader;

        // Audio tracks
        this.musicTracks = new Map();
        this.sfxTracks = new Map();
        this.ambienceTracks = new Map();

        // Current playback
        this.currentMusic = null;
        this.currentAmbience = [];

        // Volume settings
        this.musicVolume = GameConfig.MUSIC_VOLUME;
        this.sfxVolume = GameConfig.SFX_VOLUME;
        this.ambienceVolume = GameConfig.AMBIENCE_VOLUME;

        // Fade settings
        this.fadeDuration = GameConfig.AUDIO_FADE_DURATION;

        // Master mute
        this.muted = false;

        // Web Audio API context
        this.audioContext = null;
        this.initAudioContext();
    }

    /**
     * Initialize Web Audio API context
     */
    initAudioContext() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
        }
    }

    /**
     * Register audio tracks from asset loader
     */
    registerTracks() {
        // This would be called after asset loading
        // For now, we'll use the HTML Audio elements from AssetLoader
    }

    /**
     * Play music track
     * @param {string} trackId - Music track ID
     * @param {boolean} fade - Fade in the track
     */
    playMusic(trackId, fade = true) {
        const audio = this.assetLoader?.getAudio(trackId);

        if (!audio) {
            console.warn(`Music track "${trackId}" not found`);
            return;
        }

        // Stop current music
        if (this.currentMusic && this.currentMusic !== audio) {
            if (fade) {
                this.fadeOut(this.currentMusic, () => {
                    this.currentMusic.pause();
                    this.currentMusic.currentTime = 0;
                });
            } else {
                this.currentMusic.pause();
                this.currentMusic.currentTime = 0;
            }
        }

        this.currentMusic = audio;
        audio.volume = fade ? 0 : this.musicVolume;
        audio.loop = true;

        audio.play().catch(err => {
            console.warn('Failed to play music:', err);
        });

        if (fade) {
            this.fadeIn(audio, this.musicVolume);
        }
    }

    /**
     * Stop current music
     * @param {boolean} fade - Fade out the track
     */
    stopMusic(fade = true) {
        if (!this.currentMusic) return;

        if (fade) {
            this.fadeOut(this.currentMusic, () => {
                this.currentMusic.pause();
                this.currentMusic.currentTime = 0;
                this.currentMusic = null;
            });
        } else {
            this.currentMusic.pause();
            this.currentMusic.currentTime = 0;
            this.currentMusic = null;
        }
    }

    /**
     * Play sound effect
     * @param {string} sfxId - Sound effect ID
     * @param {number} volume - Volume (0-1), uses default if not specified
     */
    playSFX(sfxId, volume = null) {
        const audio = this.assetLoader?.getAudio(sfxId);

        if (!audio) {
            console.warn(`SFX "${sfxId}" not found`);
            return;
        }

        // Clone audio element to allow multiple instances
        const sfx = audio.cloneNode();
        sfx.volume = (volume !== null ? volume : this.sfxVolume) * (this.muted ? 0 : 1);

        sfx.play().catch(err => {
            console.warn('Failed to play SFX:', err);
        });

        // Clean up after playback
        sfx.addEventListener('ended', () => {
            sfx.remove();
        });
    }

    /**
     * Play ambience track
     * @param {string} ambienceId - Ambience track ID
     * @param {boolean} fade - Fade in the track
     */
    playAmbience(ambienceId, fade = true) {
        const audio = this.assetLoader?.getAudio(ambienceId);

        if (!audio) {
            console.warn(`Ambience "${ambienceId}" not found`);
            return;
        }

        audio.volume = fade ? 0 : this.ambienceVolume;
        audio.loop = true;

        audio.play().catch(err => {
            console.warn('Failed to play ambience:', err);
        });

        if (fade) {
            this.fadeIn(audio, this.ambienceVolume);
        }

        this.currentAmbience.push(audio);
    }

    /**
     * Stop ambience track
     * @param {string} ambienceId - Ambience track ID (optional, stops all if not specified)
     * @param {boolean} fade - Fade out the track
     */
    stopAmbience(ambienceId = null, fade = true) {
        if (ambienceId) {
            const audio = this.assetLoader?.getAudio(ambienceId);
            if (audio) {
                const index = this.currentAmbience.indexOf(audio);
                if (index > -1) {
                    if (fade) {
                        this.fadeOut(audio, () => {
                            audio.pause();
                            audio.currentTime = 0;
                        });
                    } else {
                        audio.pause();
                        audio.currentTime = 0;
                    }
                    this.currentAmbience.splice(index, 1);
                }
            }
        } else {
            // Stop all ambience
            for (const audio of this.currentAmbience) {
                if (fade) {
                    this.fadeOut(audio, () => {
                        audio.pause();
                        audio.currentTime = 0;
                    });
                } else {
                    audio.pause();
                    audio.currentTime = 0;
                }
            }
            this.currentAmbience = [];
        }
    }

    /**
     * Fade in an audio element
     * @param {HTMLAudioElement} audio - Audio element
     * @param {number} targetVolume - Target volume
     */
    fadeIn(audio, targetVolume) {
        const startVolume = 0;
        const startTime = Date.now();

        audio.volume = startVolume * (this.muted ? 0 : 1);

        const fadeInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / this.fadeDuration, 1);

            audio.volume = (startVolume + (targetVolume - startVolume) * progress) * (this.muted ? 0 : 1);

            if (progress >= 1) {
                clearInterval(fadeInterval);
            }
        }, 16);
    }

    /**
     * Fade out an audio element
     * @param {HTMLAudioElement} audio - Audio element
     * @param {Function} callback - Callback when fade completes
     */
    fadeOut(audio, callback) {
        const startVolume = audio.volume;
        const startTime = Date.now();

        const fadeInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / this.fadeDuration, 1);

            audio.volume = startVolume * (1 - progress) * (this.muted ? 0 : 1);

            if (progress >= 1) {
                clearInterval(fadeInterval);
                if (callback) callback();
            }
        }, 16);
    }

    /**
     * Set music volume
     * @param {number} volume - Volume (0-1)
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.currentMusic) {
            this.currentMusic.volume = this.musicVolume * (this.muted ? 0 : 1);
        }
    }

    /**
     * Set SFX volume
     * @param {number} volume - Volume (0-1)
     */
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }

    /**
     * Set ambience volume
     * @param {number} volume - Volume (0-1)
     */
    setAmbienceVolume(volume) {
        this.ambienceVolume = Math.max(0, Math.min(1, volume));
        for (const audio of this.currentAmbience) {
            audio.volume = this.ambienceVolume * (this.muted ? 0 : 1);
        }
    }

    /**
     * Mute/unmute all audio
     * @param {boolean} muted - Mute state
     */
    setMuted(muted) {
        this.muted = muted;

        if (this.currentMusic) {
            this.currentMusic.volume = this.musicVolume * (muted ? 0 : 1);
        }

        for (const audio of this.currentAmbience) {
            audio.volume = this.ambienceVolume * (muted ? 0 : 1);
        }
    }

    /**
     * Toggle mute
     */
    toggleMute() {
        this.setMuted(!this.muted);
    }

    /**
     * Stop all audio
     */
    stopAll() {
        this.stopMusic(false);
        this.stopAmbience(null, false);
    }

    /**
     * Resume audio context (needed after user interaction)
     */
    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}

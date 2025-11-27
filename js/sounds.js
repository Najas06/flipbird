class SoundManager {
    constructor() {
        this.sounds = {};
        this.enabled = true;
        this.loadSounds();
    }

    loadSounds() {
        // Create audio contexts for sound effects
        // Using Web Audio API with fallback to HTML5 Audio
        this.audioContext = null;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported, using HTML5 Audio');
        }

        // Sound file paths
        this.soundPaths = {
            flap: 'sounds/flap.mp3',
            score: 'sounds/score.mp3',
            collision: 'sounds/collision.mp3'
        };

        // Preload sounds
        this.preloadSounds();
    }

    preloadSounds() {
        for (const [key, path] of Object.entries(this.soundPaths)) {
            this.sounds[key] = new Audio(path);
            this.sounds[key].volume = 0.5;
            this.sounds[key].preload = 'auto';
            
            // Handle loading errors gracefully
            this.sounds[key].addEventListener('error', () => {
                console.warn(`Sound ${key} failed to load`);
            });
        }
    }

    play(soundName) {
        if (!this.enabled) return;
        
        const sound = this.sounds[soundName];
        if (sound) {
            // Reset and play
            sound.currentTime = 0;
            sound.play().catch(e => {
                // Ignore play errors (user interaction required on some browsers)
                console.warn(`Could not play sound ${soundName}:`, e);
            });
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

// Create global sound manager instance
const soundManager = new SoundManager();



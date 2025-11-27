// Game States
const GAME_STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    LEVEL_COMPLETE: 'level_complete',
    GAME_OVER: 'game_over',
    ANNIVERSARY_MESSAGE: 'anniversary_message'
};

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = GAME_STATE.MENU;
        
        // Setup canvas
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Game objects
        this.bird = null;
        this.pipeManager = null;
        this.score = 0;
        
        // Animation
        this.animationId = null;
        this.lastTime = performance.now();
        this.deltaTime = 16; // Default to 60fps
        
        // UI elements
        this.menuScreen = document.getElementById('menuScreen');
        this.levelCompleteScreen = document.getElementById('levelCompleteScreen');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.anniversaryScreen = document.getElementById('anniversaryScreen');
        this.gameUI = document.getElementById('gameUI');
        this.currentYearDisplay = document.getElementById('currentYear');
        this.currentScoreDisplay = document.getElementById('currentScore');
        
        // Buttons
        this.setupButtons();
        
        // Controls
        this.setupControls();
        
        // Initialize
        this.init();
    }

    resizeCanvas() {
        const container = document.querySelector('.game-container');
        const maxWidth = Math.min(window.innerWidth, 480);
        const maxHeight = window.innerHeight;
        
        // Maintain aspect ratio for mobile
        const aspectRatio = 9 / 16;
        let width = maxWidth;
        let height = width / aspectRatio;
        
        if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
        }
        
        this.canvas.width = width;
        this.canvas.height = height;
        
        // If game is running, update pipe manager
        if (this.pipeManager) {
            this.pipeManager.canvasWidth = width;
            this.pipeManager.canvasHeight = height;
        }
    }

    init() {
        this.showMenu();
    }

    setupButtons() {
        document.getElementById('startButton').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('nextLevelButton').addEventListener('click', () => {
            this.nextLevel();
        });
        
        document.getElementById('restartButton').addEventListener('click', () => {
            this.restart();
        });
        
        document.getElementById('replayButton').addEventListener('click', () => {
            this.restart();
        });
    }

    setupControls() {
        // Helper function to handle jump - instant response like flappybird.io
        const handleJump = (e) => {
            if (e) e.preventDefault();
            
            // No throttling - instant response for every tap like classic Flappy Bird
            if (this.state === GAME_STATE.PLAYING && this.bird) {
                this.bird.jump();
            }
        };
        
        // Touch controls - optimized for mobile responsiveness
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            e.stopPropagation();
            handleJump(e);
        }, { passive: false });
        
        // Prevent touch scrolling during gameplay
        this.canvas.addEventListener('touchmove', (e) => {
            if (this.state === GAME_STATE.PLAYING) {
                e.preventDefault();
            }
        }, { passive: false });
        
        this.canvas.addEventListener('touchend', (e) => {
            if (this.state === GAME_STATE.PLAYING) {
                e.preventDefault();
            }
        }, { passive: false });
        
        // Mouse controls (for desktop testing)
        this.canvas.addEventListener('mousedown', (e) => {
            e.preventDefault();
            handleJump(e);
        });
        
        this.canvas.addEventListener('click', (e) => {
            e.preventDefault();
            // Click handled by mousedown, but prevent default behavior
        });
        
        // Keyboard controls (spacebar)
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.key === ' ') {
                e.preventDefault();
                if (this.state === GAME_STATE.PLAYING && this.bird) {
                    handleJump(e);
                } else if (this.state === GAME_STATE.MENU) {
                    this.startGame();
                }
            }
        });
    }

    showMenu() {
        this.state = GAME_STATE.MENU;
        this.menuScreen.classList.remove('hidden');
        this.levelCompleteScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.anniversaryScreen.classList.add('hidden');
        this.gameUI.classList.add('hidden');
    }

    startGame() {
        // Stop any existing loop
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        this.state = GAME_STATE.PLAYING;
        this.menuScreen.classList.add('hidden');
        this.gameUI.classList.remove('hidden');
        
        // Reset game
        levelManager.reset();
        this.score = 0;
        
        // Create bird
        const birdX = this.canvas.width * 0.2;
        const birdY = this.canvas.height / 2;
        
        if (this.bird) {
            // Reset existing bird
            this.bird.reset(birdX, birdY);
        } else {
            // Create new bird
            this.bird = new Bird(birdX, birdY, 40, 30);
        }
        
        // Start bird with initial upward velocity
        this.bird.startGame();
        
        // Create pipe manager
        this.pipeManager = new PipeManager(this.canvas.width, this.canvas.height);
        
        // Reset lastTime for proper delta calculation - use current time
        const now = performance.now();
        this.lastTime = now;
        this.deltaTime = 16; // Initialize with default 60fps
        
        // Update UI
        this.updateUI();
        
        // Start game loop - must pass time parameter
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    nextLevel() {
        // Move to next level
        if (levelManager.nextLevel()) {
            // Start next level
            this.levelCompleteScreen.classList.add('hidden');
            this.state = GAME_STATE.PLAYING;
            
            // Reset bird position and restart with initial jump
            const birdX = this.canvas.width * 0.2;
            const birdY = this.canvas.height / 2;
            this.bird.reset(birdX, birdY);
            this.bird.startGame();
            
            // Reset pipes
            this.pipeManager.reset();
            this.score = 0;
            
            // Reset lastTime for proper delta calculation
            const now = performance.now();
            this.lastTime = now;
            this.deltaTime = 16; // Initialize with default 60fps
            
            // Update UI
            this.updateUI();
            
            // Resume game loop - must pass time parameter
            this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
        } else {
            // Should not reach here, but just in case
            this.showAnniversaryMessage();
        }
    }

    showLevelComplete() {
        this.state = GAME_STATE.LEVEL_COMPLETE;
        this.levelCompleteScreen.classList.remove('hidden');
        document.getElementById('levelCompleteYear').textContent = 
            `Year ${levelManager.getCurrentYear()} Complete!`;
    }

    showGameOver() {
        this.state = GAME_STATE.GAME_OVER;
        this.gameOverScreen.classList.remove('hidden');
        document.getElementById('finalScore').textContent = 
            `You reached ${levelManager.getCurrentYear()}`;
        soundManager.play('collision');
    }

    showAnniversaryMessage() {
        this.state = GAME_STATE.ANNIVERSARY_MESSAGE;
        this.levelCompleteScreen.classList.add('hidden');
        this.gameUI.classList.add('hidden');
        this.anniversaryScreen.classList.remove('hidden');
    }

    restart() {
        this.showMenu();
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    updateUI() {
        this.currentYearDisplay.textContent = levelManager.getCurrentYear();
        this.currentScoreDisplay.textContent = levelManager.pipesPassed;
    }

    update() {
        if (this.state !== GAME_STATE.PLAYING) return;
        
        // Update bird with delta time (frame-rate independent)
        this.bird.update(this.deltaTime);
        
        // Update pipes with delta time
        this.pipeManager.update(this.deltaTime);
        
        // Check collisions
        if (this.bird.checkBoundaryCollision(this.canvas.height) || 
            this.pipeManager.checkCollisions(this.bird)) {
            this.showGameOver();
            return;
        }
        
        // Check score
        if (this.pipeManager.checkScore(this.bird)) {
            if (levelManager.passPipe()) {
                soundManager.play('score');
                this.updateUI();
                
                // Check if level is complete
                if (levelManager.isLevelComplete()) {
                    // Check if this is the last level (level 5 = 2025)
                    if (levelManager.currentLevel >= levelManager.totalLevels) {
                        this.showAnniversaryMessage();
                    } else {
                        this.showLevelComplete();
                    }
                    return;
                }
            } else {
                soundManager.play('score');
                this.updateUI();
            }
        }
    }

    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.state === GAME_STATE.PLAYING) {
            // Draw background gradient
            const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(0.5, '#E0F6FF');
            gradient.addColorStop(1, '#FFE4E1');
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            // Draw pipes
            this.pipeManager.draw(this.ctx);
            
            // Draw bird
            this.bird.draw(this.ctx);
        }
    }

    gameLoop(currentTime) {
        // Only continue loop if game is active
        if (this.state === GAME_STATE.MENU) {
            this.lastTime = null;
            return;
        }
        
        // Initialize currentTime if not provided (shouldn't happen, but safety check)
        if (!currentTime) {
            currentTime = performance.now();
        }
        
        // Calculate delta time (frame-rate independent)
        if (this.lastTime && this.lastTime > 0) {
            this.deltaTime = currentTime - this.lastTime;
            // Cap delta time to prevent huge jumps (e.g., when tab is inactive)
            if (this.deltaTime > 100 || this.deltaTime < 0) {
                this.deltaTime = 16; // Cap at ~60fps, reset if negative
            }
        } else {
            // First frame - use default delta time
            this.deltaTime = 16;
        }
        this.lastTime = currentTime;
        
        // Update game (only when playing)
        if (this.state === GAME_STATE.PLAYING) {
            this.update();
        }
        
        // Draw game (only when playing)
        if (this.state === GAME_STATE.PLAYING) {
            this.draw();
        }
        
        // Continue loop if not in menu
        if (this.state !== GAME_STATE.MENU) {
            this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
        }
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    const game = new Game();
});


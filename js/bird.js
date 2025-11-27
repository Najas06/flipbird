class Bird {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.velocity = 0;
        
        // Physics constants - matching flappybird.io exactly
        // Classic Flappy Bird physics (per second, will be multiplied by deltaTime)
        this.gravity = 980; // pixels per second squared (classic gravity value)
        this.jumpStrength = -400; // pixels per second (classic jump strength)
        this.terminalVelocity = 450; // max falling speed in pixels per second
        
        // Game start settings - no delay, immediate gravity like classic Flappy Bird
        this.gameStarted = false;
        this.initialDelay = 0; // No delay - immediate gravity like original
        this.initialDelayElapsed = 0;
        this.initialJumpVelocity = 0; // No initial jump - bird starts neutral
        
        // Rotation
        this.rotation = 0;
        this.maxRotation = 25;
        this.minRotation = -90;
        this.rotationSpeed = 300; // degrees per second
        
        // Bird sprite (we'll draw a simple bird shape)
        this.color = '#FFD700'; // Gold color
        this.eyeColor = '#000';
    }

    startGame() {
        // Classic Flappy Bird - no initial velocity, bird starts neutral
        this.velocity = 0; // Start with zero velocity (will fall immediately)
        this.gameStarted = true;
        this.initialDelayElapsed = 0;
        this.rotation = 0;
    }

    reset(x, y) {
        // Reset bird to initial state
        this.x = x;
        this.y = y;
        this.velocity = 0;
        this.rotation = 0;
        this.gameStarted = false;
        this.initialDelayElapsed = 0;
    }

    update(deltaTime) {
        // Convert deltaTime to seconds (deltaTime is in milliseconds)
        const deltaSeconds = deltaTime / 1000;
        
        // Classic Flappy Bird - immediate gravity, no delay
        // Apply full gravity immediately when game starts
        this.velocity += this.gravity * deltaSeconds;
        
        // Apply terminal velocity limit
        if (this.velocity > this.terminalVelocity) {
            this.velocity = this.terminalVelocity;
        }
        
        // Update position (frame-rate independent)
        this.y += this.velocity * deltaSeconds;

        // Update rotation based on velocity (smooth rotation matching classic feel)
        const lerpFactor = Math.min(1, 8 * deltaSeconds); // Smooth rotation over time
        if (this.velocity < 0) {
            // Moving up - rotate up
            const targetRotation = Math.max(this.minRotation, this.velocity * 0.08);
            this.rotation = this.lerp(this.rotation, targetRotation, lerpFactor);
        } else {
            // Moving down - rotate down
            const targetRotation = Math.min(this.maxRotation, this.velocity * 0.1);
            this.rotation = this.lerp(this.rotation, targetRotation, lerpFactor);
        }
    }

    lerp(start, end, t) {
        return start + (end - start) * Math.min(1, t);
    }

    jump() {
        // Classic Flappy Bird jump - immediate and consistent
        // Set velocity directly (not additive, matches original behavior)
        this.velocity = this.jumpStrength;
        this.rotation = -25; // Classic upward rotation on jump
        soundManager.play('flap');
    }

    draw(ctx) {
        ctx.save();
        
        // Move to bird center and rotate
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate((this.rotation * Math.PI) / 180);
        
        // Draw bird body (circle)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw wing
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.ellipse(-this.width / 4, 0, this.width / 3, this.height / 3, -0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw eye
        ctx.fillStyle = this.eyeColor;
        ctx.beginPath();
        ctx.arc(this.width / 6, -this.height / 6, this.width / 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw beak
        ctx.fillStyle = '#FF6347';
        ctx.beginPath();
        ctx.moveTo(this.width / 2, 0);
        ctx.lineTo(this.width / 2 + this.width / 4, -this.height / 8);
        ctx.lineTo(this.width / 2 + this.width / 4, this.height / 8);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height,
            centerX: this.x + this.width / 2,
            centerY: this.y + this.height / 2
        };
    }

    checkCollision(pipe) {
        const birdBounds = this.getBounds();
        const pipeBounds = pipe.getBounds();
        
        // Check if bird overlaps with pipe
        if (birdBounds.centerX + birdBounds.width / 2 > pipeBounds.x &&
            birdBounds.centerX - birdBounds.width / 2 < pipeBounds.x + pipeBounds.width) {
            
            // Check if bird is in the gap
            if (birdBounds.centerY - birdBounds.height / 2 < pipeBounds.topHeight ||
                birdBounds.centerY + birdBounds.height / 2 > pipeBounds.topHeight + pipeBounds.gapSize) {
                return true;
            }
        }
        
        return false;
    }

    checkBoundaryCollision(canvasHeight) {
        return this.y < 0 || this.y + this.height > canvasHeight;
    }
}



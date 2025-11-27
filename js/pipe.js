class Pipe {
    constructor(x, gapSize, gapY, speed, level) {
        this.x = x;
        this.width = 60;
        this.gapSize = gapSize;
        this.gapY = gapY; // Top of the gap
        this.speed = speed;
        this.level = level;
        this.passed = false;
        
        // Photo elements (circular coins on pipes)
        this.photoElements = [];
        this.photoRadius = 25;
        // Photo elements will be initialized with canvas height in addPipe()
    }

    initPhotoElements(canvasHeight = 600) {
        // Create 2-3 circular photo elements on each pipe
        const numPhotos = 2 + Math.floor(Math.random() * 2);
        const topHeight = this.gapY;
        const bottomY = this.gapY + this.gapSize;
        
        // Photos on top pipe
        for (let i = 0; i < Math.floor(numPhotos / 2); i++) {
            const y = (topHeight / (Math.floor(numPhotos / 2) + 1)) * (i + 1);
            this.photoElements.push({
                x: this.x + this.width / 2,
                y: y,
                image: this.getRandomPhoto(),
                loaded: false
            });
        }
        
        // Photos on bottom pipe
        const bottomHeight = canvasHeight - bottomY;
        for (let i = 0; i < Math.ceil(numPhotos / 2); i++) {
            const y = bottomY + (bottomHeight / (Math.ceil(numPhotos / 2) + 1)) * (i + 1);
            this.photoElements.push({
                x: this.x + this.width / 2,
                y: y,
                image: this.getRandomPhoto(),
                loaded: false
            });
        }
    }

    getRandomPhoto() {
        // Try to load photos from images/photos/ directory
        // For now, we'll use a placeholder system
        const photoIndex = Math.floor(Math.random() * 10) + 1; // Assuming photos named 1.jpg to 10.jpg
        const img = new Image();
        img.src = `images/photos/${photoIndex}.jpg`;
        img.onerror = () => {
            // Fallback to a colored circle if image fails
            img.src = '';
        };
        return img;
    }

    update(deltaTime) {
        // Frame-rate independent movement (speed is in pixels per second)
        const deltaSeconds = deltaTime / 1000;
        this.x -= this.speed * deltaSeconds;
        
        // Update photo element positions
        this.photoElements.forEach(photo => {
            photo.x = this.x + this.width / 2;
        });
    }

    draw(ctx, canvasHeight) {
        const topHeight = this.gapY;
        const bottomY = this.gapY + this.gapSize;
        const bottomHeight = canvasHeight - bottomY;
        
        // Pipe colors - romantic theme
        const pipeColor = '#FF69B4';
        const pipeHighlight = '#FF1493';
        
        // Draw top pipe
        ctx.fillStyle = pipeColor;
        ctx.fillRect(this.x, 0, this.width, topHeight);
        
        // Pipe highlight
        ctx.fillStyle = pipeHighlight;
        ctx.fillRect(this.x, 0, 5, topHeight);
        
        // Draw bottom pipe
        ctx.fillStyle = pipeColor;
        ctx.fillRect(this.x, bottomY, this.width, bottomHeight);
        
        // Pipe highlight
        ctx.fillStyle = pipeHighlight;
        ctx.fillRect(this.x, bottomY, 5, bottomHeight);
        
        // Draw circular photo elements
        this.photoElements.forEach(photo => {
            this.drawPhotoElement(ctx, photo);
        });
    }

    drawPhotoElement(ctx, photo) {
        const x = photo.x;
        const y = photo.y;
        const radius = this.photoRadius;
        
        // Draw circular clipping area
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.clip();
        
        // Draw photo or placeholder
        if (photo.image && photo.image.complete && photo.image.naturalWidth > 0) {
            // Draw image
            const imgSize = radius * 2;
            ctx.drawImage(photo.image, x - radius, y - radius, imgSize, imgSize);
        } else {
            // Draw placeholder (gradient circle)
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, '#FFD700');
            gradient.addColorStop(1, '#FFA500');
            ctx.fillStyle = gradient;
            ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
            
            // Draw heart icon as placeholder
            ctx.fillStyle = '#FF69B4';
            ctx.font = `${radius}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('❤', x, y);
        }
        
        ctx.restore();
        
        // Draw border around circle (coin-like effect)
        ctx.strokeStyle = '#DAA520';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Inner highlight
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, radius - 2, 0, Math.PI * 2);
        ctx.stroke();
    }

    getBounds() {
        return {
            x: this.x,
            width: this.width,
            topHeight: this.gapY,
            gapSize: this.gapSize
        };
    }

    isOffScreen() {
        return this.x + this.width < 0;
    }

    markPassed() {
        this.passed = true;
    }
}

class PipeManager {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.pipes = [];
        this.lastPipeX = canvasWidth;
        this.config = levelManager.getLevelConfig();
    }

    update(deltaTime) {
        // Update config from level manager
        this.config = levelManager.getLevelConfig();
        
        // Update all pipes with delta time
        this.pipes.forEach(pipe => {
            pipe.update(deltaTime);
        });
        
        // Remove off-screen pipes
        this.pipes = this.pipes.filter(pipe => !pipe.isOffScreen());
        
        // Add new pipes (spacing check - works because pipes move at constant speed)
        if (this.pipes.length === 0 || 
            this.lastPipeX - this.pipes[this.pipes.length - 1].x >= this.config.pipeSpacing) {
            this.addPipe();
        }
    }

    addPipe() {
        const gapSize = this.config.gapSize;
        const gapY = 100 + Math.random() * (this.canvasHeight - gapSize - 200);
        const pipe = new Pipe(
            this.canvasWidth,
            gapSize,
            gapY,
            this.config.pipeSpeed,
            levelManager.currentLevel
        );
        pipe.initPhotoElements(this.canvasHeight);
        this.pipes.push(pipe);
        this.lastPipeX = this.canvasWidth;
    }

    draw(ctx) {
        this.pipes.forEach(pipe => {
            pipe.draw(ctx, this.canvasHeight);
        });
    }

    checkCollisions(bird) {
        for (const pipe of this.pipes) {
            if (!pipe.passed && bird.checkCollision(pipe)) {
                return true;
            }
        }
        return false;
    }

    checkScore(bird) {
        let scored = false;
        this.pipes.forEach(pipe => {
            if (!pipe.passed && bird.x > pipe.x + pipe.width) {
                pipe.markPassed();
                scored = true;
            }
        });
        return scored;
    }

    reset() {
        this.pipes = [];
        this.lastPipeX = this.canvasWidth;
    }
}


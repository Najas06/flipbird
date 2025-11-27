class LevelManager {
    constructor() {
        this.currentLevel = 1;
        this.startYear = 2021;
        this.totalLevels = 5;
        this.pipesPassed = 0;
        this.pipesPerLevel = 5;
    }

    getCurrentYear() {
        return this.startYear + (this.currentLevel - 1);
    }

    getLevelConfig() {
        const level = this.currentLevel;
        const baseGap = 200;
        const baseSpeed = 120; // pixels per second - matching flappybird.io speed
        
        // Difficulty increases with each level
        return {
            gapSize: Math.max(150, baseGap - (level - 1) * 15),
            pipeSpeed: baseSpeed + (level - 1) * 20, // Increase by 20 px/s per level
            pipeSpacing: 300 - (level - 1) * 25 // Classic spacing
        };
    }

    passPipe() {
        this.pipesPassed++;
        return this.pipesPassed >= this.pipesPerLevel;
    }

    isLevelComplete() {
        return this.pipesPassed >= this.pipesPerLevel;
    }

    nextLevel() {
        if (this.currentLevel < this.totalLevels) {
            this.currentLevel++;
            this.pipesPassed = 0;
            return true;
        }
        return false;
    }

    reset() {
        this.currentLevel = 1;
        this.pipesPassed = 0;
    }

    isGameComplete() {
        return this.currentLevel > this.totalLevels;
    }

    getProgress() {
        return {
            level: this.currentLevel,
            year: this.getCurrentYear(),
            pipesPassed: this.pipesPassed,
            pipesNeeded: this.pipesPerLevel,
            isComplete: this.isLevelComplete(),
            isGameComplete: this.isGameComplete()
        };
    }
}

// Create global level manager instance
const levelManager = new LevelManager();



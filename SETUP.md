# Quick Setup Guide

## Step 1: Add Your Photos
1. Place your anniversary photos in the `images/photos/` folder
2. Name them sequentially: `1.jpg`, `2.jpg`, `3.jpg`, etc.
3. You can add up to 10 photos (1.jpg through 10.jpg)
4. Supported formats: .jpg, .jpeg, .png

**Note:** If photos are not found, the game will display heart placeholders ❤️

## Step 2: Add Sound Effects (Optional)
1. Place sound files in the `sounds/` folder:
   - `flap.mp3` - Sound when bird flaps
   - `score.mp3` - Sound when passing a pipe
   - `collision.mp3` - Sound when game over
2. If sounds are missing, the game will work silently

## Step 3: Play the Game
1. Open `index.html` in a web browser
2. For best mobile experience, use a local web server:
   - **Python**: Run `python -m http.server 8000` then open `http://localhost:8000`
   - **Node.js**: Install `http-server` with `npm install -g http-server`, then run `http-server`
   - **VS Code**: Use "Live Server" extension

## Game Features
- **5 Levels**: 2021, 2022, 2023, 2024, 2025
- **5 Pipes per Level**: Complete 5 pipes to advance
- **Circular Photos**: Your photos appear as coins on the pipes
- **Mobile Optimized**: Touch controls for phones/tablets
- **Romantic Theme**: Pink and gold colors
- **Anniversary Message**: Special message after completing all levels

## Controls
- **Mobile**: Tap the screen to make the bird flap
- **Desktop**: Click or press Spacebar

Enjoy! 💕


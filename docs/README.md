# Game Documentation

## Table of Contents
- [Getting Started](#getting-started)
- [Gameplay Mechanics](#gameplay-mechanics)
- [Level System](#level-system)
- [Typing Controls](#typing-controls)
- [Technical Details](#technical-details)

## Getting Started

### Installation
1. Clone the repository
2. Install Node.js (version 16 or higher)
3. Run `npm install` to install dependencies
4. Run `npm start` to start the development server
5. Open your browser to `http://localhost:8080`

### First Time Playing
1. The game starts at the Level Selection screen
2. Only Level 1 is unlocked initially
3. Click on Level 1 to start playing
4. Use arrow keys or WASD to move your character
5. Type the displayed words to shoot enemies
6. Reach the target score to complete the level

## Gameplay Mechanics

### Movement
- **Arrow Keys** or **WASD**: Move the player character in 8 directions
- **Continuous Movement**: Hold keys for smooth movement
- **Screen Boundaries**: Player cannot move outside the game area

### Shooting System
The game uses a unique typing-based shooting system:

#### Basic Shooting Words
- `fire` - Standard shot
- `shoot` - Standard shot
- `bang` - Standard shot
- `blast` - Standard shot
- `hit` - Standard shot

#### Action Words
- `zap` - Quick shot
- `pow` - Power shot
- `boom` - Explosive shot

#### Special Words
- `laser` - Precision shot
- `rocket` - High-damage shot
- `nuke` - Area damage
- `mega` - Ultimate shot

### Enemy Behavior
- **Spawning**: Enemies appear randomly from screen edges
- **Movement**: Enemies move toward the player
- **AI**: Different movement patterns per enemy type
- **Collision**: Enemies are destroyed when hit by bullets

### Scoring System
- **Base Points**: 100 points per enemy defeated
- **Accuracy Bonus**: Bonus for typing accuracy
- **Speed Bonus**: Bonus for fast typing
- **Level Target**: Each level has a specific score target

## Level System

### Level Progression
The game features 20 levels with increasing difficulty:

#### Levels 1-5 (Beginner)
- **Enemy Speed**: 50-100 px/s
- **Spawn Rate**: 3000-2500ms
- **Target Score**: 500-1500 points
- **Features**: Basic enemies, slow pace

#### Levels 6-10 (Intermediate)
- **Enemy Speed**: 100-200 px/s
- **Spawn Rate**: 2500-2000ms
- **Target Score**: 2000-5000 points
- **Features**: Faster enemies, time pressure

#### Levels 11-15 (Advanced)
- **Enemy Speed**: 200-300 px/s
- **Spawn Rate**: 2000-1000ms
- **Target Score**: 6000-12000 points
- **Features**: Swarm attacks, multiple enemies

#### Levels 16-20 (Expert)
- **Enemy Speed**: 300-400 px/s
- **Spawn Rate**: 1000-250ms
- **Target Score**: 15000-20000 points
- **Features**: Bullet hell, extreme difficulty

### Level Unlocking
- Complete a level by reaching the target score
- Next level becomes available automatically
- Progress is saved in browser localStorage
- Can replay completed levels anytime

## Typing Controls

### Word Recognition
- **Case Insensitive**: Words can be typed in any case
- **Real-time Validation**: Words are validated as you type
- **Visual Feedback**: Current word appears on screen
- **Error Handling**: Incorrect characters are ignored

### Typing Tips
1. **Focus on Accuracy**: Accuracy is more important than speed
2. **Learn the Words**: Memorize common shooting words
3. **Use All Fingers**: Proper typing technique helps
4. **Stay Calm**: Don't panic under pressure
5. **Practice**: Regular play improves both typing and gaming skills

### Performance Metrics
The game tracks:
- **Words Per Minute (WPM)**
- **Typing Accuracy (%)**
- **Reaction Time**
- **Total Words Typed**
- **Errors Made**

## Technical Details

### System Requirements
- **Browser**: Modern browser with HTML5 Canvas support
- **JavaScript**: Enabled
- **Storage**: LocalStorage for progress saving
- **Performance**: 60 FPS target

### Supported Browsers
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### Performance Optimization
- **Object Pooling**: Efficient bullet and enemy management
- **Frame Rate**: Locked to 60 FPS
- **Memory Management**: Automatic cleanup of game objects
- **Asset Loading**: Preloaded assets for smooth gameplay

### Keyboard Compatibility
- **QWERTY Layout**: Optimized for QWERTY keyboards
- **International**: Basic support for international layouts
- **Special Keys**: Arrow keys, WASD for movement

## Troubleshooting

### Common Issues
1. **Game Won't Load**: Check browser compatibility and JavaScript
2. **Lag/Stuttering**: Close other browser tabs, check system performance
3. **Progress Lost**: Ensure localStorage is enabled
4. **Typing Not Working**: Check keyboard layout and focus

### Performance Tips
- Close unnecessary browser tabs
- Disable browser extensions temporarily
- Use full-screen mode for better performance
- Ensure stable internet connection for loading

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for information on how to contribute to the game.

## License

This project is licensed under the MIT License - see [LICENSE](../LICENSE) for details.
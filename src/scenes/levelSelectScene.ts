export default class LevelSelectScene extends Phaser.Scene {
  private levelButtons: Phaser.GameObjects.Container[] = [];
  private titleText: Phaser.GameObjects.Text;
  private backButton: Phaser.GameObjects.Text;
  private maxLevels: number = 20;
  private unlockedLevels: number = 1; // Start with level 1 unlocked

  constructor() {
    super({
      key: 'LevelSelectScene'
    });
  }

  create() {
    const { width, height } = this.cameras.main;

    // Background
    this.cameras.main.setBackgroundColor('#2c3e50');

    // Title
    this.titleText = this.add.text(width / 2, 80, 'SELECT LEVEL', {
      fontSize: '48px',
      fontFamily: 'Arial',
      color: '#ecf0f1',
      fontStyle: 'bold'
    });
    this.titleText.setOrigin(0.5);

    // Load progress from localStorage
    this.loadProgress();

    // Create level buttons grid (4 columns, 5 rows)
    this.createLevelButtons();

    // Back button
    this.backButton = this.add.text(60, 60, '← BACK', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#3498db',
      fontStyle: 'bold'
    });
    this.backButton.setInteractive({ useHandCursor: true });
    this.backButton.on('pointerdown', () => {
      this.scene.start('PreloadScene');
    });
    this.backButton.on('pointerover', () => {
      this.backButton.setColor('#2980b9');
    });
    this.backButton.on('pointerout', () => {
      this.backButton.setColor('#3498db');
    });

    // Instructions
    const instructionText = this.add.text(width / 2, height - 60, 
      'Click on an unlocked level to start playing!', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#bdc3c7'
    });
    instructionText.setOrigin(0.5);
  }

  private createLevelButtons(): void {
    const { width, height } = this.cameras.main;
    const startX = width / 2 - 150; // Adjust for 4 columns
    const startY = 180;
    const buttonWidth = 80;
    const buttonHeight = 80;
    const spacingX = 100;
    const spacingY = 100;
    const columns = 4;

    for (let i = 1; i <= this.maxLevels; i++) {
      const row = Math.floor((i - 1) / columns);
      const col = (i - 1) % columns;
      
      const x = startX + col * spacingX;
      const y = startY + row * spacingY;

      const isUnlocked = i <= this.unlockedLevels;
      const isCompleted = this.isLevelCompleted(i);

      // Button container
      const buttonContainer = this.add.container(x, y);

      // Button background
      const buttonBg = this.add.rectangle(0, 0, buttonWidth, buttonHeight, 
        isUnlocked ? (isCompleted ? 0x27ae60 : 0x3498db) : 0x7f8c8d);
      buttonBg.setStrokeStyle(3, 0xecf0f1);

      // Level number text
      const levelText = this.add.text(0, 0, i.toString(), {
        fontSize: '24px',
        fontFamily: 'Arial',
        color: '#ffffff',
        fontStyle: 'bold'
      });
      levelText.setOrigin(0.5);

      // Completion indicator
      if (isCompleted) {
        const checkmark = this.add.text(25, -25, '✓', {
          fontSize: '20px',
          color: '#ffffff'
        });
        checkmark.setOrigin(0.5);
        buttonContainer.add(checkmark);
      }

      // Lock indicator for locked levels
      if (!isUnlocked) {
        const lockIcon = this.add.text(0, -5, '🔒', {
          fontSize: '20px'
        });
        lockIcon.setOrigin(0.5);
        buttonContainer.add(lockIcon);
      }

      buttonContainer.add([buttonBg, levelText]);

      // Make button interactive if unlocked
      if (isUnlocked) {
        buttonContainer.setSize(buttonWidth, buttonHeight);
        buttonContainer.setInteractive({ useHandCursor: true });
        
        buttonContainer.on('pointerdown', () => {
          this.startLevel(i);
        });

        buttonContainer.on('pointerover', () => {
          buttonBg.setFillStyle(isCompleted ? 0x2ecc71 : 0x5dade2);
          this.tweens.add({
            targets: buttonContainer,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 150,
            ease: 'Power2'
          });
        });

        buttonContainer.on('pointerout', () => {
          buttonBg.setFillStyle(isCompleted ? 0x27ae60 : 0x3498db);
          this.tweens.add({
            targets: buttonContainer,
            scaleX: 1,
            scaleY: 1,
            duration: 150,
            ease: 'Power2'
          });
        });
      }

      this.levelButtons.push(buttonContainer);
    }
  }

  private startLevel(levelNumber: number): void {
    // Store selected level in registry
    this.registry.set('selectedLevel', levelNumber);
    
    // Start the main game scene
    this.scene.start('MainScene', { level: levelNumber - 1 }); // Subtract 1 for 0-based indexing
  }

  private loadProgress(): void {
    // Load unlocked levels from localStorage
    const savedProgress = localStorage.getItem('typingShooterProgress');
    if (savedProgress) {
      const progress = JSON.parse(savedProgress);
      this.unlockedLevels = progress.unlockedLevels || 1;
    }
  }

  private saveProgress(): void {
    // Save progress to localStorage
    const progress = {
      unlockedLevels: this.unlockedLevels,
      completedLevels: this.getCompletedLevels()
    };
    localStorage.setItem('typingShooterProgress', JSON.stringify(progress));
  }

  private isLevelCompleted(levelNumber: number): boolean {
    const savedProgress = localStorage.getItem('typingShooterProgress');
    if (savedProgress) {
      const progress = JSON.parse(savedProgress);
      const completedLevels = progress.completedLevels || [];
      return completedLevels.includes(levelNumber);
    }
    return false;
  }

  private getCompletedLevels(): number[] {
    const savedProgress = localStorage.getItem('typingShooterProgress');
    if (savedProgress) {
      const progress = JSON.parse(savedProgress);
      return progress.completedLevels || [];
    }
    return [];
  }

  public unlockNextLevel(): void {
    if (this.unlockedLevels < this.maxLevels) {
      this.unlockedLevels++;
      this.saveProgress();
    }
  }

  public markLevelCompleted(levelNumber: number): void {
    const completedLevels = this.getCompletedLevels();
    if (!completedLevels.includes(levelNumber)) {
      completedLevels.push(levelNumber);
      
      // Unlock next level
      if (levelNumber >= this.unlockedLevels && this.unlockedLevels < this.maxLevels) {
        this.unlockedLevels = Math.min(this.maxLevels, levelNumber + 1);
      }

      const progress = {
        unlockedLevels: this.unlockedLevels,
        completedLevels: completedLevels
      };
      localStorage.setItem('typingShooterProgress', JSON.stringify(progress));
    }
  }
}
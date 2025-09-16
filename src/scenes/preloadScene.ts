export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super({
      key: 'PreloadScene'
    })
  }

  preload() {
    const images = ['tile-left', 'tile-middle', 'tile-right', 'tile-single', 'controls', 'background', 'goal']
    images.forEach(img => {
      this.load.image(img, `assets/img/${img}.png`)
    })
    this.load.spritesheet('player', 'assets/img/player.png', { frameHeight: 165, frameWidth: 120 })
    this.load.spritesheet('coin', 'assets/img/coin.png', { frameHeight: 42, frameWidth: 42 })
    this.load.spritesheet('bee', 'assets/img/bee.png', { frameHeight: 100, frameWidth: 128 })
    this.load.spritesheet('slime', 'assets/img/slime.png', { frameHeight: 68, frameWidth: 112 })
    this.load.setPath('assets/spine')
    // @ts-ignore
    this.load.spine('boy', 'boy.json', 'boy.atlas')
  }

  create() {
    // Add title screen elements
    const { width, height } = this.cameras.main;
    
    this.cameras.main.setBackgroundColor('#2c3e50');
    
    // Game title
    const title = this.add.text(width / 2, height / 3, 'TYPING SHOOTER', {
      fontSize: '64px',
      fontFamily: 'Arial',
      color: '#ecf0f1',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);

    // Subtitle
    const subtitle = this.add.text(width / 2, height / 3 + 80, 'Type to Shoot!', {
      fontSize: '32px',
      fontFamily: 'Arial',
      color: '#3498db'
    });
    subtitle.setOrigin(0.5);

    // Start button
    const startButton = this.add.text(width / 2, height / 2 + 100, 'SELECT LEVEL', {
      fontSize: '28px',
      fontFamily: 'Arial',
      color: '#27ae60',
      fontStyle: 'bold'
    });
    startButton.setOrigin(0.5);
    startButton.setInteractive({ useHandCursor: true });
    
    startButton.on('pointerdown', () => {
      this.scene.start('LevelSelectScene');
    });
    
    startButton.on('pointerover', () => {
      startButton.setColor('#2ecc71');
      startButton.setScale(1.1);
    });
    
    startButton.on('pointerout', () => {
      startButton.setColor('#27ae60');
      startButton.setScale(1);
    });

    // Instructions
    const instructions = this.add.text(width / 2, height - 100, 
      'Use arrow keys to move, type words to shoot enemies!', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#95a5a6'
    });
    instructions.setOrigin(0.5);
  }
}

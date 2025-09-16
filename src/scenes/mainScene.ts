import { Map } from '../components/map'
import TilesGroup from '../components/tiles/tilesGroup'
import Player from '../components/player/player'
import CoinGroup from '../components/coins/coinGroup'
import BeeSprite from '../components/enemies/bee'
import EnemiesGroup from '../components/enemies/enemiesGroup'
import GoalSprite from '../components/goalSprite'
import Controls from '../components/controls/controls'
import { TypingController } from '../components/typing/typingController'
import { LevelManager, LevelConfig } from '../components/levels/levelManager'
import ShootingEnemySpawner from '../components/enemies/shootingEnemySpawner'
import LevelText from '../components/levelText'
import Background from '../components/background'
import MiniMap from '../components/miniMap'

export default class MainScene extends Phaser.Scene {
  player: Player
  tilesGroup: TilesGroup
  cursors: Phaser.Input.Keyboard.CursorKeys
  background: Background
  enemiesGroup: EnemiesGroup
  enemySpawner: ShootingEnemySpawner
  controls: Controls
  typingController: TypingController
  goal: GoalSprite
  level: number
  levelConfig: LevelConfig
  miniMap: MiniMap
  score: number = 0
  levelTimer: number = 0
  scoreText: Phaser.GameObjects.Text
  progressText: Phaser.GameObjects.Text
  timeText: Phaser.GameObjects.Text
  constructor() {
    super({
      key: 'MainScene'
    })
  }

  init(props: { level?: number }) {
    const { level = 0 } = props
    this.level = level + 1 // Convert to 1-based level numbering
    this.levelConfig = LevelManager.getLevelConfig(this.level) || LevelManager.getLevelConfig(1)!
    this.score = 0
    this.levelTimer = 0
  }

  create() {
    // Setup shooting game background
    this.cameras.main.setBackgroundColor('#1a1a2e')
    this.cameras.main.fadeIn()

    // Remove camera bounds for shooting game
    this.cameras.main.setBounds(0, 0, this.cameras.main.width, this.cameras.main.height)
    this.physics.world.setBounds(0, 0, this.cameras.main.width, this.cameras.main.height)

    this.input.addPointer(1)
    this.cursors = this.input.keyboard.createCursorKeys()

    // Create player at center of screen
    const playerConfig: TilesConfig = {
      x: this.cameras.main.width / 2,
      y: this.cameras.main.height / 2,
      texture: 'player',
      type: 'player'
    };
    
    this.player = new Player(this, playerConfig, {
      x: 0,
      y: 0,
      width: this.cameras.main.width,
      height: this.cameras.main.height
    }, this.level)

    // Setup enemy spawning system with level config
    this.enemySpawner = new ShootingEnemySpawner(this)
    // Configure spawner with level settings
    // this.enemySpawner.configure(this.levelConfig)

    this.controls = new Controls(this)
    this.typingController = new TypingController(this)
    
    // Connect typing controller to shooting
    this.typingController.setShootCallback((targetX: number, targetY: number) => {
      this.player.shoot(targetX, targetY)
    })

    // Create UI elements
    this.createLevelUI()
    
    // Setup collision detection
    this.setupCollisions()

    // Don't follow player with camera in shooting game
    // this.cameras.main.startFollow(this.player)

    // Remove loading screen
    this.removeLoadingScreen()

    // Setup resize handling
    this.setupResize()
  }

  update() {
    this.controls.update()
    this.typingController.update()
    if (this.enemySpawner) {
      this.enemySpawner.update()
    }
    this.player.update(this.cursors, this.controls, this.typingController)
    
    // Update level timer
    this.levelTimer += this.game.loop.delta
    this.updateUI()
    
    // Check level completion
    this.checkLevelCompletion()
  }

  private createLevelUI(): void {
    const { width, height } = this.cameras.main;
    
    // Level title
    const levelTitle = this.add.text(width / 2, 30, 
      `Level ${this.level}: ${this.levelConfig.name}`, {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    });
    levelTitle.setOrigin(0.5);

    // Score
    this.scoreText = this.add.text(20, 20, 'Score: 0', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#ffffff'
    });

    // Progress
    this.progressText = this.add.text(20, 50, 'Progress: 0%', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#ffffff'
    });

    // Time (if level has time limit)
    if (this.levelConfig.timeLimit) {
      this.timeText = this.add.text(width - 20, 20, 
        `Time: ${this.levelConfig.timeLimit}s`, {
        fontSize: '18px',
        fontFamily: 'Arial',
        color: '#ffffff'
      });
      this.timeText.setOrigin(1, 0);
    }

    // Target score
    const targetText = this.add.text(width - 20, 50, 
      `Target: ${this.levelConfig.targetScore}`, {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#ffff00'
    });
    targetText.setOrigin(1, 0);

    // Back button
    const backButton = this.add.text(20, height - 40, '← Back to Levels', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#3498db'
    });
    backButton.setInteractive({ useHandCursor: true });
    backButton.on('pointerdown', () => {
      this.scene.start('LevelSelectScene');
    });
  }

  private setupCollisions(): void {
    // Setup bullet-enemy collisions
    this.physics.add.overlap(
      this.player.getBulletGroup(),
      this.enemySpawner.getEnemies(),
      (bullet: any, enemy: any) => {
        this.hitEnemy(bullet, enemy);
      }
    );

    // Setup player-enemy collisions
    this.physics.add.overlap(
      this.player,
      this.enemySpawner.getEnemies(),
      (player: any, enemy: any) => {
        this.playerHitByEnemy();
      }
    );
  }

  private hitEnemy(bullet: any, enemy: any): void {
    bullet.setActive(false);
    bullet.setVisible(false);
    enemy.destroy();
    
    // Add score
    this.score += 100;
  }

  private playerHitByEnemy(): void {
    // Player loses points or lives
    this.score = Math.max(0, this.score - 50);
    
    // Show damage effect
    this.cameras.main.shake(200, 0.01);
  }

  private updateUI(): void {
    this.scoreText.setText(`Score: ${this.score}`);
    
    const progress = LevelManager.getLevelProgress(this.level, this.score);
    this.progressText.setText(`Progress: ${Math.floor(progress)}%`);
    
    if (this.timeText && this.levelConfig.timeLimit) {
      const remainingTime = Math.max(0, 
        this.levelConfig.timeLimit - Math.floor(this.levelTimer / 1000));
      this.timeText.setText(`Time: ${remainingTime}s`);
      
      if (remainingTime <= 0) {
        this.levelFailed();
      }
    }
  }

  private checkLevelCompletion(): void {
    if (LevelManager.isLevelCompleted(this.level, this.score)) {
      this.levelCompleted();
    }
  }

  private levelCompleted(): void {
    // Mark level as completed
    const levelSelectScene = this.scene.get('LevelSelectScene') as any;
    if (levelSelectScene && levelSelectScene.markLevelCompleted) {
      levelSelectScene.markLevelCompleted(this.level);
    }

    // Show completion message
    const { width, height } = this.cameras.main;
    const completionText = this.add.text(width / 2, height / 2, 
      `LEVEL ${this.level} COMPLETED!\nScore: ${this.score}\nPress SPACE for next level`, {
      fontSize: '32px',
      fontFamily: 'Arial',
      color: '#00ff00',
      fontStyle: 'bold',
      align: 'center'
    });
    completionText.setOrigin(0.5);

    // Pause game
    this.physics.pause();

    // Listen for space key
    this.input.keyboard.once('keydown-SPACE', () => {
      if (this.level < LevelManager.getMaxLevel()) {
        this.scene.start('MainScene', { level: this.level }); // Next level
      } else {
        this.scene.start('LevelSelectScene'); // Back to selection
      }
    });
  }

  private levelFailed(): void {
    const { width, height } = this.cameras.main;
    const failText = this.add.text(width / 2, height / 2, 
      `LEVEL FAILED!\nTime's up!\nPress SPACE to retry`, {
      fontSize: '32px',
      fontFamily: 'Arial',
      color: '#ff0000',
      fontStyle: 'bold',
      align: 'center'
    });
    failText.setOrigin(0.5);

    this.physics.pause();

    this.input.keyboard.once('keydown-SPACE', () => {
      this.scene.restart();
    });
  }

  private removeLoadingScreen(): void {
    let loadingScreen = document.getElementById('loading-screen')
    if (loadingScreen) {
      loadingScreen.classList.add('transparent')
      this.time.addEvent({
        delay: 1000,
        callback: () => {
          // @ts-ignore
          loadingScreen.remove()
        }
      })
    }
  }

  private setupResize(): void {
    const resize = () => {
      this.controls.adjustPositions()
    }

    this.scale.on('resize', (gameSize: any) => {
      this.cameras.main.width = gameSize.width
      this.cameras.main.height = gameSize.height
      resize()
    })
    resize()
  }

  shutdown() {
    if (this.typingController) {
      this.typingController.destroy()
    }
  }
}

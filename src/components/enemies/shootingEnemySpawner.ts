import BeeSprite from './bee';

export default class ShootingEnemySpawner {
  private scene: Phaser.Scene;
  private enemies: Phaser.Physics.Arcade.Group;
  private spawnTimer: Phaser.Time.TimerEvent | null = null;
  private spawnDelay: number = 2000; // 2 seconds
  private maxEnemies: number = 8;
  private enemySpeed: number = 100;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.enemies = scene.physics.add.group();
    this.startSpawning();
  }

  private startSpawning(): void {
    this.spawnTimer = this.scene.time.addEvent({
      delay: this.spawnDelay,
      callback: this.spawnEnemy,
      callbackScope: this,
      loop: true
    });
  }

  private spawnEnemy(): void {
    if (this.enemies.children.size >= this.maxEnemies) {
      return;
    }

    // Random spawn position from edges of screen
    let x: number, y: number;
    const side = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left
    
    switch (side) {
      case 0: // top
        x = Math.random() * this.scene.cameras.main.width;
        y = -50;
        break;
      case 1: // right
        x = this.scene.cameras.main.width + 50;
        y = Math.random() * this.scene.cameras.main.height;
        break;
      case 2: // bottom
        x = Math.random() * this.scene.cameras.main.width;
        y = this.scene.cameras.main.height + 50;
        break;
      case 3: // left
        x = -50;
        y = Math.random() * this.scene.cameras.main.height;
        break;
      default:
        x = 0;
        y = 0;
    }

    // Create enemy configuration
    const enemyConfig: TilesConfig = {
      x: x,
      y: y,
      texture: 'bee',
      type: 'enemy'
    };

    const enemy = new BeeSprite(this.scene, enemyConfig);
    this.enemies.add(enemy);

    // Make enemy move toward center or player
    this.setEnemyMovement(enemy);
  }

  private setEnemyMovement(enemy: BeeSprite): void {
    // Get center of screen as target
    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    // Calculate direction toward center
    const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, centerX, centerY);
    
    // Set velocity toward center
    enemy.setVelocity(
      Math.cos(angle) * this.enemySpeed,
      Math.sin(angle) * this.enemySpeed
    );

    // Add some random variation
    const randomAngle = (Math.random() - 0.5) * 0.5; // ±0.25 radians
    enemy.setVelocity(
      Math.cos(angle + randomAngle) * this.enemySpeed,
      Math.sin(angle + randomAngle) * this.enemySpeed
    );
  }

  public getEnemies(): Phaser.Physics.Arcade.Group {
    return this.enemies;
  }

  public getClosestEnemy(x: number, y: number): BeeSprite | null {
    let closestEnemy: BeeSprite | null = null;
    let closestDistance = Infinity;

    this.enemies.children.entries.forEach((enemy) => {
      if (enemy.active && (enemy as BeeSprite).alive) {
        const distance = Phaser.Math.Distance.Between(x, y, enemy.x, enemy.y);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestEnemy = enemy as BeeSprite;
        }
      }
    });

    return closestEnemy;
  }

  public update(): void {
    // Remove enemies that are too far off screen
    this.enemies.children.entries.forEach((enemy) => {
      if (enemy.active) {
        const screenBounds = 200; // pixels beyond screen edge
        if (enemy.x < -screenBounds || 
            enemy.x > this.scene.cameras.main.width + screenBounds ||
            enemy.y < -screenBounds || 
            enemy.y > this.scene.cameras.main.height + screenBounds) {
          enemy.destroy();
        }
      }
    });

    // Increase difficulty over time
    if (this.spawnDelay > 500) {
      this.spawnDelay -= 10; // Gradually spawn enemies faster
      if (this.spawnTimer) {
        this.spawnTimer.delay = this.spawnDelay;
      }
    }
  }

  public destroy(): void {
    if (this.spawnTimer) {
      this.spawnTimer.destroy();
    }
    this.enemies.destroy(true);
  }
}
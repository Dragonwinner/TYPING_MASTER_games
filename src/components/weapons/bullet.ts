export default class Bullet extends Phaser.Physics.Arcade.Sprite {
  private speed: number = 800;
  private target: Phaser.Physics.Arcade.Sprite | null = null;
  private targetX: number = 0;
  private targetY: number = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, '');
    
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    // Create simple colored rectangle for bullet
    const graphics = scene.add.graphics();
    graphics.fillStyle(0xFFFF00);
    graphics.fillRect(0, 0, 8, 16);
    const textureKey = 'bullet-' + Date.now();
    graphics.generateTexture(textureKey, 8, 16);
    this.setTexture(textureKey);
    graphics.destroy();
    
    this.setDisplaySize(8, 16);
  }

  public fireAt(targetX: number, targetY: number): void {
    this.targetX = targetX;
    this.targetY = targetY;
    
    // Calculate direction to target
    const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
    
    // Set velocity toward target
    this.setVelocity(
      Math.cos(angle) * this.speed,
      Math.sin(angle) * this.speed
    );
    
    // Rotate bullet to face direction
    this.setRotation(angle + Math.PI / 2);
    
    // Destroy bullet after 3 seconds if it doesn't hit anything
    this.scene.time.delayedCall(3000, () => {
      if (this.active) {
        this.destroy();
      }
    }, [], this);
  }

  public fireAtTarget(target: Phaser.Physics.Arcade.Sprite): void {
    this.target = target;
    this.fireAt(target.x, target.y);
  }

  public update(): void {
    // Check if bullet is off screen
    if (this.x < -50 || this.x > this.scene.cameras.main.width + 50 ||
        this.y < -50 || this.y > this.scene.cameras.main.height + 50) {
      this.destroy();
    }
  }
}
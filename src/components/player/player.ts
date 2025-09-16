import Controls from '../controls/controls'
import { TypingController } from '../typing/typingController'
import BulletGroup from '../weapons/bulletGroup'
import PlayerSpine from './playerSpine'

export default class Player extends Phaser.Physics.Arcade.Sprite {
  private _dead: boolean = false
  private _halt: boolean = false
  private mapSize: MapSize
  playerSpine: PlayerSpine
  private bulletGroup: BulletGroup
  private lastShotTime: number = 0
  private shotCooldown: number = 200 // milliseconds between shots

  constructor(scene: Phaser.Scene, player: TilesConfig, mapSize: MapSize, level: number) {
    super(scene, player.x, player.y, player.texture)
    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.scene = scene
    this.mapSize = mapSize

    this.setVisible(false)
    this.setOrigin(0.5, 0.5) // Center origin for shooting game
    this.setDragX(800) // Reduced drag for more responsive movement
    
    // Cast body to Arcade body for proper typing
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(70, 132);
    body.setOffset(25, 24);

    // Disable gravity for shooting game
    body.setGravityY(-2500); // Counteract world gravity

    let theSkin = level % 2 == 0 ? 'blue' : 'green'
    this.playerSpine = new PlayerSpine(scene, this.body.center.x, this.body.bottom)
    this.playerSpine.setSkin(theSkin)

    // Initialize bullet system
    this.bulletGroup = new BulletGroup(scene)
  }

  kill() {
    this._dead = true

    // animate the camera if the player dies
    this.scene.cameras.main.shake(500, 0.025)
    this.scene.time.addEvent({
      delay: 500,
      callback: () => this.scene.scene.restart()
    })
  }

  killEnemy() {
    this.playerSpine.spine.customParams.isKilling = true
    this.setVelocityY(-600)
  }

  halt() {
    this.body.enable = false
    this._halt = true
  }

  public shoot(targetX: number, targetY: number): void {
    const currentTime = this.scene.time.now;
    if (currentTime - this.lastShotTime < this.shotCooldown) {
      return; // Still in cooldown
    }

    // Fire bullet from player position toward target
    const bullet = this.bulletGroup.fireBullet(this.x, this.y, targetX, targetY);
    if (bullet) {
      this.lastShotTime = currentTime;
    }
  }

  public getBulletGroup(): BulletGroup {
    return this.bulletGroup;
  }

  update(cursors: any, controls: Controls, typingController?: TypingController) {
    if (this._halt || this._dead) return

    // Check if out of camera bounds (for shooting game, keep player on screen)
    const bounds = 50;
    if (this.x < bounds) this.x = bounds;
    if (this.x > this.scene.cameras.main.width - bounds) this.x = this.scene.cameras.main.width - bounds;
    if (this.y < bounds) this.y = bounds;
    if (this.y > this.scene.cameras.main.height - bounds) this.y = this.scene.cameras.main.height - bounds;

    // Use keyboard/touch controls for movement, typing for shooting
    let leftPressed = cursors.left.isDown || controls.leftIsDown;
    let rightPressed = cursors.right.isDown || controls.rightIsDown;
    let upPressed = cursors.up.isDown || controls.upIsDown;
    let downPressed = cursors.down.isDown;

    // Handle shooting from typing
    if (typingController && typingController.isShootActive()) {
      // Shooting is handled via callback from typing controller
    }

    // Movement controls (8-directional for shooting game)
    const moveSpeed = 300;
    let velocityX = 0;
    let velocityY = 0;

    if (leftPressed) velocityX = -moveSpeed;
    if (rightPressed) velocityX = moveSpeed;
    if (upPressed) velocityY = -moveSpeed;
    if (downPressed) velocityY = moveSpeed;

    // Apply movement
    this.setVelocity(velocityX, velocityY);

    // Update bullet group
    this.bulletGroup.update();

    // Update spine animation
    this.playerSpine.update(this);
  }
}

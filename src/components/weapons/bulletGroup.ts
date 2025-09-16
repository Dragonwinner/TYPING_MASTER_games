import Bullet from './bullet';

export default class BulletGroup extends Phaser.Physics.Arcade.Group {
  constructor(scene: Phaser.Scene) {
    super(scene.physics.world, scene);
    
    this.createMultiple({
      classType: Bullet,
      frameQuantity: 20,
      active: false,
      visible: false,
      key: ''
    });
  }

  public fireBullet(x: number, y: number, targetX: number, targetY: number): Bullet | null {
    const bullet = this.getFirstDead(false) as Bullet;
    
    if (bullet) {
      bullet.setActive(true);
      bullet.setVisible(true);
      bullet.setPosition(x, y);
      bullet.fireAt(targetX, targetY);
      return bullet;
    }
    
    return null;
  }

  public fireBulletAtTarget(x: number, y: number, target: Phaser.Physics.Arcade.Sprite): Bullet | null {
    const bullet = this.getFirstDead(false) as Bullet;
    
    if (bullet) {
      bullet.setActive(true);
      bullet.setVisible(true);
      bullet.setPosition(x, y);
      bullet.fireAtTarget(target);
      return bullet;
    }
    
    return null;
  }

  public update(): void {
    this.children.entries.forEach((bullet) => {
      if (bullet.active) {
        (bullet as Bullet).update();
      }
    });
  }
}
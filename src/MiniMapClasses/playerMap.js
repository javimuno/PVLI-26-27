export default class PlayerMap extends Phaser.GameObjects.Sprite{
    constructor(scene, x, y, texture){
        super(scene, x, y, texture);

        this.scene.add.existing(this)
        this.setDisplaySize(60,60);
        this.scene.physics.add.existing(this);
        this.body.setSize(10, 30);
        this.body.allowGravity = false;
        this.body.collideWorldBounds = true;
        this.cursors = this.scene.input.keyboard.createCursorKeys();
        this.soundExists = true;

        this.walkSound = this.scene.sound.add('mapWalk', { loop: true });
    }

    
    preUpdate(t, dt){
        super.preUpdate(t, dt);
        let walking = true;

        if(this.cursors.down.isDown){
            this.body.setVelocity(0, 100);
            this.play('playerMove', true);
        }else if(this.cursors.up.isDown){
            this.body.setVelocity(0, -100);
            this.play('playerMove', true);
        }else if(this.cursors.left.isDown){
            this.body.setVelocity(-100, 0);
            this.setFlipX(true);
            this.play('playerMove', true);
        }else if(this.cursors.right.isDown){
            this.body.setVelocity(100, 0);
            this.setFlipX(false);
            this.play('playerMove', true);
        }else{
            this.body.setVelocity(0, 0);
            this.play('playerIdle', true);
            walking = false;
        }

        if(this.soundExists && walking && !this.walkSound.isPlaying) {
            this.walkSound.play();
        }
        else if(this.soundExists && !walking && this.walkSound.isPlaying) {
            this.walkSound.stop();
        }
    }
}
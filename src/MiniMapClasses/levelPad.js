export default class LevelPad extends Phaser.GameObjects.Sprite{
    constructor(scene, x, y, texture){
        super(scene, x, y, texture);

        this.scene.add.existing(this);
        this.setDisplaySize(60,60);
        this.scene.physics.add.existing(this);
    }
    preUpdate(t, dt){
        super.preUpdate(t, dt);
    }

    NextLevel(scenaNombre, progress, nivel){
        this.scene.scene.start(scenaNombre, {progress: progress, nivel: nivel});
    }

}
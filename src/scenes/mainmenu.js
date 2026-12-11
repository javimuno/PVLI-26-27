export default class MainMenu extends Phaser.Scene {
    constructor() {
        //constructor del padre
        super({ key: 'mainMenu' });
    }
    //inicializacion de escenas
    init() {

    }
    //carga de imagenes, sonidos y recursos
    preload() {
        this.load.image('fondo', 'assets/MainMenuBg.png');
        this.load.image('logo', 'assets/TitleLogo.png');
        this.load.image('startButton', 'assets/startButton.png');
        this.load.image('playerCube', 'assets/gris.png');
        this.load.image('levelPadColor', 'assets/levelpadColor.png');
        this.load.image('miniMapBack', 'assets/MiniMap.jpg');
        this.load.image('bar', 'assets/score-bar.png');
        this.load.image('darkBlue', 'assets/dark-blue.png');
        this.load.image('lightBlue', 'assets/light-blue.png');
        this.load.image('yellow', 'assets/yellow.png');
        this.load.image('arrow', 'assets/flecha.png');
        this.load.image('green', 'assets/green.png');
        this.load.image('dCards', 'assets/discordCard.png');
        this.load.image('barTime', 'assets/timeBar.png');
        this.load.image('fence', 'assets/fence.png');
        this.load.image('flechas', 'assets/flechas.png');
        this.load.image('espacio', 'assets/espacio.png');

        this.load.audio('mapWalk', 'assets/Sonidos/steps.mp3');
        this.load.audio('levelBell', 'assets/Sonidos/Bell.mp3');
        this.load.audio('minimapmusic', 'assets/Sonidos/MusicBit.mp3');
        this.load.audio('selectSound', 'assets/Sonidos/CardsSound.mp3');
        this.load.audio('clock', 'assets/Sonidos/ClockTimer.mp3');
        this.load.audio('qtefin', 'assets/Sonidos/EndQte.mp3');
        this.load.audio('sadmusic', 'assets/Sonidos/sadMusic.mp3');
        this.load.audio('annemusic', 'assets/Sonidos/AnneMusic.mp3');
        this.load.audio('phonksito', 'assets/Sonidos/Phonksito.mp3');
        this.load.audio('gachabeep', 'assets/Sonidos/GachaSound.mp3');
        this.load.audio('gachawoop', 'assets/Sonidos/GachaMal.mp3');
        this.load.audio('gachapop', 'assets/Sonidos/BubbleGacha.mp3');
        this.load.audio('wrong', 'assets/Sonidos/EvilSound.mp3');
        this.load.audio('tick', 'assets/Sonidos/Tick.mp3');
        this.load.audio('golpe', 'assets/Sonidos/Golpe.mp3');

        this.load.text('discordOpt', 'assets/opcionesDiscord.txt');

        this.load.spritesheet('minimapchar', 'assets/MinimapCharacter.png', {
            frameWidth: 30,
            frameHeight: 30
        });

        this.load.spritesheet('enemymapchar', 'assets/enemiesMap.png', {
            frameWidth: 30,
            frameHeight: 30
        });

    }
    //creacion de objetos en la escena

    create() {
        this.createAnims();
        // mantenemos las dimensiones originales con mayor resolucion
        this.cameras.main.setZoom(2);
        this.cameras.main.centerOn(328, 188);
        this.fondo = this.add.image(328, 188, 'fondo');
        this.fondo.setDisplaySize(656, 376);
        this.logo = this.add.image(400, 100, 'logo');
        this.logo.scale = 0.2;

        this.button = this.add.sprite(415, 345, 'startButton').setInteractive();
        this.button.setDisplaySize(250, 78);

        this.button.on('pointerdown', pointer => {
            this.scene.start('minimap', { progress: 0});
        })

        //Texto informativo
        this.creditos = this.add.text(0, 0, 'Desarrollado por\nThe Lasts of Class', {
            fontSize: '15px', color: '#ffffff', fontStyle: 'bold'
        }).setOrigin(0, 0)

    }

    //actualizacion repetida mientras la escena esta activa
    update() {
    }

    createAnims() {
        this.anims.create({
            key: 'playerIdle',
            frames: this.anims.generateFrameNumbers('minimapchar', { start: 1, end: 8 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: 'playerMove',
            frames: this.anims.generateFrameNumbers('minimapchar', { start: 10, end: 15 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: 'anneIdle',
            frames: this.anims.generateFrameNumbers('enemymapchar', { start: 0, end: 3 }),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'sadIdle',
            frames: this.anims.generateFrameNumbers('enemymapchar', { start: 4, end: 9 }),
            frameRate: 4,
            repeat: -1
        });

        this.anims.create({
            key: 'bossIdle',
            frames: this.anims.generateFrameNumbers('enemymapchar', { start: 10, end: 13 }),
            frameRate: 5,
            repeat: -1
        });
    }


}
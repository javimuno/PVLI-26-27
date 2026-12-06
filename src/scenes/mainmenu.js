export default class MainMenu extends Phaser.Scene{
    constructor(){
        //constructor del padre
        super ({key: 'mainMenu'});
    }
    //inicializacion de escenas
    init (){

    }
    //carga de imagenes, sonidos y recursos
    preload(){
        this.load.image('fondo','assets/plaza-mewing.png');
        this.load.image('startButton','assets/startButton.png');
        this.load.image('playerCube','assets/gris.png');
        this.load.image('levelPadColor','assets/levelpadColor.png');
        this.load.image('miniMapBack','assets/MiniMap.jpg');
        this.load.image('bar','assets/score-bar.png');
        this.load.image('darkBlue','assets/dark-blue.png');
        this.load.image('lightBlue','assets/light-blue.png');
        this.load.image('yellow','assets/yellow.png');
        this.load.image('minimapchar', 'assets/MinimapCharacter.png');
        this.load.image('arrow', 'assets/flecha.png');
        this.load.image('green', 'assets/green.png');
        this.load.image('dCards', 'assets/discordCard.png');
        this.load.image('barTime', 'assets/timeBar.png');
        this.load.image('fence', 'assets/fence.png');

        this.load.text('discordOpt', 'assets/opcionesDiscord.txt');

    }
    //creacion de objetos en la escena
    
    create() {
        // mantenemos las dimensiones originales con mayor resolucion
        this.cameras.main.setZoom(2);
        this.cameras.main.centerOn(328, 188);
        this.fondo = this.add.image(328, 188, 'fondo');
        this.fondo.setDisplaySize(656, 376);
        
        this.button = this.add.sprite(328, 188, 'startButton').setInteractive();
        this.button.setDisplaySize(250, 78);

        this.button.on('pointerdown', pointer =>{
            this.scene.start('minimap', {progress : 0});
        })

    }

    //actualizacion repetida mientras la escena esta activa
    update(){

        
    }




}
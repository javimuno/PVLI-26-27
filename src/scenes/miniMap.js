// contiene escena de Prueba de Cristopher
import PlayerMap from '../MiniMapClasses/playerMap.js';
import LevelPad from '../MiniMapClasses/levelPad.js';

export default class MiniMap extends Phaser.Scene{
    constructor(){
        //constructor del padre
        super ({key: 'minimap'});
    }
    //inicializacion de escenas
    init (data){
        this.progress = data.progress;
        console.log(this.progress)
    }
    //carga de imagenes, sonidos y recursos
    preload(){
    }
    //creacion de objetos en la escena
    create() {
        // mantenemos las dimensiones originales con mayor resolucion
        this.cameras.main.setZoom(2);
        this.cameras.main.centerOn(328, 188);

        // conservamos los bordes del pixel art del mapa
        let texturasPixelArt = [
            'miniMapBack',
            'minimapchar',
            'fence',
            'levelPadColor',
            'enemymapchar'
        ];

        for (let clave of texturasPixelArt) {
            this.textures.get(clave).setFilter(
                Phaser.Textures.FilterMode.NEAREST
            );
        }

        /** */
        this.background = this.add.image(-40,0, 'miniMapBack').setOrigin(0, 0);
        this.background.setDisplaySize(700, 400);
        this.musicMap = this.sound.add('minimapmusic', { volume: 0.05, loop: true });
        this.levelBell = this.sound.add('levelBell', { volume: 0.1 });
        
        this.musicMap.play();

        this.setBounds();

        this.playerCube = new PlayerMap(this, 100, 150, 'minimapchar');

        //primer enfrentamiento
        this.levelPad1 = new LevelPad(this, 172, 300, 'enemymapchar');
        this.levelPad1.play('anneIdle', true);

        this.physics.add.collider(this.playerCube, this.levelPad1, (PlayerMap, LevelPad) =>{
            this.endScene();
            this.levelPad1.NextLevel('combat', this.progress, 0) //LLama al método del tipo consumible
        });

        //segundo enfrentamiento
        this.levelPad2 = new LevelPad(this, 342, 300, 'enemymapchar');
        this.levelPad2.play('sadIdle', true);

        this.physics.add.collider(this.playerCube, this.levelPad2, (PlayerMap, LevelPad) =>{
            this.endScene();
            this.levelPad2.NextLevel('combat', this.progress, 1) //LLama al método del tipo consumible
        });

        //jefe final
        this.levelPad3 = new LevelPad(this, 520, 300, 'enemymapchar');
        this.levelPad3.play('bossIdle', true);

        this.physics.add.collider(this.playerCube, this.levelPad3, (PlayerMap, LevelPad) =>{
            this.endScene();
            this.levelPad3.NextLevel('combat', this.progress, 2) //LLama al método del tipo consumible
        });
    }

    //actualizacion repetida mientras la escena esta activa
    update() {
        
    }

    setBounds(){
        if(this.progress < 2) {
            let fence = this.add.image(275, 225, 'fence');
            fence.setDisplaySize(21, 291);

            if(this.progress == 1) {
                fence.x = 450;
                this.physics.world.setBounds(50, 95, 385, 260);   
            }
            else this.physics.world.setBounds(50, 95, 210, 260);
        } 
        else this.physics.world.setBounds(50, 95, 565, 260);
    }

    endScene() {
        this.playerCube.walkSound.destroy();
        this.levelBell.play();
        this.musicMap.stop();
    }
}
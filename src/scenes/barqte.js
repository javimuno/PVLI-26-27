export default class BarQTE extends Phaser.Scene{
    constructor(){
        //constructor del padre
        super ({key: 'barQTE'});
    }
    //inicializacion de escenas
    init (data){
        this.dificultad = data.dificultad || 'facil';
        this.finalizar = data.finalizar;
    }

    //creacion de objetos en la escena
    create() {
        // mantenemos las dimensiones originales con mayor resolucion
        this.cameras.main.setZoom(2);
        this.cameras.main.centerOn(328, 188);
        this.espacio = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.speed = 400;
        this.result = false;
        this.terminado = false;
        this.calidad = 'fallo';
        this.xAzul = 200;
        this.tiempo = 5000;

        //sonido
        this.clockSound = this.sound.add('clock', { volume: 0.5 });
        this.endSound = this.sound.add('qtefin', { volume: 0.1 });
        this.wrong = this.sound.add('wrong', { volume: 0.1 });

        this.clockSound.play();

        this.cameras.main.setBackgroundColor('#182033');

        this.timeleft = this.time.delayedCall(this.tiempo, () => {
            console.log("Fallo");
            this.result = true;
            this.bar.setVelocity(0, 0);
            this.finEvento();
        })

        //Construye el QTE
        this.imgEspacio = this.add.image(328, 275, 'espacio');
        this.imgEspacio.setDisplaySize(400, 67);

        this.buildBar(this.selectDificultad(this.dificultad));

        //Consrtuye la barra de tiempo
        this.inicializarBarraTiempo();

    }

    //actualizacion repetida mientras la escena esta activa
    update(time, delta){

        if (this.terminado) {
            return;
        }

        if(this.result != true)
        {
            //Barra tiempo
            this.insideBar.width -= (600 / this.tiempo) * delta;
            this.color = Phaser.Display.Color.Interpolate.ColorWithColor(this.red, this.green, 1, this.insideBar.width / 600);
            this.insideBar.setFillStyle(Phaser.Display.Color.GetColor(this.color.r, this.color.g, this.color.b));

            if (Phaser.Input.Keyboard.JustDown(this.espacio)) {this.checkCollision()}

            if (this.bar.x >= 618) {
                this.bar.setVelocity(-this.speed, 0);
            }

            if (this.bar.x <= 38) {
                this.bar.setVelocity(this.speed, 0);
            }
        }

        else
        {
            this.finEvento();
        }
    }

    buildBar()
    {
        //Instrucciones
        this.textoCorrecto = this.add.text(328, 88, 'PARALO', {
            fontSize: '40px', color: '#000000', fontStyle: 'bold'
        }).setOrigin(0.5, 0)

        if(this.xAzul > 300)
        {
            xAzul = 300;
        }
        else if(this.xAzul < 1)
        {
            xAzul = 50;
        }
        //Barra
        let position = Phaser.Math.Between(this.xAzul + 28, 628 - this.xAzul);
        console.log(position);

        this.bad = this.physics.add.image(328, 150, 'darkBlue');
        this.bad.setDisplaySize(600, 30);
        
        this.mid = this.physics.add.image(position, 150, 'lightBlue');
        this.mid.setDisplaySize(this.xAzul, 30);

        this.good = this.physics.add.image(position, 150, 'yellow');
        this.good.setDisplaySize(this.xAzul/2.5, 30);

        this.bar = this.physics.add.image(328, 150, 'bar');
        this.bar.setDisplaySize(5, 40);
        this.bar.setVelocity(-this.speed, 0);
        this.bar.body.setSize(5,5);

        

    }

    checkCollision()
    {
        //Para la barra
        this.bar.setVelocity(0, 0);
        this.result = true;

        // Comprobar colisiones con good
        if(this.physics.overlap(this.bar, this.good)) {
            this.calidad = 'perfecto';
        }

        // Comprobar colisiones con mid
        else if (this.physics.overlap(this.bar, this.mid)) {
            this.calidad = 'bien';
        }

        //Comprobar colisiones con bad
        else if (this.physics.overlap(this.bar, this.bad)) {
            this.wrong.play();
            this.calidad = 'fallo';
        }

        console.log(this.calidad);
    }

    inicializarBarraTiempo()
    {
        this.green = Phaser.Display.Color.ValueToColor(0x95ff00);
        this.red = Phaser.Display.Color.ValueToColor(0xff0000);

        this.insideBar = this.add.rectangle(325, 38, 600, 32, 0x95ff00);
        this.add.image(328, 37, 'barTime');
    }

    selectDificultad(dificultad)
    {
        if(dificultad === 'facil')
        {
            this.xAzul = 200;
            this.speed = 300;
        } 
        else if(dificultad === 'media')
        {
            this.xAzul = 100;
            this.speed = 400;
        }
        else if(dificultad === 'dificil')
        {
            this.xAzul = 50;
            this.speed = 500;
        }
    }

    finEvento() {

        // evitamos finalizar el qte varias veces
        if (this.terminado) {
            return;
        }

        this.terminado = true;
        this.result = true;

        this.bar.setVelocity(0, 0);
        this.timeleft.remove();

        this.clockSound.stop();
        this.endSound.play();
        this.time.delayedCall(1500, () => {
            this.scene.stop();
            this.finalizar(this.calidad);
        });
    }
}

export default class CopyQTE extends Phaser.Scene{
    constructor(){
        //constructor del padre
        super ({key: 'copyQTE'});

    }

    //inicializacion de escenas
    init (data)
    {
        this.dificultad = data.dificultad || 'facil';
        this.finalizar = data.finalizar; 
    }

    //creacion de objetos en la escena    
    create() {
        // mantenemos las dimensiones originales con mayor resolucion
        this.cameras.main.setZoom(2);
        this.cameras.main.centerOn(328, 188);
        this.cursor = this.input.keyboard.createCursorKeys();
        this.terminado = false;
        this.calidad = 'fallo';
        this.nFlechas = this.selectDificultad(this.dificultad);
        //sonido
        this.clockSound = this.sound.add('clock', { volume: 0.5 });
        this.endSound = this.sound.add('qtefin', { volume: 0.1 });
        this.good = this.sound.add('tick', { volume: 0.3 });
        this.wrong = this.sound.add('wrong', { volume: 0.1 });

        this.clockSound.play();

        this.cameras.main.setBackgroundColor('#182033');

        this.timeleft = this.time.delayedCall(this.tiempo, () => {
            console.log("fallo");
            this.finEvento();
        })
        
        this.direccion = [];
        this.greenBox = [];
        this.arrow = [];

        this.imgFlechas = this.add.image(328, 300, 'flechas');
        this.imgFlechas.setDisplaySize(200, 150);

        this.nFlechas = this.selectDificultad(this.dificultad);
        this.consrtuirFlechas(this.nFlechas);
        this.inicializarBarraTiempo();

        this.step = 0;
    }

    //actualizacion repetida mientras la escena esta activa
    update(time, delta)
    {
        if (this.terminado) {
            return;
        }

        //Barra tiempo
        this.insideBar.width -= (600 / this.tiempo) * delta;
        this.color = Phaser.Display.Color.Interpolate.ColorWithColor(this.red, this.green, 1, this.insideBar.width / 600);
        this.insideBar.setFillStyle(Phaser.Display.Color.GetColor(this.color.r, this.color.g, this.color.b));

        if (Phaser.Input.Keyboard.JustDown(this.cursor.down)) {

            if (this.direccion[this.step] == 0) {
                this.greenBox[this.step].setVisible(true);
                this.step++;
                this.good.play();
            }
            else {
                this.reiniciar();
            }

        }

        else if (Phaser.Input.Keyboard.JustDown(this.cursor.right)) {

            if (this.direccion[this.step] == 1) {
                this.greenBox[this.step].setVisible(true);
                this.step++;
                this.good.play();
            }
            else {
                this.reiniciar();
            }

        }

        else if (Phaser.Input.Keyboard.JustDown(this.cursor.up)) {

            if (this.direccion[this.step] == 2) {
                this.greenBox[this.step].setVisible(true);
                this.step++;
                this.good.play();
            }
            else {
                this.reiniciar();
            }

        }

        else if (Phaser.Input.Keyboard.JustDown(this.cursor.left)) {

            if (this.direccion[this.step] == 3) {
                this.greenBox[this.step].setVisible(true);
                this.step++;
                this.good.play();
            }
            else {
                this.reiniciar();
            }

        }
        if (this.step === this.nFlechas && !this.terminado) {
            this.calidad = 'perfecto';
            this.finEvento();
        }
    }

    reiniciar() 
    {
        for(let i = 0; i < this.nFlechas; i++) {this.greenBox[i].setVisible(false);}

        this.wrong.play();
        this.step = 0;
    }

    aleatorio(flecha)
    {
        let num = Phaser.Math.Between(0, 3);

        if (num == 0) {
            flecha.setRotation(Math.PI / 2); // Abajo
        }
        else if (num == 1) {
            flecha.setRotation(0); // Derecha
        }
        else if (num == 2) {
            flecha.setRotation(Math.PI * 1.5); // Arriba
        }
        else if (num == 3) {
            flecha.setRotation(Math.PI); // Izquierda
        }  

        return num;
    }

    consrtuirFlechas(nFlechas)
    {
        //Instrucciones
        this.textoCorrecto = this.add.text(328, 88, 'COPIA', {
            fontSize: '40px', color: '#000000', fontStyle: 'bold'
        }).setOrigin(0.5, 0)

        //Flechas
        this.x = 656 / (this.nFlechas + 1);

        // ajustamos el tamaño al espacio disponible
        let tamCaja = Math.min(90, this.x - 10);
        let tamFlecha = tamCaja * 2 / 3;
        
        for(let i = 0; i < this.nFlechas; i++)
        {
            this.greenBox[i] = this.physics.add.image(this.x * (i + 1), 188, 'green');
            this.greenBox[i].body.setAllowGravity(false);
            this.greenBox[i].setDisplaySize(tamCaja, tamCaja);
            this.greenBox[i].setVisible(false);

            this.arrow[i] = this.physics.add.image(this.x * (i + 1), 188, 'arrow');
            this.arrow[i].body.setAllowGravity(false);
            this.arrow[i].setDisplaySize(tamFlecha, tamFlecha / 2);

            this.direccion[i] = this.aleatorio(this.arrow[i]);
        }

        console.log(this.nFlechas);

    }

    selectDificultad(dificultad)
    {
        this.numFlechas = 5;
        this.tiempo = 5000;

        if (dificultad === 'media')
        {
            this.numFlechas = 6;
            this.tiempo = 4000;
        }
        else if (dificultad === 'dificil')
        {
            this.numFlechas = 8;
            this.tiempo = 4000;
        }

        return this.numFlechas;
    }

    inicializarBarraTiempo()
    {
        this.green = Phaser.Display.Color.ValueToColor(0x95ff00);
        this.red = Phaser.Display.Color.ValueToColor(0xff0000);

        this.insideBar = this.add.rectangle(325, 38, 600, 32, 0x95ff00);
        this.add.image(328, 37, 'barTime');
    }

    finEvento()
    {
        if (this.terminado) {
            return;
        }
        
        this.terminado = true;
        this.timeleft.remove();

        this.clockSound.stop();
        this.endSound.play();
        this.time.delayedCall(1500, () => 
        {
            console.log("1,5 segundos despues del ataque");
            this.scene.stop();
            this.finalizar(this.calidad);
        });

            
    }
}
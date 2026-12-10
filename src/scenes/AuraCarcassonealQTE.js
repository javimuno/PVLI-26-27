
export default class AuraCarcassonealQTE extends Phaser.Scene {

    constructor() {
        super({ key: 'auraCarcassonealQTE' });
    }

    init(datos = {}) {
        this.dificultad = datos.dificultad || 'facil';
        this.finalizar = datos.finalizar;
        this.terminado = false;

        // respuestas introducidas por el jugador
        this.respuestas = {};

        // hueco seleccionado actualmente
        this.huecoSeleccionado = null;
        this.temporizador = null;
    }

    preload() {

        // cargamos las doce piezas del mosaico
        for (let i = 1; i <= 12; i++) {

            let numero = String(i).padStart(2, '0');

            this.load.image(
                'carcass_' + i,
                'assets/carcassoneal/pieza_' + numero + '.png'
            );
        }
    }

    create() {

        // mantenemos el espacio de diseño original
        this.cameras.main.setZoom(2);
        this.cameras.main.centerOn(328, 188);
        this.cameras.main.setBackgroundColor('#182033');

        //sonido
        this.clockSound = this.sound.add('clock', { volume: 0.5 });
        this.endSound = this.sound.add('qtefin', { volume: 0.1 });
        this.click = this.sound.add('tick', { volume: 0.3 });

        this.clockSound.play();

        this.crearTexto(
            328, 89, 'AURA CARCASSONEAL', 18
        );

        this.crearTexto(
            328, 108,
            'Dificultad: ' + this.dificultad,
            12, '#ffd166'
        );

        this.crearTexto(
            328, 360,
            'Selecciona número + letra | ENTER para confirmar',
            13, '#b6c2d4'
        );

        // vertices de los hexagonos
        this.puntosHexagono = [
            33, 0,
            66, 19,
            66, 57,
            33, 76,
            0, 57,
            0, 19
        ];

        // preparamos los elementos del qte
        this.prepararPuzzle();
        this.crearTablero();
        this.crearPiezasOfrecidas();
        this.crearTemporizador();

        // escuchamos el teclado mientras dure el qte
        this.input.keyboard.on(
            'keydown', this.procesarTecla, this
        );

        // eliminamos el evento al cerrar la escena
        this.events.once('shutdown', () => {
            this.input.keyboard.off(
                'keydown', this.procesarTecla, this
            );
        });
    }

    // creamos todos los textos con mayor nitidez
    crearTexto(x, y, contenido, tam, color = '#ffffff') {

        return this.add.text(x, y, contenido, {
            fontFamily: 'Arial',
            fontSize: tam + 'px',
            color: color,
            align: 'center'
        }).setOrigin(0.5).setResolution(2);
    }


    crearTemporizador() {

        // tiempo disponible segun la dificultad
        let tiempos = {
            facil: 15,
            media: 15,
            dificil: 15
        };

        this.tiempoLimite = tiempos[this.dificultad];

        // reutilizamos los colores de los otros qte
        this.green = Phaser.Display.Color.ValueToColor(0x95ff00);
        this.red = Phaser.Display.Color.ValueToColor(0xff0000);

        // mantenemos el origen centrado para reducir ambos extremos
        this.insideBar = this.add.rectangle(
            25, 38, 600, 32, 0x95ff00
        ).setOrigin(0,0.5);

        // mismo marco que utilizan los otros qte
        this.add.image(328, 37, 'barTime');

        // mostramos los segundos restantes
        this.textoTiempo = this.crearTexto(
            328, 38,
            this.tiempoLimite.toFixed(1) + ' s',
            18
        );

        this.textoTiempo.setStroke('#182033', 3);

        // comprobamos las respuestas cuando se acaba el tiempo
        this.temporizador = this.time.delayedCall(
            this.tiempoLimite * 1000,
            this.comprobarResultado,
            [],
            this
        );
    }


    update() {

        if (this.terminado || this.temporizador === null) {
            return;
        }

        // consultamos el tiempo restante real
        let tiempo = Math.max(
            0, this.temporizador.getRemainingSeconds()
        );

        let proporcion = Math.min(
            1, tiempo / this.tiempoLimite
        );

        // actualizamos el contador en decimas
        this.textoTiempo.setText(
            (Math.ceil(tiempo * 10) / 10).toFixed(1) + ' s'
        );

        // reducimos la barra hacia el centro
        this.insideBar.scaleX = proporcion;

        // cambiamos progresivamente de verde a rojo
        let color = Phaser.Display.Color.Interpolate.ColorWithColor(
            this.red,
            this.green,
            100,
            proporcion * 100
        );

        this.insideBar.setFillStyle(
            Phaser.Display.Color.GetColor(
                color.r, color.g, color.b
            )
        );
    }


    terminarQTE(calidad) {

        if (this.terminado) {
            return;
        }

        // evitamos devolver el resultado dos veces
        this.terminado = true;

        // detenemos el temporizador si terminamos antes
        if (this.temporizador !== null) {
            this.temporizador.remove(false);
            this.temporizador = null;
        }

        this.clockSound.stop();
        this.endSound.play();
        
        this.scene.stop();
        this.finalizar(calidad);
    }


    prepararPuzzle() {

        let cantidades = {
            facil: 3,
            media: 4,
            dificil: 6
        };

        let cantidad = cantidades[this.dificultad];

        // las doce piezas del mosaico original
        let disponibles = [
            1, 2, 3, 4, 5, 6,
            7, 8, 9, 10, 11, 12
        ];

        this.huecos = [];

        for (let i = 0; i < cantidad; i++) {

            let indice = Phaser.Math.Between(
                0, disponibles.length - 1
            );

            let pieza = disponibles[indice];

            disponibles.splice(indice, 1);
            this.huecos.push(pieza);
        }
        //ordenación homogenea
        this.huecos.sort((a,b)=>a-b);

        // mezclamos las piezas retiradas sin alterar los huecos
        let pendientes = this.huecos.slice();

        let letras = ['A', 'B', 'C', 'D', 'E', 'F'];

        this.piezasOfrecidas = [];
        this.soluciones = {};

        for (let i = 0; i < this.huecos.length; i++) {

            let indice = Phaser.Math.Between(
                0, pendientes.length - 1
            );

            let pieza = pendientes[indice];

            pendientes.splice(indice, 1);

            let letra = letras[i];

            this.piezasOfrecidas.push({
                pieza: pieza,
                letra: letra
            });

            // asociamos cada hueco con su letra correcta
            let numero = this.huecos.indexOf(pieza) + 1;

            this.soluciones[numero] = letra;
        }
    }


    crearTablero() {

        // guardamos los objetos que representan los huecos
        this.fichasHuecos = {};
        this.textosHuecos = {};
        this.imagenesHuecos = {};

        // tres filas de cuatro piezas
        for (let fila = 0; fila < 3; fila++) {

            for (let columna = 0; columna < 4; columna++) {

                let pieza = fila * 4 + columna + 1;

                let x = 65 + columna * 66 + (fila % 2) * 33;
                let y = 150 + fila * 57;

                let esHueco = this.huecos.includes(pieza);

                // imagen correspondiente a esta posicion
                let imagen = this.add.image(
                    x, y, 'carcass_' + pieza
                ).setDisplaySize(66, 76);

                if (esHueco) {

                    // ocultamos la imagen hasta que el jugador coloque una pieza
                    imagen.setVisible(false);

                    let ficha = this.add.polygon(
                        x, y,
                        this.puntosHexagono,
                        0x182033
                    ).setOrigin(0.5)
                    .setStrokeStyle(2, 0xffd166);

                    let numero = this.huecos.indexOf(pieza) + 1;

                    let etiqueta = this.crearTexto(
                        x, y, String(numero), 20
                    ).setDepth(1);

                    etiqueta.setStroke('#182033', 4);

                    this.fichasHuecos[numero] = ficha;
                    this.textosHuecos[numero] = etiqueta;
                    this.imagenesHuecos[numero] = imagen;
                }
            }
        }
    }


    crearPiezasOfrecidas() {

        // guardamos los objetos de cada pieza ofrecida
        this.piezasVisuales = {};

        for (let i = 0; i < this.piezasOfrecidas.length; i++) {

            let pieza = this.piezasOfrecidas[i];

            // dos columnas y hasta tres filas
            let columna = i % 2;
            let fila = Math.floor(i / 2);

            let x = 452 + columna * 115;
            let y = 145 + fila * 77;

            // imagen de la pieza que puede colocar el jugador
            let ficha = this.add.image(
                x, y, 'carcass_' + pieza.pieza
            ).setDisplaySize(66, 76);

            // colocamos la letra fuera para no tapar la ilustracion
            let textoLetra = this.crearTexto(
                x + 46, y,
                pieza.letra,
                20, '#ffd166'
            ).setDepth(1);

            this.piezasVisuales[pieza.letra] = {
                ficha: ficha,
                textoLetra: textoLetra
            };
        }
    }


    procesarTecla(evento) {

        if (this.terminado || evento.repeat) {
            return;
        }

        let tecla = evento.key.toUpperCase();

        // confirmamos las respuestas con enter
        if (tecla === 'ENTER') {

            this.comprobarResultado();
            return;
        }

        let numero = Number(tecla);

        // seleccionamos un hueco valido
        if (
            Number.isInteger(numero) &&
            numero >= 1 &&
            numero <= this.huecos.length
        ) {

            this.click.play();
            this.huecoSeleccionado = numero;
            this.actualizarTablero();

            return;
        }

        // necesitamos seleccionar primero un hueco
        if (this.huecoSeleccionado === null) {
            return;
        }

        // comprobamos si la letra pertenece a una pieza ofrecida
        for (let pieza of this.piezasOfrecidas) {

            if (tecla === pieza.letra) {

                this.click.play();
                this.colocarPieza(
                    this.huecoSeleccionado, tecla
                );

                return;
            }
        }
    }


    colocarPieza(numero, letra) {

        // liberamos el hueco anterior si la pieza ya estaba colocada
        for (let i = 1; i <= this.huecos.length; i++) {

            if (this.respuestas[i] === letra) {

                delete this.respuestas[i];
            }
        }

        this.respuestas[numero] = letra;
        this.huecoSeleccionado = null;

        // actualizamos el tablero y las piezas disponibles
        this.actualizarTablero();
        this.actualizarPiezasOfrecidas();
    }


   actualizarTablero() {

        for (let numero = 1; numero <= this.huecos.length; numero++) {

            let letra = this.respuestas[numero];

            let ficha = this.fichasHuecos[numero];
            let etiqueta = this.textosHuecos[numero];
            let imagen = this.imagenesHuecos[numero];

            // destacamos el hueco seleccionado
            if (numero === this.huecoSeleccionado) {

                ficha.setStrokeStyle(3, 0x80ed99);
            }
            else {

                ficha.setStrokeStyle(2, 0xffd166);
            }

            // si el hueco esta vacio ocultamos su imagen
            if (letra === undefined) {

                imagen.setVisible(false);

                ficha.setFillStyle(0x182033, 1);

                etiqueta.setText(String(numero));
                etiqueta.setY(ficha.y);
            }
            else {

                // buscamos la pieza que ha elegido el jugador
                let pieza = this.piezasOfrecidas.find(
                    p => p.letra === letra
                );

                // mostramos su imagen en el hueco
                imagen.setTexture('carcass_' + pieza.pieza);
                imagen.setDisplaySize(66, 76);
                imagen.setVisible(true);

                // dejamos visible solamente el borde del hexagono
                ficha.setFillStyle(0x182033, 0);

                // desplazamos la etiqueta para no tapar el dibujo
                etiqueta.setText(numero + letra);
                etiqueta.setY(ficha.y + 23);
            }
        }
    }

    actualizarPiezasOfrecidas() {

        // obtenemos las letras de las piezas ya colocadas
        let utilizadas = Object.values(this.respuestas);

        for (let pieza of this.piezasOfrecidas) {

            let visual = this.piezasVisuales[pieza.letra];

            let opacidad = 1;

            // oscurecemos las piezas que ya estan en el tablero
            if (utilizadas.includes(pieza.letra)) {

                opacidad = 0.35;
            }

            visual.ficha.setAlpha(opacidad);
            visual.textoLetra.setAlpha(opacidad);
        }
    }


    actualizarPiezasOfrecidas() {

        // obtenemos las letras de las piezas ya colocadas
        let utilizadas = Object.values(this.respuestas);

        for (let pieza of this.piezasOfrecidas) {

            let visual = this.piezasVisuales[pieza.letra];

            let opacidad = 1;

            // oscurecemos las piezas que ya estan en el tablero
            if (utilizadas.includes(pieza.letra)) {

                opacidad = 0.35;
            }

            visual.ficha.setAlpha(opacidad);
            visual.textoLetra.setAlpha(opacidad);
            visual.textoPieza.setAlpha(opacidad);
        }
    }


    comprobarResultado() {

        if (this.terminado) {
            return;
        }

        let aciertos = 0;

        // comparamos las respuestas con las soluciones
        for (let i = 1; i <= this.huecos.length; i++) {

            if (this.respuestas[i] === this.soluciones[i]) {

                aciertos++;
            }
        }

        let porcentaje = aciertos / this.huecos.length;

        let calidad = 'fallo';

        if (porcentaje === 1) {

            calidad = 'perfecto';
        }
        else if (porcentaje >= 0.5) {

            calidad = 'bien';
        }

        this.terminarQTE(calidad);
    }
}

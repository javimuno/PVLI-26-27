
export default class CombatDebug {

    constructor(escena) {

        this.escena = escena;
        this.combate = escena.combate;

        // activamos el debug mediante la url
        this.activo = new URLSearchParams(
            window.location.search
        ).get('debug') === '1';

        this.panel = null;
        this.controles = [];

        // null significa que utilizamos el comportamiento normal
        this.calidadJugador = null;
        this.calidadEnemigo = null;
        this.defensa = null;

        if (this.activo) {
            this.crearBoton();
        }
    }


    crearBoton() {

        let boton = this.escena.crearTexto(
            410, 451, 'DEBUG', 14, '#ffd166', true
        ).setOrigin(0.5, 0);

        boton.setInteractive({ useHandCursor: true });

        boton.on('pointerdown', () => {
            this.abrirPanel();
        });
    }


    puedeUsarse() {

        // solo permitimos cambios durante el turno del jugador
        return this.activo &&
            this.combate.resultado === null &&
            this.combate.turno === 'jugador' &&
            !this.escena.gashaponActivo &&
            !this.escena.resultadoGashaponActivo;
    }


    estaAbierto() {
        return this.panel !== null;
    }


    cerrarPanel() {

        if (this.panel !== null) {

            this.panel.destroy();
            this.panel = null;
            this.controles = [];
        }
    }


    siguienteOpcion(actual, opciones) {

        let indice = opciones.indexOf(actual);

        return opciones[(indice + 1) % opciones.length];
    }


    // creamos un boton reutilizable para las opciones del debug
    crearControl(x, y, obtenerTexto, accion) {

        let fondo = this.escena.add.rectangle(
            x, y, 250, 32, 0x26374e
        ).setStrokeStyle(1, 0x65758b);

        fondo.setInteractive({ useHandCursor: true });

        let texto = this.escena.crearTexto(
            x, y, obtenerTexto(), 12
        ).setOrigin(0.5);

        this.panel.add([fondo, texto]);

        this.controles.push({
            texto: texto,
            obtenerTexto: obtenerTexto
        });

        fondo.on('pointerdown', () => {

            if (!this.puedeUsarse()) {
                return;
            }

            accion();

            // actualizamos la interfaz del combate
            this.escena.actualizarPantalla();

            // actualizamos los textos del panel
            for (let control of this.controles) {
                control.texto.setText(control.obtenerTexto());
            }
        });
    }


    abrirPanel() {

        if (!this.puedeUsarse() || this.estaAbierto()) {
            return;
        }

        // oscurecemos el combate mientras usamos el panel
        let fondo = this.escena.add.rectangle(
            328, 188, 656, 376, 0x000000, 0.85
        ).setInteractive();

        let marco = this.escena.add.rectangle(
            328, 188, 580, 320, 0x182033
        ).setStrokeStyle(2, 0xffd166);

        let titulo = this.escena.crearTexto(
            328, 52, 'MODO DE PRUEBAS', 18, '#ffd166', true
        ).setOrigin(0.5);

        this.panel = this.escena.add.container(
            0, 0, [fondo, marco, titulo]
        ).setDepth(900);

        // adaptamos el panel al nuevo espacio de combate
        this.panel.setScale(1.25);

        let calidades = [null, 'perfecto', 'bien', 'fallo'];

        // calidad del ataque del jugador
        this.crearControl(
            190, 100,
            () => 'QTE jugador: ' + (this.calidadJugador || 'Real'),
            () => {
                this.calidadJugador = this.siguienteOpcion(
                    this.calidadJugador, calidades
                );
            }
        );

        // calidad del ataque enemigo
        this.crearControl(
            466, 100,
            () => 'QTE enemigo: ' + (this.calidadEnemigo || 'Aleatorio'),
            () => {
                this.calidadEnemigo = this.siguienteOpcion(
                    this.calidadEnemigo, calidades
                );
            }
        );

        // favor del publico
        this.crearControl(
            190, 145,
            () => 'Favor: ' + this.combate.favorPublico,
            () => {
                this.combate.favorPublico = this.siguienteOpcion(
                    this.combate.favorPublico,
                    [-2, -1, 0, 1, 2]
                );
            }
        );

        // marca elemental del enemigo
        this.crearControl(
            466, 145,
            () => 'Marca: ' + (this.combate.marcaEnemigo || 'Ninguna'),
            () => {
                this.combate.marcaEnemigo = this.siguienteOpcion(
                    this.combate.marcaEnemigo,
                    [null, 'fuego', 'hielo', 'veneno']
                );
            }
        );

        // resultado del qte defensivo
        this.crearControl(
            190, 190,
            () => 'Defensa: ' + (
                this.defensa === null ? 'Real' :
                this.defensa ? 'Acierto' : 'Fallo'
            ),
            () => {
                this.defensa = this.siguienteOpcion(
                    this.defensa, [null, true, false]
                );
            }
        );

        // cargamos la proteccion con su metodo original
        this.crearControl(
            466, 190,
            () => this.combate.proteccionCargada
                ? 'Protección cargada'
                : 'Cargar protección',
            () => {
                this.combate.actualizarCargaProteccion('perfecto');
                this.combate.actualizarCargaProteccion('perfecto');
            }
        );

        // forzamos las distintas oportunidades de gashapon
        this.crearControl(
            190, 235,
            () => 'Gashapon: Recuperación',
            () => this.forzarGashapon('recuperacion')
        );

        this.crearControl(
            466, 235,
            () => 'Gashapon: Impulso',
            () => this.forzarGashapon('impulso')
        );

        this.crearControl(
            190, 280,
            () => 'Gashapon: Protección',
            () => this.forzarGashapon('proteccion')
        );

        // alternamos entre ataque normal y habilidad especial
        this.crearControl(
            466, 280,

            () => 'Intención: ' +
                this.combate.intencionEnemigo.tipo,

            () => {

                if (this.combate.intencionEnemigo.tipo !== 'ataque') {

                    this.combate.contadorEnemigo = 0;
                }
                else {

                    this.combate.contadorEnemigo = 2;
                }

                // evitamos depender del azar durante las pruebas
                this.combate.prepararIntencionEnemigo(true);
            }
        );

        // cambiamos de rival para probar otros enfrentamientos
        let cambiar = this.escena.crearTexto(
            190, 324, 'Siguiente rival', 14, '#ffd166'
        ).setOrigin(0.5);

        cambiar.setInteractive({ useHandCursor: true });

        cambiar.on('pointerdown', () => {
            this.cambiarRival();
        });

        this.panel.add(cambiar);

        let cerrar = this.escena.crearTexto(
            466, 324, 'Cerrar panel', 14, '#ffd166'
        ).setOrigin(0.5);

        cerrar.setInteractive({ useHandCursor: true });

        cerrar.on('pointerdown', () => {
            this.cerrarPanel();
        });

        this.panel.add(cerrar);
    }

    // reiniciamos el combate con el siguiente enemigo
    cambiarRival() {

        if (!this.puedeUsarse()) {
            return;
        }

        let siguienteNivel = (this.escena.nivel + 1) % 3;

        this.cerrarPanel();

        this.escena.scene.restart({
            nivel: siguienteNivel,
            progress: this.escena.progress
        });
    }


    forzarGashapon(bonus) {

        // cerramos el panel para mostrar el gashapon real
        this.cerrarPanel();

        this.combate.bonusGashapon = bonus;
    }
}

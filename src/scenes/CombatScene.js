import Combat from '../combat/Combat.js';
import CombatDebug from './CombatDebug.js';

// muestra el estado del combate y conecta los controles con la logica
export default class CombatScene extends Phaser.Scene {
    constructor() {
        super({ key: 'combat' });
    }

    init(datos = {}) {
        this.combate = new Combat(datos.auraMaximaJugador, datos.auraMaximaEnemigo);
    }

    preload() {
        let recursos = [
            'hud_gashapon', 'popup_gashapon',
            'icon_recuperacion', 'icon_impulso', 'icon_proteccion',
            'resultado_recuperacion', 'resultado_impulso',
            'resultado_proteccion', 'resultado_fallo'
        ];
        for (let nombre of recursos) {
            if (!this.textures.exists('gash_' + nombre)) {
                this.load.image('gash_' + nombre, 'assets/gashapon/' + nombre + '.png');
            }
        }
    }

    // usamos textos de doble resolucion sin alterar su tamaño en el juego
    crearTexto(x, y, contenido, tam, color = '#ffffff', negrita = false) {
        return this.add.text(x, y, contenido, {
            fontFamily: 'Arial',
            fontSize: tam + 'px',
            fontStyle: negrita ? 'bold' : 'normal',
            color: color
        }).setResolution(2);
    }

    create() {
        // mantenemos el espacio de diseño de 656 x 376
        this.cameras.main.setZoom(2);
        this.cameras.main.centerOn(328, 188);
        this.cameras.main.setBackgroundColor('#182033');

        this.gashaponActivo = false;
        this.resultadoGashaponActivo = false;
        this.teclaGashapon = null;
        this.temporizadorGashapon = null;
        this.ultimoMensajeGashapon = '';
        this.indiceRuletaGashapon = 0;
        this.tiempoRuletaGashapon = 0;
        this.premiosGashapon = ['recuperacion', 'impulso', 'proteccion'];

        this.crearPanelesCombate();
        this.crearMedidorFavor();
        this.crearHudGashapon();

        // herramienta de pruebas del combate
        this.combatDebug = new CombatDebug(this);


        this.input.keyboard.on('keydown', this.comprobarTeclaGashapon, this);
        this.events.once('shutdown', () => {
            this.input.keyboard.off('keydown', this.comprobarTeclaGashapon, this);
        });
        this.actualizarPantalla();
    }

    crearPanelesCombate() {
        // aura de ambos combatientes
        this.textoJugador = this.crearTexto(16, 11, '', 12);
        this.textoEnemigo = this.crearTexto(440, 11, '', 12);
        this.fondoBarraJugador = this.add.rectangle(16, 34, 200, 8, 0x444444).setOrigin(0);
        this.barraJugador = this.add.rectangle(16, 34, 200, 8, 0x55cc88).setOrigin(0);
        this.fondoBarraEnemigo = this.add.rectangle(440, 34, 200, 8, 0x8a210c).setOrigin(0);
        this.barraEnemigo = this.add.rectangle(440, 34, 200, 8, 0x55cc88).setOrigin(0);

        // arena reservada para el escenario y los personajes
        this.add.rectangle(16, 52, 624, 126, 0x202d45).setOrigin(0).setStrokeStyle(1, 0x526078).setDepth(-20);
        this.add.rectangle(17, 145, 622, 32, 0x30424b).setOrigin(0).setDepth(-19);
        this.add.rectangle(440, 60, 192, 70, 0x131d2d).setOrigin(0).setStrokeStyle(1, 0x8b744d).setDepth(-18);
        this.textoIntencion = this.crearTexto(536, 95, '', 12, '#ffd166').setOrigin(0.5);
        this.textoIntencion.setWordWrapWidth(174).setAlign('center');
        this.textoTurno = this.crearTexto(328, 161, '', 13, '#ffd166', true).setOrigin(0.5);

        // dos lineas para las acciones y dos espacios para los estados
        this.textoAccionJugador = this.crearTexto(16, 185, '', 11);
        this.textoAccionEnemigo = this.crearTexto(16, 202, '', 11);
        // guardamos los textos que componen cada desglose
        this.desgloseJugador = [];
        this.desgloseEnemigo = [];
        this.textoMarca = this.crearTexto(16, 224, '', 11, '#ffad60');
        this.textoVeneno = this.crearTexto(340, 224, '', 11, '#c29afa');

        // cartas de ataque, con textos separados para cada dato
        this.botonesAtaque = [];
        this.textosDanio = [];
        this.textosDificultad = [];
        this.textosElemento = [];
        this.fondosAtaque = [];
        for (let i = 0; i < this.combate.ataquesJugador.length; i++) {
            let x = 16 + i * 152;
            let fondo = this.add.rectangle(x, 245, 144, 88, 0x172334)
                .setOrigin(0).setStrokeStyle(1, 0x526078).setInteractive({ useHandCursor: true });
            fondo.on('pointerdown', () => this.accionJugador(i));
            this.fondosAtaque.push(fondo);
            this.botonesAtaque.push(this.crearTexto(x + 11, 253, '', 15, '#ffffff', true));
            this.textosDificultad.push(this.crearTexto(x + 11, 274, '', 12));
            this.textosDanio.push(this.crearTexto(x + 11, 291, '', 13, '#ffffff', true));
            this.textosElemento.push(this.crearTexto(x + 11, 309, '', 11));
        }

        this.fondoProteccion = this.add.rectangle(480, 245, 160, 88, 0x142b2b)
            .setOrigin(0).setStrokeStyle(1, 0x77ad9f).setInteractive({ useHandCursor: true });
        this.fondoProteccion.on('pointerdown', this.accionProteccion, this);
        this.crearTexto(492, 253, 'IMPROVISACIÓN\nPROTECTORA', 11, '#b6d9d0', true);
        this.textoProteccion = this.crearTexto(492, 284, '', 11, '#aaaaaa').setWordWrapWidth(136);
        this.crearTexto(492, 317, 'Consume el turno', 9, '#aeb9c9');

        this.botonReinicio = this.crearTexto(640, 351, 'Reiniciar', 12).setOrigin(1, 0);
        this.botonReinicio.setInteractive({ useHandCursor: true });
        this.botonReinicio.on('pointerdown', this.reiniciarCombate, this);
        this.botonMenu = this.crearTexto(16, 351, 'Volver al menú', 12);
        this.botonMenu.setInteractive({ useHandCursor: true });
        this.botonMenu.on('pointerdown', this.volverAlMenu, this);
    }

    crearMedidorFavor() {
        this.crearTexto(328, 11, 'FAVOR DEL PÚBLICO', 12, '#ffd166', true).setOrigin(0.5);
        this.marcasFavor = [];
        for (let valor = -2; valor <= 2; valor++) {
            let x = 328 - valor * 28;
            let fondo = this.add.rectangle(x, 32, 25, 21, 0x26374e).setStrokeStyle(1, 0x65758b);
            let numero = valor > 0 ? '+' + valor : String(valor);
            let texto = this.crearTexto(x, 32, numero, 12, '#b6c2d4').setOrigin(0.5);
            this.marcasFavor.push({ valor: valor, fondo: fondo, texto: texto });
        }
    }

    crearHudGashapon() {
        // las posiciones corresponden a los huecos del banner de 216 x 72
        this.add.image(124, 92, 'gash_hud_gashapon').setDisplaySize(216, 72);
        this.estadoHudGashapon = this.crearTexto(125, 108, '', 10, '#241b1b', true).setOrigin(0.5);
        this.iconoRuletaGashapon = this.add.image(202, 99, 'gash_icon_recuperacion').setDisplaySize(28, 28);
        this.iconoImpulsoGashapon = this.add.image(202, 99, 'gash_icon_impulso').setDisplaySize(28, 28).setVisible(false);
        this.iconoProteccionGashapon = this.add.image(202, 99, 'gash_icon_proteccion').setDisplaySize(28, 28).setVisible(false);
    }

    actualizarHudGashapon() {
        let impulso = this.combate.impulsoGashapon;
        let proteccion = this.combate.proteccionGashapon;
        let terminado = this.combate.resultado !== null;
        let estado = this.ultimoMensajeGashapon || 'Preparando...';
        if (impulso) estado = 'Impulso +2';
        if (proteccion) estado = 'Protección -2';
        if (impulso && proteccion) estado = '2 bonus activos';
        if (this.combate.bonusGashapon !== null) estado = '¡Disponible!';
        if (terminado) estado = 'Fin del combate';
        this.estadoHudGashapon.setText(estado);
        this.iconoRuletaGashapon.setVisible(!impulso && !proteccion && !terminado);
        this.iconoImpulsoGashapon.setVisible(impulso && !terminado);
        this.iconoProteccionGashapon.setVisible(proteccion && !terminado);
        // caben ambos iconos en el mismo hueco si coinciden los dos bonus
        let ambos = impulso && proteccion;
        this.iconoImpulsoGashapon.setPosition(ambos ? 194 : 202, 99).setDisplaySize(ambos ? 16 : 28, ambos ? 16 : 28);
        this.iconoProteccionGashapon.setPosition(ambos ? 210 : 202, 99).setDisplaySize(ambos ? 16 : 28, ambos ? 16 : 28);
    }

    update(time, delta) {
        if (this.gashaponActivo && this.temporizadorGashapon !== null) {
            let tiempo = Math.max(0, this.temporizadorGashapon.getRemainingSeconds());
            this.textoTiempoGashapon.setText((Math.ceil(tiempo * 10) / 10).toFixed(1) + ' s');
            this.barraTiempoGashapon.scaleX = tiempo / 2;
            if (tiempo <= 0.5) this.barraTiempoGashapon.setFillStyle(0xd54242);
        }
        else if (!this.resultadoGashaponActivo && this.iconoRuletaGashapon.visible) {
            this.tiempoRuletaGashapon += delta;
            if (this.tiempoRuletaGashapon >= 600) {
                this.tiempoRuletaGashapon = 0;
                this.indiceRuletaGashapon = (this.indiceRuletaGashapon + 1) % this.premiosGashapon.length;
                this.iconoRuletaGashapon.setTexture('gash_icon_' + this.premiosGashapon[this.indiceRuletaGashapon]);
                this.iconoRuletaGashapon.setDisplaySize(28, 28);
            }
        }
    }

    mostrarGashapon() {
        if (this.gashaponActivo || this.resultadoGashaponActivo || this.combate.bonusGashapon === null) return;
        this.gashaponActivo = true;
        let teclas = ['A', 'S', 'D', 'F'];
        this.teclaGashapon = teclas[Phaser.Math.Between(0, teclas.length - 1)];
        let bonus = this.combate.bonusGashapon;
        let nombres = { recuperacion: 'RECUPERACIÓN', impulso: 'IMPULSO', proteccion: 'PROTECCIÓN' };
        let efectos = { recuperacion: 'Hasta +2 Aura', impulso: '+2 al próximo ataque', proteccion: '-2 del próximo golpe' };
        // el fondo ilustrado mide 384 x 288 y contiene las cartelas
        let fondo = this.add.rectangle(328, 188, 656, 376, 0x000000, 0.82).setInteractive();
        let marco = this.add.image(328, 188, 'gash_popup_gashapon').setDisplaySize(384, 288);
        let icono = this.add.image(310, 170, 'gash_icon_' + bonus).setDisplaySize(41, 41);
        let nombre = this.crearTexto(401, 170, nombres[bonus], 14, '#241b1b', true).setOrigin(0.5);
        let efecto = this.crearTexto(374, 222, efectos[bonus], 12, '#241b1b', true).setOrigin(0.5);
        let tecla = this.crearTexto(286, 266, this.teclaGashapon, 23, '#241b1b', true).setOrigin(0.5);
        this.textoTiempoGashapon = this.crearTexto(400, 266, '2.0 s', 20, '#241b1b', true).setOrigin(0.5);
        this.barraTiempoGashapon = this.add.rectangle(203, 298, 250, 12, 0xf3b732).setOrigin(0, 0.5);
        this.ventanaGashapon = this.add.container(0, 0, [fondo, marco, icono, nombre, efecto, tecla,
            this.textoTiempoGashapon, this.barraTiempoGashapon]).setDepth(1000);
        this.temporizadorGashapon = this.time.delayedCall(2000, () => this.finalizarGashapon(false));
    }

    comprobarTeclaGashapon(evento) {
        if (!this.gashaponActivo || evento.repeat) return;
        if (evento.key.toUpperCase() === this.teclaGashapon) this.finalizarGashapon(true);
    }

    finalizarGashapon(acierto) {
        if (!this.gashaponActivo) return;
        let bonus = this.combate.bonusGashapon;
        let auraAntes = this.combate.auraJugador;
        this.combate.resolverGashapon(acierto);
        let resultado = 'fallo';
        let mensaje = 'Sin premio';
        if (acierto) {
            resultado = bonus;
            if (bonus === 'recuperacion') {
                let recuperada = this.combate.auraJugador - auraAntes;
                mensaje = recuperada > 0 ? '+' + recuperada + ' Aura' : 'Aura al máximo';
            }
            else if (bonus === 'impulso') mensaje = '+2 daño';
            else if (bonus === 'proteccion') mensaje = '-2 daño recibido';
        }
        if (this.temporizadorGashapon !== null) {
            this.temporizadorGashapon.remove(false);
            this.temporizadorGashapon = null;
        }
        this.ventanaGashapon.destroy();
        this.ventanaGashapon = null;
        this.gashaponActivo = false;
        this.teclaGashapon = null;
        this.ultimoMensajeGashapon = mensaje;
        this.mostrarResultadoGashapon(resultado, mensaje);
        this.actualizarPantalla();
    }

    mostrarResultadoGashapon(resultado, mensaje) {
        this.resultadoGashaponActivo = true;
        let fondo = this.add.rectangle(328, 188, 656, 376, 0x000000, 0.55).setInteractive();
        let imagen = this.add.image(0, 0, 'gash_resultado_' + resultado).setDisplaySize(320, 240);
        // la cartela de proteccion está a la derecha, las otras debajo
        let x = resultado === 'proteccion' ? 54 : 0;
        let y = resultado === 'proteccion' ? 26 : 65;
        if (resultado === 'fallo') y = 70;
        let detalle = resultado === 'fallo' ? '¡A la próxima!' : mensaje;
        let texto = this.crearTexto(x, y, detalle, 15, '#241b1b', true).setOrigin(0.5);
        let premio = this.add.container(328, 188, [imagen, texto]);
        let grupo = this.add.container(0, 0, [fondo, premio]).setDepth(1100);
        premio.setScale(0.7);
        this.tweens.add({ targets: premio, scale: 1, duration: 150, ease: 'Back.Out' });
        this.time.delayedCall(1200, () => {
            grupo.destroy();
            this.resultadoGashaponActivo = false;
            this.actualizarPantalla();
        });
    }

    accionJugador(indice) {
        if (this.combatDebug.estaAbierto()) {
            return;
        }

        if (this.gashaponActivo || this.resultadoGashaponActivo) return;
        this.ultimoMensajeGashapon = '';
        if (this.combate.resultado !== null) {
            return;
        }

        if (this.combate.turno !== 'jugador') {
            return;
        }

        let ataque = this.combate.ataquesJugador[indice];

        // utilizamos la calidad seleccionada si estamos haciendo pruebas
        if (this.combatDebug.calidadJugador !== null) {

            this.resolverAtaqueJugador(
                indice, this.combatDebug.calidadJugador
            );

            return;
        }

        //DIFERENCIA DE CARTAS
        if (ataque.familia === 'Aura') {

        this.scene.launch('auraCarcassonealQTE', 
            {
                dificultad: ataque.dificultad,

                finalizar: (calidad) => {
                    this.scene.resume();
                    this.resolverAtaqueJugador(indice, calidad);
                }
            }
        );

        this.scene.pause();
        return;
        }
        else if(ataque.familia === 'Pose') {
            this.scene.launch('copyQTE', 
            {
                dificultad: ataque.dificultad,

                finalizar: (calidad) => {
                    this.scene.resume();
                    this.resolverAtaqueJugador(indice, calidad);
                }
            }
        );

        this.scene.pause();
        return;
        }
        else if(ataque.familia === 'Mirada') {
            this.scene.launch('barQTE', 
            {
                dificultad: ataque.dificultad,

                finalizar: (calidad) => {
                    this.scene.resume();
                    this.resolverAtaqueJugador(indice, calidad);
                }
            }
        );

        this.scene.pause();
        return;
        }   
    }

    limpiarDesgloseDanio(actor) {

        let desglose = actor === 'jugador'
            ? this.desgloseJugador
            : this.desgloseEnemigo;

        // eliminamos los textos del ataque anterior
        for (let texto of desglose) {
            texto.destroy();
        }

        desglose.length = 0;
    }

    mostrarDesgloseDanio(accion) {

        let esJugador = accion.actor === 'jugador';

        let etiqueta = esJugador
            ? this.textoAccionJugador
            : this.textoAccionEnemigo;

        let desglose = esJugador
            ? this.desgloseJugador
            : this.desgloseEnemigo;

        this.limpiarDesgloseDanio(accion.actor);

        // informacion general del ataque
        etiqueta.setText(
            (esJugador ? 'Jugador: ' : 'Enemigo: ') +
            accion.familia + ' / ' +
            accion.dificultad + ' / ' +
            accion.calidad + ' |'
        );

        // cada parte del daño tiene su propio color
        let partes = [];

        partes.push({
            texto: 'QTE ' + accion.danioQTE + '/' + accion.danioBase,
            color: '#ffffff'
        });

        if (accion.bonusGashapon > 0) {
            partes.push({
                texto: '+' + accion.bonusGashapon + ' Gash.',
                color: '#ffd166'
            });
        }

        if (accion.bonusFuego > 0) {
            partes.push({
                texto: '+' + accion.bonusFuego + ' Fuego',
                color: '#ffad60'
            });
        }

        if (accion.bonusFavor > 0) {
            partes.push({
                texto: '+' + accion.bonusFavor + ' Favor',
                color: esJugador ? '#80ed99' : '#ff7777'
            });
        }

        if (accion.reduccionGashapon > 0) {
            partes.push({
                texto: '-' + accion.reduccionGashapon + ' Gash.',
                color: '#ffd166'
            });
        }

        if (accion.danioBloqueado > 0) {
            partes.push({
                texto: '-' + accion.danioBloqueado + ' Bloqueo',
                color: '#75d5ff'
            });
        }

        // resultado final del ataque
        partes.push({
            texto: '= ' + accion.danioFinal,
            color: '#ffffff'
        });

        if (accion.danioAplicado < accion.danioFinal) {
            partes.push({
                texto: '(' + accion.danioAplicado + ' Aura)',
                color: '#b6c2d4'
            });
        }

        // efectos independientes del daño directo
        if (accion.combo === 'hielo' && this.combate.enemigoCongelado) {
            partes.push({
                texto: '| Hielo: congela',
                color: '#b3e5fc'
            });
        }

        if (accion.danioVeneno > 0) {
            partes.push({
                texto: '| Veneno: -' + accion.danioVeneno,
                color: '#c29afa'
            });
        }

        // colocamos cada texto a continuacion del anterior
        let x = etiqueta.x + etiqueta.displayWidth + 5;

        for (let parte of partes) {

            let texto = this.crearTexto(
                x, etiqueta.y,
                parte.texto, 11, parte.color
            );

            desglose.push(texto);

            x += texto.displayWidth + 5;
        }
    }

    accionEnemigo() {

        let aceptado = this.combate.ejecutarIntencionEnemiga(
            this.combatDebug.calidadEnemigo
        );

        if (!aceptado) {
            return;
        }

        let accion = this.combate.ultimaAccion;

        this.limpiarDesgloseDanio('enemigo');

        if (accion.tipo === 'congelado') {
            this.textoAccionEnemigo.setText(
                'Enemigo: pierde su acción por Hielo'
            );
        }
        else if (accion.tipo === 'sobrepensar') {
            if (accion.objetivo === null) {
                this.textoAccionEnemigo.setText(
                    'Enemigo: Sobrepensar sin efecto'
                );
            }
            else {
                let objetivo = accion.objetivo;

                this.textoAccionEnemigo.setText(
                    'Sobrepensar: ' + objetivo.familia + ' / ' +
                    objetivo.dificultadAnterior + ' -> ' +
                    objetivo.dificultadNueva
                );
            }
        }
        else {
            this.mostrarDesgloseDanio(accion);
        }

        this.actualizarPantalla();
    }

    actualizarPantalla() {

        /**Favor del publico */
        // destacamos la posición actual del favor
        for (let marca of this.marcasFavor) {

            if (marca.valor === this.combate.favorPublico) {

                let color = 0xffd166;

                if (marca.valor > 0) {
                    color = 0x80ed99;
                }
                else if (marca.valor < 0) {
                    color = 0xff7777;
                }

                marca.fondo.setFillStyle(color);
                marca.texto.setColor('#182033');
            }
            else {
                marca.fondo.setFillStyle(0x26374e);
                marca.texto.setColor('#b6c2d4');
            }
        }

        //proteccion
        if (this.combate.proteccionActiva) {
        this.textoProteccion.setText('Protección: bloqueo activo');
        this.textoProteccion.setColor('#75d5ff');
        }
        else if (this.combate.puedeUsarProteccion()) {
            this.textoProteccion.setText('Usar protección');
            this.textoProteccion.setColor('#80ed99');
        }
        else if (this.combate.proteccionCargada) {
            this.textoProteccion.setText('Protección cargada (no disponible)');
            this.textoProteccion.setColor('#aaaaaa');
        }
        else {
            this.textoProteccion.setText(
                'Protección: ' + this.combate.rachaPerfectos + '/2 Perfectos'
            );

            this.textoProteccion.setColor('#aaaaaa');
        }

        //intencion enemiga
        if (this.combate.resultado !== null) {
        this.textoIntencion.setText('Intención: combate terminado');
        }
        else if (this.combate.intencionEnemigo.tipo === 'sobrepensar') {
            this.textoIntencion.setText(
                'Intención: Sobrepensar (subirá una dificultad; sin daño)'
            );
        }
        else {
            let intencion = this.combate.intencionEnemigo;

            let danioMaximo = intencion.danioMaximo;

            // añadimos el bonus si el público favorece al enemigo
            if (this.combate.favorPublico === -2) {
                danioMaximo++;
            }

            this.textoIntencion.setText(
                'Intención: ' + intencion.ataque.familia + ' / ' +
                intencion.ataque.dificultad + ' / hasta ' +
                danioMaximo + ' de daño'
            );
        }

        // colores para los estados
        let coloresEstado = {
            fuego: '#ffad60',
            hielo: '#b3e5fc',
            veneno: '#c29afa'
        };

        this.textoMarca.setColor(
            coloresEstado[this.combate.marcaEnemigo] || '#aaaaaa'
        );

        this.textoVeneno.setColor(coloresEstado.veneno);

        //marca de estado
        if (this.combate.marcaEnemigo === null) {
        this.textoMarca.setText('');
        }
        else {
            this.textoMarca.setText(
                'Marca enemiga: ' + this.combate.marcaEnemigo +
                ' (hasta tu siguiente acción)'
            );
        }

        //gestion del veneno
        if (this.combate.venenoPendiente && this.combate.resultado === null) {
        this.textoVeneno.setText(
            'Veneno: 4 Aura al próximo turno'
        );
        }
        else if (this.combate.danioVenenoTurno > 0) {
            this.textoVeneno.setText(
                'Veneno: -' + this.combate.danioVenenoTurno +
                ' Aura al comenzar este turno'
            );
        }
        else {
            this.textoVeneno.setText('');
        }


        
        // Colores para reconocer la dificultad y el elemento de cada carta.
        let coloresDificultad = {
            facil: '#80ed99',
            media: '#ffd166',
            dificil: '#ff7777'
        };

        let coloresElemento = {
            fuego: '#ffad60',
            hielo: '#b3e5fc',
            veneno: '#c29afa'
        };

        //bucle generador de cartas
        for (let i = 0; i < this.botonesAtaque.length; i++) {
            let ataque = this.combate.ataquesJugador[i];

            this.botonesAtaque[i].setText(
                ataque.familia
            );
            this.botonesAtaque[i].setColor('#ffffff');
            this.textosDanio[i].setText('Daño base: ' + ataque.danioBase);

            let dificultad = ataque.dificultad;
            let color = coloresDificultad[ataque.dificultad];

            // El rosa distingue la dificultad aumentada por Sobrepensar.
            if (ataque.sobrepensado) {
                dificultad = ataque.dificultadBase + ' -> ' + ataque.dificultad;
                color = '#ff8fbc';
            }

            this.textosDificultad[i].setText(dificultad);
            this.textosDificultad[i].setColor(color);

            this.textosElemento[i].setText('Elemento: ' + ataque.elemento);
            this.textosElemento[i].setColor(coloresElemento[ataque.elemento]);
        }

        this.barraJugador.scaleX = this.combate.auraJugador/this.combate.auraMaximaJugador;
        this.barraEnemigo.scaleX = this.combate.auraEnemigo/this.combate.auraMaximaEnemigo;
        this.textoJugador.setText(
            'Aura del jugador: ' + this.combate.auraJugador+'/'+this.combate.auraMaximaJugador
        );

        this.textoEnemigo.setText(
            'Aura del enemigo: ' + this.combate.auraEnemigo+'/'+this.combate.auraMaximaEnemigo
        );

        
        if(this.combate.resultado==='victoria'){
            this.textoTurno.setText('VICTORIA');    
        }
        else if (this.combate.resultado ==='derrota'){
            this.textoTurno.setText('DERROTA')
        }
        else{
            this.textoTurno.setText('Turno: ' + this.combate.turno);

        }

        //<- Menu ppal
        this.botonMenu.setVisible(
            this.combate.resultado!==null
        )

        

        // mostramos la oportunidad cuando el combate la haya preparado
        if (
            this.combate.resultado === null &&
            this.combate.turno === 'jugador' &&
            this.combate.bonusGashapon !== null
        )
        {
            this.mostrarGashapon();
        }
        this.actualizarHudGashapon();
        let disponible = this.combate.resultado === null && this.combate.turno === 'jugador' && !this.gashaponActivo && !this.resultadoGashaponActivo;
        for (let fondo of this.fondosAtaque) {
            fondo.setFillStyle(disponible ? 0x172334 : 0x202837);
        }
        this.fondoProteccion.setStrokeStyle(1, disponible && this.combate.puedeUsarProteccion() ? 0x80ed99 : 0x526078);
    }

    reiniciarCombate() {

        if (this.combatDebug.estaAbierto()) {
            return;
        }

        if (this.gashaponActivo || this.resultadoGashaponActivo) {
            return;
        }

        // reiniciamos con los valores originales del combate
        this.scene.restart({
            auraMaximaJugador: this.combate.auraMaximaJugador,
            auraMaximaEnemigo: this.combate.auraMaximaEnemigo
        });
    }

    volverAlMenu(){
        if(this.combate.resultado===null){
            return;
        }

        this.scene.start('mainMenu')
    }

    accionProteccion() {

        if (this.combatDebug.estaAbierto()) {
            return;
        }

        if (this.gashaponActivo || this.resultadoGashaponActivo) {
            return;
        }

        if (this.combate.puedeUsarProteccion() === false) {
            return;
        }

        this.ultimoMensajeGashapon = '';

        // comprobamos si queremos forzar el resultado de la defensa
        if (this.combatDebug.defensa !== null) {

            this.resolverProteccion(this.combatDebug.defensa);
            return;
        }

        this.scene.launch('discord', {

            finalizar: (acierto) => {

                this.scene.resume();
                this.resolverProteccion(acierto);
            }
        });

        this.scene.pause();
    }


    resolverProteccion(acierto) {

        let aceptado = this.combate.usarProteccion(acierto);

        if (!aceptado) {
            return;
        }

        this.limpiarDesgloseDanio('jugador');
        this.limpiarDesgloseDanio('enemigo');

        if (acierto) {

            this.textoAccionJugador.setText(
                'Defensa: acierto. Bloqueo preparado.'
            );
        }
        else {

            this.textoAccionJugador.setText(
                'Defensa: fallo. Carga consumida.'
            );
        }

        this.textoAccionEnemigo.setText('');

        this.actualizarPantalla();

        this.time.delayedCall(
            800, this.accionEnemigo, [], this
        );
    }

    resolverAtaqueJugador(indice,calidad){
         let aceptado = this.combate.usarAtaqueJugador(
            indice,
            calidad
        );

        if (!aceptado) {
            return;
        }

        let accion = this.combate.ultimaAccion;

        this.mostrarDesgloseDanio(accion);

        // limpiamos el resultado anterior del enemigo
        this.limpiarDesgloseDanio('enemigo');
        this.textoAccionEnemigo.setText('');

        this.actualizarPantalla();

        //aquí solo hay respuesta si la pelea continua y el turno es del enemigo
        if (
            this.combate.resultado === null &&
            this.combate.turno === 'enemigo'
        ) {
            this.time.delayedCall(
                800, this.accionEnemigo, [], this
            );
        }
    }

}

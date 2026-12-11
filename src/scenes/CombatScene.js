import Combat from '../combat/Combat.js';
import CombatDebug from './CombatDebug.js';
import CombatVisual from './CombatVisual.js';

// muestra el estado del combate y conecta los controles con la logica
export default class CombatScene extends Phaser.Scene {
    constructor() {
        super({ key: 'combat' });
    }

   init(datos = {}) {

        // guardamos el nivel y el progreso recibido desde el mapa
        this.nivel = datos.nivel ?? 0;
        this.progress = datos.progress ?? 0;

        // controlamos que el final del combate solo se gestione una vez
        this.finProgramado = false;
        this.saliendoCombate = false;

        // aura maxima segun el enfrentamiento
        let auraEnemigos = [100, 115, 130];

        this.combate = new Combat(
            datos.auraMaximaJugador ?? 100,
            datos.auraMaximaEnemigo ?? auraEnemigos[this.nivel],
            'jugador',
            this.nivel
        );
    }

    nombreEnemigo() {

        if (this.nivel === 0) {
            return 'Anne Siedad';
        }
        else if (this.nivel === 1) {
            return 'Triss Teza';
        }
        else {
            return 'Adri Nalina';
        }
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

        // gestion de los recursos graficos del combate
        this.visual = new CombatVisual(this);
        this.visual.cargarRecursos();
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
        // ampliamos el espacio de diseño del combate a 820 x 470
        this.cameras.main.setZoom(1.6);
        this.cameras.main.centerOn(410, 235);
        this.cameras.main.setBackgroundColor('#182033');

        // sonidos
        this.music = this.sound.add(this.musicaActual(), { volume: 0.05 , loop: true });
        this.selectSound = this.sound.add('selectSound', { volume: 0.5 });
        this.gachaSound = this.sound.add('gachabeep', { volume: 0.1 });
        this.gachaWhomp = this.sound.add('gachawoop', { volume: 0.2 });
        this.gachaPop = this.sound.add('gachapop', { volume: 0.2 });
        this.golpe = this.sound.add('golpe', { volume: 0.5 });
        this.golpe2 = this.sound.add('golpe', { volume: 0.5, detune: 500 });

        this.music.play();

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

            this.input.keyboard.off(
                'keydown', this.comprobarTeclaGashapon, this
            );

            // detenemos y liberamos los sonidos del combate
            this.music.stop();
            this.music.destroy();

            this.selectSound.destroy();
            this.gachaSound.destroy();
            this.gachaWhomp.destroy();
            this.gachaPop.destroy();
            this.golpe.destroy();
            this.golpe2.destroy();
        });
        
        this.actualizarPantalla();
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
                this.iconoRuletaGashapon.setDisplaySize(50, 50);
            }
        }
    }

    crearPanelesCombate() {
        this.visual.crearPaneles();
    }

    crearMedidorFavor() {
        this.visual.crearMedidorFavor();
    }

    crearHudGashapon() {
        this.visual.crearHudGashapon();
    }

    mostrarGashapon() {

        if (this.gashaponActivo || this.resultadoGashaponActivo ||
            this.combate.bonusGashapon === null) return;

        // bloqueamos las acciones mientras esperamos al gashapon
        this.gashaponActivo = true;

        // dejamos tiempo para ver el resultado del enemigo
        this.time.delayedCall(1500, () => {
            this.abrirGashapon();
        });
    }

    abrirGashapon() {

        this.gachaPop.play();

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
        // conservamos las dimensiones visuales originales
        this.ventanaGashapon.setScale(1.25);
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
            this.gachaSound.play();
            resultado = bonus;
            if (bonus === 'recuperacion') {
                let recuperada = this.combate.auraJugador - auraAntes;
                mensaje = recuperada > 0 ? '+' + recuperada + ' Aura' : 'Aura al máximo';
            }
            else if (bonus === 'impulso') mensaje = '+2 daño';
            else if (bonus === 'proteccion') mensaje = '-2 daño recibido';
        }
        else this.gachaWhomp.play();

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
        let grupo = this.add.container(0, 0, [fondo, premio])
            .setDepth(1100);
            grupo.setScale(1.25);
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

        //Sonido reproducido al pulsar
        this.selectSound.play();
        //DIFERENCIA DE CARTAS
        if (ataque.familia === 'Aura') {

        this.scene.launch('auraCarcassonealQTE', 
            {
                dificultad: ataque.dificultad,

                finalizar: (calidad) => {
                    this.scene.resume();
                    this.music.volume = 0.05;
                    this.resolverAtaqueJugador(indice, calidad);
                }
            }
        );
        this.music.volume = 0.005;
        this.scene.pause();
        return;
        }
        else if(ataque.familia === 'Pose') {
            this.scene.launch('copyQTE', 
            {
                dificultad: ataque.dificultad,

                finalizar: (calidad) => {
                    this.scene.resume();
                    this.music.volume = 0.05;
                    this.resolverAtaqueJugador(indice, calidad);
                }
            }
        );
        this.music.volume = 0.005;
        this.scene.pause();
        return;
        }
        else if(ataque.familia === 'Mirada') {
            this.scene.launch('barQTE', 
            {
                dificultad: ataque.dificultad,

                finalizar: (calidad) => {
                    this.scene.resume();
                    this.music.volume = 0.05;
                    this.resolverAtaqueJugador(indice, calidad);
                }
            }
        );
        this.music.volume = 0.005;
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

        if (accion.bonusArrollo > 0) {

            partes.push({
                texto: '+' + accion.bonusArrollo + ' Arrollo',
                color: '#ff8fbc'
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

        // colocamos el desglose a continuacion del nombre del ataque
        let x = etiqueta.x + etiqueta.displayWidth + 6;
        let y = etiqueta.y;

        for (let parte of partes) {

            let texto = this.crearTexto(
                x, y,
                parte.texto, 13, parte.color
            ).setOrigin(0, 0.5);

            desglose.push(texto);

            x += texto.displayWidth + 6;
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

        this.golpe.play();

        this.visual.animarAccion(accion);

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
        else if (accion.tipo === 'romperitmo') {

            if (accion.objetivo !== null) {

                this.textoAccionEnemigo.setText(
                    'Romperritmo: elimina la marca de ' +
                    accion.objetivo
                );
            }
            else {

                this.textoAccionEnemigo.setText(
                    'Romperritmo: sin efecto'
                );
            }
        }

        else if (accion.tipo === 'arrollo') {

            this.textoAccionEnemigo.setText(
                'Aura arrolladora: próximo ataque con daño +10'
            );
        }
        else {
            this.mostrarDesgloseDanio(accion);
        }

        this.actualizarPantalla();
    }

    actualizarPantalla() {

        this.visual.actualizarPantalla();

        // comprobamos si ha terminado el enfrentamiento
        if (this.combate.resultado !== null) {
            this.finEscena();
        }
    }

    reiniciarCombate() {
        if (this.combate.resultado !== null) {
            return;
        }

        if (this.combatDebug.estaAbierto()) {
            return;
        }

        if (this.gashaponActivo || this.resultadoGashaponActivo) {
            return;
        }

        // reiniciamos el mismo enfrentamiento
        this.scene.restart({
            auraMaximaJugador: this.combate.auraMaximaJugador,
            auraMaximaEnemigo: this.combate.auraMaximaEnemigo,
            progress: this.progress,
            nivel: this.nivel
        });
    }

    volverAlMenu() {

        if (this.combate.resultado === null || this.saliendoCombate) {
            return;
        }

        this.saliendoCombate = true;

        // si perdemos debemos empezar el recorrido desde el principio
        if (this.combate.resultado === 'derrota') {

            this.scene.start('minimap', {
                progress: 0
            });

            return;
        }

        // si derrotamos al jefe final completamos la partida
        if (this.nivel === 2) {

            this.scene.start('mainMenu');
            return;
        }

        // desbloqueamos el siguiente enfrentamiento
        this.calcularProgreso();

        this.scene.start('minimap', {
            progress: this.progress
        });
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
                this.music.volume = 0.05;
                this.scene.resume();
                this.resolverProteccion(acierto);
            }
        });
        this.music.volume = 0.005;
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

            this.visual.animarPulso(this.visual.spriteJugador);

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

        this.golpe2.play();

        this.visual.animarAccion(accion);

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
                1500, this.accionEnemigo, [], this
            );
        }
    }

    calcularProgreso() {

        // desbloqueamos el siguiente nivel si acabamos de superar el actual
        if (this.progress === this.nivel && this.progress < 2) {
            this.progress++;
        }
    }

    musicaActual() {
        let a;

        if(this.nivel == 0) {
            a = 'annemusic';
        }
        else if(this.nivel == 1) {
            a = 'sadmusic';
        }
        else {
            a = 'phonksito';
        }

        return a;
    }

    finEscena() {

        // evitamos programar varias transiciones
        if (this.finProgramado) {
            return;
        }

        this.finProgramado = true;

        // animamos al personaje derrotado
        if (this.combate.resultado === 'victoria') {
            this.visual.animarDerrota('enemigo');
        }
        else {
            this.visual.animarDerrota('jugador');
        }

        this.music.stop();
        
        // esperamos a que termine la animacion
        this.time.delayedCall(700, () => {
            this.visual.mostrarResultadoCombate();
        });
    }

}
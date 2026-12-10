// recursos y distribucion grafica de la escena de combate
export default class CombatVisual {

    constructor(escena) {
        this.escena = escena;
        this.marcosElemento = {
            fuego: 'card_frame_fire',
            hielo: 'card_frame_ice',
            veneno: 'card_frame_poison'
        };
        this.iconosElemento = {
            fuego: 'icon_fire',
            hielo: 'icon_ice',
            veneno: 'icon_venom'
        };

        this.nombresAtaque = {
            Mirada: 'Mirada dominante',
            Pose: 'Pose imposible',
            Aura: 'Aura Carcasson'
        };
    }

    cargarRecursos() {
        let e = this.escena;
        let recursos = {

            backgrounds: ['plaza_mewing'],

            characters: [
                'paquito_idle', 'paquito_portrait',
                'anne_idle', 'anne_portrait',
                'tristeza_idle', 'tristeza_portrait',
                'boss_idle', 'boss_portrait'
            ],            
            
            ui: ['hud_gold', 'favor_panel', 'turn_panel',
                'intention_panel', 'log_panel', 'card_frame_fire', 'card_frame_ice',
                'card_frame_poison', 'card_frame_defense', 'button_panel', 'gashapon_panel', 'portrait_frame'],
           
            icons: ['icon_mirada', 'icon_pose', 'icon_aura', 'icon_defensa',
                'icon_fire', 'icon_ice', 'icon_venom', 'icon_gashapon',
                'icon_impulse', 'icon_protection']
        };

        for (let carpeta in recursos) {
            for (let nombre of recursos[carpeta]) {
                if (!e.textures.exists('cv_' + nombre)) {
                    e.load.image('cv_' + nombre,
                        'assets/combat/' + carpeta + '/' + nombre + '.png');
                }
            }
        }
    }

    // colocamos las imagenes indicando su esquina superior izquierda
    imagen(nombre, x, y, ancho, alto) {
        return this.escena.add.image(x, y, 'cv_' + nombre)
            .setOrigin(0).setDisplaySize(ancho, alto);
    }

    /**animaciones tweens */

    // pequeño movimiento de respiracion
    animarIdle(personaje, duracion) {

        this.escena.tweens.add({
            targets: personaje,
            scaleY: personaje.scaleY * 1.025,
            duration: duracion,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.InOut'
        });
    }

    // desplazamos al personaje y su sombra al atacar
    animarAtaque(actor, acierto) {

        let personaje;
        let sombra;
        let desplazamiento = acierto ? 32 : 12;

        if (actor === 'jugador') {

            personaje = this.spriteJugador;
            sombra = this.sombraJugador;
        }
        else {

            personaje = this.spriteEnemigo;
            sombra = this.sombraEnemigo;
            desplazamiento = -desplazamiento;
        }

        this.escena.tweens.add({
            targets: [personaje, sombra],
            x: personaje.x + desplazamiento,
            duration: 130,
            yoyo: true,
            ease: 'Sine.InOut'
        });
    }

    // pequeño pulso al activar una habilidad
    animarPulso(personaje) {

        this.escena.tweens.add({
            targets: personaje,
            scaleX: personaje.scaleX * 1.08,
            duration: 160,
            yoyo: true,
            ease: 'Sine.InOut'
        });
    }

    // parpadeo breve al recibir daño
    animarImpacto(personaje) {

        this.escena.tweens.add({
            targets: personaje,
            alpha: 0.35,
            duration: 65,
            delay: 100,
            yoyo: true,
            repeat: 1,
            ease: 'Sine.InOut'
        });
    }

    // desvanecemos al personaje derrotado
    animarDerrota(actor) {

        let personaje;
        let sombra;

        if (actor === 'jugador') {

            personaje = this.spriteJugador;
            sombra = this.sombraJugador;
        }
        else {

            personaje = this.spriteEnemigo;
            sombra = this.sombraEnemigo;
        }

        this.escena.tweens.add({
            targets: [personaje, sombra],
            alpha: 0,
            duration: 500,
            ease: 'Sine.InOut'
        });
    }

    // seleccionamos la animacion segun el resultado de la accion
    animarAccion(accion) {

        let c = this.escena.combate;

        // el enemigo pierde su turno por hielo
        if (accion.tipo === 'congelado') {
            return;
        }

        // habilidades especiales enemigas
        if (
            accion.tipo === 'sobrepensar' ||
            accion.tipo === 'romperitmo' ||
            accion.tipo === 'arrollo'
        ) {
            this.animarPulso(this.spriteEnemigo);
            return;
        }

        // ataques normales
        let acierto = accion.danioAplicado > 0 ||
            accion.danioBloqueado > 0;

        this.animarAtaque(accion.actor, acierto);

        if (accion.actor === 'jugador') {

            if (accion.danioAplicado > 0 && c.auraEnemigo > 0) {
                this.animarImpacto(this.spriteEnemigo);
            }
        }
        else {

            if (accion.danioBloqueado > 0) {
                this.animarPulso(this.spriteJugador);
            }
            else if (accion.danioAplicado > 0 && c.auraJugador > 0) {
                this.animarImpacto(this.spriteJugador);
            }
        }
    }

    crearPaneles() {

        let e = this.escena;

        // seleccionamos los recursos del enemigo segun el nivel
        let enemigo = 'anne';

        if (e.nivel === 1) {
            enemigo = 'tristeza';
        }
        else if (e.nivel === 2) {
            enemigo = 'boss';
        }

        // tamaño y posicion de los personajes
        let xJugador = 300;
        let xEnemigo = 520;
        let tamEnemigo = 166;

        // damos algo mas de presencia al jefe final
        if (e.nivel === 2) {
            tamEnemigo = 174;
        }

        // escenario
        this.imagen('plaza_mewing', 16, 82, 788, 214)
            .setDepth(-20);

       // sombras de los personajes
        this.sombraJugador = e.add.ellipse(xJugador, 287, 115, 13, 0x241d30, 0.35)
            .setDepth(-19);

        this.sombraEnemigo = e.add.ellipse(xEnemigo, 287, 108, 13, 0x241d30, 0.35)
            .setDepth(-19);

        // personaje del jugador
        this.spriteJugador = this.imagen('paquito_idle', xJugador, 289, 166, 166)
            .setOrigin(0.5, 1)
            .setDepth(-19);

        // personaje del enemigo
        this.spriteEnemigo = this.imagen(enemigo + '_idle', xEnemigo, 289, tamEnemigo, tamEnemigo)
            .setOrigin(0.5, 1)
            .setDepth(-19);

        // animaciones de reposo
        this.animarIdle(this.spriteJugador, 900);
        this.animarIdle(this.spriteEnemigo, 1100);


        // hud del jugador
        this.imagen('hud_gold', 16, 10, 264, 64);
        this.imagen('paquito_portrait', 24, 17, 50, 50);
        this.imagen('portrait_frame', 22, 15, 54, 54);
        e.crearTexto(84, 17, 'PAQUITO', 14, '#30231d', true);
        e.textoJugador = e.crearTexto(268, 18, '', 13, '#30231d', true).setOrigin(1, 0);
        e.fondoBarraJugador = e.add.rectangle(84, 34, 184, 11, 0x12252d).setOrigin(0);
        e.barraJugador = e.add.rectangle(84, 34, 184, 11, 0x55cc88).setOrigin(0);
        this.imagen('icon_protection', 84, 50, 15, 15);
        this.textoCarga = e.crearTexto(102, 51, '', 11, '#b3e5fc');
        this.impulsoHUD = this.imagen('icon_impulse', 176, 50, 15, 15).setVisible(false);
        this.textoImpulsoHUD = e.crearTexto(193, 51, '+2', 11, '#ffd166').setVisible(false);
        this.proteccionHUD = this.imagen('icon_protection', 222, 50, 15, 15).setVisible(false);
        this.textoProteccionHUD = e.crearTexto(239, 51, '-2', 11, '#75d5ff').setVisible(false);

        // hud del enemigo
        this.imagen('hud_gold', 540, 10, 264, 64);
        this.imagen(enemigo + '_portrait', 548, 17, 50, 50);
        this.imagen('portrait_frame', 546, 15, 54, 54);
        e.crearTexto(608, 17, e.nombreEnemigo().toUpperCase(), 13, '#30231d', true);
        e.textoEnemigo = e.crearTexto(792, 18, '', 13, '#30231d', true).setOrigin(1, 0);
        e.fondoBarraEnemigo = e.add.rectangle(608, 34, 184, 11, 0x191c29).setOrigin(0);
        e.barraEnemigo = e.add.rectangle(608, 34, 184, 11, 0xd88585).setOrigin(0);
        this.iconoMarca = this.imagen('icon_fire', 608, 50, 15, 15).setVisible(false);
        e.textoMarca = e.crearTexto(626, 51, '', 11, '#ffad60');
        this.iconoVeneno = this.imagen('icon_venom', 705, 50, 15, 15).setVisible(false);
        e.textoVeneno = e.crearTexto(723, 51, '', 11, '#c29afa');

        // indicadores sobre el escenario
        this.imagen('turn_panel', 325, 92, 170, 28);
        e.textoTurno = e.crearTexto(410, 106, '', 15, '#ffd166', true).setOrigin(0.5);
        this.imagen('intention_panel', 565, 92, 227, 58);
        e.textoIntencion = e.crearTexto(678.5, 121, '', 13, '#38291f')
            .setOrigin(0.5).setWordWrapWidth(205).setAlign('center');

        // registro de las dos ultimas acciones
        this.imagen('log_panel', 16, 304, 788, 62);
        e.add.rectangle(28, 335, 764, 1, 0x526078).setOrigin(0);
        this.imagen('paquito_portrait', 29, 307, 26, 26);
        this.imagen(enemigo + '_portrait', 29, 338, 26, 26);
        e.textoAccionJugador = e.crearTexto(62, 320, '', 13, '#a5c9d7').setOrigin(0,0.5);
        e.textoAccionEnemigo = e.crearTexto(62, 350, '', 13, '#cba2b0').setOrigin(0,0.5);
        e.desgloseJugador = [];
        e.desgloseEnemigo = [];

        // las familias mantienen su icono aunque cambie su elemento
        e.botonesAtaque = [];
        e.textosDanio = [];
        e.textosDificultad = [];
        e.textosElemento = [];
        e.fondosAtaque = [];
        this.iconosCartas = [];
        this.iconosFamilia = [];
        let iconosFamilia = { Mirada: 'icon_mirada', Pose: 'icon_pose', Aura: 'icon_aura' };

        for (let i = 0; i < e.combate.ataquesJugador.length; i++) {
            let x = 16 + i * 199;
            let ataque = e.combate.ataquesJugador[i];
            let fondo = this.imagen(this.marcosElemento[ataque.elemento], x, 372, 191, 74)
                .setInteractive({ useHandCursor: true });
            fondo.on('pointerdown', () => e.accionJugador(i));
            e.fondosAtaque.push(fondo);

            this.iconosFamilia.push(this.imagen(iconosFamilia[ataque.familia], x + 8, 380, 53, 53));
            e.botonesAtaque.push(e.crearTexto(x + 65, 380, '', 14, '#30231d', true));
            e.textosDificultad.push(e.crearTexto(x + 65, 395, '', 12));
            e.textosDanio.push(e.crearTexto(x + 65, 410, '', 12, '#30231d', true));
            this.iconosCartas.push(this.imagen(this.iconosElemento[ataque.elemento], x + 65, 424, 14, 14));
            e.textosElemento.push(e.crearTexto(x + 83, 424, '', 11));
        }

        // defensa
        e.fondoProteccion = this.imagen('card_frame_defense', 613, 372, 191, 74)
            .setInteractive({ useHandCursor: true });
        e.fondoProteccion.on('pointerdown', e.accionProteccion, e);
        this.imagen('icon_defensa', 623, 383, 46, 46);
        e.crearTexto(678, 378, 'IMPROVISACIÓN\nPROTECTORA', 10, '#30231d', true);
        e.textoProteccion = e.crearTexto(678, 404, '', 10, '#584536').setWordWrapWidth(116);
        e.crearTexto(678, 427, 'Consume el turno', 10, '#584536');

        // botones inferiores
        
        let fondoReinicio = this.imagen('button_panel', 691, 449, 113, 20)
            .setInteractive({ useHandCursor: true });
        fondoReinicio.on('pointerdown', e.reiniciarCombate, e);
        e.botonReinicio = e.crearTexto(747.5, 459, 'Reiniciar', 12).setOrigin(0.5);
        e.botonReinicio.setInteractive({ useHandCursor: true });
        e.botonReinicio.on('pointerdown', e.reiniciarCombate, e);
    }

    crearMedidorFavor() {
        let e = this.escena;
        this.imagen('favor_panel', 290, 10, 240, 64);
        e.crearTexto(410, 22, 'FAVOR DEL PÚBLICO', 14, '#30231d', true).setOrigin(0.5);
        e.marcasFavor = [];
        for (let valor = -2; valor <= 2; valor++) {
            let x = 410 - valor * 35;
            let fondo = e.add.rectangle(x, 49, 32, 26, 0x26374e).setStrokeStyle(1, 0x9caec2);
            let numero = valor > 0 ? '+' + valor : String(valor);
            let texto = e.crearTexto(x, 49, numero, 15, '#b6c2d4').setOrigin(0.5);
            e.marcasFavor.push({ valor: valor, fondo: fondo, texto: texto });
        }
    }

    crearHudGashapon() {
        let e = this.escena;
        // ticket de papel y maquina de gashapon, con los mismos premios
        this.imagen('gashapon_panel', 28, 92, 210, 62);
        this.imagen('icon_gashapon', 36, 102, 43, 43);
        e.crearTexto(83, 102, 'GASHAPON', 14, '#38291f', true);
        e.estadoHudGashapon = e.crearTexto(83, 123, '', 11, '#38291f');
        e.iconoRuletaGashapon = e.add.image(207, 127, 'gash_icon_recuperacion').setDisplaySize(50, 50);
        e.iconoImpulsoGashapon = e.add.image(207, 127, 'gash_icon_impulso').setDisplaySize(28, 28).setVisible(false);
        e.iconoProteccionGashapon = e.add.image(207, 127, 'gash_icon_proteccion').setDisplaySize(28, 28).setVisible(false);
    }

    actualizarHudGashapon() {
        let e = this.escena;
        let c = e.combate;
        let impulso = c.impulsoGashapon;
        let proteccion = c.proteccionGashapon;
        let terminado = c.resultado !== null;
        let estado = e.ultimoMensajeGashapon || 'Preparando...';
        if (estado === '-2 daño recibido') estado = 'Daño -2';
        if (impulso) estado = 'Impulso +2';
        if (proteccion) estado = 'Protección -2';
        if (impulso && proteccion) estado = '2 bonus activos';
        if (c.bonusGashapon !== null) estado = '¡Disponible!';
        if (terminado) estado = 'Fin del combate';
        e.estadoHudGashapon.setText(estado);
        e.iconoRuletaGashapon.setVisible(!impulso && !proteccion && !terminado);
        e.iconoImpulsoGashapon.setVisible(impulso && !terminado);
        e.iconoProteccionGashapon.setVisible(proteccion && !terminado);
        let ambos = impulso && proteccion;
        e.iconoImpulsoGashapon.setPosition(ambos ? 199 : 207, 127).setDisplaySize(ambos ? 16 : 28, ambos ? 16 : 28);
        e.iconoProteccionGashapon.setPosition(ambos ? 215 : 207, 127).setDisplaySize(ambos ? 16 : 28, ambos ? 16 : 28);
    }

    actualizarProteccion() {
        let e = this.escena;
        let c = e.combate;
        let texto = 'Carga: ' + c.rachaPerfectos + '/2';
        let color = '#584536';
        if (c.proteccionActiva) {
            texto = 'Bloqueo activo';
            color = '#205a76';
        }
        else if (c.puedeUsarProteccion()) {
            texto = 'Usar protección';
            color = '#27613d';
        }
        else if (c.proteccionCargada) {
            texto = 'Cargada: espera';
        }
        e.textoProteccion.setText(texto).setColor(color);
        this.textoCarga.setText(c.proteccionActiva ? 'Bloqueo' : c.proteccionCargada ? 'Cargada' : 'Carga ' + c.rachaPerfectos + '/2');
        this.textoCarga.setColor(c.proteccionCargada ? '#80ed99' : '#b3e5fc');
        this.impulsoHUD.setVisible(c.impulsoGashapon);
        this.textoImpulsoHUD.setVisible(c.impulsoGashapon);
        this.proteccionHUD.setVisible(c.proteccionGashapon);
        this.textoProteccionHUD.setVisible(c.proteccionGashapon);
    }

    actualizarEstados() {
        let e = this.escena;
        let c = e.combate;
        let marca = c.marcaEnemigo;
        let colores = { fuego: '#ffad60', hielo: '#b3e5fc', veneno: '#c29afa' };
        this.iconoMarca.setVisible(marca !== null);
        e.textoMarca.setText(marca ? 'Marca: ' + marca : 'Sin marca').setColor(colores[marca] || '#d7d0c2');
        if (marca !== null) {
            this.iconoMarca.setTexture('cv_' + this.iconosElemento[marca]).setDisplaySize(15, 15);
        }
        let veneno = '';
        if (c.venenoPendiente && c.resultado === null) veneno = '-7 próx.';
        else if (c.danioVenenoTurno > 0) veneno = '-' + c.danioVenenoTurno + ' Aura';
        e.textoVeneno.setText(veneno);
        this.iconoVeneno.setVisible(veneno !== '');
    }

    actualizarCartas(disponible) {
        let e = this.escena;
        for (let i = 0; i < e.fondosAtaque.length; i++) {
            let elemento = e.combate.ataquesJugador[i].elemento;
            e.fondosAtaque[i].setTexture('cv_' + this.marcosElemento[elemento])
                .setDisplaySize(191, 74).setAlpha(disponible ? 1 : 0.86);
            this.iconosCartas[i].setTexture('cv_' + this.iconosElemento[elemento]).setDisplaySize(14, 14);
        }
        e.fondoProteccion.setAlpha(disponible && e.combate.puedeUsarProteccion() ? 1 : 0.86);
    }
    actualizarPantalla() {
        let e = this.escena;
        let c = e.combate;

        // favor del publico
        for (let marca of e.marcasFavor) {
            let activa = marca.valor === c.favorPublico;
            let color = 0x26374e;
            if (activa) {
                color = marca.valor > 0 ? 0x80ed99 : marca.valor < 0 ? 0xff7777 : 0xffd166;
            }
            marca.fondo.setFillStyle(color);
            marca.texto.setColor(activa ? '#182033' : '#b6c2d4');
        }

        this.actualizarProteccion();
        this.actualizarEstados();

        // intencion enemiga
        if (c.resultado !== null) {
            e.textoIntencion.setText('Combate terminado');
        }
        else if (c.intencionEnemigo.tipo === 'sobrepensar') {
            e.textoIntencion.setText('INTENCIÓN ENEMIGA\nSobrepensar: +1 dificultad\nSin daño');
        }
        else if (c.intencionEnemigo.tipo === 'romperitmo') {

            e.textoIntencion.setText(
                'INTENCIÓN ENEMIGA\n' +
                'Romperritmo: elimina marca\n' +
                'Sin daño'
            );
        }
        else if (c.intencionEnemigo.tipo === 'arrollo') {

            e.textoIntencion.setText(
                'INTENCIÓN ENEMIGA\n' +
                'Aura arrolladora\n' +
                'Prepara +10 de daño'
            );
        }
        else {

            let intencion = c.intencionEnemigo;
            let maximo = intencion.danioMaximo;

            if (c.favorPublico === -2) {
                maximo++;
            }

            // incluimos el daño adicional del jefe
            if (c.arrollo) {
                maximo += 10;
            }

            let textoDanio = 'Hasta ' + maximo + ' de daño';

            if (c.arrollo) {
                textoDanio += ' (+10 Arrollo)';
            }

            e.textoIntencion.setText(
                'INTENCIÓN ENEMIGA\n' +
                intencion.ataque.familia + ' / ' +
                intencion.ataque.dificultad + '\n' +
                textoDanio
            );
        }

        // datos variables de las cartas
        let coloresDificultad = { facil: '#27613d', media: '#86580b', dificil: '#a43131' };
        let coloresElemento = { fuego: '#a83d21', hielo: '#175b87', veneno: '#6f328f' };
        for (let i = 0; i < e.botonesAtaque.length; i++) {
            let ataque = c.ataquesJugador[i];
            let nombreMostrado = this.nombresAtaque[ataque.familia] ?? ataque.familia;
            e.botonesAtaque[i].setText(nombreMostrado);
            e.textosDanio[i].setText('Daño base: ' + ataque.danioBase);
            let dificultad = ataque.dificultad;
            let color = coloresDificultad[dificultad];
            if (ataque.sobrepensado) {
                dificultad = ataque.dificultadBase + ' -> ' + ataque.dificultad;
                color = '#952b63';
            }
            e.textosDificultad[i].setText(dificultad).setColor(color);
            e.textosElemento[i].setText(ataque.elemento).setColor(coloresElemento[ataque.elemento]);
        }

        // barras de aura y turno
        e.barraJugador.scaleX = c.auraJugador / c.auraMaximaJugador;
        e.barraEnemigo.scaleX = c.auraEnemigo / c.auraMaximaEnemigo;
        e.textoJugador.setText(c.auraJugador + '/' + c.auraMaximaJugador);
        e.textoEnemigo.setText(c.auraEnemigo + '/' + c.auraMaximaEnemigo);
        if (c.resultado === 'victoria') e.textoTurno.setText('VICTORIA');
        else if (c.resultado === 'derrota') e.textoTurno.setText('DERROTA');
        else e.textoTurno.setText(c.turno === 'jugador' ? 'TU TURNO' : 'TURNO ENEMIGO');
       
        // mantenemos el mismo momento de activacion de gashapon
        if (c.resultado === null && c.turno === 'jugador' && c.bonusGashapon !== null) {
            e.mostrarGashapon();
        }
        this.actualizarHudGashapon();
        let disponible = c.resultado === null && c.turno === 'jugador' &&
            !e.gashaponActivo && !e.resultadoGashaponActivo;
        this.actualizarCartas(disponible);
    }
    // mostramos el resultado del enfrentamiento
    mostrarResultadoCombate() {

        let e = this.escena;

        let victoria = e.combate.resultado === 'victoria';
        let victoriaFinal = victoria && e.nivel === 2;

        let color = victoria ? 0xd5b77c : 0xb97676;
        let colorTexto = victoria ? '#f0cf87' : '#e59b94';

        let cabecera = 'PLAZA DEL MEWING';
        let titulo = '¡VICTORIA!';
        let subtitulo = 'Has derrotado a ' + e.nombreEnemigo();
        let mensaje = '';
        let textoBoton = 'Continuar';
        let retrato = 'anne_portrait';

        // seleccionamos los textos segun el enfrentamiento
        if (e.nivel === 0) {

            mensaje = 'Has superado tu ansiedad.\n' +
                'Tu aura sigue creciendo.';
        }
        else if (e.nivel === 1) {

            retrato = 'tristeza_portrait';

            mensaje = 'Has superado tu tristeza.\n' +
                'Solo queda un último desafío.';
        }

        // final de la partida
        if (victoriaFinal) {

            cabecera = 'THE LASTS OF CLASS · AURA';
            titulo = '¡AURA DOMINADA!';
            subtitulo = 'Has conquistado la Plaza del Mewing';

            mensaje = 'La verdadera aura nace de dominar\n' +
                'tus propias emociones.';

            retrato = 'paquito_portrait';
            textoBoton = 'Volver al menú';
        }

        // derrota del jugador
        if (!victoria) {

            titulo = 'DERROTA';
            subtitulo = 'Tu aura se ha agotado';

            mensaje = 'Hasta la mejor pose tiene sus malos momentos.\n' +
                'Levántate y vuelve a intentarlo.';

            retrato = 'paquito_portrait';
            textoBoton = 'Volver a intentarlo';
        }

        // oscurecemos el combate
        let fondo = e.add.rectangle(
            410, 235, 820, 470, 0x080c15, 0.85
        ).setDepth(1999).setInteractive();

        // agrupamos los elementos del panel
        let panel = e.add.container(410, 235)
            .setDepth(2000);

        let marco = e.add.rectangle(
            0, 0, 460, 350, 0x101622
        ).setStrokeStyle(2, color);

        let interior = e.add.rectangle(
            0, 0, 446, 336, 0x232b3c
        ).setStrokeStyle(1, color, 0.35);

        panel.add([marco, interior]);

        // cabecera
        panel.add(
            e.crearTexto(0, -148, cabecera, 11, colorTexto, true)
                .setOrigin(0.5)
        );

        // retrato y marco
        let imagenRetrato = e.add.image(
            0, -95, 'cv_' + retrato
        ).setDisplaySize(64, 64);

        let marcoRetrato = e.add.image(
            0, -95, 'cv_portrait_frame'
        ).setDisplaySize(70, 70);

        panel.add([imagenRetrato, marcoRetrato]);

        // titulo principal
        panel.add(
            e.crearTexto(0, -43, titulo, 30, colorTexto, true)
                .setOrigin(0.5)
        );

        panel.add(
            e.crearTexto(0, -12, subtitulo, 16, '#f4e7cd', true)
                .setOrigin(0.5)
        );

        // separador
        panel.add(
            e.add.rectangle(0, 7, 330, 1, color, 0.6)
        );

        // mensaje del resultado
        panel.add(
            e.crearTexto(0, 32, mensaje, 14, '#c6cad4')
                .setOrigin(0.5)
                .setAlign('center')
        );

        // progreso de la partida
        if (victoria) {

            for (let i = 0; i < 3; i++) {

                let completado = i <= e.nivel;
                let colorMarca = completado ? color : 0x495163;

                panel.add(
                    e.add.rectangle(
                        -36 + i * 36, 67, 28, 5, colorMarca
                    )
                );
            }

            if (victoriaFinal) {

                panel.add(
                    e.crearTexto(
                        0, 91, '¡Gracias por jugar!',
                        18, colorTexto, true
                    ).setOrigin(0.5)
                );

                panel.add(
                    e.crearTexto(
                        0, 112, 'Javier · Izan · Cristopher',
                        11, '#aeb6c5'
                    ).setOrigin(0.5)
                );
            }
            else {

                panel.add(
                    e.crearTexto(
                        0, 91,
                        'Enfrentamientos superados: ' + (e.nivel + 1) + '/3',
                        12, '#aeb6c5'
                    ).setOrigin(0.5)
                );
            }
        }
        else {

            panel.add(
                e.crearTexto(
                    0, 88, 'El recorrido volverá a comenzar.',
                    12, '#aeb6c5'
                ).setOrigin(0.5)
            );
        }

        // boton de continuacion
        let boton = e.add.rectangle(
            0, 143, 190, 32, color
        ).setStrokeStyle(1, 0xf4e7cd)
            .setInteractive({ useHandCursor: true });

        let texto = e.crearTexto(
            0, 143, textoBoton, 14, '#30231d', true
        ).setOrigin(0.5);

        panel.add([boton, texto]);

        // iluminamos el boton al pasar por encima
        boton.on('pointerover', () => {
            boton.setFillStyle(0xf4e7cd);
        });

        boton.on('pointerout', () => {
            boton.setFillStyle(color);
        });

        boton.on('pointerdown', () => {
            e.volverAlMenu();
        });

        // animacion de entrada del panel
        panel.setAlpha(0).setScale(0.95);

        e.tweens.add({
            targets: panel,
            alpha: 1,
            scale: 1,
            duration: 300,
            ease: 'Sine.Out'
        });
    }
}

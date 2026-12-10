import calcularDanioQTE from "./damage.js";
import generarVariante, { generarVarianteJugador } from "./variants.js";
import sorteoCalidad from "./quality.js";
import actualizarFavorPublico from './favorPublico.js';
import { sortearTurnosGashapon, sortearBonusGashapon } from './gashapon.js';
export default class Combat {

    constructor(auraMaximaJugador=100,auraMaximaEnemigo=100,turnoInicial='jugador',nivelActual=0){
        
        this.nivelActual = nivelActual;
        this.auraMaximaJugador =auraMaximaJugador;
        this.auraMaximaEnemigo =auraMaximaEnemigo;
        this.auraJugador = this.auraMaximaJugador;
        this.auraEnemigo = this.auraMaximaEnemigo;
        this.turno=turnoInicial;
        this.resultado = null;
        this.ultimaAccion = null; //para mostrarla
        this.marcaEnemigo = null;
        this.enemigoCongelado = false;
        this.venenoPendiente = false;
        this.danioVenenoTurno = 0;
        this.contadorEnemigo = 0;
        this.rachaPerfectos=0;
        this.proteccionCargada=false;
        this.proteccionActiva=false;
        // bonificacion de daño de Adri Nalina
        this.arrollo = false;
        this.favorPublico = 0; //favor empieza neutral
        // turnos restantes hasta que aparezca el gashapon
        this.turnosGashapon = sortearTurnosGashapon();

        // bonus que se esta ofreciendo actualmente
        this.bonusGashapon = null;

        // bonificaciones pendientes de aplicar
        this.impulsoGashapon = false;
        this.proteccionGashapon = false;

        //variantes por familia, con la dificultad y el daño base
        this.ataquesJugador = [
            generarVarianteJugador('Mirada'),
            generarVarianteJugador('Pose'),
            generarVarianteJugador('Aura')
        ];       

         this.indiceAtaqueUsado =null; //para ver cual cambia

        this.ataquesEnemigo = [
            generarVariante('At.Enemigo 1'),
            generarVariante('At.Enemigo 2'),
            generarVariante('At.Enemigo 3')
        ];

        this.intencionEnemigo = null;
        this.prepararIntencionEnemigo();
        this.prepararGashapon();
    }

    //resuelve el ataque dle jugador, devuelve true si es valido 
    atacarEnemigo(danioBase,resultadoQTE='perfecto',elemento = null) {

        if(this.resultado!== null){
            return false;
        }
        //console.log('Ataque del jugador con: ',danio,' puntos de danio');

        if(this.turno!=='jugador'){
            return false;
        }

        let danio = calcularDanioQTE(danioBase,resultadoQTE);
        
        if (danio === null) {
        return false;
        }

        let danioMaximo = calcularDanioQTE(danioBase, 'perfecto');

        // guardamos el daño obtenido tras resolver el qte
        let danioQTE = danio;

        // aplicamos el impulso antes del combo elemental
        if (this.impulsoGashapon) {

            if (danio > 0) {
                danio += 2;
            }

            danioMaximo += 2;

            // el bonus solo se utiliza en un ataque
            this.impulsoGashapon = false;
        }

        // daño añadido por el impulso
        let bonusGashapon = danio - danioQTE;

        // Esta elección puede completar un combo de Fuego.
        if (elemento === 'fuego' && this.marcaEnemigo === 'fuego') {
            danioMaximo = Math.round(danioMaximo * 1.75);

        // El bonus sólo se consigue si la ejecución es Perfecta.
        if (resultadoQTE === 'perfecto') {
            danio = Math.round(danio * 1.75);
        }
        }

        // daño adicional generado por el combo de fuego
        let bonusFuego = danio - danioQTE - bonusGashapon;


        /**FAVOR DEL PUBLICO */
        // bonus de daño si el público favorece al jugador
        if (this.favorPublico === 2) {

            if (danio > 0) {
                danio = danio + 1;
            }

            danioMaximo = danioMaximo + 1;
        }

        // daño añadido por el favor del publico
        let bonusFavor = danio - danioQTE - bonusGashapon - bonusFuego;

        let auraAnterior = this.auraEnemigo;
        this.auraEnemigo = this.auraEnemigo - danio;

        if(this.auraEnemigo<0){
            this.auraEnemigo=0;
        }

        // resultado para mostrarlo en escena
        this.ultimaAccion = {
            actor: 'jugador',
            calidad: resultadoQTE,
            danioBase: danioBase,
            danioMaximo: danioMaximo,
            danioFinal: danio,
            danioAplicado: auraAnterior - this.auraEnemigo,

            // desglose del daño para mostrarlo en pantalla
            danioQTE: danioQTE,
            bonusGashapon: bonusGashapon,
            bonusFuego: bonusFuego,
            bonusFavor: bonusFavor,
            reduccionGashapon: 0,
            danioBloqueado: 0
        };

        // actualizamos el favor según el resultado del ataque
        this.favorPublico = actualizarFavorPublico(
            this.favorPublico,
            'jugador',
            resultadoQTE
        );

        console.log('Favor del público:', this.favorPublico);

            if(this.auraEnemigo===0){
                this.resultado='victoria';
            }else{
                this.turno='enemigo';
            }

            return true;
        
    }

    //y este resuelve el ataque enemigo y cambia el turno si el jugador no ha perdido
    atacarJugador(danioBase, resultadoQTE = 'perfecto', ataque = null) {

        if(this.resultado!== null){
            return;
        }
        //console.log('Ataque enemigo con: ',danio,' puntos de danio');

        if(this.turno!=='enemigo'){
            return;
        }
        //salto de turno si está congelado
        if(this.resolverCongelacion()){            
            return;
        }

        let danio = calcularDanioQTE(danioBase,resultadoQTE);

        if (danio === null) {
            return;
        }       

        /**FAVOR DEL PUBLICO -> ENEMIGO */
        let danioMaximo = calcularDanioQTE(danioBase, 'perfecto');

        // daño obtenido segun la calidad del ataque enemigo
        let danioQTE = danio;

        // bonus de daño si el público favorece al enemigo
        if (this.favorPublico === -2) {

            if (danio > 0) {
                danio = danio + 1;
            }

            danioMaximo = danioMaximo + 1;
        }

        // daño añadido por el favor del enemigo
        let bonusFavor = danio - danioQTE;

        //bloqueo de daño 

        // reducimos el daño del siguiente ataque enemigo
        if (this.proteccionGashapon) {

            danio = Math.max(0, danio - 2);

            // solo afecta a un ataque
            this.proteccionGashapon = false;
        }

        // daño que hemos evitado gracias al gashapon
        let reduccionGashapon = danioQTE + bonusFavor - danio;
        
        let danioBloqueado = 0;

        if (this.proteccionActiva && danio > 0) {
            danioBloqueado = danio;
            danio = 0;
            this.proteccionActiva = false;
        }

        // bonificacion de aura arrolladora
        let bonusArrollo = 0;

        if (this.arrollo) {

            danioMaximo += 10;

            // solo consumimos la bonificacion si se inflige daño
            if (danio > 0) {

                bonusArrollo = 10;
                danio += bonusArrollo;
                this.arrollo = false;
            }
        }

        //gestion de daños
        let auraAnterior = this.auraJugador;
        this.auraJugador = this.auraJugador - danio;

        if (this.auraJugador < 0) {
        this.auraJugador = 0;
        }

        // igual que en jugador guardamos accion
        this.ultimaAccion = {
            actor: 'enemigo',
            tipo: 'ataque',
            familia: 'Ataque enemigo',
            dificultad: null,
            calidad: resultadoQTE,
            danioBase: danioBase,
            danioMaximo: danioMaximo,
            danioFinal: danio,
            danioAplicado: auraAnterior - this.auraJugador,
            danioBloqueado: danioBloqueado,

            // desglose del daño enemigo
            danioQTE: danioQTE,
            bonusGashapon: 0,
            bonusFuego: 0,
            bonusFavor: bonusFavor,
            bonusArrollo: bonusArrollo,
            reduccionGashapon: reduccionGashapon
        };

        /**COMPROBACION DE DAÑO DE FAVOR ->BORRAR LUEGO */
        console.log('COMPROBACIÓN DAÑO ENEMIGO', {
        favorAntes: this.favorPublico,
        danioBase: danioBase,
        calidad: resultadoQTE,
        danioFinal: danio,
        auraAnterior: auraAnterior,
        auraRestante: this.auraJugador,
        danioBloqueado: danioBloqueado
    });

        // completa info
        if (ataque !== null) {
            this.ultimaAccion.familia = ataque.familia;
            this.ultimaAccion.dificultad = ataque.dificultad;
        }

        // actualizamos el favor según el ataque enemigo
        this.favorPublico = actualizarFavorPublico(
            this.favorPublico,
            'enemigo',
            resultadoQTE
        );

        console.log('Favor del público:', this.favorPublico);

        if (this.auraJugador === 0) {
        this.resultado = 'derrota';
        }
        else {
            this.iniciarTurnoJugador();
        }

        
    }

    //usa la vriante elegida y recuerda cual ha sido para renovarla despues    
    usarAtaqueJugador(indice, resultadoQTE = 'perfecto') {
        if (
            !Number.isInteger(indice) ||
            indice < 0 ||
            indice >= this.ataquesJugador.length
        ) {
            return false;
        }

        let ataque = this.ataquesJugador[indice];

        //combo de estado
        let combo= null;
        if (resultadoQTE === 'perfecto' && this.marcaEnemigo === ataque.elemento) {
        combo = ataque.elemento;
}

        let aceptado = this.atacarEnemigo(
        ataque.danioBase,
        resultadoQTE,
        ataque.elemento
        );

        if (!aceptado) {
            return false;
        }
        
        //proteccion
        this.actualizarCargaProteccion(resultadoQTE);
        this.indiceAtaqueUsado = indice;

        // variante de la familia
        this.ultimaAccion.familia = ataque.familia;
        this.ultimaAccion.dificultad = ataque.dificultad;
        this.ultimaAccion.elemento = ataque.elemento;
        this.ultimaAccion.combo = combo;

        //aprovechar combo
        this.marcaEnemigo = null;

        //perfect de otro estado deja ese nuevo estado
        if(resultadoQTE==='perfecto'&&combo===null){
            this.marcaEnemigo = ataque.elemento;
        }

        //combo hielo
        if (combo === 'hielo' && this.resultado === null) {
        this.enemigoCongelado = true;
        }
        this.ultimaAccion.danioVeneno = 0;

        //combo veneno
        if (combo === 'veneno' && this.resultado === null) {
            this.ultimaAccion.danioVeneno = this.aplicarDanioVeneno();

            // si sigue vivo
            if (this.resultado === null) {
                this.venenoPendiente = true;
            }
        }

        return true;
    }

    //sustituye la variante que el jugador ha usado en su ataque anterior
    renovarAtaqueJugador() {
        if (this.indiceAtaqueUsado === null) {
            return;
        }

        let anterior =
            this.ataquesJugador[this.indiceAtaqueUsado];

       this.ataquesJugador[this.indiceAtaqueUsado] =
        generarVarianteJugador(anterior.familia, anterior.elemento);

        this.indiceAtaqueUsado = null;
    }

    //prepara el entorno de gashapon
    prepararGashapon() {

        if (this.resultado !== null) {
            return;
        }

        // descontamos un turno
        this.turnosGashapon--;

        // si todavia faltan turnos, no hacemos nada
        if (this.turnosGashapon > 0) {
            return;
        }

        // elegimos el bonus que se va a ofrecer
        this.bonusGashapon = sortearBonusGashapon();

        // programamos la siguiente aparicion
        this.turnosGashapon = sortearTurnosGashapon();

        console.log('Gashapon disponible:', this.bonusGashapon);
        //this.resolverGashapon(true);

        console.log('Impulso:', this.impulsoGashapon);
        console.log('Proteccion:', this.proteccionGashapon);
        console.log('Aura:', this.auraJugador);
    }

    // devuelve el turno al jugador
    iniciarTurnoJugador() {
        if (this.resultado !== null) {
            return;
        }

        this.turno = 'jugador';
        this.limpiarSobrepensar();
        this.renovarAtaqueJugador();

        this.danioVenenoTurno = 0;

        if (this.venenoPendiente) {
            // Consumimos el pendiente para que no vuelva a aplicarse.
            this.venenoPendiente = false;
            this.danioVenenoTurno = this.aplicarDanioVeneno();
        }
        //para que sea antes de que el jugador decida
        this.prepararIntencionEnemigo();
        this.prepararGashapon();
    }

    // true = congelado objetivo
    resolverCongelacion() {
        if (
            this.resultado !== null ||
            this.turno !== 'enemigo' ||
            this.enemigoCongelado === false
        ) {
            return false;
        }

        // consume el efecto de hielo
        this.enemigoCongelado = false;

        this.ultimaAccion = {
            actor: 'enemigo',
            tipo: 'congelado',
            danioFinal: 0,
            danioAplicado: 0
        };

        this.iniciarTurnoJugador();

        return true;
    }

    // aplica daño de veneno y devuelve cuanto ha hecho de daño
    aplicarDanioVeneno() {
        if (this.resultado !== null) {
            return 0;
        }

        let auraAnterior = this.auraEnemigo;
        this.auraEnemigo = this.auraEnemigo - 7;

        if (this.auraEnemigo < 0) {
            this.auraEnemigo = 0;
        }

        //por si el veneno es el que mata
        if (this.auraEnemigo === 0) {
            this.resultado = 'victoria';
        }

        return auraAnterior - this.auraEnemigo;
    }

    // seleccionamos la habilidad especial segun el enemigo
    tipoEspecial() {

        if (this.nivelActual === 0) {
            return 'sobrepensar';
        }
        else if (this.nivelActual === 1) {
            return 'romperitmo';
        }
        else {
            return 'arrollo';
        }
    }

    // guarda la siguiente decision del enemigo
    prepararIntencionEnemigo(forzarEspecial = false) {

        if (this.resultado !== null) {
            this.intencionEnemigo = null;
            return;
        }

        // cada tres acciones el enemigo puede usar su habilidad especial
        if (this.contadorEnemigo === 2) {

            let usarEspecial = true;

            // Triss Teza solo puede usar romperritmo si tiene una marca
            if (this.nivelActual === 1) {

                usarEspecial = this.marcaEnemigo !== null &&
                    (forzarEspecial || Math.random() < 0.5);
            }

            if (usarEspecial) {

                this.intencionEnemigo = {
                    tipo: this.tipoEspecial(),
                    danioMaximo: 0
                };

                return;
            }
        }

        // si no utiliza su habilidad especial realiza un ataque normal
        let indice = Math.floor(
            Math.random() * this.ataquesEnemigo.length
        );

        let ataque = this.ataquesEnemigo[indice];

        this.intencionEnemigo = {
            tipo: 'ataque',
            ataque: ataque,
            danioMaximo: calcularDanioQTE(
                ataque.danioBase, 'perfecto'
            )
        };
    }

    // ejecuta intencion enemiga
    ejecutarIntencionEnemiga(calidadForzada = null) {
        if (this.resultado !== null || this.turno !== 'enemigo') {
            return false;
        }

        //contador de acciones para sobrepensdar
        this.contadorEnemigo = this.contadorEnemigo + 1;

        if (this.contadorEnemigo === 3) {
            this.contadorEnemigo = 0;
        }
        //si está congelado
        if (this.resolverCongelacion()) {
            return true;
        }

        /**ATAQUES ESPECIALES */
        if (this.intencionEnemigo.tipo === 'sobrepensar') {

            this.ultimaAccion = {
                actor: 'enemigo',
                tipo: 'sobrepensar',
                familia: 'Sobrepensar',
                danioFinal: 0,
                danioAplicado: 0,
                objetivo: null
            };

            // nueva mano, veneno resuelto y ya luego la nueva carta
            this.iniciarTurnoJugador();

            // modifica la carta
            this.ultimaAccion.objetivo = this.aplicarSobrepensar();

            return true;
        }
        if (this.intencionEnemigo.tipo === 'romperitmo') {

            this.ultimaAccion = {
                actor: 'enemigo',
                tipo: 'romperitmo',
                familia: 'Romperitmo',
                danioFinal: 0,
                danioAplicado: 0,
                objetivo: null
            };

            // devolvemos el turno al jugador
            this.iniciarTurnoJugador();

            // eliminamos la marca elemental
            this.ultimaAccion.objetivo = this.aplicarRomperitmo();

            return true;
        }

        if (this.intencionEnemigo.tipo === 'arrollo') {

            this.ultimaAccion = {
                actor: 'enemigo',
                tipo: 'arrollo',
                familia: 'Aura arrolladora',
                danioFinal: 0,
                danioAplicado: 0,
                objetivo: null
            };

            // preparamos la bonificacion para el siguiente ataque
            this.arrollo = true;

            this.iniciarTurnoJugador();

            return true;
        }

        let ataque = this.intencionEnemigo.ataque;
        let calidad = calidadForzada || sorteoCalidad(ataque, this.nivelActual);

        this.atacarJugador(ataque.danioBase, calidad, ataque);

        return true;
    }

    aplicarSobrepensar() {
        if (this.resultado !== null) {
            return null;
        }

        let opciones = [];
        let opcionesCombo = [];

        for (let i = 0; i < this.ataquesJugador.length; i++) {
            let ataque = this.ataquesJugador[i];

            if (ataque.dificultad !== 'dificil') {
                opciones.push(i);

                if (ataque.elemento === this.marcaEnemigo) {
                    opcionesCombo.push(i);
                }
            }
        }

        // Si podemos dificultar un combo, priorizamos esas cartas.
        if (opcionesCombo.length > 0) {
            opciones = opcionesCombo;
        }

        if (opciones.length === 0) {
            return null;
        }

        let posicion = Math.floor(Math.random() * opciones.length);
        let indice = opciones[posicion];
        let ataque = this.ataquesJugador[indice];
        let dificultadAnterior = ataque.dificultad;

        if (ataque.dificultad === 'facil') {
            ataque.dificultad = 'media';
        }
        else {
            ataque.dificultad = 'dificil';
        }

        ataque.sobrepensado = true;

        return {
            familia: ataque.familia,
            dificultadAnterior: dificultadAnterior,
            dificultadNueva: ataque.dificultad
        };
    }

    limpiarSobrepensar() {
        for (let i = 0; i < this.ataquesJugador.length; i++) {
            let ataque = this.ataquesJugador[i];

            ataque.dificultad = ataque.dificultadBase;
            ataque.sobrepensado = false;
        }
    }

    //consulta si puede usarse la proteccion 
    actualizarCargaProteccion(resultadoQTE) {
        if (resultadoQTE === 'perfecto') {
            this.rachaPerfectos = this.rachaPerfectos + 1;

            if (this.rachaPerfectos >= 2) {
                this.rachaPerfectos = 2;
                this.proteccionCargada = true;
            }
        }
        else {
            this.rachaPerfectos = 0;
        }
    }

    puedeUsarProteccion() {
        if (this.resultado !== null || this.turno !== 'jugador') {
            return false;
        }

        if (this.proteccionCargada !== true || this.proteccionActiva) {
            return false;
        }

        if (this.intencionEnemigo === null) {
            return false;
        }

        return this.intencionEnemigo.tipo === 'ataque' &&
            this.intencionEnemigo.danioMaximo > 0;
    }

    usarProteccion(acierto) {
        if (this.puedeUsarProteccion() === false) {
            return false;
        }

        if (acierto !== true && acierto !== false) {
            return false;
        }

        this.proteccionCargada = false;
        this.rachaPerfectos = 0;
        this.proteccionActiva = acierto;
        this.marcaEnemigo = null;
        this.indiceAtaqueUsado = null;

        this.ultimaAccion = {
            actor: 'jugador',
            tipo: 'proteccion',
            acierto: acierto,
            danioFinal: 0,
            danioAplicado: 0        
        };

        this.turno = 'enemigo';

        return true;
    }

    resolverGashapon(acierto) {

        // si no hay ningun bonus disponible, no hacemos nada
        if (this.bonusGashapon === null) {
            return false;
        }

        // si acertamos, aplicamos el bonus correspondiente
        if (acierto === true) {

            if (this.bonusGashapon === 'recuperacion') {

                this.auraJugador += 2;

                // no podemos superar el aura maxima
                if (this.auraJugador > this.auraMaximaJugador) {
                    this.auraJugador = this.auraMaximaJugador;
                }
            }
            else if (this.bonusGashapon === 'impulso') {
                this.impulsoGashapon = true;
            }
            else if (this.bonusGashapon === 'proteccion') {
                this.proteccionGashapon = true;
            }
        }

        // la oportunidad desaparece, acertemos o no
        this.bonusGashapon = null;

        return true;
    }

    // elimina la marca elemental que tiene el enemigo
    aplicarRomperitmo() {

        if (this.resultado !== null) {
            return null;
        }

        let marca = this.marcaEnemigo;

        this.marcaEnemigo = null;

        return marca;
    }
}
// probabilidades de acierto de Anne Siedad
export let probabilidades = {
    facil: { fallo: 10, bien: 30, perfecto: 60 },
    media: { fallo: 20, bien: 35, perfecto: 45 },
    dificil: { fallo: 30, bien: 35, perfecto: 35 }
};

// probabilidades de acierto de Triss Teza
let probabilidadesTriss = {
    facil: { fallo: 5, bien: 30, perfecto: 65 },
    media: { fallo: 10, bien: 35, perfecto: 55 },
    dificil: { fallo: 20, bien: 35, perfecto: 45 }
};

// probabilidades de acierto de Adri Nalina
let probabilidadesAdri = {
    facil: { fallo: 5, bien: 20, perfecto: 75 },
    media: { fallo: 10, bien: 25, perfecto: 65 },
    dificil: { fallo: 15, bien: 30, perfecto: 55 }
};

export default function sorteoCalidad(ataque, nivel = 0) {

    // seleccionamos las probabilidades segun el enemigo
    let tabla = probabilidades;

    if (nivel === 1) {
        tabla = probabilidadesTriss;
    }
    else if (nivel === 2) {
        tabla = probabilidadesAdri;
    }

    // la dificultad determina el acierto del ataque
    let acierto = tabla[ataque.dificultad];
    let numero = Math.random() * 100;

    if (numero < acierto.fallo) {
        return 'fallo';
    }

    if (numero < acierto.fallo + acierto.bien) {
        return 'bien';
    }

    return 'perfecto';
}
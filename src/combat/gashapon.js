// elige uno de los tres bonus posibles
export function sortearBonusGashapon() {

    let bonus = ['recuperacion', 'impulso', 'proteccion'];

    let indice = Math.floor(Math.random() * bonus.length);

    return bonus[indice];
}

// decide cuantos turnos faltan para la siguiente aparicion
export function sortearTurnosGashapon() {

    return Math.floor(Math.random() * 2) + 2;
}
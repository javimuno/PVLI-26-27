# Proyecto AURA

> Para acabar con la fiebre del aura, tendrás que jugar a su juego.

**The Lasts of Class · Grupo 01**  
Programación de Videojuegos en Lenguajes Interpretados (PVLI) · Grado en Desarrollo de Videojuegos · Universidad Complutense de Madrid · Curso 2026–2027

[**Jugar a AURA y consultar el manual del jugador**](https://javimuno.github.io/PVLI-26-27/)

Proyecto AURA es un RPG de combates por turnos 1 contra 1 en el que Paquito intenta acabar con la moda del Aura Farming derrotando a sus principales representantes. Cada decisión combina estrategia, reflejos y habilidad: elegir un ataque, superar su Quick Time Event (QTE) y aprovechar las oportunidades que surgen durante el combate.

![Interfaz de combate de Proyecto AURA](assets/MainMenuBg.png)

## Equipo de desarrollo

- Izan Vázquez Sánchez
- Cristopher Jeremy Villacis Galindo
- Javier Muñoz García

Proyecto realizado con fines académicos en JavaScript y Phaser. La versión web incluye el videojuego, su presentación, el manual del jugador ilustrado y los créditos.

---
## Documentación del proyecto

- [Arquitectura del videojuego](architecture.md)
- [Dirección artística y recursos utilizados](assets.md)
- [Game Design Document](#game-design-document--proyecto-aura)

---

## Modo de pruebas (Debug)

El videojuego dispone de un modo de depuración desarrollado
para facilitar las pruebas de las distintas mecánicas de combate.

Para activarlo, basta con añadir `?debug=1` al final de la URL
del videojuego.

[**Acceder a AURA en modo Debug**](https://javimuno.github.io/PVLI-26-27/?debug=1)

Una vez dentro de un combate, aparecerá el botón de Debug,
desde el que podremos controlar diferentes parámetros y
forzar situaciones concretas para comprobar el funcionamiento
de las mecánicas.

Por defecto, este modo permanece desactivado para no interferir
con la experiencia normal del jugador.

---


# Game Design Document — Proyecto AURA

**Versión de cierre · 10 de diciembre de 2026**

## Índice

1. [Descripción general](#1-descripción-general)
2. [Gameplay](#2-gameplay)
3. [Personaje jugador](#3-personaje-jugador)
4. [Sistema de combate y mecánicas](#4-sistema-de-combate-y-mecánicas)
5. [Mundo del juego](#5-mundo-del-juego)
6. [Interfaz](#6-interfaz)
7. [Experiencia de juego](#7-experiencia-de-juego)
8. [Dinámicas](#8-dinámicas)
9. [Estética y contenido](#9-estética-y-contenido)
10. [Referencias](#10-referencias)

## 1. Descripción general

### 1.1 Concepto

Proyecto AURA es un RPG de combates por turnos 1 contra 1 ambientado en el mundo de las Batallas de Aura. El jugador controla a Paquito y debe derrotar progresivamente a tres rivales hasta vencer al líder de la Plaza del Mewing.

En cada turno, Paquito dispone de tres variantes ofensivas pertenecientes a familias distintas. Cada variante posee una dificultad, un daño base y un elemento asociado. La elección de la acción y la ejecución del QTE correspondiente determinan la eficacia del ataque, así, el jugador debe valorar si prefiere asegurar daño, arriesgarse con una acción más difícil o preparar una combinación elemental.

Las Intenciones enemigas permiten anticipar la siguiente acción rival. La protección, el Favor del Público y el Gashapon complementan las decisiones de combate sin sustituir el papel principal de los ataques.

### 1.2 Género

RPG de combate por turnos 1v1 basado en Quick Time Events, decisiones de riesgo en función de la habilidad, recompensas y combinaciones elementales.

### 1.3 Setting

La Plaza del Mewing es el lugar donde se reúnen los grandes farmeadores de Aura para demostrar su superioridad ante el público.

Paquito descubre una juventud marcada por el Aura Farming, una tendencia que considera perjudicial y decide acabar con ella derrotando a las personas a las que todos admiran. Para hacerlo tendrá que participar en las propias Batallas de Aura, enfrentarse a los dos rivales que preceden al líder y vencerlo en su propio terreno.

### 1.4 Características principales

- Tres enfrentamientos con una dificultad creciente.
- Tres familias de ataques ofensivos, cada una con su propio QTE.
- Variantes de dificultad, daño y elemento que se renuevan durante el combate.
- Marcas elementales y combos de fuego, hielo y veneno.
- Improvisación protectora como acción defensiva especial.
- Intenciones enemigas y una habilidad especial diferente para cada rival.
- Favor del Público y bonificaciones de Gashapon.
- Minimapa, progresión entre niveles y pantallas de resultado.

## 2. Gameplay

### 2.1 Objetivo del juego

El objetivo es derrotar a Anne Siedad, Triss Teza y Adri Nalina. El Aura funciona como la resistencia de cada contendiente y para ganar hay que reducir el Aura del enemigo a cero antes de perder la propia.

Paquito comienza cada combate con 100 puntos de Aura. Las victorias desbloquean el siguiente enfrentamiento; una derrota devuelve el progreso al primer nivel, y si llegamos a vencer al jefe final se completa la partida y se ofrece el regreso al menú principal.

### 2.2 Core loops

**Ciclo global:** menú principal → minimapa → Anne Siedad → Triss Teza → Adri Nalina → victoria final. Entre victorias se vuelve al minimapa y se desbloquea el siguiente acceso.

![Minimapa de la Plaza del Mewing](assets/guia/mapa.png)

**Ciclo de combate:**

1. Se prepara el turno del jugador y la intención del enemigo. Si hay veneno pendiente, se resuelve al comenzar el turno.
2. Si corresponde, se presenta una oportunidad de Gashapon.
3. El jugador consulta sus cartas, marcas elementales ya aplicadas si hubiera, protección, favor e intención rival y selecciona una acción.
4. Se ejecuta el QTE y se resuelve su resultado, daño y efectos asociados.
5. Si el enfrentamiento continúa, el rival ejecuta su intención salvo que esté congelado.
6. Se renueva únicamente la carta ofensiva utilizada y comienza el siguiente turno.

El ciclo termina inmediatamente cuando alguno de los contendientes pierde toda su Aura.

## 3. Personaje jugador

### Paquito

<img src="assets/combat/characters/paquito_portrait.png" alt="Retrato de Paquito" width="180">

Paquito es un joven que ha vivido gran parte de su vida sin acceso a internet, sobreprotegido por sus padres. Al independizarse descubre una nueva tendencia que denomina «La fiebre del Aura». Preocupado por sus consecuencias, decide detenerla con una serie de movimientos que ha aprendido viendo vídeos y con sus propios principios como motivación.

### 3.1 Métricas

El combate utiliza una vista 2D lateral fija: Paquito ocupa la izquierda y su oponente la derecha. Los personajes no se desplazan libremente durante el combate; sus movimientos forman parte del feedback de las acciones. En el minimapa, en cambio, el jugador sí se desplaza para acceder a los enfrentamientos.

El juego utiliza una resolución interna de 1312 × 752 píxeles y una escala adaptable al contenedor de la web.

| Personaje | Aura máxima |
| :--- | ---: |
| Paquito | 100 |
| Anne Siedad | 100 |
| Triss Teza | 115 |
| Adri Nalina | 130 |

| Dificultad de ataque | Daño base |
| :--- | :---: |
| Fácil | 10–12 |
| Media | 13–15 |
| Difícil | 16–20 |

### 3.2 Controles

| Acción | Entrada |
| :--- | :--- |
| Iniciar partida | Clic en el botón del menú principal |
| Desplazamiento por el minimapa | Flechas direccionales |
| Entrar en combate | Acercarse al rival en el mapa |
| Elegir ataque o protección | Clic sobre la carta correspondiente |
| Mirada dominante | Espacio |
| Pose imposible | Flechas direccionales |
| Aura Carcassoneal | Número del hueco + letra de la pieza; Enter para confirmar |
| Improvisación protectora | Clic en la opción discordante |
| Gashapon | A, S, D o F, según la tecla indicada |
| Reiniciar combate | Clic en Reiniciar |
| Continuar tras un resultado | Clic en el botón de la pantalla de resultado |

Los QTE muestran las entradas y la información necesaria para resolverlos. No es necesario memorizar combinaciones externas a los minijuegos.

## 4. Sistema de combate y mecánicas

### 4.1 Estructura del turno

Cada combate comienza con el turno de Paquito. Antes de que el jugador elija una acción, se prepara y muestra la intención enemiga. El jugador dispone de tres ataques y, cuando se cumplen las condiciones, de Improvisación protectora.

La acción ofensiva inicia un QTE. Su resultado determina el daño, la posible marca elemental y la variación del Favor del Público. Después actúa el enemigo si sigue vivo y no está congelado. El nuevo turno actualiza las variantes, los efectos pendientes, la intención y el Gashapon.

### 4.2 Variantes ofensivas

Paquito dispone siempre de una variante de Mirada dominante, Pose imposible y Aura Carcassoneal. Cada carta muestra su familia, dificultad, daño base y elemento.

Ejemplo: **Pose imposible · Media · 14 Aura · Hielo**.

Las tres variantes se generan de forma independiente. Al utilizar una de ellas, las otras dos se conservan. La utilizada se renueva en el siguiente turno y puede repetir dificultad, pero no el elemento anterior. No existe una restricción que impida utilizar la misma familia en turnos consecutivos.

Esta rotación favorece la búsqueda de combos y permite conservar cartas útiles para más adelante sin obligar al jugador a utilizar un QTE que no domina.

### 4.3 Dificultad y daño

La dificultad determina el rango de daño base de la variante: fácil (10–12), media (13–15) y difícil (16–20). También determina la exigencia del QTE, mediante su velocidad, tamaño de zona válida, longitud de secuencia, número de huecos o tiempo disponible.

Sobrepensar (habilidad especial de Anne Siedad), puede aumentar la dificultad de ejecución de una carta sin alterar su daño base.

### 4.4 Resultado de los QTE

| Calidad | Daño respecto al daño base | Marca elemental |
| :--- | :---: | :--- |
| Perfecto | 100 % | Coloca una marca o activa un combo |
| Bien | 50 %, redondeado al entero más próximo | No aplica marca |
| Fallo | 0 % | No aplica marca |

Mirada dominante y Aura Carcassoneal admiten las tres calidades. **Pose imposible es un ataque de todo o nada:** únicamente admite Perfecto o Fallo. Improvisación protectora y Gashapon tienen sus propios resultados binarios de acierto y fallo.

### 4.5 Mirada dominante

<img src="assets/combat/icons/icon_mirada.png" alt="Icono de Mirada dominante" width="90">

![QTE de Mirada dominante](assets/guia/mirada.png)

Es un QTE de precisión temporal. Durante cinco segundos, un indicador se desplaza por una barra horizontal. El jugador pulsa Espacio para detenerlo en la zona de acierto.

- Zona amarilla: Perfecto.
- Zona azul clara: Bien.
- Fuera de la zona válida o tiempo agotado: Fallo.

| Dificultad | Ancho de la zona válida (unidades de escena) | Velocidad del indicador (unidades/s) | Tiempo |
| :--- | ---: | ---: | :---: |
| Fácil | 200 | 300 | 5 s |
| Media | 100 | 400 | 5 s |
| Difícil | 50 | 500 | 5 s |

La zona de Perfecto tiene un ancho equivalente al de la zona válida dividido entre 2,5. El aumento de dificultad reduce el margen de acierto e incrementa la velocidad.

### 4.6 Pose imposible

<img src="assets/combat/icons/icon_pose.png" alt="Icono de Pose imposible" width="90">

![QTE de Pose imposible](assets/guia/pose.png)

Es un QTE de coordinación y velocidad. La secuencia de flechas se mantiene visible mientras el jugador la reproduce de izquierda a derecha. Las direcciones pueden repetirse. Una entrada incorrecta reinicia el progreso de la secuencia, sin reiniciar el temporizador.

| Dificultad | Flechas | Tiempo |
| :--- | ---: | :---: |
| Fácil | 5 | 5 s |
| Media | 6 | 4 s |
| Difícil | 8 | 4 s |

Completar toda la secuencia dentro del tiempo produce un Perfecto. Agotar el tiempo produce un Fallo. No existe resultado Bien, por lo que este ataque recompensa la ejecución completa y añade un riesgo distinto al de los otros dos QTE.

### 4.7 Aura Carcassoneal

<img src="assets/combat/icons/icon_aura.png" alt="Icono de Aura Carcassoneal" width="90">

![QTE de Aura Carcassoneal](assets/guia/aura.png)

Es un QTE de observación y asociación. Se presenta un mosaico de la Plaza del Mewing compuesto por doce piezas, parcialmente completado. Los huecos se identifican con números y las piezas ofrecidas con letras.

El jugador pulsa el número del hueco y después la letra de la pieza que desea colocar. Puede corregir las asociaciones antes de pulsar Enter o antes de que termine el tiempo. El orden de las piezas ofrecidas varía entre partidas.

| Dificultad | Huecos | Tiempo |
| :--- | ---: | :---: |
| Fácil | 3 | 15 s |
| Media | 4 | 15 s |
| Difícil | 6 | 15 s |

Resolver correctamente todos los huecos produce un Perfecto; acertar al menos la mitad produce un Bien; por debajo de la mitad se considera Fallo.

### 4.8 Marcas y combos elementales

Un Perfecto aplica una marca del elemento de la carta sobre el enemigo. La marca permite que el siguiente ataque ofensivo perfecto del mismo elemento active un combo. Al activarse, la marca se consume.

| Elemento | Efecto del combo |
| :--- | :--- |
| <img src="assets/combat/icons/icon_fire.png" alt="" width="32"> **Fuego** | Multiplica por 1,75 el daño del segundo ataque perfecto, después del impulso de Gashapon y antes del favor. |
| <img src="assets/combat/icons/icon_ice.png" alt="" width="32"> **Hielo** | Congela al enemigo y cancela su próxima acción, incluso si es una habilidad especial. |
| <img src="assets/combat/icons/icon_venom.png" alt="" width="32"> **Veneno** | Inflige 7 de daño adicional al activarse y otros 7 al comienzo del siguiente turno de Paquito, si el combate continúa. |

Un Perfecto de otro elemento sustituye la marca. Un Bien, un Fallo o el uso de Improvisación protectora la elimina. Romperritmo también puede eliminarla. El efecto de veneno pendiente es independiente de la marca.

### 4.9 Improvisación protectora

<img src="assets/combat/icons/icon_defensa.png" alt="Icono de Improvisación protectora" width="90">

![QTE de Improvisación protectora](assets/guia/proteccion.png)

Es una acción defensiva especial, independiente de las tres familias ofensivas. Se carga con dos Perfectos ofensivos consecutivos; un Bien o un Fallo interrumpe la racha, pero no elimina una carga ya conseguida.

Solo puede utilizarse durante el turno de Paquito cuando la intención anunciada es un ataque con daño y no hay un bloqueo anterior activo. Utilizarla consume la carga, el turno y la marca elemental del enemigo, sin renovar ninguna carta ofensiva.

El jugador dispone de cinco segundos para identificar, mediante un clic, la opción que no pertenece al conjunto de cuatro cartas. Si acierta, bloquea por completo el siguiente ataque enemigo que inflija daño tras las reducciones aplicables. Si falla, no obtiene protección. Un ataque enemigo sin daño no consume el bloqueo activo.

### 4.10 Resolución del daño

**Ataque de Paquito:** daño base → calidad del QTE → impulso de Gashapon (+2 si causa daño) → combo de fuego (×1,75, redondeado) → favor (+1 si corresponde y hay daño).

El veneno se aplica como daño adicional independiente, sin multiplicadores de fuego, favor ni Gashapon. El Aura nunca baja de cero.

Ejemplo de un Perfecto de fuego con daño base 16, impulso disponible y favor máximo: (16 + 2) × 1,75 = 31,5, redondeado a 32; con el favor, 33 de daño directo.

**Ataque enemigo:** daño base → calidad → favor → reducción de Gashapon (hasta 2) → bloqueo completo si está activo → bonificación de Aura arrolladora (+10 si queda daño positivo).

El registro de combate muestra las aportaciones de los distintos modificadores y el daño aplicado.

### 4.11 Ataques enemigos

Cada rival dispone de tres variantes de ataque base, generadas al iniciar el combate. Se mantienen durante ese enfrentamiento y se elige aleatoriamente una de ellas cuando corresponde un ataque normal. No aplican marcas elementales.

Los enemigos no ejecutan físicamente un QTE: el resultado se sortea según la dificultad del ataque y el rival. Los valores finales son:

| Rival | Dificultad | Fallo | Bien | Perfecto |
| :--- | :--- | ---: | ---: | ---: |
| Anne Siedad | Fácil | 10 % | 30 % | 60 % |
| Anne Siedad | Media | 20 % | 35 % | 45 % |
| Anne Siedad | Difícil | 30 % | 35 % | 35 % |
| Triss Teza | Fácil | 5 % | 30 % | 65 % |
| Triss Teza | Media | 10 % | 35 % | 55 % |
| Triss Teza | Difícil | 20 % | 35 % | 45 % |
| Adri Nalina | Fácil | 5 % | 20 % | 75 % |
| Adri Nalina | Media | 10 % | 25 % | 65 % |
| Adri Nalina | Difícil | 15 % | 30 % | 55 % |

La calidad Perfecto aplica todo el daño base; Bien, la mitad redondeada; Fallo, cero. El aumento progresivo de la resistencia y de la probabilidad de acierto de los rivales es parte del balance final.

### 4.12 Intenciones y habilidades especiales

La intención enemiga se anuncia antes de elegir una acción. Cuando se trata de un ataque normal, indica la variante y el daño máximo potencial, incluyendo el favor y, si está preparada, Aura arrolladora. La calidad real se determina cuando actúa el enemigo.

Cada tres acciones enemigas se abre la posibilidad de ejecutar una habilidad especial. Anne y Adri anuncian su especial en ese momento; Triss solo lo hace si existe una marca al preparar la intención y se supera un sorteo del 50 %. Una habilidad especial no utiliza calidades de QTE y puede ser cancelada por congelación.

| Rival | Habilidad | Efecto |
| :--- | :--- | :--- |
| Anne Siedad | Sobrepensar | Aumenta un nivel la dificultad de una carta mejorable durante el siguiente turno del jugador, sin aumentar su daño. Prioriza las cartas cuyo elemento coincide con la marca activa. Si no existen cartas mejorables, no aplica el efecto. |
| Triss Teza | Romperritmo | Elimina la marca elemental presente cuando se ejecuta la habilidad. |
| Adri Nalina | Aura arrolladora | Prepara +10 de daño para el próximo ataque enemigo efectivo. Si el ataque falla o queda completamente bloqueado, conserva la bonificación. |

Por ejemplo, Sobrepensar puede convertir una carta de Pose imposible de dificultad media y 14 de daño en una carta difícil que sigue causando 14 de daño base. Así se dificulta el combo sin aumentar su recompensa.

### 4.13 Gashapon

![Ventana de oportunidad de Gashapon](assets/guia/gashapon.png)

Es una mecánica secundaria que ofrece pequeñas ventajas durante el combate. El slot bajo el Aura de Paquito muestra un ciclo de los posibles potenciadores. Cada intervalo de dos o tres turnos del jugador se sortea una oportunidad.

En la ventana de activación, el jugador dispone de dos segundos para pulsar la tecla indicada (A, S, D o F). Si acierta recibe el premio; si se agota el tiempo, pierde la oportunidad sin consumir su acción de combate.

| Premio | Efecto |
| :--- | :--- |
| <img src="assets/gashapon/icon_recuperacion.png" alt="" width="32"> Recuperación | Recupera hasta 2 puntos de Aura, sin superar el máximo. |
| <img src="assets/gashapon/icon_impulso.png" alt="" width="32"> Impulso | Añade 2 al siguiente ataque ofensivo de Paquito si causa daño. Se consume al resolver ese ataque, incluso si falla. |
| <img src="assets/gashapon/icon_proteccion.png" alt="" width="32"> Protección | Reduce hasta 2 puntos de daño del siguiente ataque enemigo; se consume al resolverlo. |

El premio de protección de Gashapon es independiente de Improvisación protectora. Las bonificaciones pendientes se indican visualmente; el ciclo y los mensajes de resultado no solicitan entradas simultáneas con los QTE de ataque.

## 5. Mundo del juego

### 5.1 Personajes

| Paquito | Anne Siedad | Triss Teza | Adri Nalina |
| :---: | :---: | :---: | :---: |
| <img src="assets/combat/characters/paquito_portrait.png" alt="Paquito" width="130"> | <img src="assets/combat/characters/anne_portrait.png" alt="Anne Siedad" width="130"> | <img src="assets/combat/characters/tristeza_portrait.png" alt="Triss Teza" width="130"> | <img src="assets/combat/characters/boss_portrait.png" alt="Adri Nalina" width="130"> |
| Protagonista | Primer rival | Segundo rival | Jefe final |
| 100 Aura | 100 Aura | 115 Aura | 130 Aura |

**Paquito:** nuestro Quijote sin Sancho Panza, armado con sus principios y los movimientos que ha aprendido para combatir el sinsentido de las Batallas de Aura.

**Anne Siedad:** primera rival, caracterizada por la ansiedad y la inquietud. Su habilidad Sobrepensar dificulta las acciones del jugador.

**Triss Teza:** segunda rival. Su mecánica Romperritmo está centrada en interrumpir la preparación de combos elementales.

**Adri Nalina:** líder y jefe final de la Plaza del Mewing. Su Aura arrolladora y su mayor resistencia elevan la presión del enfrentamiento final.

### 5.2 Obstáculos

Los principales obstáculos son los tres rivales y sus respectivas habilidades. El jugador debe superar tanto la dificultad de los QTE como las decisiones tácticas que plantea cada enemigo. Las barreras del minimapa delimitan el acceso a los combates todavía no desbloqueados.

### 5.3 Niveles

El minimapa permite desplazarse hasta los rivales. Al comenzar solo se puede acceder al primer enfrentamiento; las victorias desbloquean los accesos posteriores. Cada combate dispone de un balance de Aura, probabilidades de acierto y habilidad especial propios.

**Anne Siedad → Triss Teza → Adri Nalina.**

El botón Reiniciar permite volver a empezar el enfrentamiento actual, manteniendo el nivel y progreso del mapa. Una derrota, en cambio, reinicia el recorrido al regresar desde el panel de resultado.

## 6. Interfaz

### 6.1 Cámara y escenas

El combate utiliza una cámara lateral fija. Los QTE se ejecutan como escenas independientes lanzadas desde la escena de combate. Mientras se ejecuta un QTE, el combate permanece pausado; al finalizar, se reanuda y recibe el resultado para resolver la acción. El Gashapon utiliza una ventana superpuesta dentro del propio combate.

### 6.2 HUD

![HUD final del combate](assets/guia/combate.png)

El HUD mantiene una distribución estable durante todos los enfrentamientos:

- Parte superior izquierda: retrato de Paquito, Aura actual y máxima, estado de protección y panel de Gashapon.
- Parte superior central: medidor de Favor del Público.
- Parte superior derecha: retrato y Aura del enemigo, marca elemental y veneno pendiente cuando corresponda.
- Zona derecha: panel de Intención enemiga, con información sobre la próxima acción y su daño máximo potencial.
- Zona central: personajes y escenario de la Plaza del Mewing, con feedback de sus acciones.
- Zona inferior: registro de las últimas acciones, desglose de daño, tres cartas ofensivas, carta de Improvisación protectora y botón Reiniciar.

Los iconos, colores y textos diferencian familias, elementos, dificultades, calidad y efectos. La interfaz también indica el turno actual y el estado de carga de la protección.

### 6.3 Menús y resultados

El menú principal permite iniciar una partida y acceder al minimapa. Durante el combate las acciones se seleccionan directamente sobre las cartas. Al terminar el enfrentamiento aparece un panel de victoria o derrota; el jefe final presenta un cierre específico de partida.

La web muestra el videojuego al entrar y ofrece un acceso directo a «Cómo jugar». El manual explica los controles y las mecánicas mediante capturas, iconos y apartados navegables.

## 7. Experiencia de juego

Una partida combina ejecución y planificación. El jugador puede elegir una acción sencilla para asegurar daño, intentar una más difícil para obtener mayor recompensa, conservar una carta para un combo futuro o sacrificar su turno para defenderse.

Por ejemplo, si Paquito marca al enemigo con un Perfecto de hielo y el rival anuncia un ataque peligroso, puede elegir otra carta de hielo y tratar de obtener un segundo Perfecto para cancelar su acción. Alternativamente, si dispone de una protección cargada, puede asumir el coste de perder su turno a cambio de intentar evitar el daño.

El juego permite repetir una familia de ataque, pero la renovación de su elemento, los efectos de los combos y las habilidades enemigas incentivan alternar entre opciones. Las diferencias entre los tres QTE permiten que el jugador desarrolle preferencias y mejore sus capacidades durante el recorrido.

El balance final incrementa la resistencia de los enemigos y sus probabilidades de acierto, a la vez que recompensa la estrategia elemental mediante los combos de fuego y veneno. La dificultad se establece por la variante ofensiva y por el enfrentamiento, no mediante un selector global de dificultad.

## 8. Dinámicas

### 8.1 Favor del Público

El Favor del Público representa la reacción del público al desempeño de ambos combatientes. Su medidor comienza en 0 y se mueve entre −2 y +2.

| Calidad | Paquito actúa | Enemigo actúa |
| :--- | :---: | :---: |
| Perfecto | +1 | −1 |
| Bien | Sin cambio | Sin cambio |
| Fallo | −1 | +1 |

Al alcanzar +2, Paquito obtiene +1 de daño directo en los ataques efectivos. Al alcanzar −2, el enemigo obtiene esa misma ventaja. Los valores intermedios no aportan daño extra y el medidor no puede superar sus extremos.

El daño se calcula con el favor vigente antes de actualizarlo por el resultado de esa acción. El bonus de favor se añade después del combo de fuego, por lo que no se multiplica. No modifica el daño independiente del veneno ni la recuperación de Gashapon. Las acciones especiales y los QTE de protección y Gashapon no alteran directamente el favor.

### 8.2 Feedback durante el juego

La intención anunciada permite prever la amenaza, asi como los mensajes de resultado, los indicadores de estados, el desglose de daño y las animaciones ayudan a entender lo ocurrido.

El Gashapon introduce oportunidades breves de reacción y luego las pantallas de final de combate separan claramente el resultado de la navegación entre enfrentamientos.

## 9. Estética y contenido

### 9.1 Dirección artística

El juego combina personajes y escenarios de pixel art antiguo en el minimapa y pixel art fino y moderno con una interfaz de marcos ilustrados, cartelas y acabados de papel durante el combate. La identidad visual utiliza tonos oscuros y dorados en la presentación, con colores diferenciados para los elementos y los resultados de combate.

Los retratos identifican a cada personaje; las animaciones de reposo, ataque y derrota aportan expresividad. Los iconos de familia y elemento facilitan la identificación rápida de las acciones. Los QTE tienen una presentación propia para facilitar la concentración en la mecánica activa.

### 9.2 Sonido

El juego cuenta con acompañamiento musical y efectos sonoros en la navegación, los combates y los QTE. Cada enfrentamiento utiliza su propia música. El volumen de la música de combate se reduce durante los QTE y se recupera al reanudarlo. Al finalizar o reiniciar el combate se detiene y libera la instancia correspondiente para evitar reproducciones superpuestas.

### 9.3 Herramientas y recursos

El proyecto se desarrolla en JavaScript mediante Phaser y se publica en GitHub Pages con una web en HTML y CSS. Durante el desarrollo se han utilizado recursos de pixel art y de estilo ilustrado generados con asistencia de IA.

## 10. Referencias

- **Mario & Luigi:** combate por turnos y ejecución de acciones mediante QTE.
- **Angry Birds Epic:** progresión a través de combates y enfrentamientos sucesivos.
- **Final Fantasy**, especialmente **Crisis Core:** selección de acciones y sistemas de bonificaciones aleatorias que complementan la estrategia principal.

---

**[Jugar a Proyecto AURA](https://javimuno.github.io/PVLI-26-27/)**

The Lasts of Class · UCM · PVLI 2026–2027

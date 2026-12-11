# Arquitectura de Proyecto AURA

**The Lasts of Class · Grupo 01 · PVLI 2026–2027**

El proyecto está desarrollado en JavaScript con Phaser. La web (`index.html` y `estilo.css`) contiene el juego, la descripción, las instrucciones y los créditos. El juego se inicia en `src/game.js`, donde se registran las escenas, se configura el canvas y se activan las físicas Arcade para los objetos que las necesitan.

## 1. Organización del proyecto

```text
src/
├── game.js
├── combat/
│   ├── Combat.js
│   ├── damage.js
│   ├── variants.js
│   ├── quality.js
│   ├── favorPublico.js
│   └── gashapon.js
├── scenes/
│   ├── mainmenu.js
│   ├── miniMap.js
│   ├── CombatScene.js
│   ├── CombatVisual.js
│   ├── CombatDebug.js
│   ├── barqte.js
│   ├── copyqte.js
│   ├── AuraCarcassonealQTE.js
│   └── discordantQTE.js
├── MiniMapClasses/
│   ├── playerMap.js
│   └── levelPad.js
└── quicktimeevents/
    └── discordantCards.js
```


## 2. Diagrama de arquitectura

```mermaid
flowchart TD
    Web["index.html / estilo.css"] --> Game["game.js · Phaser"]
    Game --> Menu["MainMenu"]
    Menu --> Map["MiniMap"]
    Map --> Player["PlayerMap"]
    Map --> Pad["LevelPad"]
    Pad --> Scene["CombatScene"]
    Scene --> Logic["Combat"]
    Scene --> Visual["CombatVisual"]
    Scene --> Debug["CombatDebug · pruebas"]
    Logic --> Damage["damage.js"]
    Logic --> Variants["variants.js"]
    Logic --> Quality["quality.js"]
    Logic --> Favor["favorPublico.js"]
    Logic --> Gacha["gashapon.js"]
    Scene --> Bar["BarQTE"]
    Scene --> Copy["CopyQTE"]
    Scene --> Puzzle["AuraCarcassonealQTE"]
    Scene --> Discord["DiscordantQte"]
    Discord --> Cards["QTECards"]
    Bar -. calidad .-> Scene
    Copy -. calidad .-> Scene
    Puzzle -. calidad .-> Scene
    Discord -. acierto .-> Scene
    Scene -. victoria intermedia o derrota .-> Map
    Scene -. victoria final .-> Menu
```

Las flechas continuas representan el arranque, la navegación o el uso de componentes; las discontinuas indican el retorno de resultados o transiciones de salida. Los QTE son escenas de Phaser independientes; el combate se pausa mientras están activos y se reanuda al recibir el resultado.

El esquema original de planificación se conserva en [Arquitectura.pdf](Arquitectura.pdf). El diagrama de este documento refleja la organización del código de la versión final.

## 3. Escenas y recorrido del jugador

| Componente | Responsabilidad |
| --- | --- |
| `MainMenu` | Carga de recursos comunes, preparación de animaciones del mapa e inicio de la partida. |
| `MiniMap` | Muestra la plaza, coloca al jugador y a los enemigos, y limita la zona accesible según el progreso. |
| `PlayerMap` | Movimiento con las flechas, animación de desplazamiento y sonido de pasos. |
| `LevelPad` | Acceso al combate al entrar en contacto con un rival; transmite el nivel y el progreso. |
| `CombatScene` | Coordina entradas, turnos, QTE, sonidos, animaciones, Gashapon y transiciones entre escenas. |
| `CombatVisual` | Construye y actualiza la interfaz, cartas, barras, intención, estados y panel de resultado; anima personajes. |
| `CombatDebug` | Herramienta de pruebas accesible mediante `?debug=1` en la URL; permite controlar resultados y determinados estados sin modificar las reglas normales de la partida. |

![Minimapa final](assets/guia/mapa.png)

Al entrar en el combate se proporcionan los datos `progress` y `nivel`. El nivel determina el rival, su Aura máxima y su música. Cada enfrentamiento crea una instancia nueva de `Combat`. Una victoria intermedia actualiza el progreso y devuelve al jugador al mapa; una derrota devuelve al mapa con progreso cero. La victoria final lleva de nuevo al menú principal mediante el panel de resultado. El botón Reiniciar crea de nuevo el mismo enfrentamiento conservando el nivel y el progreso.

## 4. Separación de la lógica y la representación

`Combat.js` mantiene los datos y las reglas del enfrentamiento: Aura, turno, resultado, cartas, intenciones, marcas elementales, protección, favor del público y bonificaciones. No necesita dibujar la interfaz de Phaser para calcular el resultado de una acción.

| Módulo auxiliar | Función |
| --- | --- |
| `damage.js` | Calcula el daño base efectivo en función de la calidad obtenida. |
| `variants.js` | Genera dificultades, daños y elementos; renueva la carta usada evitando repetir su elemento anterior. |
| `quality.js` | Sortea la calidad de los ataques enemigos según el rival y la dificultad. |
| `favorPublico.js` | Actualiza y limita el favor al intervalo de -2 a +2. |
| `gashapon.js` | Sortea el premio y el intervalo entre oportunidades. |

`CombatScene` comunica las decisiones del jugador a la lógica y consulta su resultado. `CombatVisual` lee los datos de la escena y de su instancia de combate para representarlos. El campo `ultimaAccion` conserva la información necesaria para mostrar el resultado y el desglose del daño. Esta separación permite probar o modificar el balance sin tener que reconstruir la interfaz.

![Interfaz de combate final](assets/guia/combate.png)

## 5. Integración de los QTE

Cada familia ofensiva tiene su propia escena. Al elegir una carta, `CombatScene` lanza la escena correspondiente con su dificultad y una función `finalizar`. La escena de combate se pausa, la música baja de volumen y el QTE gestiona su propio temporizador y entradas. Al terminar, devuelve el resultado mediante la función recibida; la escena de combate se reanuda, resuelve la acción y continúa el turno.

| Escena | Entrada | Resultado devuelto |
| --- | --- | --- |
| `BarQTE` (`barQTE`) | Dificultad; Espacio durante el minijuego | `perfecto`, `bien` o `fallo` |
| `CopyQTE` (`copyQTE`) | Dificultad; flechas | `perfecto` o `fallo` |
| `AuraCarcassonealQTE` (`auraCarcassonealQTE`) | Dificultad; números, letras y Enter | `perfecto`, `bien` o `fallo` |
| `DiscordantQte` (`discord`) | Clic en una de las cuatro cartas | `true` o `false` |

`QTECards` es el componente utilizado por el QTE defensivo para representar las opciones seleccionables. El Gashapon, en cambio, se gestiona dentro de `CombatScene` como una ventana temporal: no necesita una escena independiente.

```mermaid
sequenceDiagram
    participant J as Jugador
    participant S as CombatScene
    participant Q as Escena QTE
    participant C as Combat
    participant V as CombatVisual
    J->>S: Seleccionar carta
    S->>Q: launch(dificultad, finalizar)
    Note over S,Q: Se pausa el combate
    J->>Q: Entradas del minijuego
    Q-->>S: finalizar(calidad)
    Note over S: Reanudar combate
    S->>C: usarAtaqueJugador(indice, calidad)
    C-->>S: Estado y ultimaAccion
    S->>V: Actualizar interfaz y feedback
    opt El combate continúa
        S->>C: ejecutarIntencionEnemiga()
        C-->>S: Nuevo estado y turno
        S->>V: Actualizar interfaz
    end
```

## 6. Gestión de recursos

Los recursos compartidos se precargan desde el menú principal. Los recursos específicos del combate y las piezas de Aura Carcassoneal se cargan desde sus escenas correspondientes. Phaser gestiona texturas, entradas, temporizadores, sonido y tweens.

Al cerrar o reiniciar `CombatScene`, el evento `shutdown` elimina la escucha de teclado del Gashapon y destruye las instancias de sonido del combate. Las físicas permanecen activas, pero la visualización de sus cuerpos de colisión se desactiva en la configuración final.

Para conocer los recursos gráficos y sonoros, consultar [assets.md](assets.md). Las reglas de diseño, los valores de balance y los controles se detallan en el [README y GDD](README.md).

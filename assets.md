# Dirección artística y recursos de Proyecto AURA

**The Lasts of Class · Grupo 01 · PVLI 2026–2027**


![Combate e interfaz](assets/guia/combate.png)

La web utiliza una paleta azul oscuro y dorado, coherente con la identidad visual del proyecto. El manual incorpora capturas reales para explicar el juego sin depender de un texto exclusivamente descriptivo.

## 1. Recursos gráficos

Las rutas se refieren a los archivos del repositorio. Los recursos generados con IA se declaran como tales; no se atribuyen a artistas externos ficticios.

| Recurso o grupo | Ubicación | Uso y procedencia |
| --- | --- | --- |
| Personajes del combate | `assets/combat/characters/` | Sprites y retratos de Paquito, Anne Siedad, Triss Teza y Adri Nalina. Recursos generados con asistencia de IA para el proyecto y adaptados por el equipo (ChatGPT/OpenAI). |
| Fondo de combate | `assets/combat/backgrounds/plaza_mewing.png` | Escenario de los duelos; recurso generado con asistencia de IA para el proyecto (ChatGPT/OpenAI). |
| Iconos de habilidades y elementos | `assets/combat/icons/` | Identificación de las familias ofensivas, defensa, elementos y bonificaciones; recursos generados con asistencia de IA y adaptados por el equipo. |
| Marcos y paneles | `assets/combat/ui/` | Cartas, HUD, intención, favor, registro y botones; recursos ilustrados generados con asistencia de IA y adaptados al tamaño de la interfaz. |
| Recursos Gashapon | `assets/gashapon/` | Paneles, iconos de premio y bocadillos de resultado; recursos generados con asistencia de IA y adaptados para el proyecto. |
| Piezas del mosaico | `assets/carcassoneal/pieza_01.png` a `pieza_12.png` | Ilustraciones del puzle hexagonal. recurso generado con asistencia de IA para el proyecto (ChatGPT/OpenAI) |
| Minimapa y sprites de navegación | `assets/MiniMap.jpg`, `MinimapCharacter.png`, `enemiesMap.png`, `fence.png`, `levelpadColor.png`, `gris.png` | Escenario, personajes, accesos y elementos de navegación. **Cristopher Jeremy Villacis Galindo** |
| Menú principal | `assets/plaza-mewing.png`, `startButton.png` | Fondo y botón de inicio. recurso generado con asistencia de IA para el proyecto (ChatGPT/OpenAI) |
| Interfaz de QTE | `assets/score-bar.png`, `dark-blue.png`, `light-blue.png`, `yellow.png`, `green.png`, `flecha.png`, `flechas.png`, `espacio.png`, `discordCard.png`, `timeBar.png` | Barras, indicadores, flechas, cartas y ayudas de control. recurso generado con asistencia de IA para el proyecto (ChatGPT/OpenAI) |


### Personajes

| Paquito | Anne Siedad | Triss Teza | Adri Nalina |
| --- | --- | --- | --- |
| <img src="assets/combat/characters/paquito_portrait.png" width="110" alt="Paquito"> | <img src="assets/combat/characters/anne_portrait.png" width="110" alt="Anne Siedad"> | <img src="assets/combat/characters/tristeza_portrait.png" width="110" alt="Triss Teza"> | <img src="assets/combat/characters/boss_portrait.png" width="110" alt="Adri Nalina"> |

## 2. Dirección sonora y recursos de audio

La música diferencia la navegación por la plaza y los tres enfrentamientos. Los efectos de sonido refuerzan la selección de acciones, el paso del tiempo, los aciertos y errores y los impactos de combate. Durante los QTE ofensivos se reduce el volumen de la música de combate, para que las señales sonoras del minijuego sean más perceptibles.

Todos los archivos siguientes se encuentran en `assets/Sonidos/`. La columna de procedencia debe completarse con el autor original y, para los recursos externos, el enlace a la fuente y la licencia correspondiente. Si son de elaboración propia o generados con IA, debe indicarse explícitamente.

| Archivo | Uso | Procedencia / autor |
| --- | --- | --- |
| `MusicBit.mp3` | Música del minimapa | Por confirmar |
| `AnneMusic.mp3` | Música de Anne Siedad | Por confirmar |
| `sadMusic.mp3` | Música de Triss Teza | Por confirmar |
| `Phonksito.mp3` | Música de Adri Nalina | Por confirmar |
| `steps.mp3` | Pasos en el minimapa | Por confirmar |
| `Bell.mp3` | Acceso al combate | Por confirmar |
| `CardsSound.mp3` | Selección de acciones | Por confirmar |
| `ClockTimer.mp3` | Temporizador de QTE | Por confirmar |
| `EndQte.mp3` | Finalización de QTE | Por confirmar |
| `GachaSound.mp3` | Premio de Gashapon | Por confirmar |
| `GachaMal.mp3` | Gashapon sin premio | Por confirmar |
| `BubbleGacha.mp3` | Aparición de Gashapon | Por confirmar |
| `EvilSound.mp3` | Feedback de error | Por confirmar |
| `Tick.mp3` | Feedback de entrada de QTE | Por confirmar |
| `Golpe.mp3` | Impacto de combate | Por confirmar |

Los archivos `.reapeaks` de `assets/Sonidos/peaks/` son archivos auxiliares de edición de audio, no pistas reproducidas por el juego.

## 3. Otros recursos y herramientas

- `assets/opcionesDiscord.txt`: datos de palabras utilizados en el QTE defensivo. Contenido integrado en el proyecto; confirmar autoría con el responsable si procede.
- `lib/phaser.js`: biblioteca Phaser utilizada como motor de juego; proyecto de código abierto bajo licencia MIT. [Repositorio de Phaser y licencia](https://github.com/phaserjs/phaser).
- Tipografía de la interfaz y web: Arial, utilizada a través de las fuentes disponibles en el sistema del usuario.

## 4. Créditos

El diseño y la integración del proyecto corresponden a The Lasts of Class: Izan Vázquez Sánchez, Cristopher Jeremy Villacis Galindo y Javier Muñoz García. 

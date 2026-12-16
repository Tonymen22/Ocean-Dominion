# Arquitectura

## Flujo de una sesión

React monta la vista de navegación al salir del puerto. La entrada de teclado se normaliza como una orden de potencia y timón. Cada paso del reloj consume esa orden y actualiza la sesión y sus entidades identificables. Three.js recibe su posición y rumbo. El HUD toma una instantánea unas ocho veces por segundo para evitar renderizar componentes en cada paso.

| Módulo | Responsabilidad |
| --- | --- |
| src/game/world.ts | Catálogo del destructor, definición del escenario, entidad, órdenes, dinámica y restricciones de navegación. |
| src/game/loop.ts | Acumulador con paso fijo de 1/60 s y límite de recuperación de 0,2 s por fotograma. |
| src/view/model.ts | Casco loftado por cuadernas, cubierta, superestructura, mástiles y accesorios. |
| src/view/ocean.ts | Malla de agua animada mediante shaders, terreno por anillos y vegetación instanciada. |
| src/view/camera.ts | Azimut, distancia ortográfica y modo de vista. |
| src/view/scene.ts | Escena, proyección, iluminación, seguimiento, perfiles gráficos y reciclaje de estelas. |
| src/ui/store.ts | Flujo de puerto, navegación y pausa con Zustand. Persistencia local de preferencias. |
| src/ui/Sailing.tsx | Ciclo de vida de la sesión, adaptación de eventos, bucle de animación, instrumentos y minimapa. |
| src/main.tsx | Puerto, paneles de configuración y controles, carga diferida de navegación. |

## Simulación y presentación

La simulación opera en el plano XZ. El norte corresponde a −Z. Las órdenes y el estado se representan mediante números serializables. El reloj avanza la simulación con pasos constantes, independientemente del número de dibujos por segundo. Las pausas descartan el tiempo pendiente. El seguimiento de cámara, el oleaje y el balanceo son visuales.

La colisión usa círculos solapados a lo largo del casco. La prueba consulta la misma función de radio costero que el terreno y el minimapa. Si la nueva pose invade la playa o el perímetro, se conserva la última pose válida y se detiene el barco. Este contacto es una aproximación cinemática sin deformación, rebote ni daño.

La simulación puede ejecutarse sin DOM, React o WebGL. Un servidor autoritativo futuro podría consumir las mismas órdenes y devolver instantáneas. La sesión conserva una colección de buques y una referencia a la entidad del jugador. El catálogo concentra los atributos que se podrán ampliar con más embarcaciones.

## Recursos y ciclo de vida

El motor reutiliza materiales, un conjunto acotado de partículas y una malla instanciada para árboles. El tamaño del dibujo se adapta mediante ResizeObserver. Al reiniciar o regresar al puerto se cancela requestAnimationFrame, se retiran eventos y suscripciones, se liberan geometrías, materiales, sombras y el contexto WebGL. El módulo 3D se descarga al iniciar la primera sesión.

Los perfiles mantienen idénticos el terreno y el modelo del buque. Baja limita la resolución a 1× y desactiva las sombras. Media permite hasta 1,5× y un mapa de sombras de 512 px. Alta permite hasta 2× y 1024 px. Los reflejos aproximan la iluminación sobre la normal del oleaje mediante un shader local.

## Simulación de combate 0.2

`createSession` en `src/game/battle.ts` construye una flota con identificadores únicos, modelo, clase, facción y controlador. El paso fijo recibe la orden del jugador, el punto de mira en coordenadas del mundo y la intención de disparar. En navegación libre solo ejecuta el movimiento. En batalla procesa sensores, movimiento, torretas, proyectiles, impactos y resolución. El reloj del resultado registra el instante de destrucción y la presentación espera al fin del hundimiento.

`src/game/contacts.ts` concentra visión, costa, cápsulas de casco y el piloto. Este recibe únicamente el contacto admitido por los sensores. `src/game/weapons.ts` contiene los valores ficticios y crea el estado de recarga y munición de cada entidad. Los proyectiles guardan su identificador de propietario, posición, rumbo y recorrido restante. Desplazamiento y colisiones se evalúan en cada paso de 1/60 s. Las estadísticas pertenecen a la sesión.

## Representación y entrada

SeaScene mantiene un modelo por identificador y comparte geometrías y materiales entre copias. Los pivotes de proa y popa reciben los ángulos calculados por la simulación. El raycaster usa la cámara ortográfica actual para convertir la posición del cursor en un punto sobre el plano del mar. La orientación de pantalla no modifica los controles del buque.

`src/view/combat.ts` dibuja los proyectiles, estelas, humo, fuego e impactos en un búfer instanciado de capacidad fija. El perfil gráfico cambia la densidad de los efectos. Un contexto Web Audio sintetiza los sonidos después de la primera interacción. Al desmontar la sesión se cierra el audio, se retiran eventos y se liberan los recursos gráficos. `src/ui/BattleHUD.tsx` presenta las lecturas de combate y el resultado con las estadísticas de esa sesión.

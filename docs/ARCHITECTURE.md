# Arquitectura

## Flujo de una sesión

React monta la vista de navegación al salir del puerto. La entrada de teclado se normaliza como una orden de potencia y timón. Cada paso del reloj consume esa orden y actualiza una entidad identificable. Three.js recibe su posición y rumbo. El HUD toma una instantánea unas ocho veces por segundo para evitar renderizar componentes en cada paso.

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

La simulación puede ejecutarse sin DOM, React o WebGL. Un servidor autoritativo futuro podría consumir las mismas órdenes y devolver instantáneas. La ampliación a varias entidades requerirá una colección de estados, selección de entidad local e interpolación de instantáneas. El catálogo concentra los atributos que se podrán ampliar con más embarcaciones.

## Recursos y ciclo de vida

El motor reutiliza materiales, un conjunto acotado de partículas y una malla instanciada para árboles. El tamaño del dibujo se adapta mediante ResizeObserver. Al reiniciar o regresar al puerto se cancela requestAnimationFrame, se retiran eventos y suscripciones, se liberan geometrías, materiales, sombras y el contexto WebGL. El módulo 3D se descarga al iniciar la primera sesión.

Los perfiles mantienen idénticos el terreno y el modelo del buque. Baja limita la resolución a 1× y desactiva las sombras. Media permite hasta 1,5× y un mapa de sombras de 512 px. Alta permite hasta 2× y 1024 px. Los reflejos aproximan la iluminación sobre la normal del oleaje mediante un shader local.

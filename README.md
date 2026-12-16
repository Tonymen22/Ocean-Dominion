# Ocean Dominion

[Jugar a Ocean Dominion en el navegador](https://tonymen22.github.io/Ocean-Dominion/)

Ocean Dominion 0.2.0 ofrece dos modos desde el puerto. **Iniciar navegación** permite explorar el escenario con el D-17 Águila. **Batalla de prueba** enfrenta al jugador a otro destructor de clase Albatros controlado por IA. Hundir el buque enemigo da la victoria.

![Batalla de prueba con un contacto identificado](docs/capturas/batalla.jpg)

## Instalación y ejecución

Requisitos: Node.js 22.12 o posterior, npm y un navegador de escritorio con WebGL 2. Para jugar se utilizan teclado y rueda del ratón. Ejecuta estos comandos en la carpeta que contiene `package.json`.

```sh
npm install
npm run dev
```

Abre la dirección local que imprime Vite, normalmente `http://localhost:3000`. La instalación descarga las dependencias. Durante una partida, el juego carga todos sus recursos del mismo servidor.

```sh
npm test
npm run build
npx vite preview
```

La compilación comprueba TypeScript en modo estricto y genera el sitio estático en `dist/`. Las rutas relativas permiten desplegar el juego en un subdirectorio. GitHub Pages sirve la compilación de la rama `gh-pages`. La instalación PWA y la caché sin conexión quedan para una fase posterior.

## Controles

| Entrada | Acción |
| --- | --- |
| W / S | Aumentar o reducir potencia. Mantener S permite dar marcha atrás. |
| A / D | Timón a babor o estribor. Al soltar vuelve gradualmente al centro. |
| Q / E | Girar la cámara alrededor de la embarcación. |
| Rueda | Acercar o alejar. |
| C | Alternar vista cenital e inclinada. |
| Ratón | Apuntar al agua o a un contacto. Clic izquierdo para disparar. Mantener para repetir cuando termine la recarga. |
| 1 / 2 | Seleccionar artillería o torpedos. |
| Escape | Pausar, reanudar o cerrar un panel. |

Al soltar W o S se conserva la potencia seleccionada. Para frenar, reduce la potencia y espera a que el buque pierda velocidad. La cámara puede girar sin cambiar el rumbo ni la respuesta del timón. El minimapa mantiene el norte arriba.

Desde la pausa puedes reiniciar la sesión, consultar los controles, ajustar los gráficos y regresar al puerto. Perder el foco pausa la simulación. Las preferencias gráficas se guardan en el navegador cuando hay almacenamiento disponible.

## Batalla de prueba

Las dos torretas apuntan y recargan por separado. El panel inferior muestra sus tiempos de espera. Los cinco torpedos por buque comparten un lanzador con recarga. Cada disparo tiene que recorrer la distancia hasta el objetivo. La costa interrumpe la visión y puede detener un proyectil.

La avería del motor reduce la velocidad disponible. Los daños de puente reducen la maniobra y el alcance de detección. Los impactos en el armamento pueden desactivar una torreta temporalmente. Al agotarse el casco se muestra el hundimiento y después el balance de la batalla. Desde el resultado se puede reiniciar o regresar al puerto.

## Validación

`npm test` incluye las pruebas de navegación y cámara de la fase 0.1 y las de combate, detección, consumo de munición, daños, hundimiento y resultados. `npm run build` comprueba TypeScript y empaqueta los recursos con rutas relativas para GitHub Pages.

[Diseño](docs/GAME_DESIGN.md) · [Arquitectura](docs/ARCHITECTURE.md)

# Ocean Dominion

[Jugar a Ocean Dominion en el navegador](https://tonymen22.github.io/Ocean-Dominion/)

Simulador naval para navegador, fase 0.1. Desde el puerto puedes iniciar una sesión de navegación libre con el **D-17 Águila**, un destructor ficticio de la clase Albatros. Una carta náutica muestra la isla, el buque y el perímetro navegable.

![Puerto de Ocean Dominion](docs/capturas/puerto.jpg)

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
| Escape | Pausar, reanudar o cerrar un panel. |

Al soltar W o S se conserva la potencia seleccionada. Para frenar, reduce la potencia y espera a que el buque pierda velocidad. La cámara puede girar sin cambiar el rumbo ni la respuesta del timón. El minimapa mantiene el norte arriba.

Desde la pausa puedes reiniciar la sesión, consultar los controles, ajustar los gráficos y regresar al puerto. Perder el foco pausa la simulación. Las preferencias gráficas se guardan en el navegador cuando hay almacenamiento disponible.

## Validación

`npm test` verifica la aceleración, la inercia, el frenado, la marcha atrás, los límites de velocidad, el timón, los bordes del mapa, las colisiones con la playa, el reloj y la cámara. También reproduce dos veces una sesión de 108 000 pasos, equivalente a 30 minutos simulados.

![Navegación libre](docs/capturas/navegacion.jpg)

[Decisiones de diseño](docs/GAME_DESIGN.md) · [Arquitectura y recursos](docs/ARCHITECTURE.md)

La comprobación en Chromium incluyó navegar, rotar y ampliar la cámara, volver a la vista inclinada, congelar los instrumentos al pausar, reanudar, reiniciar y regresar al puerto. Se mantuvieron potencia y timón durante 65 segundos continuos en una sesión renderizada. Esta comprobación se realizó con WebGL por software. El rendimiento en una GPU integrada física queda por medir.

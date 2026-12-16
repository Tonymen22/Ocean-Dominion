# Diseño de Ocean Dominion

## Experiencia

El jugador empieza en un puerto ilustrado y elige navegación libre o Batalla de prueba. En ambos modos toma el mando del D-17 Águila. El objetivo de la navegación libre es aprender a maniobrar, navegar alrededor de una isla y reconocer la distancia necesaria para frenar. Se puede explorar durante el tiempo que se desee.

El D-17 Águila combina una proa afinada, una cubierta elevada, dos chimeneas, dos torretas orientables y mástiles arriostrados. La ilustración del puerto evoca la época. El modelo jugable tiene su propia geometría procedural y proporciones estilizadas que mejoran su lectura desde arriba.

## Navegación

El telégrafo del motor conserva la orden de potencia. Una velocidad objetivo y una respuesta limitada por unidad de tiempo producen aceleración progresiva. El timón necesita tiempo para alcanzar su ángulo y recuperar el centro. La velocidad y su signo determinan la velocidad angular. Así, el buque necesita arrancada para girar y responde en sentido opuesto en marcha atrás.

Se muestran nudos y grados de rumbo medidos desde el norte en sentido horario. El mapa tiene 920 unidades por lado. Una línea discontinua marca el perímetro, que también aparece en la carta. Una colisión detiene la embarcación. Se puede invertir la marcha para separarse de la costa. En navegación libre, el casco conserva su integridad.

## Presentación y rendimiento

El puerto usa una paleta de carbón, marfil y latón. Durante la navegación, el centro de la pantalla se reserva para el buque. El HUD agrupa las lecturas de motor y timón a la izquierda y mantiene la carta orientada al norte a la derecha.

Los tres perfiles cambian el límite de densidad de píxeles, las sombras, la intensidad del reflejo especular y el presupuesto de partículas. La selección es manual desde el puerto o la pausa. Las estelas se emiten por distancia recorrida y se disipan con el tiempo.

## Alcance y recursos

La isla, las olas, la vegetación, la silueta de identificación y el destructor se construyeron para este proyecto. La ilustración del puerto se generó para Ocean Dominion. Los iconos proceden de Lucide (ISC) y las fuentes Barlow Condensed e IBM Plex Mono se distribuyen con Fontsource (SIL Open Font License). Las licencias se incluyen en sus paquetes npm.

## Batalla de prueba

El duelo comienza con dos destructores separados y un contacto al alcance de los sensores. Detectar un contacto exige proximidad y una línea de visión despejada sobre el plano del mar. La IA patrulla sin contacto y ajusta su rumbo, potencia y selección de arma cuando ve al jugador. Los dos equipos comparten el catálogo, los controles de maniobra y los tiempos de recarga.

Los valores son de juego. Cada torreta gira hasta alinearse con el cursor y dispara una ronda visible. La artillería dispone de munición ilimitada. Los torpedos siguen su rumbo inicial hasta el contacto o el fin del recorrido. Las salpicaduras señalan los fallos. El HUD identifica al enemigo visible y confirma los impactos.

Cada impacto resta integridad al casco y deteriora un componente siguiendo una secuencia determinista. Los daños reducen gradualmente la movilidad, la detección o la cadencia. Una torreta afectada queda temporalmente bloqueada. El humo y el fuego crecen con los daños. Al perder el casco, el buque escora y se hunde durante cuatro segundos. El balance cuenta proyectiles lanzados (incluidos los torpedos), impactos y puntos de casco perdidos por equipo.

El combate se resuelve en dos dimensiones y usa una IA local de patrulla sencilla. La fase 0.2 se limita al duelo, sin progresión persistente.

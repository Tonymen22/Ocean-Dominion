# Diseño de la fase 0.1

## Experiencia

El jugador empieza en un puerto ilustrado y toma el mando de un único destructor. El objetivo de esta fase es aprender a maniobrar, navegar alrededor de una isla y reconocer la distancia necesaria para frenar. Se puede explorar durante el tiempo que se desee.

El D-17 Águila combina una proa afinada, una cubierta elevada, dos chimeneas, dos torretas decorativas y mástiles arriostrados. La ilustración del puerto evoca la época. El modelo jugable tiene su propia geometría procedural y proporciones estilizadas que mejoran su lectura desde arriba.

## Navegación

El telégrafo del motor conserva la orden de potencia. Una velocidad objetivo y una respuesta limitada por unidad de tiempo producen aceleración progresiva. El timón necesita tiempo para alcanzar su ángulo y recuperar el centro. La velocidad y su signo determinan la velocidad angular. Así, el buque necesita arrancada para girar y responde en sentido opuesto en marcha atrás.

Se muestran nudos y grados de rumbo medidos desde el norte en sentido horario. El mapa tiene 920 unidades por lado. Una línea discontinua marca el perímetro, que también aparece en la carta. Una colisión detiene la embarcación. Se puede invertir la marcha para separarse de la costa. La integridad del casco permanece al 100 % en esta fase.

## Presentación y rendimiento

El puerto usa una paleta de carbón, marfil y latón. Durante la navegación, el centro de la pantalla se reserva para el buque. El HUD agrupa las lecturas de motor y timón a la izquierda y mantiene la carta orientada al norte a la derecha.

Los tres perfiles cambian el límite de densidad de píxeles, las sombras, la intensidad del reflejo especular y el presupuesto de partículas. La selección es manual desde el puerto o la pausa. Las estelas se emiten por distancia recorrida y se disipan con el tiempo.

## Alcance y recursos

La isla, las olas, la vegetación, la silueta de identificación y el destructor se construyeron para este proyecto. La ilustración del puerto se generó para Ocean Dominion. Los iconos proceden de Lucide (ISC) y las fuentes Barlow Condensed e IBM Plex Mono se distribuyen con Fontsource (SIL Open Font License). Las licencias se incluyen en sus paquetes npm.

Las torretas son decorativas. Combate, daños por componentes, IA, economía, submarinos, multijugador y campañas quedan fuera de la fase 0.1. La siguiente fase podrá reutilizar la simulación y el catálogo.

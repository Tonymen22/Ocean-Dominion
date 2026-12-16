import { useEffect, useRef, useState } from "react";
import {
  Anchor,
  Compass,
  HeartPulse,
  Pause,
  RotateCcw,
  Settings2,
  Waves,
  Play,
  Keyboard,
  DoorOpen,
} from "lucide-react";
import { SeaScene } from "../view/scene";
import { createShip, simulate, limit, island, shore } from "../game/world";
import { FixedClock } from "../game/loop";
import { useUI } from "./store";
const coast = Array.from({ length: 72 }, (_, i) => {
  const a = (i * Math.PI) / 36;
  return [island.x + shore(a) * Math.cos(a), island.z + shore(a) * Math.sin(a)]
    .map((v) => 50 + (v * 49) / limit)
    .join(",");
}).join(" ");
export default function Sailing() {
  const host = useRef<HTMLDivElement>(null),
    view = useRef<SeaScene | null>(null),
    state = useUI();
  const [stats, setStats] = useState(() => ({ ...createShip(), fps: 0 })),
    [error, setError] = useState(false);
  useEffect(() => {
    if (!host.current) return;
    let scene: SeaScene;
    try {
      scene = new SeaScene(host.current, useUI.getState().quality);
    } catch {
      setError(true);
      return;
    }
    view.current = scene;
    const ship = createShip(),
      clock = new FixedClock(),
      keys = new Set<string>();
    let last = performance.now(),
      id = 0,
      elapsed = 0,
      frames = 0;
    const active = () => useUI.getState().page === "sailing";
    const down = (e: KeyboardEvent) => {
      if (!active()) return;
      keys.add(e.code);
      if (e.code === "KeyC" && !e.repeat)
        scene.rig.overhead = !scene.rig.overhead;
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const wheel = (e: WheelEvent) => {
      if (active()) {
        e.preventDefault();
        scene.rig.zoom(e.deltaY);
      }
    };
    const axis = (a: string, b: string) =>
      Number(keys.has(a)) - Number(keys.has(b));
    const off = useUI.subscribe((s, old) => {
      if (s.page !== old.page) {
        keys.clear();
        clock.reset();
        last = performance.now();
      }
    });
    const blur = () => {
      if (active()) useUI.getState().pause();
    };
    const hidden = () => {
      if (document.hidden) blur();
    };
    const tick = (now: number) => {
      const dt = Math.max(0, (now - last) / 1000);
      last = now;
      if (active()) {
        clock.advance(dt, (t) =>
          simulate(
            ship,
            { power: axis("KeyW", "KeyS"), steer: axis("KeyD", "KeyA") },
            t,
          ),
        );
        scene.rig.rotate(axis("KeyE", "KeyQ"), Math.min(dt, 0.2));
        scene.draw(ship, Math.min(dt, 0.2));
        elapsed += dt;
        frames++;
        if (elapsed >= 0.12) {
          setStats({ ...ship, fps: Math.round(frames / elapsed) });
          elapsed = 0;
          frames = 0;
        }
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    const el = host.current;
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", hidden);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      off();
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", hidden);
      el.removeEventListener("wheel", wheel);
      scene.dispose();
      view.current = null;
    };
  }, []);
  useEffect(() => view.current?.quality(state.quality), [state.quality]);
  const heading = Math.round((stats.heading * 180) / Math.PI) % 360;
  return (
    <div className="sailing">
      <div ref={host} className="world" />
      <header className="sailhead">
        <span>
          <Anchor size={20} /> OCEAN DOMINION
        </span>
        <button onClick={state.pause}>
          <Pause size={15} /> Pausa
        </button>
      </header>
      <aside className="instruments">
        <small>
          <Waves size={15} /> D-17 ÁGUILA
        </small>
        <div className="speed">
          {(stats.speed * 1.94384).toFixed(1)} <em>kn</em>
        </div>
        <div className="gauges">
          <span>
            RUMBO <b>{String(heading).padStart(3, "0")}°</b>
          </span>
          <span>
            POTENCIA <b>{Math.round(stats.throttle * 100)}%</b>
          </span>
          <span>
            TIMÓN <b>{Math.round(stats.rudder * 35)}°</b>
          </span>
        </div>
        <small>
          <HeartPulse size={14} /> CASCO {stats.hull}%{" "}
          {state.fps && " · " + stats.fps + " FPS"}
        </small>
      </aside>
      <aside className="map">
        <small>
          <Compass size={14} /> CARTA NÁUTICA
        </small>
        <svg
          viewBox="0 0 100 100"
          aria-label="Minimapa con isla, límites y embarcación"
        >
          <defs>
            <pattern
              id="grid"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M10 0H0V10"
                fill="none"
                stroke="#668386"
                strokeWidth=".3"
              />
            </pattern>
          </defs>
          <rect
            x="1"
            y="1"
            width="98"
            height="98"
            fill="url(#grid)"
            stroke="#859697"
            strokeWidth=".5"
          />
          <polygon points={coast} fill="#afa786" />
          <text x="92" y="9" fill="#bec7c0" fontSize="6">
            N
          </text>
          <path
            transform={`translate(${50 + (stats.x * 49) / limit},${50 + (stats.z * 49) / limit}) rotate(${heading})`}
            d="M0 -3.2L2 2L0 1L-2 2Z"
            fill="#f1c77c"
          />
        </svg>
      </aside>
      {state.page === "paused" && !state.panel && !error && (
        <div className="veil">
          <section className="dialog pause">
            <Anchor />
            <small>MANDO NAVAL</small>
            <h2>Sesión en pausa</h2>
            <button className="primary" onClick={state.resume}>
              <Play /> Reanudar navegación
            </button>
            <button onClick={() => state.open("controls")}>
              <Keyboard /> Controles
            </button>
            <button onClick={() => state.open("settings")}>
              <Settings2 /> Configuración
            </button>
            <button onClick={state.start}>
              <RotateCcw /> Reiniciar sesión
            </button>
            <button onClick={state.port}>
              <DoorOpen /> Regresar al puerto
            </button>
          </section>
        </div>
      )}
      {error && (
        <div className="veil">
          <section className="dialog">
            <h2>WebGL 2 no disponible</h2>
            <p>
              Activa la aceleración gráfica del navegador para iniciar la
              navegación.
            </p>
            <button onClick={state.port}>Regresar al puerto</button>
          </section>
        </div>
      )}
    </div>
  );
}

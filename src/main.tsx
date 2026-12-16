import { lazy, Suspense, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Anchor,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Navigation,
  Ship,
  SlidersHorizontal,
  Waves,
  X,
} from "lucide-react";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import { useUI } from "./ui/store";
const Sailing = lazy(() => import("./ui/Sailing"));
function Emblem() {
  return (
    <div className="emblem">
      <i />
      <Anchor strokeWidth={1.65} />
      <i />
    </div>
  );
}
function Profile() {
  return (
    <svg
      className="profile"
      viewBox="0 0 240 62"
      aria-label="Perfil del destructor"
    >
      <g fill="currentColor">
        <path d="M6 41l40 1 5-3h110l5-3h33l22-3 13-4-11 19-15 4H35l-19-4Z" />
        <path d="M46 40v-5h11l4-4h8l3 4h12v-6h12l1-13h7l3 14h9l-1-16h8l4 16h8V20h8v-6h9v6h5v13h15l3-6h9l5 7h16v4Z" />
      </g>
      <g stroke="currentColor" fill="none" strokeWidth="1.4">
        <path d="M87 35L82 7l-1 28m-5-22h15m43 18 9-29 4 24m-13-15h20m-69 2 58-8m-56 9 45 16m15-19 48 25m-22-7 21-2m-123 6-22-2" />
      </g>
    </svg>
  );
}
function Port() {
  const s = useUI();
  return (
    <main className="port">
      <div className="backdrop" />
      <header className="topbar">
        <a className="brand" href="./" aria-label="Ocean Dominion, puerto">
          <Emblem />
          <span>OCEAN DOMINION</span>
        </a>
        <nav>
          <button
            className={!s.panel ? "selected" : ""}
            onClick={() => s.open(null)}
          >
            Puerto
          </button>
          <button
            className={s.panel === "settings" ? "selected" : ""}
            onClick={() => s.open("settings")}
          >
            Configuración
          </button>
        </nav>
        <span className="version">
          <i /> VERSIÓN 0.2
        </span>
      </header>
      <div className="hero">
        <div className="eyebrow">
          <span /> SIMULADOR NAVAL
        </div>
        <h1>
          OCEAN
          <br />
          DOMINION
        </h1>
        <div className="ornament">
          <span />
          <b>✦</b>
          <span />
        </div>
        <p>
          Toma el mando de tu destructor y navega
          <br className="wide" /> en aguas abiertas.
        </p>
        <div className="actions">
          <button className="primary" onClick={() => s.start("battle")}>
            <Ship size={19} />
            Batalla de prueba
            <ArrowRight size={19} />
          </button>
          <button className="secondary" onClick={() => s.start("free")}>
            <Navigation size={19} />
            Iniciar navegación
            <ArrowRight size={19} />
          </button>
          <button className="secondary" onClick={() => s.open("controls")}>
            <BookOpen size={18} />
            Guía de controles
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <aside className="vessel-card">
        <div className="card-caption">
          <span>
            <Ship size={14} /> EMBARCACIÓN ACTIVA
          </span>
          <i />
        </div>
        <Profile />
        <h2>D-17 Águila</h2>
        <div className="vessel-meta">
          DESTRUCTOR <b>·</b> CLASE ALBATROS
        </div>
      </aside>
      <footer>
        <span>
          <i /> SISTEMAS OPERATIVOS
        </span>
        <div>
          <Compass size={14} /> ATLÁNTICO NORTE
        </div>
        <span>FASE 0.2</span>
      </footer>
    </main>
  );
}
const controls = [
  ["1 / 2", "Seleccionar artillería o torpedos en batalla"],
  [
    "Ratón",
    "Apuntar y disparar con el botón izquierdo. Mantener para repetir.",
  ],
  ["W / S", "Aumentar o reducir potencia y dar marcha atrás"],
  ["A / D", "Girar el timón a babor o estribor"],
  ["Q / E", "Rotar la cámara"],
  ["Rueda", "Acercar o alejar la cámara"],
  ["C", "Alternar vista cenital e inclinada"],
  ["Esc", "Pausar o reanudar la sesión"],
];
function Panel() {
  const s = useUI(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      onCancel={(e) => {
        e.preventDefault();
        s.open(null);
      }}
    >
      <div className="panelhead">
        {s.panel === "settings" ? <SlidersHorizontal /> : <BookOpen />}
        <button aria-label="Cerrar" onClick={() => s.open(null)}>
          <X />
        </button>
      </div>
      <h2>
        {s.panel === "settings" ? "Configuración gráfica" : "Guía de controles"}
      </h2>
      {s.panel === "settings" ? (
        <>
          <h3>Calidad gráfica</h3>
          <div className="quality">
            {(["baja", "media", "alta"] as const).map((q) => (
              <button
                key={q}
                aria-pressed={s.quality === q}
                onClick={() => s.configure({ quality: q })}
              >
                {q}
                {q === s.quality && <Check size={14} />}
              </button>
            ))}
          </div>
          <label className="toggle">
            <span>Mostrar FPS</span>
            <input
              type="checkbox"
              checked={s.fps}
              onChange={(e) => s.configure({ fps: e.target.checked })}
            />
          </label>
        </>
      ) : (
        <div>
          {controls.map(([k, t]) => (
            <div className="control" key={k}>
              <kbd>{k}</kbd>
              <span>{t}</span>
            </div>
          ))}
        </div>
      )}
      <button className="primary close" onClick={() => s.open(null)}>
        Volver {s.page === "port" ? "al puerto" : "a la pausa"}
        <ArrowRight size={17} />
      </button>
    </dialog>
  );
}
function App() {
  const s = useUI();
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.code !== "Escape" || e.repeat) return;
      const u = useUI.getState();
      if (u.panel) return;
      if (u.page === "sailing") u.pause();
      else if (u.page === "paused") u.resume();
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  return (
    <>
      {s.page === "port" ? (
        <Port />
      ) : (
        <Suspense
          fallback={
            <div className="loading">
              <Waves /> Preparando el océano…
            </div>
          }
        >
          <Sailing key={s.session} />
        </Suspense>
      )}
      {s.panel && <Panel />}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

import type { Ship } from "../game/world";
import { Crosshair, Flame } from "lucide-react";
import type { Session } from "../game/battle";
export const clockText = (n: number) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n) % 60).padStart(2, "0");
export function BattleHUD({
  s,
  time,
  impact,
}: {
  s: Ship;
  time: number;
  impact: boolean;
}) {
  const a = s.arms;
  return (
    <>
      <aside className="battle-tools">
        <small>
          <Crosshair size={14} />{" "}
          {a.selected === "gun"
            ? "ARTILLERÍA · ∞"
            : "TORPEDOS · " + a.torpedoes}
        </small>
        <div className="reloads">
          {(a.selected === "gun"
            ? a.turrets.map(
                (t, i) =>
                  [
                    i ? "Popa" : "Proa",
                    Math.max(t.cooldown, t.disabled),
                    t.disabled > 0 ? "Avería " : "",
                  ] as const,
              )
            : [["Tubos", a.launcher, ""] as const]
          ).map(([name, n, prefix]) => (
            <span key={name}>
              {name}{" "}
              <b>
                {a.selected === "torpedo" && !a.torpedoes
                  ? "Agotados"
                  : n
                    ? prefix + n.toFixed(1) + " s"
                    : "Listo"}
              </b>
            </span>
          ))}
        </div>
        <div className="parts">
          {Object.entries(s.components).map(([key, v]) => (
            <span key={key}>
              {{ propulsion: "Motor", weapons: "Armas", bridge: "Puente" }[key]}{" "}
              <b>{v}%</b>
            </span>
          ))}
        </div>
      </aside>
      <div className="battle-clock">Batalla de prueba · {clockText(time)}</div>
      {impact && (
        <div className="hit">
          <Flame size={14} /> Impacto confirmado
        </div>
      )}
    </>
  );
}
export function Results({
  w,
  restart,
  port,
}: {
  w: Session;
  restart: () => void;
  port: () => void;
}) {
  return (
    <div className="veil">
      <section className="dialog pause">
        <small>BATALLA DE PRUEBA</small>
        <h2>{w.result}</h2>
        <dl className="report">
          {Object.entries({
            "Daño causado": w.stats.dealt,
            "Daño recibido": w.stats.received,
            "Disparos efectuados": w.stats.shots,
            Impactos: w.stats.hits,
            "Torpedos utilizados": w.stats.torpedoes,
            "Tiempo de batalla": clockText(w.decisiveTime ?? w.time),
          }).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <button className="primary" onClick={restart}>
          Reiniciar batalla
        </button>
        <button onClick={port}>Regresar al puerto</button>
      </section>
    </div>
  );
}

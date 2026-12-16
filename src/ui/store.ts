import { create } from "zustand";
import type { Quality } from "../view/scene";
import type { Mode } from "../game/battle";
type Page = "port" | "sailing" | "paused" | "results";
type Panel = "settings" | "controls" | null;
type Settings = { quality: Quality; fps: boolean };
function load(): Settings {
  try {
    const s = JSON.parse(localStorage.getItem("od-settings") || "{}");
    return {
      quality: ["baja", "alta"].includes(s.quality) ? s.quality : "media",
      fps: s.fps === true,
    };
  } catch {
    return { quality: "media", fps: false };
  }
}
type UI = Settings & {
  page: Page;
  panel: Panel;
  session: number;
  mode: Mode;
  start: (mode?: Mode) => void;
  finish: () => void;
  pause: () => void;
  resume: () => void;
  port: () => void;
  open: (p: Panel) => void;
  configure: (s: Partial<Settings>) => void;
};
export const useUI = create<UI>((set, get) => ({
  ...load(),
  page: "port",
  panel: null,
  session: 0,
  mode: "free",
  finish: () => set({ page: "results" }),
  start: (mode = get().mode) =>
    set((s) => ({
      mode,
      page: "sailing",
      panel: null,
      session: s.session + 1,
    })),
  pause: () => set({ page: "paused" }),
  resume: () => set({ page: "sailing", panel: null }),
  port: () => set({ page: "port", panel: null }),
  open: (panel) => set({ panel }),
  configure: (s) => {
    set(s);
    const { quality, fps } = get();
    try {
      localStorage.setItem("od-settings", JSON.stringify({ quality, fps }));
    } catch {
      /* Session settings still apply. */
    }
  },
}));

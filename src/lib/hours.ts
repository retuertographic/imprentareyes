"use client";

import { useSyncExternalStore } from "react";

/** Horario publicado: lunes a viernes, 8:00-15:00 (hora de Canarias). */
function compute(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Atlantic/Canary", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const weekend = ["Sat", "Sun"].includes(get("weekday"));
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  if (!weekend && minutes >= 480 && minutes < 900) return "open";
  if (!weekend && minutes < 480) return "closed-today";
  return get("weekday") === "Fri" || weekend ? "closed-monday" : "closed-tomorrow";
}
const subscribe = (cb: () => void) => {
  const t = setInterval(cb, 60_000);
  return () => clearInterval(t);
};
export const useOpenState = () => useSyncExternalStore(subscribe, compute, () => "");

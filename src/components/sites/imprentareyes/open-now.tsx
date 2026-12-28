"use client";

import { useOpenState } from "@/lib/hours";

const TEXT: Record<string, string> = {
  open: "Abierto ahora · hasta las 15:00",
  "closed-today": "Cerrado · abre hoy a las 8:00",
  "closed-tomorrow": "Cerrado · abre mañana a las 8:00",
  "closed-monday": "Cerrado · abre el lunes a las 8:00",
};

export function OpenNow() {
  const state = useOpenState();
  return (
    <span className="ir-open" data-open={state === "open" || undefined}>
      {TEXT[state] ?? "Lunes a viernes, 8:00–15:00"}
    </span>
  );
}

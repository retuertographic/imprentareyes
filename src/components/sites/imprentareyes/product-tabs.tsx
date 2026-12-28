"use client";

import { useState } from "react";

/** Pestañas Información / Entrega. Los dos textos están siempre en el HTML. */
export function ProductTabs({ infoHtml, deliveryHtml }: { infoHtml: string; deliveryHtml: string }) {
  const [tab, setTab] = useState<"info" | "entrega">("info");
  const tabs = [["info", "Información", infoHtml], ["entrega", "Entrega", deliveryHtml]] as const;
  return (
    <div className="ir-tabs">
      <div role="tablist" aria-label="Detalles del producto">
        {tabs.map(([id, label]) => (
          <button
            key={id} id={`tab-${id}`} type="button" role="tab" aria-selected={tab === id} aria-controls={`panel-${id}`} tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              const next = id === "info" ? "entrega" : "info";
              setTab(next);
              document.getElementById(`tab-${next}`)?.focus();
            }}
          >{label}</button>
        ))}
      </div>
      {tabs.map(([id, , html]) => (
        <div key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={tab !== id} className="ir-rich" dangerouslySetInnerHTML={{ __html: html }} />
      ))}
    </div>
  );
}

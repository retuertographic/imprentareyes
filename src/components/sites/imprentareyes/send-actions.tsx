"use client";

import { mailtoUrl, whatsappUrl } from "@/lib/site";
import { MailIcon, WhatsAppIcon } from "./icons";

/** Botones de envío de un formulario: WhatsApp (principal) y email. Leen el formulario validado al pulsar. */
export function SendActions({ subject, build, onSent }: { subject: string; build: (form: FormData) => string; onSent?: () => void }) {
  const send = (kind: "wa" | "mail") => (e: React.MouseEvent<HTMLButtonElement>) => {
    const form = e.currentTarget.form;
    if (!form || !form.reportValidity()) return;
    const message = build(new FormData(form));
    if (kind === "wa") window.open(whatsappUrl(message), "_blank", "noopener");
    else window.location.href = mailtoUrl(subject, message.replace(/\*/g, ""));
    onSent?.();
  };
  return (
    <div className="ir-send">
      <button type="button" className="ir-btn" onClick={send("wa")}><WhatsAppIcon /> Enviar por WhatsApp</button>
      <button type="button" className="ir-btn ir-btn-line" onClick={send("mail")}><MailIcon /> Enviar por email</button>
    </div>
  );
}

export const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
/** «- Etiqueta: valor» solo si hay valor. */
export const line = (label: string, value: string) => (value ? `- ${label}: ${value}` : null);
export const lines = (...parts: (string | null)[]) => parts.filter((p) => p !== null).join("\n");

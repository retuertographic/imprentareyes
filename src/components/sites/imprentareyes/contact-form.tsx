"use client";

import { PrivacyCheck } from "./privacy-check";
import { SendActions, line, lines, text } from "./send-actions";

export function ContactForm() {
  return (
    <form className="ir-form" onSubmit={(e) => e.preventDefault()}>
      <div className="ir-fields ir-fields-2">
        <div><label htmlFor="c-nombre">Nombre</label><input id="c-nombre" name="nombre" autoComplete="name" required /></div>
        <div><label htmlFor="c-email">Email</label><input id="c-email" name="email" type="email" autoComplete="email" required /></div>
        <div className="ir-full"><label htmlFor="c-mensaje">Mensaje</label><textarea id="c-mensaje" name="mensaje" rows={10} required /></div>
      </div>
      <PrivacyCheck id="c-privacidad" />
      <SendActions
        subject="Consulta desde la web"
        build={(f) => lines(`Hola, Imprenta Reyes. Soy ${text(f, "nombre")}.`, "", text(f, "mensaje"), "", line("Email", text(f, "email")))}
      />
    </form>
  );
}

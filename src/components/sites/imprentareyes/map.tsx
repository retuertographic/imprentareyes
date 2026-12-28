"use client";

import { useState } from "react";
import { DIRECTIONS } from "./directions";

const EMBED = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4335.67141532939!2d-16.28525217728511!3d28.445668738038254!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xc41cd449ab26b59%3A0x680c5a5bc54800c7!2sImprenta%20Reyes%20sl!5e0!3m2!1ses!2ses!4v1689598112359!5m2!1ses!2ses";

/** El mapa de Google (y sus cookies) solo se carga si el visitante lo pide. */
export function LazyMap() {
  const [show, setShow] = useState(false);
  if (show) return <iframe className="ir-map" src={EMBED} title="Mapa: Imprenta Reyes, Polígono Industrial El Mayorazgo" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />;
  return (
    <div className="ir-map ir-map-off">
      <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 1 7 7c0 5.200-7 13-7 13S5 14.200 5 9a7 7 0 0 1 7-7Zm0 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5Z" /></svg>
      <p>Polígono Industrial El Mayorazgo, nave 12</p>
      <button type="button" className="ir-btn" onClick={() => setShow(true)}>Ver mapa</button>
      <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
      <small>El mapa es de Google y puede usar cookies.</small>
    </div>
  );
}

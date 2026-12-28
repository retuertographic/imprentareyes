import { ContactForm } from "@/components/sites/imprentareyes/contact-form";
import { DIRECTIONS } from "@/components/sites/imprentareyes/directions";
import { LazyMap } from "@/components/sites/imprentareyes/map";
import { OpenNow } from "@/components/sites/imprentareyes/open-now";
import { pageMeta } from "@/lib/seo";
import { ADDRESS, CONTACT, whatsappUrl } from "@/lib/site";

export const metadata = pageMeta({
  title: "Contacto Imprenta Reyes | Imprenta en Santa Cruz de Tenerife",
  description: "Contacta con Imprenta Reyes en Santa Cruz de Tenerife. Solicita información, presupuestos y asesoramiento para tus proyectos de impresión.",
  path: "/es/contacto/",
});

export default function Page() {
  return (
    <div className="ir-container">
      <p className="ir-eyebrow ir-two-eyebrow">Contacto</p>
      <div className="ir-two ir-contact">
        <div>
          <h1>¡Contáctanos! Estamos listos para ayudarte en tu próximo proyecto.</h1>
          <ContactForm />
        </div>
        <div>
          <LazyMap />
          <dl>
            <div><dt>Dirección</dt><dd>{ADDRESS.map((l) => <span key={l}>{l}<br /></span>)}<a href={DIRECTIONS} target="_blank" rel="noopener noreferrer">Cómo llegar</a></dd></div>
            <div>
              <dt>Contacto</dt>
              <dd>
                <a href={`tel:${CONTACT.tel}`}>+34 {CONTACT.phoneLabel}</a><br />
                <a href={whatsappUrl("Hola, Imprenta Reyes. Quería consultar: ")} target="_blank" rel="noopener noreferrer">WhatsApp {CONTACT.whatsappLabel}</a><br />
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </dd>
            </div>
            <div><dt>Horario</dt><dd>Lunes a viernes:<br />8:00–15:00<br />Sábado y domingo cerrado<br /><OpenNow /></dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { FILES_GUIDE_PATH, SOCIAL, whatsappUrl, withBase } from "@/lib/site";
import { SocialIcon } from "./icons";

export function Footer() {
  return (
    <footer>
      <div className="ir-footer">
        <div className="ir-footer-brand">
          <Link href="/es/inicio/" aria-label="Imprenta Reyes, inicio">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG pequeño, sin optimizador */}
            <img src={withBase("/img/partials/bottom-header/logo-reyes.svg")} width={117} height={50} alt="" loading="lazy" />
          </Link>
          <p>© {new Date().getFullYear()} Imprenta Reyes</p>
        </div>
        <div>
          <h2>Imprenta online</h2>
          <ul>
            <li><Link href="/es/ayuda/">Preguntas frecuentes</Link></li>
            <li><Link href={FILES_GUIDE_PATH}>Cómo preparar tus archivos</Link></li>
            <li><a href={whatsappUrl("Hola, Imprenta Reyes. Quiero saber cómo va mi pedido. Mi nombre y número de pedido: ")} target="_blank" rel="noopener noreferrer">Estado de mi pedido</a></li>
            <li><Link href="/es/presupuesto/">Presupuestos</Link></li>
          </ul>
        </div>
        <div>
          <h2>Corporativo</h2>
          <ul>
            <li><Link href="/es/cookies/">Política de cookies</Link></li>
            <li><Link href="/es/condiciones-compra/">Condiciones generales</Link></li>
            <li><Link href="/es/privacidad/">Política de privacidad</Link></li>
            <li><Link href="/es/aviso-legal/">Aviso legal</Link></li>
          </ul>
        </div>
        <div>
          <h2>Síguenos</h2>
          <ul>
            {SOCIAL.map((s) => (
              <li key={s.name}><a href={s.href} target="_blank" rel="noopener noreferrer"><SocialIcon name={s.icon} /> {s.name}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="ir-container ir-subsidy">
        <p>PROGRAMA KIT DIGITAL COFINANCIADO POR LOS FONDOS NEXT GENERATION (EU) DEL MECANISMO DE RECUPERACIÓN Y RESILIENCIA</p>
        <Image src="/img/footer/publico/logos-kit-digital.png" width={1170} height={58} sizes="(max-width:1200px) 100vw, 1170px" alt="Financiado por la Unión Europea NextGenerationEU, Gobierno de España, Red.es, Plan de Recuperación, Transformación y Resiliencia y Kit Digital" />
        <p>PROGRAMA PARA LA MODERNIZACIÓN Y DIVERSIFICACIÓN DEL SECTOR INDUSTRIAL 2024 - SI2024010081</p>
        <a href={withBase("/img/footer/publico/subvencion-modernizacion2024.pdf")}>
          <Image src="/img/footer/publico/subvencion-modernizacion2024.jpg" width={228} height={155} sizes="228px" alt="Cartel del programa de modernización y diversificación del sector industrial 2024 (PDF)" />
        </a>
      </div>
    </footer>
  );
}

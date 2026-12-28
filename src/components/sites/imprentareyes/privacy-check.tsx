import Link from "next/link";

export function PrivacyCheck({ id }: { id: string }) {
  return (
    <div className="ir-check">
      <input type="checkbox" id={id} required />
      <label htmlFor={id}>
        He leído y acepto <Link href="/es/aviso-legal/" target="_blank">el aviso legal</Link> y <Link href="/es/privacidad/" target="_blank">la política de privacidad</Link>
      </label>
    </div>
  );
}

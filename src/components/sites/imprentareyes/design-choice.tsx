export const DESIGN_OWN = "Envío mi propio PDF";
export const DESIGN_PRO = "Necesito que lo diseñéis";

const OPTIONS = [
  { value: DESIGN_OWN, title: "Tengo mi propio diseño", text: "Nos envías tu PDF por WhatsApp o email junto con el pedido." },
  { value: DESIGN_PRO, title: "Diseñamos por ti", text: "Transformamos tus ideas en un diseño profesional adaptado a tu proyecto." },
];

export function DesignChoice({ name, value, onChange }: { name: string; value?: string; onChange?: (v: string) => void }) {
  return (
    <fieldset className="ir-design">
      <legend className="ir-sr">Opción de diseño</legend>
      {OPTIONS.map((o) => (
        <label key={o.value}>
          <input
            type="radio" name={name} value={o.value}
            {...(onChange ? { checked: value === o.value, onChange: () => onChange(o.value) } : { defaultChecked: o.value === DESIGN_OWN })}
          />
          <b>{o.title}</b>
          <span>{o.text}</span>
        </label>
      ))}
    </fieldset>
  );
}

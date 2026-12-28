import { ADDRESS, CONTACT } from "./site";

/** Preguntas frecuentes. La primera adapta la del original; el resto resume datos que ya publicaba la web. */
export const FAQ: { q: string; a: string[] }[] = [
  {
    q: "¿Cómo pido un presupuesto y de qué depende el precio?",
    a: [
      "El costo de su pedido está determinado por el producto que haya seleccionado, la cantidad, las opciones de acabado y el destino de envío.",
      "Elija su producto, configure cantidad, papel y acabados, y verá un precio orientativo al momento, sin IGIC. Envíe la solicitud por WhatsApp o por email y le respondemos con el precio final y el plazo de entrega estimado.",
      "Si prefiere hablar con un representante de ventas, nuestro equipo experto está disponible para asistirlo con información detallada sobre los productos, precios, descuentos por volumen y opciones de envío.",
    ],
  },
  { q: "¿Puedo pedir varios productos en una sola solicitud?", a: ["Sí. En cada producto pulse «Añadir a mi lista». Cuando termine, abra la lista de presupuesto y envíela completa en un solo mensaje."] },
  {
    q: "¿Cuánto cuesta el envío?",
    a: [
      "Los envíos dentro de Tenerife son gratuitos. Las entregas en las demás islas llevan un recargo que depende de la dirección, el artículo, la cantidad y el peso, y se lo indicamos en el presupuesto.",
      "También puede recoger su pedido en la imprenta.",
    ],
  },
  { q: "¿Cuál es la cantidad mínima?", a: ["Depende del producto: desde 1 unidad en textil y gran formato, desde 50 en flyers y tarjetas de visita y desde 100 en la mayoría de folletos. Cada ficha indica su mínimo."] },
  { q: "¿Y si no tengo el diseño hecho?", a: ["En cada pedido puede indicar si ya tiene su diseño o si quiere que lo preparemos nosotros."] },
  { q: "¿En qué formato envío mis archivos?", a: ["En PDF. Puede adjuntarlo en el mismo chat de WhatsApp o en el correo del presupuesto. En la guía «Cómo preparar tus archivos» explicamos el sangrado, el color y la resolución."] },
  { q: "¿Dónde están y qué horario tienen?", a: [`${ADDRESS.join(", ")}. Abrimos de lunes a viernes, de 8:00 a 15:00. Teléfono ${CONTACT.phoneLabel}.`] },
];

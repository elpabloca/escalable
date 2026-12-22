/**
 * Canales de contacto para la página "Trabaja conmigo".
 * PENDIENTE: Juan debe completar al menos uno. Mientras estén vacíos, la página
 * muestra un aviso en lugar de botones que no llevan a ningún lado.
 */
export const contact = {
  /** Correo de trabajo, p. ej. "hola@tudominio.com". */
  email: "",
  /** Número de WhatsApp en formato internacional sin "+" ni espacios, p. ej. "573001234567". */
  whatsapp: "",
  /** Enlace de agenda (Cal.com, Calendly…) para reservar la auditoría directamente. */
  calendar: "",
  /** Perfil de LinkedIn. */
  linkedin: "",
};

/** Palabra clave que se sugiere escribir en el mensaje, igual a la de los reels. */
export const contactKeyword = "ARQUITECTURA";

export function contactLinks() {
  const subject = encodeURIComponent("Auditoría gratis de 20 minutos");
  const text = encodeURIComponent(`Hola Juan, ${contactKeyword}: quiero la auditoría gratis de 20 minutos.`);
  return [
    contact.calendar && { label: "Reservar la llamada", href: contact.calendar, primary: true },
    contact.whatsapp && { label: "Escribir por WhatsApp", href: `https://wa.me/${contact.whatsapp}?text=${text}` },
    contact.email && { label: contact.email, href: `mailto:${contact.email}?subject=${subject}` },
    contact.linkedin && { label: "LinkedIn", href: contact.linkedin },
  ].filter((l): l is { label: string; href: string; primary?: boolean } => Boolean(l));
}

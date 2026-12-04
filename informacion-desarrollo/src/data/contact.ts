import { profile } from './profile';
/** Servicio que recibe el formulario y lo reenvía a tu email (una web estática no puede enviar correo por sí sola).
 *  Por defecto FormSubmit: sin registro; el PRIMER envío te pide confirmar tu email para activarlo.
 *  Alternativas: Formspree → 'https://formspree.io/f/TU_ID' (mismo formato JSON). */
export const contact = {
  endpoint: `https://formsubmit.co/ajax/${profile.email}`,
  subjects: ['Oferta de trabajo', 'Proyecto o colaboración', 'Consulta técnica', 'Otro'],
  cooldownMs: 30000,
};

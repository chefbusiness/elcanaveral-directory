// Patrocinio de Clautia en elcanaveral.info: utilidades del sitio. El kit del holding vive en
// src/components/sponsors/ y no se toca; el hueco lo pinta src/components/ClautiaSlot.astro.

/** utm_content limpio: solo [a-z0-9-] (sin tildes, eñes ni espacios). */
export function utmContent(valor: string): string {
  return String(valor)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Índice de la sección ante cuyo H2 va el banner en línea: hacia la mitad del cuerpo y nunca
 * antes de la primera sección. Se inserta ENTRE secciones, así que no corta tablas ni listas.
 * -1 = el cuerpo no se puede partir (menos de 3 secciones o ninguna con H2 a partir de la
 * segunda): el banner va tras el cuerpo.
 */
export function huecoClautia(conH2: boolean[]): number {
  const n = conH2.length;
  if (n < 3) return -1;
  const mitad = Math.ceil(n / 2);
  for (let i = mitad; i < n; i++) if (conH2[i]) return i;
  for (let i = mitad - 1; i >= 1; i--) if (conH2[i]) return i;
  return -1;
}

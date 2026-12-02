export function esCalleRestringida(texto: unknown): boolean;
export function esEducacionInfantil(negocio: {
  category?: string;
  googleCategory?: string;
  tags?: string[];
  edades?: string;
} | null | undefined): boolean;
export function webPropiaDe(negocio: { website?: unknown } | null | undefined, url: string): boolean;

export interface ItemGuiaEducacion {
  id: string;
  grupo: string;
  zona?: string;
  nombre: string;
  resumen: string;
  direccion?: string;
  telefono?: string;
  fichaCategoria: string;
  fichaSlug: string;
  fuentes: { nombre: string; url: string; tipo: string }[];
  verificadoEn?: string;
}

export interface SeccionConIngles {
  id: string;
  titulo: string;
  intro: string;
  items: ItemGuiaEducacion[];
  academia: {
    titulo: string;
    nombre: string;
    fichaCategoria: string;
    fichaSlug: string;
    resumen: string;
    fuentes: { nombre: string; url: string; tipo: string }[];
    verificadoEn: string;
  } | null;
}

export function guiaEducacionInfantil(root?: string): {
  slug: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  conIngles: SeccionConIngles;
  grupos: Record<string, string>;
  enlaces: { href: string; label: string }[];
  items: ItemGuiaEducacion[];
  faq: { q: string; a: string }[];
};

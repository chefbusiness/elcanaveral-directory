// Guía de guarderías a partir de las fichas de educación infantil que ya existen.
// No añade centros ni datos: edad, plazas, gestión, horario y dirección salen de la ficha.
import { readFileSync } from "node:fs";
import path from "node:path";
import { textoFechaLarga } from "./novedades.mjs";

const SLUG = "guarderias-y-escuelas-infantiles-el-canaveral";
const RE_INFANTIL = /guarder[ií]a|preescolar|jard[ií]n de infancia|educaci[oó]n infantil/i;
const RE_OTRO = /academia|autoescuela|idioma|m[uú]sica|art[ií]culos para beb/i;
const RE_CALLE = /enrique\s+urquijo/i;
const CONECTOR = /^(?:a|al|con|de|del|e|el|en|la|las|le|lo|los|o|para|por|que|su|sus|un|una|y)$/i;

// Solo centros cuya propia web dice que ofrecen inglés. La URL es la página exacta que lo dice
// y tiene que ser del mismo dominio que la web de la ficha. Aupa no lo menciona en su web y la de
// Topochitos devolvía 403 el día de la revisión: no entran.
const INGLES_VERIFICADO_EN = "2026-12-02";
const CON_INGLES = [
  {
    slug: "barcos-de-papel",
    fuente: "Web de Barcos de Papel: página de servicios",
    url: "https://escuelainfantilbarcosdepapel.com/servicios",
    texto:
      "Su página de servicios dice que tiene un servicio de iniciación al inglés con una profesora cualificada, que da clase a diario en todos los niveles y la adapta a cada grupo de edad.",
  },
  {
    slug: "escuela-infantil-los-minons",
    fuente: "Web de la Escuela Infantil Los Miñons: portada",
    url: "https://www.escuelainfantilosminions.com/",
    texto: "Su web dice que cuenta con un servicio de iniciación al inglés impartido a diario por una profesora cualificada.",
  },
  {
    slug: "nemomarlin-canaveral",
    fuente: "Web de Nemomarlin: página de la escuela de Cañaveral",
    url: "https://www.escuelanemomarlin.com/escuelas/escuela-infantil-canaveral/",
    texto:
      "La página de su escuela de Cañaveral habla de enseñanza bilingüe: trabajan el inglés todos los días con una propuesta pedagógica bilingüe y el apoyo de personal nativo.",
  },
];
const ACADEMIA_PEQUES = {
  slug: "kids-us-el-canaveral",
  fuente: "Web de Kids&Us El Cañaveral",
  url: "https://www.kidsandus.es/es/academias-ingles/canaveral",
  texto: "Es una academia de inglés, no una guardería. Según su web, da clases de inglés a niños y niñas de 1 a 18 años.",
};

function dominio(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function webPropiaDe(negocio, url) {
  return typeof negocio?.website === "string" && dominio(negocio.website) !== "" && dominio(negocio.website) === dominio(url);
}

export function esCalleRestringida(texto) {
  return RE_CALLE.test(String(texto || ""));
}

export function esEducacionInfantil(negocio) {
  if (!negocio || negocio.category !== "educacion") return false;
  const google = negocio.googleCategory || "";
  if (RE_OTRO.test(google)) return false;
  if (RE_INFANTIL.test(google)) return true;
  if ((negocio.tags || []).some((tag) => /guarder/i.test(tag))) return true;
  return /^0\s*[-–a]\s*3/i.test(negocio.edades || "");
}

function grupoDe(negocio) {
  const gestion = String(negocio.tipoGestion || "").toLowerCase();
  if (gestion.startsWith("púb") || gestion.startsWith("pub")) return "publica";
  if (gestion.startsWith("priv")) return "privada";
  return "otra";
}

function resumenDe(negocio) {
  const texto = String(negocio.description || "").replace(/\s+/g, " ").trim();
  const frases = [];
  for (const match of texto.matchAll(/[^.!?]+[.!?]+/g)) {
    const frase = match[0].trim();
    const ultima = frase.replace(/[.!?]+$/g, "").trim().split(/\s+/).pop() || "";
    if (CONECTOR.test(ultima)) break;
    if (esCalleRestringida(frase)) continue;
    frases.push(frase);
  }
  let base = frases.join(" ");
  if (base.length <= 170 && frases.length >= 2) {
    const palabras = frases[frases.length - 1].replace(/[.!?]+$/g, "").trim().split(/\s+/);
    if (palabras.length <= 6) base = frases.slice(0, -1).join(" ");
  }

  const extras = [];
  if (negocio.edades && !base.includes(negocio.edades)) extras.push(`Edades: ${negocio.edades}.`);
  if (typeof negocio.plazas === "number" && !base.includes(String(negocio.plazas))) {
    extras.push(`Plazas: ${negocio.plazas}.`);
  }
  if (negocio.tipoGestion && !base.toLowerCase().includes(String(negocio.tipoGestion).toLowerCase())) {
    extras.push(`Gestión: ${negocio.tipoGestion}.`);
  }
  if (negocio.horario && !base.includes(negocio.horario)) extras.push(`Horario: ${negocio.horario}.`);
  if (typeof negocio.rating === "number" && typeof negocio.numReviews === "number") {
    const nota = String(negocio.rating);
    if (!base.includes(nota)) extras.push(`Nota en la ficha: ${negocio.rating} con ${negocio.numReviews} reseñas.`);
  }
  if (negocio.zonaName && !base.includes(negocio.zonaName)) extras.push(`Zona: ${negocio.zonaName}.`);
  return [base, ...extras].filter(Boolean).join(" ");
}

function fuentesDe(negocio, restringida) {
  const fuentes = [];
  if (typeof negocio.website === "string" && /^https?:\/\//i.test(negocio.website) && !esCalleRestringida(negocio.website)) {
    fuentes.push({ nombre: "Web indicada en la ficha", url: negocio.website, tipo: "web" });
  }
  if (!restringida && typeof negocio.placeId === "string" && negocio.placeId) {
    fuentes.push({
      nombre: "Ficha de Google Maps indicada en la ficha",
      url: `https://maps.google.com/?q=place_id:${encodeURIComponent(negocio.placeId)}`,
      tipo: "web",
    });
  }
  return fuentes;
}

function leerNegocios(root) {
  return JSON.parse(readFileSync(path.join(root, "src/data/negocios.json"), "utf8"));
}

function seccionConIngles(todos) {
  const porSlug = new Map(todos.map((negocio) => [negocio.slug, negocio]));
  const items = CON_INGLES.map((centro) => ({ centro, negocio: porSlug.get(centro.slug) }))
    .filter(({ centro, negocio }) => esEducacionInfantil(negocio) && webPropiaDe(negocio, centro.url))
    .map(({ centro, negocio }) => {
      const restringida = esCalleRestringida(negocio.address) || esCalleRestringida(negocio.description);
      const item = {
        id: `ingles-${negocio.slug}`,
        grupo: "ingles",
        zona: negocio.zona,
        nombre: negocio.name,
        resumen: centro.texto,
        fichaCategoria: negocio.category,
        fichaSlug: negocio.slug,
        fuentes: [{ nombre: centro.fuente, url: centro.url, tipo: "web" }],
        verificadoEn: INGLES_VERIFICADO_EN,
      };
      if (!restringida && negocio.address) item.direccion = negocio.address;
      if (negocio.phone) item.telefono = negocio.phone;
      return item;
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const academia = porSlug.get(ACADEMIA_PEQUES.slug);
  return {
    id: "con-ingles",
    titulo: "Guarderías y escuelas infantiles con inglés en El Cañaveral",
    intro: `Solo entran los centros cuya propia web dice que ofrecen inglés o un proyecto bilingüe. Cada web se revisó el ${textoFechaLarga(INGLES_VERIFICADO_EN)} y se enlaza la página exacta que lo dice. Si un centro no lo pone en su web, o su web no se pudo abrir ese día, no sale aquí: eso no quiere decir que no tenga inglés.`,
    items,
    academia:
      academia && webPropiaDe(academia, ACADEMIA_PEQUES.url)
        ? {
            titulo: "Academias de inglés para peques",
            nombre: academia.name,
            fichaCategoria: academia.category,
            fichaSlug: academia.slug,
            resumen: ACADEMIA_PEQUES.texto,
            fuentes: [{ nombre: ACADEMIA_PEQUES.fuente, url: ACADEMIA_PEQUES.url, tipo: "web" }],
            verificadoEn: INGLES_VERIFICADO_EN,
          }
        : null,
  };
}

export function guiaEducacionInfantil(root = process.cwd()) {
  const todos = leerNegocios(root);
  const conIngles = seccionConIngles(todos);
  const negocios = todos.filter(esEducacionInfantil);
  const ordenGrupo = { publica: 0, privada: 1, otra: 2 };
  const items = negocios
    .map((negocio) => {
      const restringida = esCalleRestringida(negocio.address) || esCalleRestringida(negocio.description);
      const item = {
        id: negocio.slug,
        grupo: grupoDe(negocio),
        zona: negocio.zona,
        nombre: negocio.name,
        resumen: resumenDe(negocio),
        fichaCategoria: negocio.category,
        fichaSlug: negocio.slug,
        fuentes: fuentesDe(negocio, restringida),
      };
      if (!restringida && negocio.address) item.direccion = negocio.address;
      if (negocio.phone) item.telefono = negocio.phone;
      return item;
    })
    .sort((a, b) => {
      const grupo = ordenGrupo[a.grupo] - ordenGrupo[b.grupo];
      if (grupo) return grupo;
      const barrio = Number(a.zona !== "el-canaveral") - Number(b.zona !== "el-canaveral");
      if (barrio) return barrio;
      return a.nombre.localeCompare(b.nombre, "es");
    });

  const publicas = items.filter((item) => item.grupo === "publica").map((item) => item.nombre);
  const privadas = items.filter((item) => item.grupo === "privada").map((item) => item.nombre);
  const enBarrio = items.filter((item) => item.zona === "el-canaveral").map((item) => item.nombre);

  const nombresIngles = conIngles.items.map((item) => item.nombre);
  const faqIngles = nombresIngles.length
    ? `Según sus propias webs, revisadas el ${textoFechaLarga(INGLES_VERIFICADO_EN)}, ofrecen inglés ${nombresIngles.join(", ").replace(/, ([^,]*)$/, " y $1")}. Están en la sección «${conIngles.titulo}», con el enlace a la página de cada web que lo dice.${conIngles.academia ? ` Si lo que buscan es una academia y no una guardería, ${conIngles.academia.nombre} da clases de inglés de 1 a 18 años según su web.` : ""}`
    : "Ningún centro de la guía lo dice en su propia web a fecha de la última revisión.";

  return {
    slug: SLUG,
    title: "Guarderías en El Cañaveral: escuelas infantiles y con inglés",
    description:
      "Guarderías y escuelas infantiles en El Cañaveral (Madrid): públicas, privadas y con inglés según su propia web, con dirección, teléfono y fuente de cada una.",
    h1: "Guarderías y escuelas infantiles en El Cañaveral, también con inglés",
    intro:
      "Solo entran las fichas de educación infantil que ya están en el directorio: guardería, escuela infantil, preescolar o jardín de infancia. Primero van las que ofrecen inglés según su propia web y después todas, públicas y privadas. Edad, plazas, gestión y horario se copian si la ficha los trae. Cada una enlaza su ficha y su fuente (la web o la ficha de Google). Si la ficha está en una calle que no publicamos, el centro sale sin dirección y sin mapa.",
    conIngles,
    grupos: {
      publica: "Escuelas infantiles públicas",
      privada: "Escuelas infantiles privadas",
      otra: "Otras fichas de educación infantil",
    },
    enlaces: [
      ...(conIngles.items.length ? [{ href: `#${conIngles.id}`, label: "Guarderías con inglés" }] : []),
      { href: "/educacion/", label: "Educación en El Cañaveral" },
      { href: "/blog/mejores-guarderias-el-canaveral/", label: "Ranking de guarderías" },
    ],
    items,
    faq: [
      {
        q: "¿Qué guarderías con inglés hay en El Cañaveral?",
        a: faqIngles,
      },
      {
        q: "¿Qué escuelas infantiles públicas y privadas hay en el directorio?",
        a: `Con el tipo de gestión que trae la ficha, las públicas son ${publicas.join(", ") || "ninguna"}. Las privadas son ${privadas.join(", ") || "ninguna"}. Las demás fichas de esta guía no traen ese dato y no se clasifican.`,
      },
      {
        q: "¿Cuáles de estas fichas están en El Cañaveral?",
        a: `${enBarrio.join(", ")}.`,
      },
    ],
  };
}

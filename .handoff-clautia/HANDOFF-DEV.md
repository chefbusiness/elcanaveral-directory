# HANDOFF-DEV · Clautia sponsor · elcanaveral.info

Preparado por Holding DesignSEO el 8-dic-2026. Diseño aprobado por John para PRs en borrador. **No fusionar sin el OK literal de John.**

## Repo
- **Repo:** `chefbusiness/elcanaveral-directory` · **rama base:** `master` (último commit visto: `ac18d51`)
- Despliegue: Netlify, autodeploy desde la rama base.
- Trabajar en una rama nueva `feat/clautia-sponsor` y abrir un **PR en borrador**.

## Alcance
- **Incluido:**
  - los posts «mejores X» de `/blog/` que pinta `src/pages/blog/[slug].astro` desde `src/data/listicles.json` (**32 entradas, 32 URLs en vivo**);
  - opcional: `guias/[slug]`.
- **Excluido:** anunciate, sponsor, alta, contacto, legales, fichas de negocio, home.
- Textos orientados a comercio local y de barrio.
- Locales: **es** (Astro i18n con un único locale).

## Cambios
### Archivos que se añaden (están junto a este documento, en `files/`)

| Ruta en el repo | Qué es |
|---|---|
| `src/components/sponsors/ClautiaSponsor.astro` | Componente único (variantes `megabanner`, `banner`, `tarjeta`, `topbar`). Sin JS en cliente. Importa su CSS. |
| `src/components/sponsors/clautia-sponsor.css` | Estilos (~10 KB). Todo bajo `.clautia-sponsor` / `.cs-*`, no toca estilos del sitio. |
| `src/components/sponsors/copy.json` | Textos de este sitio para cada locale + código y fecha de la oferta. |
| `public/images/sponsors/clautia/*.svg` | Logos del kit de prensa de clautia.com/prensa, sin modificar (`SHA256SUMS.txt` para comprobarlo). |

Copiar `files/` tal cual sobre la raíz del repo. No hace falta ninguna dependencia nueva.

1. `src/pages/blog/[slug].astro`: **después del bloque del ranking** (~línea 213) y **antes** de «Enlace al directorio completo» (~línea 215):
   `<ClautiaSponsor variant="banner" content={listicle.slug} locale="es" />` (`listicle` ya existe, línea 15).
2. Import: `import ClautiaSponsor from '../../components/sponsors/ClautiaSponsor.astro';`

### Enlaces, UTM y atributos
El componente construye el enlace; no hay que escribirlo a mano:

`https://clautia.com/<locale-clautia>?utm_source=elcanaveral.info&utm_medium=<megabanner|banner|tarjeta|topbar>&utm_campaign=holding_sponsor&utm_content=<content>`

- `utm_content` = la prop `content`: **el slug de la página** en los banners de contenido (`post.slug`, `entry.id`…), y el nombre de la ubicación en las demás (`aliados`, `topbar`).
- Siempre `target="_blank" rel="sponsored noopener"` y un texto oculto «(se abre en una pestaña nueva)» traducido.
- `<locale-clautia>`: clautia.com solo tiene `es`, `en`, `ca`, `eu`, `gl`. El resto de locales va a `/en`. Está en `copy.json → clautiaLocale`.
- EARLYBIRD30 y «−30 %» se escriben igual en todos los idiomas.

### GA4
- **No hay GA4** ni otra analítica en `BaseLayout`.
- **No se añade `ClautiaSponsorTracking`.** Los enlaces llevan de todas formas los atributos `data-clautia-*` y las UTM, así que Clautia ve la atribución en su analítica.
- **Dev: confirme que este repo no carga GA4** (busque `gtag(`/`googletagmanager` en `src/` y en el HTML de la preview). Si lo carga, incluya `ClautiaSponsorTracking.astro` desde `../_shared/component/` en el layout base.

### Caducidad de la oferta (8-feb-2027)
- El bloque de la oferta (−30 % · EARLYBIRD30 · condiciones) **se oculta solo** cuando la fecha de la build es posterior al `2027-02-08 23:59 (hora de Madrid, UTC+1)` (`copy.json → offer.until`). El resto del banner sigue igual.
- El sitio es estático, así que **hay que hacer un rebuild/redeploy el 9-feb-2027** para que desaparezca. Programe un build hook de Netlify ese día o lancen un "Clear cache and deploy" manual.
- Las condiciones se comprobaron el 8-dic-2026 en clautia.com/es/pricing y /pricing: −30 % los 3 primeros meses en planes mensuales, primera suscripción de cada espacio, contratada hasta el 8-feb-2027. No se publica ningún precio.

## Textos por locale
- **es**.

Todos los textos están en `copy.json`. Están adaptados con Opus 5.5 (high), no traducidos palabra por palabra. Trato de «ustedes» o neutro, sin «tú». No mencionan precios ni «beta». **No cambien EARLYBIRD30 ni «−30 %».**

#### `es` → enlace `https://clautia.com/es`

| Campo | Texto |
|---|---|
| Etiqueta | Patrocinado |
| Antetítulo | Clautia · Comercio de barrio |
| Megabanner · titular | Que el barrio vea las novedades de su tienda cada semana |
| Megabanner · texto | Clautia redacta, programa y publica ofertas, horarios y novedades en 10 redes, para ayudar a llevar vecinos y clientes hasta su puerta. |
| Megabanner · CTA | Conocer Clautia |
| Banner en contenido · titular | Tienda, taller o consulta: sus redes, con un agente de IA |
| Banner en contenido · texto | Clautia publica también en Google Business Profile, y el agente confirma antes de publicar al momento. |
| Banner en contenido · CTA | Ver Clautia |
| Chips | 10 redes sociales · Marcas ilimitadas · Calendario por marca · LinkedIn: perfil o Página |
| Oferta · etiqueta | Oferta de lanzamiento |
| Oferta · cifra | −30 % |
| Oferta · línea | los 3 primeros meses en los planes mensuales |
| Oferta · línea con código | los 3 primeros meses en planes mensuales con el código EARLYBIRD30 |
| Oferta · letra pequeña | Para la primera suscripción de cada espacio, contratada hasta el 8 de febrero de 2027. |
| Alt del logo | Logotipo de Clautia, gestor agéntico de redes sociales |
| Pestaña nueva (oculto) | (se abre en una pestaña nueva) |

### Definición de terminado
1. `npm run build` (o el script de build del repo) en verde, sin avisos nuevos.
2. **PR en borrador** contra `master`, con el título `feat(sponsor): Clautia banner (elcanaveral.info)`. **No se fusiona.**
3. Enlace a la preview de Netlify en el PR.
4. Capturas de escritorio (1440 px) y móvil (390 px) de:
   - una página de contenido con el banner (un «mejores X» de `/blog/`);
   - una página excluida (`/anunciate/` o `/alta/`) donde se vea que **no hay banner**.
5. Sin desplazamiento de layout (CLS ≈ 0; las imágenes llevan width y height) y **sin scroll horizontal a 390 px**.
6. En el PR, una lista de las URLs de preview que comprobaron y de cada locale probado, con el `href` final de un enlace por locale.
7. **Fusionar necesita el OK literal de John.** Ningún bot ni ninguna persona puede aprobarlo en su nombre.

## Notas y bloqueos
- Son 32 posts, no unos 38 como se dijo al principio.
- No hay analítica en el repo: los clics se miden solo con las UTM.

/**
 * Guide content — the "money pages" and the search/answer-engine surface.
 *
 * Structure note: every guide opens with `answer` — a 2–3 sentence direct
 * answer to the question in the title. That block is what AI Overviews and
 * answer engines extract, and it is also the fastest thing for a human to
 * read. The long-form sections follow.
 *
 * Honesty note: figures here are either cited to a source with a date, or
 * omitted. There are no invented medians, no estimated growth rates, and no
 * predicted prices. Where the honest answer is "this changes and you must
 * check," the guide says that instead of manufacturing a number.
 */

export type GuideCategory =
  | "market"
  | "flood"
  | "str"
  | "recovery"
  | "moving"
  | "insurance"
  | "mortgage"
  | "audience";

export interface GuideTable {
  caption: string;
  columns: string[];
  rows: string[][];
  note?: string;
}

export interface GuideSection {
  heading: string;
  /** Anchor id, generated from the heading when omitted. */
  id?: string;
  body: string[];
  bullets?: string[];
  table?: GuideTable;
}

export interface GuideSource {
  label: string;
  url: string;
  lastUpdated: string;
}

export interface Guide {
  slug: string;
  title: string;
  category: GuideCategory;
  /** 2–3 sentences. Used as the meta description and the direct answer block. */
  answer: string;
  excerpt: string;
  sections: GuideSection[];
  sources: GuideSource[];
  /** Slugs of related neighborhoods, guides, or blog posts. */
  relatedNeighborhoods?: string[];
  relatedGuides?: string[];
  disclaimer?: string;
  /** BCP-47 locale this content is written in. Spanish bodies are optional. */
  es?: {
    title: string;
    answer: string;
    excerpt: string;
    sections: GuideSection[];
  };
}

export const GUIDE_CATEGORY_LABELS: Record<GuideCategory, string> = {
  market: "Market",
  flood: "Flood & insurance",
  str: "Short-term rentals",
  recovery: "Helene recovery",
  moving: "Moving",
  insurance: "Home insurance",
  mortgage: "Mortgage",
  audience: "Buying by audience",
};

export const GUIDE_DISCLAIMER =
  "Disclaimer: this guide is informational and not a substitute for an official determination, insurance assessment, legal advice, or a licensed professional's opinion. Rules, rates, and programs change. Verify with the cited official sources before making decisions about a property.";

export const GUIDES: Guide[] = [
  {
    slug: "asheville-market-overview",
    title: "Asheville real estate market overview",
    category: "market",
    answer:
      "Buncombe County's housing market is shaped by a hard constraint: the buildable land is limited by mountains, national forest, and floodplain, so supply cannot expand the way it does in flat metros. Prices vary enormously by area — from the high-rise condominiums downtown to the rural parcels in Fairview — and the county's own tax records are the only reliable public source for a specific property's assessed value.",
    excerpt:
      "What actually drives prices in Buncombe County, where the data comes from, and how to check any specific property against the public record.",
    sections: [
      {
        heading: "What makes this market different",
        body: [
          "Most metro housing markets respond to demand by building outward. Buncombe County cannot do that. The county is bounded by the Pisgah and Cherokee national forests, the Blue Ridge escarpment, and steep terrain that makes large-scale subdivision expensive or impossible. What gets built tends to be infill, redevelopment, or construction on marginal slopes.",
          "The practical consequence is that demand shocks show up in price rather than in new supply. It also means that two houses a few miles apart can sit in completely different markets — one walkable and scarce, the other car-dependent with room to grow.",
        ],
      },
      {
        heading: "Where the real numbers come from",
        body: [
          "Buncombe County publishes property records, assessed values, and sales data through its own systems. The county tax portal is the authoritative source for an assessed value, and the Register of Deeds holds the recorded transactions.",
          "What the county does not publish is a clean, queryable median-sale-price series by neighborhood. Any site quoting a precise neighborhood median is either licensing data from a multiple listing service or estimating it. This site does neither, which is why the neighborhood pages describe price bands qualitatively and point you at the county records instead.",
        ],
        bullets: [
          "Assessed value and tax history: Buncombe County tax portal",
          "Recorded sales and deeds: Buncombe County Register of Deeds",
          "Flood zone and zoning: Buncombe County GIS",
          "Permits and damage records: Buncombe County open data",
        ],
      },
      {
        heading: "The segments, roughly",
        body: [
          "Downtown and the close-in historic neighborhoods carry the highest per-square-foot pricing, and the inventory there is dominated by condominiums downtown and large older houses in Montford and Grove Park.",
          "The west side — West Asheville in particular — has the strongest combination of walkability and single-family housing, which is why it commands a premium over areas with comparable housing but no walkable commercial street.",
          "South Asheville and Arden offer newer subdivisions and interstate access at a lower price point, and the western and eastern county communities are where larger lots and lower entry prices are concentrated.",
        ],
        table: {
          caption: "How the main areas differ",
          columns: ["Area", "Housing type", "Walkability", "Price position"],
          rows: [
            ["Downtown", "Condominiums and lofts", "Highest", "Highest per sq ft"],
            ["West Asheville", "1920s bungalows, infill", "High on Haywood Rd", "High"],
            ["Montford / Grove Park", "Large historic houses", "Moderate", "High"],
            ["North Asheville", "Mixed, 1920s to new", "Mixed", "Upper-middle"],
            ["South Asheville / Arden", "1980s–2000s subdivisions", "Low", "Middle"],
            ["Black Mountain / Weaverville", "In-town and edge", "Good in town", "Middle"],
            ["Fairview / Enka-Candler", "Larger rural parcels", "None", "Lower-middle"],
          ],
          note: "Qualitative comparison, not a price index. Confirm any specific property with the county record and a licensed appraiser.",
        },
      },
      {
        heading: "What this market does not tell you",
        body: [
          "It does not tell you whether a specific house is priced correctly. That requires an appraisal or a careful comparison of closed sales for genuinely comparable properties, and it is the one thing a broad market overview cannot substitute for.",
          "It also does not tell you what will happen next. Anyone forecasting Buncombe County prices with confidence is guessing, and the honest position is that the market's direction depends on factors — interest rates, insurance availability, post-Helene recovery — that are not predictable from the housing data alone.",
        ],
      },
    ],
    sources: [
      {
        label: "Buncombe County Tax Department",
        url: "https://www.buncombenc.gov/581/Tax-Department",
        lastUpdated: "As of December 2026",
      },
      {
        label: "Buncombe County Register of Deeds",
        url: "https://www.buncombenc.gov/190/Register-of-Deeds",
        lastUpdated: "As of December 2026",
      },
      {
        label: "Buncombe County GIS",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "County-maintained",
      },
    ],
    relatedNeighborhoods: ["downtown-asheville", "west-asheville", "black-mountain"],
    relatedGuides: ["flood-zones-and-insurance", "str-rules-city-vs-county"],
    es: {
      title: "Panorama del mercado inmobiliario de Asheville",
      answer:
        "El mercado de vivienda del condado de Buncombe está limitado por una restricción física: el terreno edificable es escaso por las montañas, el bosque nacional y la llanura de inundación, así que la oferta no puede crecer como en una metrópolis plana. Los precios varían enormemente según la zona, y los registros fiscales del condado son la única fuente pública fiable para el valor tasado de una propiedad concreta.",
      excerpt:
        "Qué determina realmente los precios en el condado de Buncombe, de dónde vienen los datos y cómo comprobar cualquier propiedad concreta con el registro público.",
      sections: [
        {
          heading: "Qué hace distinto a este mercado",
          body: [
            "La mayoría de los mercados responde a la demanda construyendo hacia afuera. El condado de Buncombe no puede. Está limitado por los bosques nacionales de Pisgah y Cherokee, el escape de Blue Ridge y un terreno empinado que hace que la subdivisión a gran escala sea cara o imposible. Lo que se construye tiende a ser relleno, reurbanización o construcción en pendientes marginales.",
            "La consecuencia práctica es que los cambios en la demanda se reflejan en el precio y no en nueva oferta. También significa que dos casas a pocos kilómetros pueden estar en mercados completamente distintos: una transitable y escasa, la otra dependiente del automóvil con espacio para crecer.",
          ],
        },
        {
          heading: "De dónde vienen los números reales",
          body: [
            "El condado de Buncombe publica registros de propiedades, valores tasados y datos de ventas a través de sus propios sistemas. El portal fiscal del condado es la fuente autorizada para un valor tasado, y el Registro de Escrituras conserva las transacciones registradas.",
            "Lo que el condado no publica es una serie limpia de precio medio de venta por barrio. Cualquier sitio que cite una mediana precisa por barrio está licenciando datos de un servicio de listados o estimándola. Este sitio no hace ninguna de las dos cosas: por eso las páginas de barrios describen rangos de precio cualitativos y te remiten a los registros del condado.",
          ],
        },
        {
          heading: "Los segmentos, a grandes rasgos",
          body: [
            "El centro y los barrios históricos cercanos concentran el precio por pie cuadrado más alto, con inventario dominado por condominios en el centro y casas antiguas grandes en Montford y Grove Park.",
            "El lado oeste — especialmente West Asheville — tiene la mejor combinación de transitabilidad y vivienda unifamiliar, y por eso cotiza con prima frente a zonas con vivienda comparable pero sin una calle comercial transitable.",
            "El sur de Asheville y Arden ofrecen urbanizaciones más nuevas y acceso a la interestatal a un precio menor, y las comunidades del oeste y este del condado concentran las parcelas grandes y los precios de entrada más bajos.",
          ],
        },
        {
          heading: "Lo que este mercado no te dice",
          body: [
            "No te dice si una casa concreta tiene el precio correcto. Eso requiere una tasación o una comparación cuidadosa de ventas cerradas de propiedades realmente comparables, y es lo único que un panorama general no puede sustituir.",
            "Tampoco te dice qué pasará después. Quien pronostique los precios del condado de Buncombe con confianza está adivinando. La posición honesta es que la dirección del mercado depende de factores — tasas de interés, disponibilidad de seguros, recuperación tras Helene — que no son predecibles solo con los datos de vivienda.",
          ],
        },
      ],
    },
  },
  {
    slug: "flood-zones-and-insurance",
    title: "Flood zones in Asheville and what they mean for insurance",
    category: "flood",
    answer:
      "FEMA's flood zones are letters: A, AE, AH, AO, AR, A99, V, and VE mark Special Flood Hazard Areas where federally backed mortgages require flood insurance, while X marks moderate-to-low risk where it is not required. In Buncombe County the most common high-risk designation is Zone AE. The zone on the map is not the same thing as a property's actual flood history, and the only authoritative answer for a specific address is the current effective FEMA map.",
    excerpt:
      "What each FEMA zone letter means, when flood insurance is required, what a LOMA changes, and how to check a specific Buncombe County address.",
    sections: [
      {
        heading: "The letters, and what triggers the insurance requirement",
        body: [
          "FEMA's National Flood Hazard Layer labels every mapped area with a zone code. The ones that matter most are the Special Flood Hazard Areas (SFHA): A, AE, AH, AO, AR, A99, V, and VE. If a property sits in one of these and the buyer is using a federally backed mortgage, flood insurance is required by the lender.",
          "The distinction between the letters is about how the risk is modeled rather than whether it exists. Zone AE has a defined base flood elevation. Zones AH and AO describe shallow flooding. Zone A is an approximate study without detailed elevation data. Zones V and VE are coastal high-hazard designations, which are rare in western North Carolina.",
        ],
        table: {
          caption: "FEMA flood zones and the insurance requirement",
          columns: ["Zone", "Special Flood Hazard Area?", "Flood insurance required?", "What it means"],
          rows: [
            ["A", "Yes", "Yes, for federally backed loans", "High risk, approximate study, no detailed elevation"],
            ["AE", "Yes", "Yes, for federally backed loans", "High risk with a defined base flood elevation"],
            ["AH", "Yes", "Yes, for federally backed loans", "Shallow ponding, 1–3 feet typically"],
            ["AO", "Yes", "Yes, for federally backed loans", "Shallow sheet flow, 1–3 feet typically"],
            ["AR", "Yes", "Yes, for federally backed loans", "Temporarily high risk pending flood control work"],
            ["A99", "Yes", "Yes, for federally backed loans", "High risk protected by a federal flood control system"],
            ["V / VE", "Yes", "Yes, for federally backed loans", "Coastal high hazard with wave action"],
            ["X (unshaded)", "No", "No", "Moderate-to-low risk outside the 0.2% annual chance area"],
            ["X (shaded)", "No", "No, but strongly advised", "Moderate risk, 0.2% annual chance"],
            ["D", "Undetermined", "Varies", "A gap in the data — worth investigating before buying"],
          ],
          note: "This table describes the FEMA classification framework. It is not a determination for any property. Confirm with FEMA's current effective map and your lender.",
        },
      },
      {
        heading: "What a LOMA actually does",
        body: [
          "A Letter of Map Amendment (LOMA) is the formal mechanism a property owner uses to correct a flood designation that is wrong — typically because the structure sits on natural high ground that the map's coarse resolution did not capture. A Letter of Map Revision (LOMR) does the same for changes to the map itself, including fill or channel work.",
          "A LOMA matters more than the letter on the map in some cases, because a lender will generally accept it as evidence that the mandatory insurance requirement does not apply. If a property has one, ask for it. If a neighboring property has one and yours does not, that is a reason to look closely rather than to assume the result carries over.",
        ],
      },
      {
        heading: "Why the map is not the whole story",
        body: [
          "The flood map answers one question: is this property inside a mapped high-risk area? It does not answer whether the property has flooded, whether the drainage on the site works, or whether water arrives from a direction the map does not model.",
          "Buncombe County's terrain makes this concrete. Steep slopes concentrate runoff, small tributaries flood out of proportion to their mapped footprint, and a parcel at the top of a hollow can take water from the entire slope above it. Hurricane Helene in September 2024 demonstrated this across the county in ways the mapped zones did not fully anticipate.",
        ],
        bullets: [
          "Check the FEMA zone for the specific address",
          "Check the county's effective DFIRM and NC FRIS layers, which sometimes differ from the federal map",
          "Ask the seller for any history of water in the structure, and ask for a LOMA if one exists",
          "Get a flood insurance quote before making an offer, not after",
          "Have the inspector look specifically at drainage, grading, and the foundation",
        ],
      },
      {
        heading: "Insurance, in practical terms",
        body: [
          "Flood insurance is a separate policy from homeowners insurance, and it is not included in a standard homeowners policy. In an SFHA, a lender will require it. Outside an SFHA, it is optional but frequently worth pricing — particularly for properties near a drainage, at the bottom of a slope, or with a basement.",
          "Premiums are set by elevation relative to the base flood elevation, the zone, and the structure's characteristics. Two houses on the same street can carry materially different premiums because their finished floor elevations differ. That is why a quote for the specific structure is more useful than any general statement about what flood insurance costs in the area.",
        ],
      },
    ],
    sources: [
      {
        label: "FEMA National Flood Hazard Layer",
        url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
        lastUpdated: "Current effective FIRMs",
      },
      {
        label: "FEMA — Letters of Map Change",
        url: "https://www.fema.gov/flood-maps/change-your-flood-zone",
        lastUpdated: "Current",
      },
      {
        label: "NC Flood Risk Information System (FRIS)",
        url: "https://fris.nc.gov",
        lastUpdated: "State-maintained",
      },
      {
        label: "Buncombe County GIS",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "Effective DFIRM/FRIS",
      },
    ],
    relatedNeighborhoods: ["river-arts-district", "biltmore-village", "swannanoa"],
    relatedGuides: ["buying-after-helene", "home-insurance-western-nc"],
    es: {
      title: "Zonas de inundación en Asheville y qué significan para el seguro",
      answer:
        "Las zonas de inundación de FEMA son letras: A, AE, AH, AO, AR, A99, V y VE marcan Zonas Especiales de Riesgo de Inundación donde las hipotecas con respaldo federal exigen seguro de inundación, mientras que X marca riesgo moderado a bajo donde no se exige. En el condado de Buncombe la designación de alto riesgo más común es la Zona AE. La zona del mapa no es lo mismo que el historial real de inundación de una propiedad, y la única respuesta autorizada para una dirección concreta es el mapa vigente de FEMA.",
      excerpt:
        "Qué significa cada letra de zona de FEMA, cuándo se exige seguro de inundación, qué cambia una LOMA y cómo comprobar una dirección concreta del condado de Buncombe.",
      sections: [
        {
          heading: "Las letras y qué activa la exigencia de seguro",
          body: [
            "La Capa Nacional de Riesgo de Inundación de FEMA etiqueta cada zona cartografiada con un código. Los que más importan son las Zonas Especiales de Riesgo de Inundación: A, AE, AH, AO, AR, A99, V y VE. Si una propiedad está en una de ellas y el comprador usa una hipoteca con respaldo federal, el prestamista exige seguro de inundación.",
            "La diferencia entre las letras tiene que ver con cómo se modela el riesgo, no con si existe. La Zona AE tiene una elevación de inundación base definida. Las zonas AH y AO describen inundación poco profunda. La Zona A es un estudio aproximado sin datos detallados de elevación. Las zonas V y VE son designaciones costeras de alto riesgo, poco frecuentes en el oeste de Carolina del Norte.",
          ],
        },
        {
          heading: "Qué hace realmente una LOMA",
          body: [
            "Una Carta de Enmienda al Mapa (LOMA) es el mecanismo formal que usa un propietario para corregir una designación de inundación errónea, normalmente porque la estructura está sobre terreno natural alto que la resolución gruesa del mapa no captó. Una Carta de Revisión del Mapa (LOMR) hace lo mismo para cambios en el propio mapa.",
            "Una LOMA importa más que la letra del mapa en algunos casos, porque un prestamista generalmente la aceptará como prueba de que la exigencia obligatoria de seguro no aplica. Si una propiedad tiene una, pídela. Si una propiedad vecina tiene una y la tuya no, eso es motivo para mirar de cerca y no para asumir que el resultado se traslada.",
          ],
        },
        {
          heading: "Por qué el mapa no lo cuenta todo",
          body: [
            "El mapa de inundación responde a una pregunta: ¿está esta propiedad dentro de una zona de alto riesgo cartografiada? No responde si la propiedad se ha inundado, si el drenaje del sitio funciona o si el agua llega desde una dirección que el mapa no modela.",
            "El terreno del condado de Buncombe lo hace concreto. Las pendientes pronunciadas concentran la escorrentía, los pequeños afluentes se desbordan de forma desproporcionada respecto a su huella cartografiada, y una parcela en lo alto de un valle puede recibir agua de toda la ladera superior. El huracán Helene en septiembre de 2024 lo demostró en todo el condado de formas que las zonas cartografiadas no anticiparon del todo.",
          ],
        },
        {
          heading: "El seguro, en términos prácticos",
          body: [
            "El seguro de inundación es una póliza separada del seguro de vivienda y no está incluido en una póliza estándar. En una Zona Especial de Riesgo de Inundación, el prestamista lo exigirá. Fuera de ella es opcional, pero a menudo vale la pena cotizarlo, sobre todo en propiedades cerca de un drenaje, al pie de una pendiente o con sótano.",
            "Las primas se fijan según la elevación respecto a la elevación de inundación base, la zona y las características de la estructura. Dos casas en la misma calle pueden tener primas muy distintas porque sus elevaciones de piso terminado difieren. Por eso una cotización para la estructura concreta es más útil que cualquier afirmación general sobre el costo del seguro en la zona.",
          ],
        },
      ],
    },
  },
  {
    slug: "str-rules-city-vs-county",
    title: "Short-term rental rules: City of Asheville vs. Buncombe County",
    category: "str",
    answer:
      "Whether a property can legally operate as a short-term rental in Buncombe County depends first on jurisdiction, not on the property itself. Inside Asheville city limits, the 2018 ordinance generally prohibits whole-home short-term rentals outside designated resort districts, while permitting owner-occupied homestays in some residential zones with a city permit. In unincorporated Buncombe County the rules are materially different and generally more permissive. Separate incorporated towns set their own rules entirely.",
    excerpt:
      "The jurisdiction question that decides everything, what the 2018 city ordinance actually restricts, and where county and town rules diverge.",
    sections: [
      {
        heading: "The first question is jurisdiction, not zoning",
        body: [
          "Most discussions of short-term rental rules start with zoning districts. In Buncombe County that is the second question. The first is whether the property is inside Asheville city limits, in unincorporated county territory, or inside one of the separately incorporated towns.",
          "The county contains four incorporated municipalities in addition to Asheville: Black Mountain, Weaverville, Woodfin, and Montreat. Each sets its own zoning and its own rental rules. A property in Black Mountain is not governed by Asheville's ordinance, and a property in unincorporated Swannanoa is not either.",
        ],
        table: {
          caption: "Where the rules come from",
          columns: ["Jurisdiction", "Governing body", "What applies"],
          rows: [
            ["City of Asheville", "City of Asheville", "2018 short-term rental ordinance plus city zoning"],
            ["Unincorporated Buncombe County", "Buncombe County", "County zoning and county ordinances; generally more permissive"],
            ["Black Mountain", "Town of Black Mountain", "Town zoning and town ordinances"],
            ["Weaverville", "Town of Weaverville", "Town zoning and town ordinances"],
            ["Woodfin", "Town of Woodfin", "Town zoning and town ordinances"],
            ["Montreat", "Town of Montreat", "Town zoning and town ordinances"],
          ],
          note: "Jurisdiction is determined by the property's location, not by its mailing address or ZIP code. The lookup resolves jurisdiction from county GIS for a specific point.",
        },
      },
      {
        heading: "Inside Asheville: whole-home vs. homestay",
        body: [
          "The city's 2018 ordinance draws a sharp line between two different things, and conflating them is where most confusion starts.",
          "A whole-home short-term rental — renting the entire dwelling for fewer than 30 days while nobody lives there — is generally prohibited inside city limits outside designated resort zoning districts. Asheville has a very small number of resort districts, and unless a property is inside one, the answer for a whole-home rental is generally no.",
          "An owner-occupied homestay — renting one or two rooms in the home where the owner actually lives — may be permitted in residential zoning districts with a city permit. That is a meaningfully different use, and it comes with a permit requirement and occupancy limits.",
        ],
        bullets: [
          "Whole-home STR: generally prohibited outside resort districts",
          "Homestay (owner-occupied, 1–2 rooms): may be permitted with a city permit",
          "Resort districts: the small set of zones where whole-home rentals may be permitted",
          "Permit status: must be confirmed with the City of Asheville directly",
        ],
      },
      {
        heading: "Outside the city",
        body: [
          "Unincorporated Buncombe County's posture on short-term rentals is materially different from the city's and is generally more permissive. That does not mean unregulated. It means the applicable rules are the county's rules, and they should be confirmed for the specific property.",
          "The incorporated towns are a third category entirely. Each has its own ordinance, and their positions have changed over time. Treat any statement about \"Buncombe County\" rental rules as inapplicable to a property inside Black Mountain, Weaverville, Woodfin, or Montreat.",
        ],
      },
      {
        heading: "The HOA overlay, which zoning cannot override",
        body: [
          "Every short-term rental analysis has a layer above zoning: private covenants. Homeowners associations and deed restrictions can prohibit rentals of any duration regardless of what the zoning ordinance permits, and no public dataset reliably captures every covenant in the county.",
          "This is the one part of the question a lookup tool genuinely cannot answer. If a property is in a subdivision with an association, read the covenants before relying on any zoning-based conclusion.",
        ],
      },
    ],
    sources: [
      {
        label: "Buncombe County GIS (jurisdiction and zoning)",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "Current zoning overlay",
      },
      {
        label: "City of Asheville — Short-term rentals",
        url: "https://www.ashevillenc.gov",
        lastUpdated: "City-maintained",
      },
      {
        label: "Town of Black Mountain",
        url: "https://www.townofblackmountain.org",
        lastUpdated: "Town-maintained",
      },
      {
        label: "Town of Weaverville",
        url: "https://www.weavervillenc.org",
        lastUpdated: "Town-maintained",
      },
    ],
    relatedNeighborhoods: ["downtown-asheville", "black-mountain", "weaverville"],
    relatedGuides: ["asheville-market-overview", "best-neighborhoods-investors"],
    es: {
      title: "Reglas de alquiler a corto plazo: ciudad de Asheville frente al condado de Buncombe",
      answer:
        "Si una propiedad puede operar legalmente como alquiler a corto plazo en el condado de Buncombe depende primero de la jurisdicción, no de la propiedad. Dentro de los límites de la ciudad de Asheville, la ordenanza de 2018 generalmente prohíbe los alquileres de vivienda completa fuera de los distritos turísticos designados, aunque permite los alojamientos de anfitrión residente en algunas zonas residenciales con permiso municipal. En el condado no incorporado las reglas son sustancialmente distintas y generalmente más permisivas. Los municipios incorporados separados establecen sus propias reglas.",
      excerpt:
        "La cuestión de jurisdicción que lo decide todo, qué restringe realmente la ordenanza municipal de 2018 y dónde divergen las reglas del condado y de los municipios.",
      sections: [
        {
          heading: "La primera pregunta es la jurisdicción, no la zonificación",
          body: [
            "La mayoría de las discusiones sobre alquiler a corto plazo empiezan por los distritos de zonificación. En el condado de Buncombe esa es la segunda pregunta. La primera es si la propiedad está dentro de los límites de la ciudad de Asheville, en territorio no incorporado del condado o dentro de uno de los municipios incorporados por separado.",
            "El condado contiene cuatro municipios incorporados además de Asheville: Black Mountain, Weaverville, Woodfin y Montreat. Cada uno establece su propia zonificación y sus propias reglas de alquiler. Una propiedad en Black Mountain no se rige por la ordenanza de Asheville, y una en Swannanoa no incorporado tampoco.",
          ],
        },
        {
          heading: "Dentro de Asheville: vivienda completa frente a alojamiento de anfitrión",
          body: [
            "La ordenanza municipal de 2018 traza una línea clara entre dos cosas distintas, y confundirlas es donde empieza la mayor parte de la confusión.",
            "Un alquiler de vivienda completa — alquilar toda la vivienda por menos de 30 días sin que nadie viva allí — está generalmente prohibido dentro de los límites de la ciudad fuera de los distritos turísticos designados. Asheville tiene muy pocos distritos turísticos, y salvo que una propiedad esté dentro de uno, la respuesta para un alquiler de vivienda completa es generalmente no.",
            "Un alojamiento de anfitrión residente — alquilar una o dos habitaciones en la vivienda donde el propietario vive realmente — puede permitirse en distritos residenciales con un permiso municipal. Es un uso claramente distinto y conlleva un requisito de permiso y límites de ocupación.",
          ],
        },
        {
          heading: "Fuera de la ciudad",
          body: [
            "La postura del condado de Buncombe no incorporado sobre el alquiler a corto plazo es sustancialmente distinta de la municipal y generalmente más permisiva. Eso no significa sin regulación: significa que las reglas aplicables son las del condado y deben confirmarse para la propiedad concreta.",
            "Los municipios incorporados son una tercera categoría. Cada uno tiene su propia ordenanza, y sus posiciones han cambiado con el tiempo. Cualquier afirmación sobre las reglas del «condado de Buncombe» no aplica a una propiedad dentro de Black Mountain, Weaverville, Woodfin o Montreat.",
          ],
        },
        {
          heading: "La capa de la asociación de propietarios",
          body: [
            "Todo análisis de alquiler a corto plazo tiene una capa por encima de la zonificación: los pactos privados. Las asociaciones de propietarios y las restricciones de escritura pueden prohibir alquileres de cualquier duración independientemente de lo que permita la ordenanza, y ningún conjunto de datos públicos recoge de forma fiable todos los pactos del condado.",
            "Esta es la única parte de la pregunta que una herramienta de consulta no puede responder. Si una propiedad está en una urbanización con asociación, lee los pactos antes de confiar en cualquier conclusión basada en la zonificación.",
          ],
        },
      ],
    },
  },
  {
    slug: "buying-after-helene",
    title: "Buying property in Buncombe County after Hurricane Helene",
    category: "recovery",
    answer:
      "Hurricane Helene struck western North Carolina in September 2024 and caused severe flooding and property damage across Buncombe County, concentrated along the French Broad and Swannanoa river corridors and their tributaries. For a buyer, the practical question is not whether an area flooded but whether a specific parcel has a county damage record, what the current flood map shows, and what the structure's own history is. Buncombe County publishes per-parcel damage records through its open data, and the lookup checks them.",
    excerpt:
      "What the county's records can and cannot tell you about a specific property, and the verification steps that matter when buying after a flood.",
    sections: [
      {
        heading: "What actually happened",
        body: [
          "Helene moved through western North Carolina in late September 2024. Rainfall across the mountains produced flooding well beyond mapped floodplain boundaries in places, and the Swannanoa Valley and the French Broad corridor were among the hardest-hit areas. The storm caused property loss and loss of life across the region.",
          "That context matters for a buyer, and it warrants a straightforward tone rather than a market narrative. People lost homes here. The purpose of checking the record is to make an informed decision about a specific property, not to treat the storm as a pricing opportunity.",
        ],
      },
      {
        heading: "What the county's records show",
        body: [
          "Buncombe County publishes a per-parcel dataset of reported Helene damage through its open data portal, derived from the county's Accela permitting system. The lookup resolves a parcel from the address and checks whether that parcel appears in the dataset, reporting the county's damage type when it does.",
          "Two limits matter. First, the dataset reflects records reported to the county — a parcel with no row is not proof that nothing happened, and the tool says so plainly. Second, the match is by address against the county's own parcel address table, not by drawing a polygon around a geocoded point. Matching by address avoids the failure mode where a street-centerline coordinate lands in a neighbor's parcel and reports someone else's damage.",
        ],
        bullets: [
          "A record found: the county has a reported damage entry for that parcel",
          "No record found: the county has no reported entry — not a guarantee of no damage",
          "Parcel not matched: the address could not be resolved to a county parcel, and no conclusion is drawn",
          "Source unreachable: the panel says so and links to the county's own portal",
        ],
      },
      {
        heading: "The verification steps that actually matter",
        body: [
          "Start with the county damage record and the current flood map for the address. Then go beyond both.",
          "Ask the seller directly, in writing, whether the structure took water during Helene or any prior event. A seller's disclosure in North Carolina covers known material defects, and water intrusion is exactly the kind of thing that belongs in that conversation.",
          "Have the inspection look specifically for evidence of water: staining at the foundation, silt lines, recent drywall or flooring replacement, and freshly painted lower walls. Post-flood remediation is often done well and equally often done quickly.",
          "Check permit history for post-storm work. Structural repair, electrical replacement, and elevation changes generally require permits, and permitted work is documented.",
        ],
      },
      {
        heading: "Insurance is the decision, not the afterthought",
        body: [
          "Flood insurance availability and cost can change a purchase decision entirely after a major flood event. Get a quote for the specific structure before you are under contract, and confirm that the property is currently insurable at all.",
          "Ask about prior claims on the property — claims history can affect both eligibility and premium, and some carriers will decline a property with a significant flood claim history. This is a conversation with an insurance agent who writes in western North Carolina, not something a public dataset can answer.",
        ],
      },
    ],
    sources: [
      {
        label: "Buncombe County open data — Helene damage parcels",
        url: "https://data.buncombenc.gov/",
        lastUpdated: "County-maintained",
      },
      {
        label: "Buncombe County GIS (Accela address records)",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "County-maintained",
      },
      {
        label: "NC Department of Public Safety",
        url: "https://www.ncdps.gov",
        lastUpdated: "Ongoing",
      },
      {
        label: "FEMA National Flood Hazard Layer",
        url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
        lastUpdated: "Current effective FIRMs",
      },
    ],
    relatedNeighborhoods: ["swannanoa", "biltmore-village", "river-arts-district"],
    relatedGuides: ["flood-zones-and-insurance", "home-insurance-western-nc"],
  },
  {
    slug: "moving-to-asheville",
    title: "Moving to Asheville: what to know before you choose an area",
    category: "moving",
    answer:
      "The three decisions that shape a move to Asheville are the same three that shape a purchase: which side of the county you want, whether you need to be inside the city limits, and how much car dependence you can accept. Buncombe County has walkable historic neighborhoods, car-oriented suburbs, and genuinely rural areas within a thirty-minute drive of downtown, and the difference between them is larger than the difference between most metro suburbs.",
    excerpt:
      "How to narrow down where to live, what the commute actually looks like, and the practical details people miss when moving to western North Carolina.",
    sections: [
      {
        heading: "Start with the car question",
        body: [
          "The single most useful filter for a move here is how much driving you are willing to do. Downtown, West Asheville, and parts of Montford and South Slope are genuinely walkable — you can do most errands on foot and reach downtown without a car.",
          "North Asheville, Kenilworth, and South Slope's side streets are walkable within the neighborhood but generally require a short drive for errands. East Asheville, Haw Creek, and Arden are car-oriented. Fairview and much of Enka-Candler are rural, and every trip is a drive on a mountain road.",
          "Choose the category before you choose the neighborhood. It eliminates most of the county quickly, and it is the decision people most often regret getting wrong.",
        ],
      },
      {
        heading: "City limits or county?",
        body: [
          "This matters more than it does in most places because the rules genuinely differ. Asheville city limits mean city zoning and the 2018 short-term rental ordinance. Unincorporated county means county zoning and a materially different rental posture. The separate towns — Black Mountain, Weaverville, Woodfin, Montreat — each have their own.",
          "It also affects services. City residents get city police and city services. County residents get county services. And it affects taxes: the county rate applies countywide, but city and special district rates stack on top depending on where the property sits.",
        ],
        table: {
          caption: "What changes at the city line",
          columns: ["", "Inside Asheville city limits", "Unincorporated Buncombe County"],
          rows: [
            ["Zoning authority", "City of Asheville", "Buncombe County"],
            ["Short-term rental rules", "2018 city ordinance", "County rules, generally more permissive"],
            ["Schools", "Often Asheville City Schools", "Buncombe County Schools"],
            ["Services", "City police and services", "County sheriff and services"],
            ["Taxes", "County plus city plus any special district", "County plus any special district"],
          ],
          note: "Simplified. Individual parcels vary, particularly at the boundaries. Confirm with the county tax office and the relevant planning department.",
        },
      },
      {
        heading: "The commute, honestly",
        body: [
          "Buncombe County's road network is constrained by terrain, and there is no meaningful rail transit. Asheville Rides Transit runs bus routes that work well for downtown-adjacent neighborhoods and less well everywhere else.",
          "Downtown to Black Mountain is roughly twenty to thirty minutes by car via Interstate 40. Downtown to Weaverville is fifteen to twenty-five. Downtown to Fairview is twenty to thirty on mountain roads. Those numbers hold up except during the morning and evening peaks, when the interstate interchanges behave the way interstate interchanges do.",
        ],
      },
      {
        heading: "Practical details people miss",
        body: [
          "Utilities vary by location. City water and sewer cover much of the city and some of the county; other parcels are on well and septic. That distinction affects both cost and what you can build, and it is not always obvious from a listing.",
          "Internet availability varies as well, particularly on the rural edges. Confirm the specific service and speed at the specific address rather than assuming county-wide coverage.",
          "Finally, elevation and slope are practical facts, not just views. A steep driveway is a snow-and-ice problem every winter, and a north-facing slope holds ice longer than the listing photos suggest.",
        ],
        bullets: [
          "Confirm water and sewer versus well and septic for the specific parcel",
          "Confirm internet service and speed at the address",
          "Visit the driveway and the access road in person",
          "Ask about the roof age and the heating system — mountain winters are harder on both",
          "Check the flood zone even if the property is not near an obvious river",
        ],
      },
    ],
    sources: [
      {
        label: "Buncombe County GIS",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "County-maintained",
      },
      {
        label: "Buncombe County Tax Department",
        url: "https://www.buncombenc.gov/581/Tax-Department",
        lastUpdated: "As of December 2026",
      },
      {
        label: "City of Asheville",
        url: "https://www.ashevillenc.gov",
        lastUpdated: "City-maintained",
      },
    ],
    relatedNeighborhoods: ["west-asheville", "black-mountain", "weaverville"],
    relatedGuides: ["asheville-market-overview", "best-neighborhoods-families"],
    es: {
      title: "Mudarse a Asheville: qué saber antes de elegir una zona",
      answer:
        "Las tres decisiones que definen una mudanza a Asheville son las mismas tres que definen una compra: qué lado del condado quieres, si necesitas estar dentro de los límites de la ciudad y cuánta dependencia del automóvil puedes aceptar. El condado de Buncombe tiene barrios históricos transitables, suburbios orientados al automóvil y zonas genuinamente rurales a treinta minutos del centro, y la diferencia entre ellos es mayor que entre los suburbios de la mayoría de las metrópolis.",
      excerpt:
        "Cómo acotar dónde vivir, cómo es realmente el trayecto y los detalles prácticos que la gente pasa por alto al mudarse al oeste de Carolina del Norte.",
      sections: [
        {
          heading: "Empieza por la cuestión del automóvil",
          body: [
            "El filtro más útil para una mudanza aquí es cuánto estás dispuesto a conducir. El centro, West Asheville y partes de Montford y South Slope son genuinamente transitables: puedes hacer la mayoría de los recados a pie y llegar al centro sin coche.",
            "North Asheville, Kenilworth y las calles laterales de South Slope son transitables dentro del barrio pero generalmente requieren un breve trayecto para los recados. East Asheville, Haw Creek y Arden están orientados al automóvil. Fairview y buena parte de Enka-Candler son rurales, y cada desplazamiento es un trayecto por carretera de montaña.",
            "Elige la categoría antes que el barrio. Elimina rápidamente la mayor parte del condado y es la decisión de la que la gente más se arrepiente de equivocarse.",
          ],
        },
        {
          heading: "¿Límites de la ciudad o condado?",
          body: [
            "Esto importa más que en la mayoría de los lugares porque las reglas difieren de verdad. Los límites de la ciudad de Asheville implican zonificación municipal y la ordenanza de alquiler a corto plazo de 2018. El condado no incorporado implica zonificación del condado y una postura sustancialmente distinta sobre el alquiler. Los municipios separados — Black Mountain, Weaverville, Woodfin, Montreat — tienen cada uno la suya.",
            "También afecta a los servicios y a los impuestos: la tasa del condado se aplica en todo el condado, pero las tasas municipales y de distritos especiales se suman según dónde esté la propiedad.",
          ],
        },
        {
          heading: "El trayecto, con honestidad",
          body: [
            "La red de carreteras del condado de Buncombe está limitada por el terreno y no hay transporte ferroviario relevante. Asheville Rides Transit opera rutas de autobús que funcionan bien para barrios cercanos al centro y menos bien en el resto.",
            "Del centro a Black Mountain hay unos veinte a treinta minutos en coche por la Interestatal 40. Del centro a Weaverville, quince a veinticinco. Del centro a Fairview, veinte a treinta por carreteras de montaña. Esas cifras se sostienen salvo en las horas punta, cuando los enlaces de la interestatal se comportan como se comportan los enlaces de la interestatal.",
          ],
        },
        {
          heading: "Detalles prácticos que la gente pasa por alto",
          body: [
            "Los servicios varían por ubicación. El agua y el alcantarillado municipales cubren gran parte de la ciudad y algo del condado; otras parcelas dependen de pozo y fosa séptica. Esa distinción afecta al costo y a lo que puedes construir, y no siempre es evidente en un anuncio.",
            "La disponibilidad de internet también varía, sobre todo en los bordes rurales. Confirma el servicio y la velocidad concretos en la dirección concreta en lugar de asumir cobertura en todo el condado.",
            "Por último, la elevación y la pendiente son hechos prácticos, no solo vistas. Una entrada empinada es un problema de nieve y hielo cada invierno, y una ladera orientada al norte conserva el hielo más de lo que sugieren las fotos del anuncio.",
          ],
        },
      ],
    },
  },
  {
    slug: "home-insurance-western-nc",
    title: "Home insurance in western North Carolina",
    category: "insurance",
    answer:
      "Homeowners insurance in Buncombe County is priced on the specific structure and site, not on the county as a whole: roof age and material, age of the electrical and plumbing systems, heating type, slope, and access all affect underwriting. Flood insurance is a separate policy and is not included in a standard homeowners policy. After Hurricane Helene, carriers have become more attentive to flood exposure and prior claims history, so a quote on the specific property before an offer is more valuable than any general statement about local premiums.",
    excerpt:
      "What drives premiums here, why flood is a separate policy, and how to get quotes that actually reflect the property you're buying.",
    sections: [
      {
        heading: "What underwriters actually look at",
        body: [
          "Insurers price on the structure and the site. The questions that move a premium most are consistent: how old is the roof and what is it made of, when were the electrical and plumbing systems updated, what heats the house, and how is the property accessed.",
          "In mountain terrain, two more factors carry unusual weight. Slope affects how water moves across and away from the site, and driveway gradient affects both emergency access and the insurer's assessment of the risk. A steep, unpaved driveway is a real underwriting consideration here in a way it would not be in a flat suburb.",
        ],
        bullets: [
          "Roof age, material, and condition",
          "Electrical system age — particularly any remaining knob-and-tube",
          "Plumbing material and age",
          "Heating system type",
          "Slope, drainage, and driveway access",
          "Prior claims history on the property, not just the owner",
        ],
      },
      {
        heading: "Flood is separate, and it is not optional in an SFHA",
        body: [
          "A standard homeowners policy excludes flood. If a property is in a FEMA Special Flood Hazard Area and the buyer is using a federally backed mortgage, the lender will require a separate flood policy.",
          "Outside an SFHA, flood coverage is optional. It is frequently worth pricing anyway — for properties near a drainage, at the base of a slope, with a basement, or anywhere that took water from a direction the map did not anticipate.",
        ],
      },
      {
        heading: "What changed after Helene",
        body: [
          "Hurricane Helene caused severe flooding across western North Carolina in September 2024, and the insurance market responded. Carriers have become more careful about flood exposure, more interested in prior claims on a property, and in some cases more selective about writing new policies in specific areas.",
          "The practical implication for a buyer is that insurability is now a due-diligence item rather than a formality. Confirm that the property can be insured, at a price you can carry, before you remove contingencies.",
        ],
      },
      {
        heading: "How to get quotes that mean something",
        body: [
          "Get quotes on the specific address, not on the ZIP code. Provide the roof age and the systems update history, because a quote built on defaults will not reflect the actual house.",
          "Use an independent agent who writes in western North Carolina and can place a policy with multiple carriers. Ask explicitly about flood, and ask whether the property has a prior claims history that could affect eligibility.",
          "If the property is older or has unusual features — a slate roof, a wood heating system, a steep private drive — raise those up front. Discovering an underwriting problem after an offer is accepted is a worse outcome than a higher initial quote.",
        ],
      },
    ],
    sources: [
      {
        label: "North Carolina Department of Insurance",
        url: "https://www.ncdoi.gov",
        lastUpdated: "Current",
      },
      {
        label: "FEMA National Flood Hazard Layer",
        url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
        lastUpdated: "Current effective FIRMs",
      },
      {
        label: "Buncombe County GIS",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "County-maintained",
      },
    ],
    relatedNeighborhoods: ["montford", "grove-park", "swannanoa"],
    relatedGuides: ["flood-zones-and-insurance", "buying-after-helene"],
  },
  {
    slug: "mortgage-options-asheville-buyers",
    title: "Mortgage options for Asheville buyers",
    category: "mortgage",
    answer:
      "Most Buncombe County buyers use one of four loan structures: a conventional loan, an FHA loan, a VA loan, or a jumbo loan for higher balances. Which one fits depends on the down payment, the credit profile, whether the buyer has military service, and — critically in this market — whether the property is in a flood zone and whether it is a condominium that meets the lender's project requirements. Comparing rates across at least three lenders is worth more than any single quoted rate.",
    excerpt:
      "The loan structures that actually come up here, what flood zones do to underwriting, and why condominium projects complicate financing.",
    sections: [
      {
        heading: "The four structures that matter",
        body: [
          "A conventional loan is the default for buyers with a mid-range down payment and a clean credit profile. It is also the most flexible on property type.",
          "An FHA loan allows a lower down payment and is more forgiving on credit, but it carries mortgage insurance and stricter property condition standards — which matters on older housing stock.",
          "A VA loan is available to eligible veterans and surviving spouses, typically with no down payment and competitive terms. In a market with a significant veteran population, it is a common path here.",
          "A jumbo loan applies above the conforming loan limit. Buncombe County's price levels mean jumbo financing comes up more often than in most of the state, particularly in the close-in neighborhoods and on the larger properties.",
        ],
        table: {
          caption: "How the main loan types compare",
          columns: ["Loan type", "Down payment", "Best for", "Watch out for"],
          rows: [
            ["Conventional", "Typically 3–20%", "Most buyers with solid credit", "Mortgage insurance below 20% down"],
            ["FHA", "As low as 3.5%", "Lower down payment, softer credit", "Stricter condition standards; mortgage insurance"],
            ["VA", "Often 0%", "Eligible veterans and surviving spouses", "VA appraisal condition requirements"],
            ["Jumbo", "Typically 10–20%", "Higher balances above the conforming limit", "Stricter reserves and credit; fewer lenders"],
          ],
          note: "General descriptions, not lending advice or current rate quotes. Terms change and vary by lender.",
        },
      },
      {
        heading: "Flood zones change the underwriting",
        body: [
          "If the property sits in a Special Flood Hazard Area, the lender will require flood insurance, and that premium is added to the monthly payment. In some cases it changes which loan program is workable at all.",
          "This is the single most useful thing to check early. A property that looks affordable on the listing price can carry a materially different monthly cost once mandatory flood insurance is included, and the difference can affect how much house a buyer can actually finance.",
        ],
      },
      {
        heading: "Condominiums are their own problem",
        body: [
          "Downtown and South Slope inventory is heavily condominium, and condominium financing has requirements that single-family financing does not. The project generally needs to be approved for the loan type, which involves the building's occupancy rate, the association's budget and reserves, and the ratio of owner-occupied to rented units.",
          "A building with a high proportion of short-term rentals or a thin reserve fund can fail project approval, which means a buyer cannot get conventional financing on that unit regardless of their own qualifications. If you are buying a condominium, ask about the project's approval status before you make an offer.",
        ],
      },
      {
        heading: "Practical steps",
        body: [
          "Get pre-approved rather than pre-qualified — the first involves documentation and the second does not, and sellers in this market notice the difference.",
          "Compare at least three lenders on the same day, because rates move. Ask each one for the full loan estimate, not just the rate, so the fees are comparable.",
          "Tell the lender about the flood zone and the property type up front. Discovering either of those late is the most common cause of a financing problem in this county.",
        ],
      },
    ],
    sources: [
      {
        label: "Consumer Financial Protection Bureau — Loan estimates",
        url: "https://www.consumerfinance.gov/owning-a-home/",
        lastUpdated: "Current",
      },
      {
        label: "FEMA National Flood Hazard Layer",
        url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
        lastUpdated: "Current effective FIRMs",
      },
      {
        label: "Buncombe County GIS",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "County-maintained",
      },
    ],
    relatedGuides: ["flood-zones-and-insurance", "asheville-market-overview"],
    relatedNeighborhoods: ["downtown-asheville", "south-slope", "west-asheville"],
  },
  {
    slug: "best-neighborhoods-families",
    title: "Best areas in Buncombe County for families",
    category: "audience",
    answer:
      "For families, the areas that come up most often are the ones with larger lots, lower traffic, and a school assignment that is stable and confirmable: North Asheville, Kenilworth, Haw Creek, and the Buncombe County Schools portions of South Asheville and Weaverville. The school assignment is the deciding factor more often than the neighborhood name, because Buncombe County's district boundaries split some neighborhoods street by street — so the specific address matters more than the area's reputation.",
    excerpt:
      "The areas families ask about most, how school assignment actually works here, and why the address matters more than the neighborhood name.",
    sections: [
      {
        heading: "The school question comes first",
        body: [
          "Buncombe County has two public school systems: Asheville City Schools, which serves the city limits, and Buncombe County Schools, which serves the rest of the county. Some neighborhoods straddle the line, and the boundary follows street segments rather than any obvious geographic feature.",
          "That means two houses a few blocks apart can be assigned to different districts. Before evaluating any area on schools, confirm the assignment for the specific address — the lookup returns the current mapped assignment from the district boundary data, and the district itself is the authority for enrollment.",
        ],
      },
      {
        heading: "Areas families ask about most",
        body: [
          "North Asheville combines established streets, larger lots, and proximity to downtown, with the caveat that it straddles both school systems.",
          "Kenilworth offers deeper lots and a quiet residential character on the ridge between downtown and Biltmore, with Asheville City Schools assignments for most streets.",
          "Haw Creek provides wooded lots and more space at a lower price point inside the city, with predominantly Asheville City Schools assignments.",
          "South Asheville, Arden, and Weaverville offer newer or larger housing stock and Buncombe County Schools assignments, at the cost of a longer drive to downtown.",
        ],
        table: {
          caption: "Family-oriented areas, compared",
          columns: ["Area", "Typical housing", "School system", "Trade-off"],
          rows: [
            ["North Asheville", "Cottages to large houses", "Split between the two systems", "Price and condition variance"],
            ["Kenilworth", "Older houses on deep lots", "Mostly Asheville City Schools", "Fewer homes come to market"],
            ["Haw Creek", "Mid-century to 1990s", "Mostly Asheville City Schools", "Car-dependent"],
            ["South Asheville / Arden", "1980s–2000s subdivisions", "Buncombe County Schools", "Longer drive downtown"],
            ["Weaverville", "In-town and subdivisions", "Buncombe County Schools", "Separate town, own rules"],
          ],
          note: "School assignments must be confirmed for a specific address. This table describes general patterns, not assignments.",
        },
      },
      {
        heading: "What to check beyond schools",
        body: [
          "Traffic and road safety matter more in a county with steep, winding roads and inconsistent sidewalks. Walk the street at school-drop-off time if you can.",
          "Flood exposure matters for families in a specific way: a finished basement or lower level that floods is both a safety issue and a disruption. Check the flood zone even for properties nowhere near an obvious river.",
          "And check the practical details — yard usability on a sloped lot, driveway safety in winter, and whether the street has through traffic.",
        ],
      },
    ],
    sources: [
      {
        label: "Buncombe County Schools",
        url: "https://www.bcschools.net",
        lastUpdated: "Current",
      },
      {
        label: "Asheville City Schools",
        url: "https://www.ashevillecityschools.net",
        lastUpdated: "Current",
      },
      {
        label: "Buncombe County GIS — school district mapping",
        url: "https://gis.buncombenc.gov/schools/",
        lastUpdated: "County-maintained",
      },
    ],
    relatedNeighborhoods: ["north-asheville", "kenilworth", "haw-creek"],
    relatedGuides: ["moving-to-asheville", "asheville-market-overview"],
  },
  {
    slug: "best-neighborhoods-retirees",
    title: "Best areas in Buncombe County for retirees",
    category: "audience",
    answer:
      "Retirees moving to Buncombe County tend to prioritize walkability, single-level living, healthcare access, and lower maintenance over lot size. The areas that come up most are downtown and South Slope for condominium living, Montford and West Asheville for walkable single-family houses, and Black Mountain and Weaverville for a small-town pace with services nearby. The most common mistake is buying for the view and discovering the driveway and the stairs are the daily problem.",
    excerpt:
      "Walkability, single-level living, and healthcare access — and the terrain issues that matter more than they look in photos.",
    sections: [
      {
        heading: "Walkability and services",
        body: [
          "Downtown and South Slope offer condominium living within walking distance of restaurants, the library, and medical offices. West Asheville's Haywood Road corridor and Montford's proximity to downtown provide walkable single-family alternatives.",
          "Black Mountain and Weaverville each have a compact commercial core where a car is not required for daily errands, which is unusual in this county and often the deciding factor.",
        ],
      },
      {
        heading: "The terrain question",
        body: [
          "This is the issue that catches people. Mountain properties come with slopes, stairs, and driveways that are fine in July and genuinely difficult in ice. A house with a beautiful long-range view often sits at the top of a steep access road.",
          "Look for single-level living or at least a main-floor primary suite, a driveway with a gentle grade, and an entry without a long flight of exterior steps. Those three things matter more day to day than square footage.",
        ],
        bullets: [
          "Main-floor primary bedroom and laundry",
          "Gentle driveway grade, and paved rather than gravel",
          "Few or no exterior steps to the main entry",
          "Proximity to a hospital and to routine medical care",
          "A roof and HVAC system with remaining service life",
        ],
      },
      {
        heading: "Healthcare access",
        body: [
          "Mission Hospital in Asheville is the region's major medical center, and the closer-in neighborhoods are within a short drive of it. The outlying communities — Fairview, Enka-Candler, and the far edges of the county — are twenty to thirty minutes out, which is worth weighing if regular specialist visits are likely.",
        ],
      },
      {
        heading: "Maintenance and insurance",
        body: [
          "Older houses in Montford, Grove Park, and North Asheville are beautiful and demand ongoing maintenance. A condominium shifts much of that to the association in exchange for dues, and the association's reserve fund is worth reading closely — a thin reserve is a future assessment.",
          "Get insurance quotes on the specific property, including flood if applicable. On a fixed income, an insurance premium that resets upward is a real budget risk, and it is better to know before the purchase than after.",
        ],
      },
    ],
    sources: [
      {
        label: "Mission Health",
        url: "https://www.missionhealth.org",
        lastUpdated: "Current",
      },
      {
        label: "Buncombe County GIS",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "County-maintained",
      },
      {
        label: "North Carolina Department of Insurance",
        url: "https://www.ncdoi.gov",
        lastUpdated: "Current",
      },
    ],
    relatedNeighborhoods: ["downtown-asheville", "black-mountain", "weaverville"],
    relatedGuides: ["moving-to-asheville", "home-insurance-western-nc"],
  },
  {
    slug: "best-neighborhoods-investors",
    title: "Where investors actually buy in Buncombe County",
    category: "audience",
    answer:
      "Investment returns in Buncombe County are governed by three things that have nothing to do with the housing market: the short-term rental rules that apply to the specific property, the flood exposure of the specific parcel, and the condition of older housing stock. An investor who checks those three before looking at price avoids most of the mistakes made here. Rental regulation in particular varies by jurisdiction — city, county, and each incorporated town — so a property that works in one place may be prohibited a mile away.",
    excerpt:
      "Rental regulation, flood exposure, and older housing stock — the three factors that decide whether a deal works here.",
    sections: [
      {
        heading: "Regulation decides the strategy",
        body: [
          "The short-term rental question comes before the underwriting, because it determines which strategy is even available. Inside Asheville city limits, whole-home short-term rentals are generally prohibited outside a small set of resort districts. A property a mile outside the city line may be in unincorporated county territory with materially different rules.",
          "Long-term rental is a different analysis and is generally permitted in more places, but it carries its own constraints — Asheville's development rules affect what can be built and how many unrelated occupants can share a dwelling.",
          "The practical step is to resolve jurisdiction and zoning before making an offer. The lookup does this from county GIS for a specific point.",
        ],
        table: {
          caption: "Strategy by jurisdiction",
          columns: ["Jurisdiction", "Whole-home STR", "Long-term rental", "What to confirm"],
          rows: [
            ["City of Asheville", "Generally prohibited outside resort districts", "Generally permitted with constraints", "Zoning district; permit status for homestay"],
            ["Unincorporated county", "Generally more permissive", "Generally permitted with constraints", "County zoning; HOA covenants"],
            ["Incorporated towns", "Set by each town", "Set by each town", "That town's current ordinance"],
          ],
          note: "Summarizes the rule frameworks. Confirm the current ordinance for any specific property with the governing jurisdiction.",
        },
      },
      {
        heading: "Flood exposure is an underwriting input",
        body: [
          "In this county, flood exposure changes both the insurance cost and the resale pool. A property in a Special Flood Hazard Area carries mandatory flood insurance for federally backed buyers, and after Helene, insurers are more attentive to that exposure than they were.",
          "That does not make a flood-zone property uninvestable. It makes the insurance line a real part of the pro forma, and it narrows the pool of future buyers. Both of those should be in the numbers rather than discovered later.",
        ],
      },
      {
        heading: "Older housing stock is the hidden variable",
        body: [
          "Much of the county's housing was built before 1970. Renovation costs on that stock are not uniform: knob-and-tube wiring, galvanized plumbing, and undersized electrical service are common and expensive, and remediation sometimes uncovers more than the inspection anticipated.",
          "Budget from the inspection rather than from the listing photos, and get contractor quotes before you close if the scope is significant. The gap between a cosmetic renovation and a systems renovation is where most renovation budgets fail here.",
        ],
      },
      {
        heading: "What this site will not do",
        body: [
          "It will not quote you a cap rate, an appreciation forecast, or a rental income estimate. Those depend on the specific property, the specific strategy, and current local rents, and any figure published here would be a fabrication dressed as analysis.",
          "What it will do is give you the three facts that constrain every strategy in this county: the jurisdiction and its rental rules, the flood zone for the parcel, and the county's damage records if any exist. Those are checkable, sourced, and free.",
        ],
      },
    ],
    sources: [
      {
        label: "Buncombe County GIS",
        url: "https://gis.buncombecounty.org",
        lastUpdated: "County-maintained",
      },
      {
        label: "City of Asheville — Short-term rentals",
        url: "https://www.ashevillenc.gov",
        lastUpdated: "City-maintained",
      },
      {
        label: "FEMA National Flood Hazard Layer",
        url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
        lastUpdated: "Current effective FIRMs",
      },
    ],
    relatedNeighborhoods: ["swannanoa", "woodfin", "east-asheville"],
    relatedGuides: ["str-rules-city-vs-county", "flood-zones-and-insurance"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/**
 * The newest date any cited source carries, as an ISO date — the honest
 * "last reviewed" value for a guide.
 *
 * Source dates are stored as prose ("As of December 2026",
 * "County-maintained"), not ISO timestamps, so this parses only the entries
 * that state a month and year and represents them at month granularity
 * ("2026-12"). It never fills in a day the source didn't state, and returns
 * null when no source carries a date at all — the caller then omits the field
 * rather than inventing one. Using the build time instead would emit a
 * dateModified that changes on every deploy regardless of whether the content
 * changed, which search engines learn to discount.
 */
export function guideLastReviewed(guide: Guide): string | null {
  const MONTHS = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
  ];

  const found: string[] = [];
  for (const source of guide.sources) {
    const match = /([A-Za-z]+)\s+(\d{4})/.exec(source.lastUpdated);
    if (!match) continue;
    const month = MONTHS.indexOf(match[1].toLowerCase()) + 1;
    if (month === 0) continue;
    found.push(`${match[2]}-${String(month).padStart(2, "0")}`);
  }
  if (found.length === 0) return null;
  found.sort();
  return found[found.length - 1];
}

/** Guides sharing a category, excluding the given slug. */
export function relatedGuidesFor(guide: Guide): Guide[] {
  const explicit = (guide.relatedGuides ?? [])
    .map((s) => getGuide(s))
    .filter((g): g is Guide => Boolean(g));

  if (explicit.length >= 2) return explicit.slice(0, 3);

  const seen = new Set([guide.slug, ...explicit.map((g) => g.slug)]);
  const fill = GUIDES.filter(
    (g) => g.category === guide.category && !seen.has(g.slug)
  );
  for (const g of fill) {
    if (explicit.length >= 3) break;
    explicit.push(g);
    seen.add(g.slug);
  }
  return explicit;
}

/** Stable anchor id from a section heading. */
export function sectionId(section: GuideSection): string {
  if (section.id) return section.id;
  return section.heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

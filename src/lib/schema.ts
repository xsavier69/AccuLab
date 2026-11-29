import { SITE } from './site';
import { EXAMENES, CATEGORIAS } from './catalogo';

const U = SITE.url;
export const LAB_ID = `${U}/#lab`;

/** Entidad global del laboratorio (todas las páginas). `conCatalogo` agrega hasOfferCatalog con los 97 precios. */
export function labSchema(conCatalogo = false) {
  const lab: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['MedicalBusiness', 'DiagnosticLab'],
    '@id': LAB_ID,
    name: 'Accu-Lab Laboratorio Clínico',
    // Variantes con las que la gente busca la marca (Search Console).
    alternateName: ['Accu-Lab', 'Acculab', 'Accu Lab'],
    description: 'Laboratorio clínico en El Batán, Cuenca (Ecuador), desde 2010: exámenes de sangre, orina, heces, hormonas e infecciosas, sin cita previa y con toma de muestras a domicilio sin costo adicional.',
    priceRange: `$${Math.min(...EXAMENES.map((e) => e.precio)).toFixed(2)} - $${Math.max(...EXAMENES.map((e) => e.precio)).toFixed(2)}`,
    currenciesAccepted: 'USD',
    contactPoint: SITE.telefonos.map((t) => ({ '@type': 'ContactPoint', telephone: t.tel, contactType: 'customer service', areaServed: 'EC', availableLanguage: 'es' })),
    url: `${U}/`,
    logo: `${U}/assets/logo.png`,
    image: `${U}/assets/portada.webp`,
    telephone: '+593996405647',
    email: SITE.email,
    foundingDate: '2010',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Calle Ecuador y Av. de las Américas, esquina. Consultorios El Batán, 2.º piso',
      addressLocality: 'Cuenca',
      addressRegion: 'Azuay',
      addressCountry: 'EC',
    },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng },
    hasMap: SITE.mapsUrl,
    openingHoursSpecification: [
      // Horario partido: dos franjas de lunes a viernes (mañana y tarde).
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:30', closes: '13:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '15:00', closes: '17:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '12:00' },
    ],
    areaServed: { '@type': 'City', name: 'Cuenca' },
    sameAs: [SITE.facebook],
  };
  if (conCatalogo) {
    lab.hasOfferCatalog = {
      '@type': 'OfferCatalog',
      name: 'Exámenes de laboratorio clínico',
      itemListElement: CATEGORIAS.map((c) => ({
        '@type': 'OfferCatalog',
        name: c.nombre,
        itemListElement: EXAMENES.filter((e) => e.categoria === c.slug).map((e) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: e.nombre,
            ...(e.pagina ? { url: `${U}/examenes/${e.pagina}` } : {}),
          },
          price: e.precio.toFixed(2),
          priceCurrency: 'USD',
        })),
      })),
    };
  }
  return lab;
}

/** Entidad del sitio (solo en la home): nombre que muestran los buscadores junto al resultado. */
export function webSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${U}/#website`,
    url: `${U}/`,
    name: 'Accu-Lab',
    alternateName: ['Accu-Lab Laboratorio Clínico', 'Acculab'],
    inLanguage: 'es-EC',
    publisher: { '@id': LAB_ID },
  };
}

export interface Crumb { name: string; path: string }
export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.path === '/' ? `${U}/` : `${U}${c.path}`,
    })),
  };
}

export function faqSchema(faqs: { p: string; r: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })),
  };
}

export function medicalWebPageSchema(o: {
  path: string; name: string; description: string; lastReviewed: string;
  about?: Record<string, unknown>; reviewedBy?: { nombre: string; cargo: string } | null;
  inLanguage?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    '@id': `${U}${o.path}#webpage`,
    url: `${U}${o.path}`,
    name: o.name,
    description: o.description,
    inLanguage: o.inLanguage ?? 'es-EC',
    lastReviewed: o.lastReviewed,
    ...(o.about ? { about: o.about } : {}),
    // reviewedBy: se agrega solo cuando exista un revisor profesional real (ver PENDIENTES.md).
    ...(o.reviewedBy ? { reviewedBy: { '@type': 'Person', name: o.reviewedBy.nombre, jobTitle: o.reviewedBy.cargo } } : {}),
    publisher: { '@id': LAB_ID },
    isPartOf: { '@type': 'WebSite', '@id': `${U}/#website`, url: `${U}/`, name: 'Accu-Lab' },
  };
}

/** Servicio + Offer de una página de examen: da al precio un nodo propio y enlazable. */
export function examenServiceSchema(o: {
  path: string; nombre: string; alternateName?: string[]; precio: number;
  categoria?: string; desde?: boolean;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${U}${o.path}#servicio`,
    name: o.nombre,
    ...(o.alternateName?.length ? { alternateName: o.alternateName } : {}),
    serviceType: o.categoria ?? 'Examen de laboratorio clínico',
    provider: { '@id': LAB_ID },
    areaServed: { '@type': 'City', name: 'Cuenca' },
    isRelatedTo: { '@id': `${U}${o.path}#webpage` },
    offers: {
      '@type': 'Offer',
      url: `${U}${o.path}`,
      price: o.precio.toFixed(2),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      seller: { '@id': LAB_ID },
      // El precio publicado es referencial; se confirma al agendar.
      ...(o.desde ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: o.precio.toFixed(2), priceCurrency: 'USD' } } : {}),
    },
  };
}

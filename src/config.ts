export const contact = {
  // DDI + DDD + número, só dígitos
  whatsapp: '5522992432309',
  email: 'pedroaugustoxmachado@gmail.com',
  linkedin: 'https://www.linkedin.com/in/pedro-augusto-xavier-machado-bb1133345',
  github: 'https://github.com/pedro-augusto-xavier',
  // arquivos em public/
  resume: { pt: '/curriculo-pedro-xavier.pdf', en: '/resume-pedro-xavier.pdf' },
}

export const projectLinks = {
  emporioSite: 'https://emporio-gigi-prado.vercel.app',
  emporioRepo: 'https://github.com/pedro-augusto-xavier/emporio-gigi-prado',
  casaRepo: 'https://github.com/pedro-augusto-xavier/sistema-casa-espirita',
}

/** Texto nos dois idiomas do site. */
export type Text = { pt: string; en: string }

export type Niche = {
  /** Identificador do nicho, usado no campo `niche` de cada demo. */
  id: string
  /** Vira o endereço: /demos/<pt>/ e /en/demos/<en>/. Só letras minúsculas, números e hífen. */
  slug: Text
  /** Nome no filtro e no título da página do nicho. */
  name: Text
  /** Frase da página do nicho (e da descrição para o Google). */
  description: Text
}

/**
 * Nichos da galeria de demos, na ordem dos filtros. Um nicho só aparece (filtro e página
 * /demos/<slug>/) quando tem pelo menos um demo na lista `demos` abaixo: nada de filtro vazio
 * nem de "em breve". Passo a passo em COMO-ADICIONAR-DEMO.md.
 */
export const niches: Niche[] = [
  {
    id: 'tech',
    slug: { pt: 'tech-e-saas', en: 'tech-and-saas' },
    name: { pt: 'Tech e SaaS', en: 'Tech & SaaS' },
    description: {
      pt: 'Sites para empresas de tecnologia e SaaS: produto, planos e cadastro.',
      en: 'Websites for tech and SaaS companies: product, plans and sign-up.',
    },
  },
  {
    id: 'restaurante',
    slug: { pt: 'restaurantes', en: 'restaurants' },
    name: { pt: 'Restaurante', en: 'Restaurants' },
    description: {
      pt: 'Sites para restaurante, bistrô e café: cardápio, reserva de mesa e pedido para retirada.',
      en: 'Websites for restaurants, bistros and cafés: menu, table booking and pickup orders.',
    },
  },
  {
    id: 'psicologia',
    slug: { pt: 'psicologia', en: 'psychology' },
    name: { pt: 'Psicologia', en: 'Psychology' },
    description: {
      pt: 'Sites para psicólogos e clínicas: apresentação, abordagem e agendamento.',
      en: 'Websites for psychologists and clinics: about, approach and appointment booking.',
    },
  },
  {
    id: 'concessionaria',
    slug: { pt: 'concessionarias', en: 'car-dealerships' },
    name: { pt: 'Concessionária', en: 'Car dealerships' },
    description: {
      pt: 'Sites para concessionárias e lojas de veículos: estoque, fotos e contato.',
      en: 'Websites for car dealerships: inventory, photos and contact.',
    },
  },
  {
    id: 'imoveis',
    slug: { pt: 'imoveis-e-construcao', en: 'real-estate-and-construction' },
    name: { pt: 'Imóveis e construção', en: 'Real estate & construction' },
    description: {
      pt: 'Sites para imobiliárias e construtoras: empreendimentos, plantas e contato.',
      en: 'Websites for real estate agencies and builders: developments, floor plans and contact.',
    },
  },
  {
    id: 'servicos-locais',
    slug: { pt: 'servicos-locais', en: 'local-services' },
    name: { pt: 'Serviços locais', en: 'Local services' },
    description: {
      pt: 'Sites para negócios do bairro: serviços, preços, horários e WhatsApp.',
      en: 'Websites for local businesses: services, prices, opening hours and WhatsApp.',
    },
  },
  {
    id: 'saude',
    slug: { pt: 'saude-e-bem-estar', en: 'health-and-wellness' },
    name: { pt: 'Saúde e bem-estar', en: 'Health & wellness' },
    description: {
      pt: 'Sites para clínicas, estúdios e profissionais de saúde: serviços e agendamento.',
      en: 'Websites for clinics, studios and health professionals: services and booking.',
    },
  },
  {
    id: 'turismo',
    slug: { pt: 'turismo-e-hospedagem', en: 'travel-and-hospitality' },
    name: { pt: 'Turismo e hospedagem', en: 'Travel & hospitality' },
    description: {
      pt: 'Sites para pousadas, hotéis e passeios: quartos, fotos e reservas.',
      en: 'Websites for inns, hotels and tours: rooms, photos and bookings.',
    },
  },
  {
    id: 'agro',
    slug: { pt: 'agronegocio', en: 'agribusiness' },
    name: { pt: 'Agronegócio', en: 'Agribusiness' },
    description: {
      pt: 'Sites para fazendas, cooperativas e empresas do agro: produtos e contato.',
      en: 'Websites for farms, co-ops and agribusiness companies: products and contact.',
    },
  },
  {
    id: 'energia',
    slug: { pt: 'energia', en: 'energy' },
    name: { pt: 'Energia', en: 'Energy' },
    description: {
      pt: 'Sites para empresas de energia solar e elétrica: serviços e orçamento.',
      en: 'Websites for solar and electrical energy companies: services and quotes.',
    },
  },
]

/** Tipos de site: `one` vai no card ("Site · Restaurante"), `many` nas abas da galeria ("Sites"). */
export const kinds = {
  site: { one: { pt: 'Site', en: 'Website' }, many: { pt: 'Sites', en: 'Websites' } },
  landing: { one: { pt: 'Landing page', en: 'Landing page' }, many: { pt: 'Landing pages', en: 'Landing pages' } },
  sistema: { one: { pt: 'Sistema', en: 'Web app' }, many: { pt: 'Sistemas', en: 'Web apps' } },
} satisfies Record<string, { one: Text; many: Text }>

export type Kind = keyof typeof kinds

export type Demo = {
  name: string
  /** `id` de um dos nichos acima. */
  niche: string
  /** Tipo de site (uma chave de `kinds`). */
  kind: Kind
  /** Frase curta: aparece ao passar o mouse no print e entra na busca. */
  blurb: Text
  /** Print em public/demos/ (16:9, .webp). */
  image: string
  alt: Text
  /** Data em que entrou na galeria (AAAA-MM-DD). Ordena "Mais recentes"; por 30 dias o card tem o selo "Novo". */
  added: string
  /** Endereço do site no ar. Sem ele, o card aparece sem o link "Ver ao vivo". */
  live?: string
  /** Repositório público. Sem ele, o card aparece sem o link "Código". */
  repo?: string
}

/** Sites de demonstração (dados fictícios). Cada um é um projeto separado, com repositório e deploy próprios. */
export const demos: Demo[] = [
  {
    name: 'Casa Alecrim',
    niche: 'restaurante',
    kind: 'site',
    blurb: {
      pt: 'Bistrô fictício com cardápio, reserva de mesa e pedido para retirada.',
      en: 'A fictional bistro with a menu, table booking and pickup orders.',
    },
    image: '/demos/casa-alecrim.webp',
    alt: {
      pt: 'Cardápio do site da Casa Alecrim, restaurante fictício: foto do prato, quadro de giz com preços e botões para montar o pedido',
      en: 'Menu of the Casa Alecrim website, a fictional restaurant: dish photo, chalkboard with prices and buttons to build an order',
    },
    added: '2026-11-16',
    live: 'https://demo-restaurante-beta.vercel.app',
    repo: 'https://github.com/pedro-augusto-xavier/demo-restaurante',
  },
]

// Erro de digitação no nicho de um demo quebra o build, em vez de sumir com o demo da galeria.
for (const demo of demos) {
  if (!niches.some((n) => n.id === demo.niche)) throw new Error(`Demo "${demo.name}": nicho "${demo.niche}" não existe em niches`)
}

/** Nichos que já têm pelo menos um demo: só esses viram filtro e página. */
export const activeNiches = niches.filter((n) => demos.some((d) => d.niche === n.id))

/** Tipos que já têm pelo menos um demo: só esses viram aba na galeria. */
export const activeKinds = (Object.keys(kinds) as Kind[]).filter((k) => demos.some((d) => d.kind === k))

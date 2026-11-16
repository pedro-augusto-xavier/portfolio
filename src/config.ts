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

export type Demo = {
  name: string
  /** Frase curta do card. */
  blurb: Text
  /** Print em public/demos/ (16:9, .webp). */
  image: string
  alt: Text
  /** Endereço do site no ar. Sem ele, o card aparece sem o botão "Ver ao vivo". */
  live?: string
  /** Repositório público. Sem ele, o card aparece sem o botão "Código". */
  repo?: string
  stack: string[]
  /** Com isto preenchido, o demo também aparece em Destaques, na página principal. */
  highlight?: { problem: Text; result: Text }
}

export type Niche = {
  /** Vira o endereço: /demos/<pt> e /en/demos/<en>. Só letras minúsculas, números e hífen. */
  slug: Text
  name: Text
  description: Text
  demos: Demo[]
}

/**
 * Vitrine de demos. Cada nicho vira uma página (/demos/<slug>), gerada a partir desta
 * lista, inclusive no HTML do build e no sitemap. Só entra o que já está no ar:
 * nada de nicho vazio nem de "em breve". Passo a passo em COMO-ADICIONAR-DEMO.md.
 */
export const niches: Niche[] = [
  {
    slug: { pt: 'restaurantes', en: 'restaurants' },
    name: { pt: 'Restaurantes', en: 'Restaurants' },
    description: {
      pt: 'Sites para restaurante, bistrô e café: cardápio, reserva de mesa e pedido para retirada.',
      en: 'Websites for restaurants, bistros and cafés: menu, table booking and pickup orders.',
    },
    demos: [
      {
        name: 'Casa Alecrim',
        blurb: {
          pt: 'Bistrô fictício com cardápio, reserva de mesa e pedido para retirada.',
          en: 'A fictional bistro with a menu, table booking and pickup orders.',
        },
        image: '/demos/casa-alecrim.webp',
        alt: {
          pt: 'Cardápio do site da Casa Alecrim, restaurante fictício: foto do prato, quadro de giz com preços e botões para montar o pedido',
          en: 'Menu of the Casa Alecrim website, a fictional restaurant: dish photo, chalkboard with prices and buttons to build an order',
        },
        // PENDENTE: preencher depois do deploy do demo (etapa 4). Os botões só aparecem quando houver link.
        // live: 'https://demo-restaurante.vercel.app',
        // repo: 'https://github.com/pedro-augusto-xavier/demo-restaurante',
        stack: ['React', 'TypeScript', 'Vercel Functions', 'PostgreSQL'],
        highlight: {
          problem: {
            pt: 'Restaurante que recebe reserva e pedido só por telefone e mensagem.',
            en: 'A restaurant that takes bookings and orders only by phone and text.',
          },
          result: {
            pt: 'Cardápio, reserva e pedido para retirada online, num modelo que se adapta a outro restaurante trocando um arquivo.',
            en: 'Menu, bookings and pickup orders online, in a template that fits another restaurant by editing one file.',
          },
        },
      },
    ],
  },
]

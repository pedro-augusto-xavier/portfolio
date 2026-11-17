import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import { build, defineConfig, loadEnv, type Plugin } from 'vite'
import seo from './src/seo.json' with { type: 'json' }

// Data do build (AAAA-MM-DD), igual no HTML gerado e no JavaScript do navegador: decide o selo
// "Novo" da galeria de demos sem o HTML do build e a página no navegador discordarem.
const constantes = { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) }

type Locale = keyof typeof seo
const locales = Object.keys(seo) as Locale[]

/** Uma página em um idioma, como src/entry-server.tsx descreve. */
type Page = {
  lang: Locale
  path: string
  title: string
  description: string
  /** Endereço da mesma página em cada idioma. */
  alternates: Record<Locale, string>
}

type ServerEntry = { render: (path: string) => string; pages: () => Page[] }

// Preenche as marcas {{...}} do index.html com os dados de SEO de uma página.
// Os valores entram em atributos HTML e no bloco JSON-LD sem escape, então
// aspas duplas e "<" são recusados em vez de gerar marcação quebrada.
function fill(html: string, page: Page, site: string): string {
  const other = locales.find((l) => l !== page.lang)!
  const values: Record<string, string> = {
    ...seo[page.lang],
    title: page.title,
    description: page.description,
    site,
    url: site + page.path,
    homeUrl: site + seo[page.lang].path,
    // Os dados da pessoa (JSON-LD) são os mesmos em todas as páginas do idioma.
    personDescription: seo[page.lang].description,
    ptUrl: site + page.alternates.pt,
    enUrl: site + page.alternates.en,
    ogLocaleAlt: seo[other].ogLocale,
  }
  return html.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = values[key]
    if (value === undefined) throw new Error(`index.html usa {{${key}}}, que não existe nos dados da página`)
    if (/["<]/.test(value)) throw new Error(`"${key}" (${page.path}) não pode conter aspas duplas nem "<"`)
    return value
  })
}

// Página inicial em português, usada no servidor de desenvolvimento.
const devPage: Page = {
  lang: 'pt',
  path: seo.pt.path,
  title: seo.pt.title,
  description: seo.pt.description,
  alternates: { pt: seo.pt.path, en: seo.en.path },
}

// Carrega src/entry-server.tsx num build separado só para isso, que é apagado logo depois.
async function serverEntry(root: string): Promise<ServerEntry> {
  const ssrDir = resolve(root, 'node_modules/.ssr')
  await build({
    configFile: false,
    root,
    logLevel: 'warn',
    plugins: [react()],
    define: constantes,
    build: { ssr: 'src/entry-server.tsx', outDir: ssrDir, emptyOutDir: true },
  })
  const entry = await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href)
  rmSync(ssrDir, { recursive: true, force: true })
  return entry
}

// Site estático com um HTML por página e idioma: "/" e "/en/", mais as páginas de
// demos (/demos/, /demos/<nicho>/ e as versões /en/), cada uma com título,
// descrição e Open Graph próprios, mais robots.txt e sitemap.
// O conteúdo da página já vai no HTML; o JavaScript só assume a página depois.
function seoPages(site: string): Plugin {
  let template = ''
  let root = process.cwd()
  let outDir = 'dist'
  let building = false
  return {
    name: 'seo-pages',
    configResolved(config) {
      root = config.root
      outDir = resolve(config.root, config.build.outDir)
      building = config.command === 'build'
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        // Web Analytics da Vercel: o script só existe no site publicado.
        if (building) html = html.replace('</head>', '    <script defer src="/_vercel/insights/script.js"></script>\n  </head>')
        template = html
        return fill(html, devPage, site)
      },
    },
    // closeBundle também roda quando o servidor de desenvolvimento fecha;
    // só o build de produção pode escrever em dist/.
    async closeBundle() {
      if (!building || !template) return
      const mount = '<div id="root"></div>'
      if (!template.includes(mount)) throw new Error(`index.html precisa ter ${mount}`)
      const { render, pages } = await serverEntry(root)
      const all = pages()
      for (const page of all) {
        const dir = resolve(outDir, `.${page.path}`)
        mkdirSync(dir, { recursive: true })
        const html = fill(template, page, site).replace(mount, `<div id="root">${render(page.path)}</div>`)
        writeFileSync(resolve(dir, 'index.html'), html)
      }

      const urls = all
        .map((page) => {
          const alternates = locales
            .map((l) => `    <xhtml:link rel="alternate" hreflang="${seo[l].lang}" href="${site}${page.alternates[l]}" />`)
            .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${site}${page.alternates.pt}" />`)
            .join('\n')
          return `  <url>\n    <loc>${site}${page.path}</loc>\n${alternates}\n  </url>`
        })
        .join('\n')
      writeFileSync(
        resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
      )
      writeFileSync(resolve(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)
    },
  }
}

export default defineConfig(({ mode }) => {
  const site = (loadEnv(mode, process.cwd()).VITE_SITE_URL ?? '').replace(/\/$/, '')
  if (!site || site.includes('seu-dominio')) {
    console.warn('\n[seo] VITE_SITE_URL ainda não é o domínio real. Ajuste o arquivo .env antes de publicar.\n')
  }
  return { plugins: [react(), seoPages(site)], define: constantes }
})

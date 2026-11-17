import { activeNiches, demos, type Niche } from './config'
import { dictionaries, langFromPath, langPath, type Lang } from './i18n'

// As páginas do site saem daqui: o App escolhe o que mostrar, e o plugin
// seo-pages (vite.config.ts) gera o HTML de cada uma e o sitemap. Um nicho com o
// primeiro demo em `demos` (src/config.ts) vira página nos dois idiomas sem mexer aqui.

export type Route = { kind: 'home' } | { kind: 'demos' } | { kind: 'niche'; niche: Niche }

export const langs = Object.keys(dictionaries) as Lang[]

export function pathFor(lang: Lang, route: Route): string {
  const base = langPath[lang]
  if (route.kind === 'home') return base
  if (route.kind === 'demos') return `${base}demos/`
  return `${base}demos/${route.niche.slug[lang]}/`
}

export function routeFromPath(pathname: string): { lang: Lang; route: Route } {
  const lang = langFromPath(pathname)
  const parts = pathname.split('/').filter(Boolean)
  if (parts[0] === 'en') parts.shift()
  if (parts[0] !== 'demos' || demos.length === 0) return { lang, route: { kind: 'home' } }
  if (!parts[1]) return { lang, route: { kind: 'demos' } }
  const niche = activeNiches.find((n) => n.slug[lang] === parts[1])
  return { lang, route: niche ? { kind: 'niche', niche } : { kind: 'demos' } }
}

export function pageMeta(lang: Lang, route: Route): { title: string; description: string } {
  const t = dictionaries[lang]
  if (route.kind === 'home') return { title: t.meta.title, description: t.meta.description }
  if (route.kind === 'demos') return t.demos.meta
  return {
    title: `${route.niche.name[lang]} · ${t.demos.heading} · Pedro Xavier`,
    description: route.niche.description[lang],
  }
}

/** Todas as rotas que existem: a galeria só quando há algum demo, e um nicho só quando tem demo. */
export const routes: Route[] = [
  { kind: 'home' },
  ...(demos.length ? [{ kind: 'demos' } as Route] : []),
  ...activeNiches.map((niche): Route => ({ kind: 'niche', niche })),
]

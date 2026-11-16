import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { langs, pageMeta, pathFor, routes } from './pages'

// Usado só no build (plugin seo-pages em vite.config.ts).

/** Gera o HTML de uma página, para o texto aparecer antes de o JavaScript carregar. */
export function render(path: string) {
  return renderToString(
    <StrictMode>
      <App initialPath={path} />
    </StrictMode>,
  )
}

/** Cada página do site em cada idioma, com título, descrição e o endereço nos dois idiomas. */
export function pages() {
  return routes.flatMap((route) =>
    langs.map((lang) => ({
      lang,
      path: pathFor(lang, route),
      ...pageMeta(lang, route),
      alternates: Object.fromEntries(langs.map((l) => [l, pathFor(l, route)])),
    })),
  )
}

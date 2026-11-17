import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { Bot } from './Bot'
import { activeKinds, activeNiches, contact, demos, kinds, niches, projectLinks, type Demo, type Kind } from './config'
import { Icon, type IconName } from './Icon'
import { dictionaries, htmlLang, langPath, type Dict, type Lang } from './i18n'
import { pageMeta, pathFor, routeFromPath, type Route } from './pages'
import casaPessoas from './assets/casa-pessoas.webp'
import emporioInicio from './assets/emporio-inicio.webp'
import foto from './assets/pedro.webp'

type Theme = 'light' | 'dark'

function whatsappUrl(message: string) {
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`
}

function mailUrl(subject: string) {
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}`
}

type ExternalProps = { href: string; className?: string; label?: string; children: ReactNode; t: Dict }

function External({ href, className, label, children, t }: ExternalProps) {
  return (
    <a href={href} className={className} title={label} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only">
        {label} {t.a11y.newTab}
      </span>
    </a>
  )
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Typed({ phrases }: { phrases: string[] }) {
  const [text, setText] = useState(phrases[0])

  useEffect(() => {
    if (reducedMotion()) return
    let index = 0
    let length = phrases[0].length
    let deleting = true
    let timer: ReturnType<typeof setTimeout>

    const tick = () => {
      if (deleting) {
        length -= 1
        if (length === 0) {
          deleting = false
          index = (index + 1) % phrases.length
        }
      } else {
        length += 1
        if (length === phrases[index].length) deleting = true
      }
      setText(phrases[index].slice(0, length))
      const full = deleting && length === phrases[index].length
      timer = setTimeout(tick, full ? 1800 : deleting ? 35 : 70)
    }

    timer = setTimeout(tick, 1800)
    return () => clearTimeout(timer)
  }, [phrases])

  return (
    <p className="typed">
      <span className="sr-only">{phrases.join(', ')}</span>
      <span aria-hidden="true">
        {text}
        <span className="caret" />
      </span>
    </p>
  )
}

function SectionHead({ id, title, lead }: { id: string; title: string; lead?: string }) {
  return (
    <div className="section-head" data-reveal>
      <h2 id={id}>{title}</h2>
      {lead && <p>{lead}</p>}
    </div>
  )
}

function CodeCard({ lines }: { lines: Dict['about']['code'] }) {
  return (
    <div className="card code" data-reveal>
      <p className="code-file" aria-hidden="true">
        <span className="bot-dots">
          <i />
          <i />
          <i />
        </span>
        pedro.ts
      </p>
      <pre>
        <code>
          <span className="tok-key">const</span> pedro = {'{\n'}
          {lines.map((line) => (
            <span key={line.key}>
              {'  '}
              <span className="tok-prop">{line.key}</span>:{' '}
              {line.value.length === 1 ? (
                <span className="tok-str">'{line.value[0]}'</span>
              ) : (
                <>
                  [
                  {line.value.map((item, index) => (
                    <span key={item}>
                      {index > 0 && ', '}
                      <span className="tok-str">'{item}'</span>
                    </span>
                  ))}
                  ]
                </>
              )}
              {',\n'}
            </span>
          ))}
          {'}'}
        </code>
      </pre>
    </div>
  )
}

function ContactForm({ t, resume }: { t: Dict; resume: string }) {
  const [name, setName] = useState('')
  const [sender, setSender] = useState('')
  const [message, setMessage] = useState('')

  // Sem servidor: o envio abre o WhatsApp ou o programa de e-mail do visitante.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const channel = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value')
    const text = `${t.contact.from} ${name.trim()} (${sender.trim()})\n\n${message.trim()}`
    const url =
      channel === 'email'
        ? `${mailUrl(t.emailSubject)}&body=${encodeURIComponent(text)}`
        : whatsappUrl(text)
    window.open(url, channel === 'email' ? '_self' : '_blank', 'noopener')
  }

  return (
    <form className="contact-form" onSubmit={submit} data-reveal>
      <label>
        <span>{t.contact.name}</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t.contact.namePlaceholder}
          name="nome"
          autoComplete="name"
          required
          maxLength={80}
        />
      </label>
      <label>
        <span>{t.contact.emailField}</span>
        <input
          type="email"
          name="email"
          value={sender}
          onChange={(event) => setSender(event.target.value)}
          placeholder={t.contact.emailPlaceholder}
          autoComplete="email"
          required
          maxLength={120}
        />
      </label>
      <label>
        <span>{t.contact.message}</span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t.contact.messagePlaceholder}
          name="mensagem"
          rows={6}
          required
          maxLength={1500}
        />
      </label>
      <button type="submit" value="whatsapp" className="button button-big">
        <Icon name="plane" />
        {t.contact.whatsapp}
      </button>
      <div className="form-extra">
        <button type="submit" value="email" className="button button-quiet">
          <Icon name="mail" />
          {t.contact.email}
        </button>
        <a href={resume} download className="button button-quiet">
          <Icon name="download" />
          {t.a11y.resume}
        </a>
      </div>
    </form>
  )
}

type Zoomed = { src: string; alt: string }

function Lightbox({ image, label, onClose }: { image: Zoomed; label: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={image.alt}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close()
      }}
    >
      <img src={image.src} alt={image.alt} />
      <button type="button" className="lightbox-close" onClick={() => dialog.current?.close()} aria-label={label}>
        <Icon name="close" />
      </button>
    </dialog>
  )
}

type ProjectProps = {
  t: Dict
  onZoom: (image: Zoomed) => void
  index: string
  copy: { status: string; title: string; kind: string; problem: string; result: string; body: string; note?: string; alt: string }
  image: string
  stack: string[]
  repo?: string
  site?: string
}

// Trabalho de cliente real (os demos ficam na galeria, em /demos/).
function Project({ t, onZoom, index, copy, image, stack, repo, site }: ProjectProps) {
  return (
    <article className="card project" data-reveal>
      <button
        type="button"
        className="project-image"
        onClick={() => onZoom({ src: image, alt: copy.alt })}
        aria-label={`${t.a11y.zoom}: ${copy.alt}`}
      >
        <img src={image} alt="" loading="lazy" decoding="async" />
        <span className="zoom-hint" aria-hidden="true">
          {t.a11y.zoom}
        </span>
      </button>
      <div className="project-text">
        <p className="project-index">
          <span aria-hidden="true">{index}</span>
          <span className="status status-current">{copy.status}</span>
        </p>
        <h3>{copy.title}</h3>
        <p className="project-kind">{copy.kind}</p>
        <dl className="project-case">
          <div>
            <dt>{t.work.problem}</dt>
            <dd>{copy.problem}</dd>
          </div>
          <div>
            <dt>{t.work.result}</dt>
            <dd>{copy.result}</dd>
          </div>
        </dl>
        <p>{copy.body}</p>
        {copy.note && <p className="note">{copy.note}</p>}
        <ul className="tags">
          {stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <ProjectLinks t={t} repo={repo} site={site} siteLabel={t.work.site} />
      </div>
    </article>
  )
}

// Botões "Código" e "Ver site"/"Ver ao vivo"; cada um só aparece se houver link.
function ProjectLinks({ t, repo, site, siteLabel }: { t: Dict; repo?: string; site?: string; siteLabel: string }) {
  if (!repo && !site) return null
  return (
    <p className="project-links">
      {repo && (
        <External href={repo} className="button button-quiet" t={t}>
          <Icon name="github" />
          {t.work.code}
        </External>
      )}
      {site && (
        <External href={site} className="button" t={t}>
          {siteLabel}
          <Icon name="out" />
        </External>
      )}
    </p>
  )
}

/* ============================== Galeria de demos (/demos/ e /demos/<nicho>/) ============================== */

const nichePorId = new Map(niches.map((n) => [n.id, n]))

/** Texto para busca: minúsculas e sem acento ("Imóveis" acha "imoveis"). */
const semAcento = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Dias entre duas datas AAAA-MM-DD. */
const diasEntre = (de: string, ate: string) => Math.round((Date.parse(ate) - Date.parse(de)) / 86_400_000)

/** Selo "Novo": até 30 dias depois de entrar na galeria, contados da data do build. */
const eNovo = (demo: Demo) => diasEntre(demo.added, __BUILD_DATE__) <= 30

type Ordem = 'recentes' | 'nome'

function SiteCard({ t, lang, demo }: { t: Dict; lang: Lang; demo: Demo }) {
  const niche = nichePorId.get(demo.niche)!
  const imagem = (
    <div className="site-card__imagem">
      <img src={demo.image} alt={demo.alt[lang]} loading="lazy" decoding="async" />
      {eNovo(demo) && <span className="site-card__selo">{t.demos.isNew}</span>}
    </div>
  )
  return (
    <li className="site-card" data-reveal>
      {demo.live ? (
        <a href={demo.live} className="site-card__abrir" title={demo.blurb[lang]} target="_blank" rel="noopener noreferrer">
          {imagem}
          <span className="sr-only">
            {demo.name}: {demo.blurb[lang]} {t.a11y.newTab}
          </span>
        </a>
      ) : (
        imagem
      )}
      <div className="site-card__texto">
        <div>
          <h2 className="site-card__nome">{demo.name}</h2>
          <p className="site-card__tipo">
            {kinds[demo.kind].one[lang]} · {niche.name[lang]}
          </p>
        </div>
        {(demo.live || demo.repo) && (
          <p className="site-card__acoes">
            {demo.repo && (
              <External href={demo.repo} className="site-card__icone" label={`${t.work.code}: ${demo.name}`} t={t}>
                <Icon name="github" />
              </External>
            )}
            {demo.live && (
              <External href={demo.live} className="site-card__icone" label={`${t.work.live}: ${demo.name}`} t={t}>
                <Icon name="out" />
              </External>
            )}
          </p>
        )}
      </div>
    </li>
  )
}

/**
 * Faixa de filtros que rola para o lado, com setas quando não cabe.
 * Sem JavaScript (HTML do build), ela continua rolando com o dedo ou a roda do mouse.
 */
function FaixaFiltros({ t, filtros }: { t: Dict; filtros: [string, string, boolean][] }) {
  const faixa = useRef<HTMLUListElement>(null)
  const [setas, setSetas] = useState({ antes: false, depois: false })

  useEffect(() => {
    const el = faixa.current
    if (!el) return
    const medir = () =>
      setSetas({ antes: el.scrollLeft > 1, depois: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 })
    // o filtro atual pode estar fora da faixa (página de um nicho do fim da lista); centraliza só na
    // horizontal, sem mexer na rolagem da página
    const atual = el.querySelector<HTMLElement>('[aria-current]')
    if (atual) el.scrollLeft = atual.offsetLeft - (el.clientWidth - atual.offsetWidth) / 2
    medir()
    el.addEventListener('scroll', medir, { passive: true })
    window.addEventListener('resize', medir)
    return () => {
      el.removeEventListener('scroll', medir)
      window.removeEventListener('resize', medir)
    }
  }, [])

  const rolar = (sentido: 1 | -1) => faixa.current?.scrollBy({ left: sentido * faixa.current.clientWidth * 0.7, behavior: 'smooth' })

  return (
    <nav className="filtros-faixa" aria-label={t.demos.filters} data-antes={setas.antes || undefined} data-depois={setas.depois || undefined}>
      <ul className="filtros" ref={faixa}>
        {filtros.map(([nome, href, atual]) => (
          <li key={href}>
            <a href={href} className="filtro" aria-current={atual ? 'page' : undefined}>
              {nome}
            </a>
          </li>
        ))}
      </ul>
      {setas.antes && (
        <button type="button" className="filtros-seta filtros-seta--antes" onClick={() => rolar(-1)} aria-label={t.demos.filtersPrev}>
          <Icon name="left" />
        </button>
      )}
      {setas.depois && (
        <button type="button" className="filtros-seta filtros-seta--depois" onClick={() => rolar(1)} aria-label={t.demos.filtersNext}>
          <Icon name="right" />
        </button>
      )}
    </nav>
  )
}

/**
 * Galeria: grade de sites de demonstração com filtro por nicho, busca e ordenação.
 * Os filtros são links para as páginas de nicho (/demos/restaurantes/ etc.): cada um é um link
 * que dá para mandar a um cliente e funciona sem JavaScript. Busca e ordem agem dentro do filtro.
 */
function DemosMain({ t, lang, route }: { t: Dict; lang: Lang; route: Route }) {
  const niche = route.kind === 'niche' ? route.niche : null
  const [busca, setBusca] = useState('')
  const [ordem, setOrdem] = useState<Ordem>('recentes')
  const [tipo, setTipo] = useState<Kind | null>(null)
  const message = niche ? t.demos.whatsappNiche.replace('{nicho}', niche.name[lang]) : t.demos.whatsappAll

  const termo = semAcento(busca.trim())
  const lista = demos
    .filter((d) => !niche || d.niche === niche.id)
    .filter((d) => !tipo || d.kind === tipo)
    .filter((d) => {
      if (!termo) return true
      const n = nichePorId.get(d.niche)!
      return semAcento(`${d.name} ${n.name[lang]} ${kinds[d.kind].one[lang]} ${d.blurb[lang]}`).includes(termo)
    })
    .sort((a, b) => (ordem === 'nome' ? a.name.localeCompare(b.name, lang) : b.added.localeCompare(a.added)))

  const filtros: [string, string, boolean][] = [
    [t.demos.allFilter, pathFor(lang, { kind: 'demos' }), !niche],
    ...activeNiches.map((n): [string, string, boolean] => [n.name[lang], pathFor(lang, { kind: 'niche', niche: n }), niche?.id === n.id]),
  ]

  return (
    <main id="conteudo" className="section demos-page">
      <p className="demos-back">
        <a href={langPath[lang]}>
          <Icon name="back" />
          {t.demos.back}
        </a>
      </p>
      <header className="galeria-cabeca" data-reveal>
        <p className="galeria-selo">
          <Icon name="sparkle" />
          {t.demos.pill}
        </p>
        <h1>{niche ? niche.name[lang] : t.demos.heading}</h1>
        <p>{niche ? niche.description[lang] : t.demos.lead}</p>
      </header>

      <div className="galeria-barra" data-reveal>
        <div className="abas" role="group" aria-label={t.demos.kinds}>
          {([null, ...activeKinds] as (Kind | null)[]).map((k) => (
            <button key={k ?? 'todos'} type="button" className="aba" aria-pressed={tipo === k} onClick={() => setTipo(k)}>
              {k ? kinds[k].many[lang] : t.demos.allKinds}
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">
          {lista.length === 1 ? t.demos.countOne : t.demos.countMany.replace('{n}', String(lista.length))}
        </p>
        <div className="galeria-ferramentas">
          <label className="busca">
            <Icon name="search" />
            <span className="sr-only">{t.demos.search}</span>
            <input type="search" name="busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={t.demos.search} maxLength={60} />
          </label>
          <label className="ordem">
            <span className="sr-only">{t.demos.sort}</span>
            <select name="ordem" value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)}>
              <option value="recentes">{t.demos.sortRecent}</option>
              <option value="nome">{t.demos.sortName}</option>
            </select>
          </label>
        </div>
      </div>

      <FaixaFiltros t={t} filtros={filtros} />

      {lista.length ? (
        <ul className="galeria-grade">
          {lista.map((demo) => (
            <SiteCard key={demo.name} t={t} lang={lang} demo={demo} />
          ))}
        </ul>
      ) : (
        <p className="galeria-vazia">
          {t.demos.empty}
        </p>
      )}

      <aside className="card demos-cta" aria-labelledby="demos-cta" data-reveal>
        <h2 id="demos-cta">{t.demos.ctaTitle}</h2>
        <p>{t.demos.ctaText}</p>
        <a href={whatsappUrl(message)} className="button button-big" target="_blank" rel="noopener noreferrer">
          <Icon name="chat" />
          {t.demos.ctaButton}
          <span className="sr-only">{t.a11y.newTab}</span>
        </a>
      </aside>
    </main>
  )
}

const sectionIds = ['inicio', 'sobre', 'tecnologias', 'projetos', 'servicos', 'contato']

const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

export default function App({ initialPath }: { initialPath: string }) {
  const [{ lang, route }, setPage] = useState(() => routeFromPath(initialPath))
  // O tema vive no data-theme do <html> (aplicado pelo script do index.html).
  // O HTML do build sai com o escuro; o tema real é lido quando o React assume a página.
  const theme = useSyncExternalStore(watchTheme, currentTheme, () => 'dark' as Theme)
  const [active, setActive] = useState('inicio')
  const [nearTop, setNearTop] = useState(false)
  const [zoomed, setZoomed] = useState<Zoomed | null>(null)
  const t = dictionaries[lang]
  const other: Lang = lang === 'pt' ? 'en' : 'pt'

  useEffect(() => {
    const meta = pageMeta(lang, route)
    document.documentElement.lang = htmlLang[lang]
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
    const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${htmlLang[lang]}"]`)
    if (alternate) document.querySelector('link[rel="canonical"]')?.setAttribute('href', alternate.href)
  }, [lang, route])

  useEffect(() => {
    const onPop = () => setPage(routeFromPath(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            reveal.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    document.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => reveal.observe(el))

    // A seção "ativa" é a que cruza a linha do meio da tela.
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) spy.observe(el)
    })

    return () => {
      reveal.disconnect()
      spy.disconnect()
    }
    // Trocar o idioma recria parte dos elementos, que precisam ser observados de novo.
  }, [lang, route])

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      setNearTop(event.clientY < 110)
      const card = (event.target as Element).closest<HTMLElement>('.card')
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${event.clientX - box.left}px`)
      card.style.setProperty('--my', `${event.clientY - box.top}px`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  function switchLang(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    window.history.pushState(null, '', pathFor(other, route) + window.location.hash)
    setPage({ lang: other, route })
  }

  // Nas páginas de demos, o menu leva às seções da página principal.
  const at = (id: string) => (route.kind === 'home' ? `#${id}` : `${langPath[lang]}#${id}`)

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0b1014' : '#f4f8f6')
    try {
      localStorage.setItem('theme', next)
    } catch {
      // armazenamento bloqueado: o tema vale só para esta visita
    }
  }

  const whatsapp = whatsappUrl(t.whatsappMessage)
  const email = mailUrl(t.emailSubject)
  const sections: [string, string, IconName][] = [
    ['inicio', t.a11y.home, 'home'],
    ['sobre', t.nav.about, 'user'],
    ['tecnologias', t.nav.skills, 'code'],
    ['projetos', t.nav.work, 'work'],
    ['servicos', t.nav.services, 'wrench'],
    ['contato', t.nav.contact, 'mail'],
  ]
  const socials = (
    <ul className="pills">
      <li>
        <External href={contact.github} className="round" label="GitHub" t={t}>
          <Icon name="github" />
        </External>
      </li>
      <li>
        <External href={contact.linkedin} className="round" label="LinkedIn" t={t}>
          <Icon name="linkedin" />
        </External>
      </li>
      <li>
        <a href={email} className="round" title={t.hero.email} aria-label={t.hero.email}>
          <Icon name="mail" />
        </a>
      </li>
    </ul>
  )

  return (
    <>
      <a href="#conteudo" className="skip">
        {t.a11y.skip}
      </a>
      <div className="progress" aria-hidden="true" />

      <span className="dock-hint" aria-hidden="true" />
      <header className={`dock${nearTop ? '' : ' dock-away'}`}>
        <nav aria-label={t.a11y.nav}>
          {sections.map(([id, label, icon]) => {
            const current = route.kind === 'home' && active === id
            return (
              <a
                key={id}
                href={at(id)}
                className={`dock-item${current ? ' dock-active' : ''}`}
                aria-label={label}
                aria-current={current ? 'true' : undefined}
                title={label}
              >
                <Icon name={icon} />
              </a>
            )
          })}
        </nav>
        <span className="dock-rule" aria-hidden="true" />
        <a
          href={pathFor(other, route)}
          hrefLang={htmlLang[other]}
          lang={htmlLang[other]}
          className="dock-item dock-text"
          onClick={switchLang}
          aria-label={`${other.toUpperCase()} (${t.a11y.language}: ${other === 'en' ? 'English' : 'Português'})`}
          title={other === 'en' ? 'English' : 'Português'}
        >
          {other.toUpperCase()}
        </a>
        <button
          type="button"
          className="dock-item"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t.a11y.toLight : t.a11y.toDark}
          title={theme === 'dark' ? t.a11y.toLight : t.a11y.toDark}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
        <span className="dock-rule dock-wide" aria-hidden="true" />
        <a
          href={contact.resume[lang]}
          download
          className="dock-item dock-wide"
          aria-label={t.a11y.resume}
          title={t.a11y.resume}
        >
          <Icon name="download" />
        </a>
      </header>

      {route.kind === 'home' ? (
        <main id="conteudo">
          <section id="inicio" className="hero">
            <div className="stars" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className="greeting">{t.hero.greeting}</p>
            <h1>{t.hero.title}</h1>
            <Typed key={lang} phrases={t.hero.roles} />
            <p className="hero-lead">{t.hero.lead}</p>
            {socials}
            <div className="actions">
              <a href="#projetos" className="button">
                {t.hero.primary}
                <Icon name="down" />
              </a>
              <a href="#contato" className="button button-quiet">
                {t.hero.secondary}
              </a>
            </div>
            <a href="#sobre" className="scroll-hint" aria-label={t.nav.about}>
              <Icon name="chevron" />
            </a>
          </section>

          <section id="sobre" className="section" aria-labelledby="sobre-titulo">
            <SectionHead id="sobre-titulo" title={t.about.heading} />
            <div className="about">
              <div className="about-text">
                <img src={foto} alt={t.a11y.photo} className="about-photo" width={480} height={600} loading="lazy" decoding="async" data-reveal />
                <div className="about-prose" data-reveal>
                  <p className="about-intro">
                    {t.about.intro[0]}
                    <strong>{t.about.intro[1]}</strong>
                    {t.about.intro[2]}
                  </p>
                  {t.about.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <p className="quote">{t.about.quote}</p>
                </div>
                <CodeCard lines={t.about.code} />
              </div>
              <ul className="about-cards">
                {t.about.cards.map((card) => (
                  <li key={card.title} className="card about-card" data-reveal>
                    <span className="card-icon">
                      <Icon name={card.icon} />
                    </span>
                    <div>
                      <h3>{card.title}</h3>
                      <p className="accent">{card.place}</p>
                      <p className="note">{card.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="formacao" className="section" aria-labelledby="formacao-titulo">
            <SectionHead id="formacao-titulo" title={t.education.heading} lead={t.education.lead} />
            <ol className="timeline">
              {t.education.items.map((item) => (
                <li key={item.title + item.place} className={item.done ? '' : 'timeline-current'} data-reveal>
                  <p className="timeline-year">
                    {item.year}
                    <span className={`status${item.done ? '' : ' status-current'}`}>
                      {item.done ? t.education.done : t.education.current}
                    </span>
                  </p>
                  <h3>{item.title}</h3>
                  <p className="note">{item.place}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="tecnologias" className="section" aria-labelledby="tecnologias-titulo">
            <SectionHead id="tecnologias-titulo" title={t.skills.heading} lead={t.skills.lead} />
            <ul className="grid-cards grid-cards-4">
              {t.skills.groups.map((group) => (
                <li key={group.name} className="card" data-reveal>
                  <h3 className="braces">{group.name}</h3>
                  <ul className="tags">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>

          <section id="projetos" className="section" aria-labelledby="projetos-titulo">
            <SectionHead id="projetos-titulo" title={t.work.heading} lead={t.work.lead} />
            <div className="projects">
              <Project
                t={t}
                onZoom={setZoomed}
                index="01"
                copy={t.work.emporio}
                image={emporioInicio}
                stack={['React', 'TypeScript', 'Fastify', 'PostgreSQL']}
                repo={projectLinks.emporioRepo}
                site={projectLinks.emporioSite}
              />
              <Project
                t={t}
                onZoom={setZoomed}
                index="02"
                copy={t.work.casa}
                image={casaPessoas}
                stack={['Python', 'FastAPI', 'PostgreSQL', 'React']}
                repo={projectLinks.casaRepo}
              />
            </div>
            {demos.length > 0 && (
              <div className="projects-more" data-reveal>
                <p className="note">{t.work.allNote}</p>
                <a href={pathFor(lang, { kind: 'demos' })} className="button button-big">
                  {t.work.all}
                  <Icon name="send" />
                </a>
              </div>
            )}
          </section>

          <section id="servicos" className="section" aria-labelledby="servicos-titulo">
            <SectionHead id="servicos-titulo" title={t.services.heading} lead={t.services.lead} />
            <ul className="grid-cards">
              {t.services.groups.map((group) => (
                <li key={group.name} className="card" data-reveal>
                  <h3 className="braces">{group.name}</h3>
                  <dl className="service-list">
                    {group.items.map((item) => (
                      <div key={item.name}>
                        <dt>{item.name}</dt>
                        <dd>{item.desc}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </section>

          <section id="contato" className="section" aria-labelledby="contato-titulo">
            <SectionHead id="contato-titulo" title={t.contact.heading} lead={t.contact.lead} />
            <ContactForm t={t} resume={contact.resume[lang]} />
            <ul className="contact-links" data-reveal>
              <li>
                <a href={email}>
                  <Icon name="mail" />
                  {contact.email}
                </a>
              </li>
              <li>
                <External href={contact.github} t={t}>
                  <Icon name="github" />@{contact.github.split('/').pop()}
                </External>
              </li>
              <li>
                <External href={contact.linkedin} t={t}>
                  <Icon name="linkedin" />
                  /in/{contact.linkedin.split('/in/').pop()}
                </External>
              </li>
            </ul>
            <a href="#inicio" className="to-top">
              <span>{t.a11y.top}</span>
              <Icon name="up" />
            </a>
          </section>
        </main>
      ) : (
        <DemosMain t={t} lang={lang} route={route} />
      )}

      <footer className="footer">
        <a href={at('inicio')} className="monogram" aria-label={`PX, ${t.a11y.top}`}>
          P<span>X</span>
        </a>
        {socials}
        <p className="footer-built">
          {t.footer.built} <span aria-hidden="true">💜</span> {t.footer.legal}
        </p>
        <p className="note footer-name">{t.footer.name}</p>
      </footer>

      {zoomed && <Lightbox image={zoomed} label={t.a11y.close} onClose={() => setZoomed(null)} />}

      {/* Nas páginas de demos o robô fica de fora, para não cobrir os cards no celular. */}
      {route.kind === 'home' && <Bot key={lang} t={t.bot} whatsapp={whatsapp} email={email} />}
    </>
  )
}

import '@fontsource/vazirmatn/400.css'
import '@fontsource/vazirmatn/600.css'
import '@fontsource/vazirmatn/800.css'
import '@fontsource/noto-sans-armenian/400.css'
import '@fontsource/noto-sans-armenian/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/playfair-display/600.css'
import './style.css'
import { createRoot } from 'react-dom/client'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Camera, MapPin, Phone, QrCode, Search, X } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'
import { categories, featured, languageNames, locales, normalizeSearch, publishedMenu } from './menu'
import type { Category, Locale, Localized, MenuItem } from './menu'
import { copy, restaurant } from './copy'
import { QrDialog } from './qr'

type Page = 'home' | 'menu' | 'contact'
type Route = { locale: Locale; page: Page }
const storageKey = 'shahrzad-language'
const formatter: Record<Locale, Intl.NumberFormat> = {
  fa: new Intl.NumberFormat('fa-IR'), hy: new Intl.NumberFormat('hy-AM'),
  ru: new Intl.NumberFormat('ru-RU'), en: new Intl.NumberFormat('en'),
}
function readRoute(): Route {
  const [first, second] = window.location.pathname.split('/').filter(Boolean)
  const explicit = locales.find(locale => locale === first)
  let saved: string | null = null
  try { saved = localStorage.getItem(storageKey) } catch { /* The URL still identifies the language. */ }
  const locale = explicit ?? locales.find(option => option === saved) ?? 'fa'
  const section = explicit ? second : first
  const page = section === 'menu' || section === 'contact' ? section : 'home'
  return { locale, page }
}

function pagePath(locale: Locale, page: Page) {
  return '/' + locale + (page === 'home' ? '' : '/' + page)
}

function App() {
  const [{ locale, page }, setRoute] = useState(readRoute)
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)
  const [qrOpen, setQrOpen] = useState(false)
  const translate = (label: Localized) => label[locales.indexOf(locale)]
  const rtl = locale === 'fa'
  const Arrow = rtl ? ArrowLeft : ArrowRight

  useEffect(() => {
    const onBack = () => setRoute(readRoute())
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  useLayoutEffect(() => {
    try { localStorage.setItem(storageKey, locale) } catch { /* Explicit URLs still work. */ }
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr'
    document.title = (page === 'menu' ? translate(copy.menuTitle) : page === 'contact' ? translate(copy.location) : translate(copy.brand) + ' · ' + translate(copy.identity))
  }, [locale, page])

  function navigate(next: Route) {
    if (next.page !== page) {
      window.scrollTo(0, 0)
      if (next.page === 'home') { setCategory('all'); setSearch('') }
    }
    const path = pagePath(next.locale, next.page)
    if (window.location.pathname !== path) history.pushState(null, '', path)
    setRoute(next)
  }

  function changeLanguage(next: Locale) {
    navigate({ locale: next, page })
  }

  function link(target: Page, children: ReactNode, className?: string, current = false) {
    const click = (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      navigate({ locale, page: target })
      requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }))
    }
    return <a href={pagePath(locale, target)} onClick={click} className={className} aria-current={current ? 'page' : undefined}>{children}</a>
  }

  const price = (amount: number) => <bdi className="price" dir="ltr">{formatter[locale].format(amount)}&nbsp;<span>֏</span></bdi>
  const directionLink = <a className="button secondary" href={restaurant.map} target="_blank" rel="noreferrer"><MapPin size={18} aria-hidden />{translate(copy.directions)}</a>
  const phoneLink = <a className="button secondary" href={restaurant.tel}><Phone size={18} aria-hidden />{translate(copy.call)}</a>
  const needle = normalizeSearch(search)
  const results = publishedMenu.filter(item => (
    (category === 'all' || item.category === category)
    && (!needle || [...item.name, ...(item.unit ?? []), String(item.price)].some(value => normalizeSearch(value).includes(needle)))
  ))
  const availableCategories = (Object.keys(categories) as Category[]).filter(key => publishedMenu.some(item => item.category === key))
  const groups = (category === 'all' ? availableCategories : [category]).map(key => ({
    key, items: results.filter(item => item.category === key),
  })).filter(group => group.items.length > 0)

  function dishCard(item: MenuItem) {
    return <article className={item.image ? 'dish-card' : 'dish-card dish-card-text-only'} key={item.id}>
      {item.image && <div className={'dish-photo dish-' + item.id}>
        <img src={item.image} alt={translate(item.name) + ' · ' + translate(copy.menuPhoto)} loading="lazy" width="1086" height="1536" />
      </div>}
      <div className="dish-card-text">
        <h3>{translate(item.name)}</h3>
        {price(item.price)}
      </div>
    </article>
  }

  return <>
    <a className="skip" href="#main">{translate(copy.skip)}</a>
    <header className="header">
      <div className="wrap header-inner">
        {link('home', <><span className={page === 'home' ? 'seal seal-photo' : 'seal'} aria-hidden>{page === 'home' ? <img src="/images/menu-stews.jpg" alt="" width="1086" height="1536" /> : 'ش'}</span><span className="wordmark">{translate(copy.brand)}<small>{translate(copy.identity)}</small></span></>, 'brand')}
        <nav className="nav" aria-label={translate(copy.home)}>
          {(['home', 'menu', 'contact'] as const).map(target => <span key={target} className={page === target ? 'active' : undefined}>
            {link(target, translate(copy[target]), undefined, page === target)}
          </span>)}
        </nav>
        <select className="language" aria-label={translate(copy.language)} value={locale} onChange={event => changeLanguage(event.target.value as Locale)}>
          {locales.map((code, index) => <option key={code} value={code} lang={code}>{languageNames[index]}</option>)}
        </select>
      </div>
    </header>
    <main id="main" tabIndex={-1}>
      {page === 'home' && <>
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-content">
              <p className="location"><MapPin size={16} aria-hidden />{translate(copy.city)}</p>
              <h1>{translate(copy.heroStart)}<br /><em>{translate(copy.heroEnd)}</em></h1>
              <p className="hero-intro">{translate(copy.intro)}</p>
              <div className="actions">
                {link('menu', <>{translate(copy.viewMenu)} <Arrow size={18} aria-hidden /></>, 'button primary')}
                {directionLink}
                {phoneLink}
              </div>
            </div>
            <figure className="hero-figure">
              <img className="hero-image" src="/images/persian-table.webp" alt={translate(copy.illustrative)} fetchPriority="high" />
              <figcaption>{translate(copy.illustrative)}</figcaption>
            </figure>
          </div>
        </section>
        <section className="wrap featured">
          <div className="section-head"><h2>{translate(copy.selection)}</h2>{link('menu', <>{translate(copy.fullMenu)} <Arrow size={17} aria-hidden /></>, 'text-link')}</div>
          <div className="dish-grid">{featured.map(dishCard)}</div>
        </section>
      </>}
      {page === 'menu' && <section className="wrap menu-page">
        <div className="section-head menu-heading">
          <div><h1>{translate(copy.menuTitle)}</h1><p className="currency">{translate(copy.currency)}</p></div>
          <button type="button" className="qr-button" onClick={() => setQrOpen(true)}><QrCode size={20} aria-hidden /> QR</button>
        </div>
        <div className="search-box" role="search">
          <Search size={21} aria-hidden />
          <input ref={searchInput} type="search" aria-label={translate(copy.search)} placeholder={translate(copy.search)} value={search} onChange={event => setSearch(event.target.value)} />
          {search && <button type="button" className="icon-button" aria-label={translate(copy.clear)} onClick={() => { setSearch(''); searchInput.current?.focus() }}><X size={18} aria-hidden /></button>}
        </div>
        <div className="filters" role="group" aria-label={translate(copy.menu)}>
          <button type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>{translate(copy.all)}</button>
          {availableCategories.map(key => <button type="button" key={key} aria-pressed={category === key} onClick={() => setCategory(key)}>{translate(categories[key])}</button>)}
        </div>
        <div aria-live="polite" aria-atomic="true" className="visually-hidden">{results.length === 0 ? translate(copy.findNone) : formatter[locale].format(results.length)}</div>
        {groups.length === 0 && <div className="empty"><p>{translate(copy.findNone)}</p><button type="button" className="button secondary" onClick={() => { setSearch(''); setCategory('all'); searchInput.current?.focus() }}>{translate(copy.resetFilters)}</button></div>}
        <div className="menu-groups">
          {groups.map(group => <section className="menu-group" key={group.key}>
            <h2>{translate(categories[group.key])}</h2>
            <ul>
              {group.items.map(item => <li className="menu-row" key={item.id}>
                <div><h3>{translate(item.name)}</h3>{item.unit && <p>{translate(item.unit)}</p>}{item.review === 'portion' && <p>{translate(copy.portion)}</p>}</div>
                {price(item.price)}
              </li>)}
            </ul>
          </section>)}
        </div>
      </section>}
      {page === 'contact' && <section className="wrap contact-page">
        <p className="location"><MapPin size={17} aria-hidden />{translate(copy.city)}</p>
        <h1>{translate(copy.location)}</h1>
        <div className="contact-grid">
          <div className="contact-card"><MapPin aria-hidden /><h2>{translate(copy.directions)}</h2><p>{translate(restaurant.address)}</p>{directionLink}</div>
          <div className="contact-card"><Phone aria-hidden /><h2>{translate(copy.call)}</h2><p>{translate(copy.coordination)}</p><a className="button secondary" href={restaurant.tel}><bdi dir="ltr">{restaurant.phone}</bdi></a></div>
          <div className="contact-card"><Camera aria-hidden /><h2>Instagram</h2><a className="text-link" href={restaurant.instagram} target="_blank" rel="noreferrer"><bdi dir="ltr">@shahrzadd_restaurant2</bdi></a></div>
        </div>
      </section>}
    </main>
    <footer className="footer">
      <div className="wrap footer-grid">
        <div><strong>{translate(copy.brand)}</strong><p>{translate(restaurant.address)}</p></div>
        <div className="footer-links">
          <a href={restaurant.tel}><Phone size={17} aria-hidden /><bdi dir="ltr">{restaurant.phone}</bdi></a>
          <a href={restaurant.instagram} target="_blank" rel="noreferrer"><Camera size={18} aria-hidden /> Instagram</a>
        </div>
        <span className="demo">{translate(copy.demo)}</span>
      </div>
    </footer>
    {qrOpen && <QrDialog locale={locale} close={() => setQrOpen(false)} />}
  </>
}

createRoot(document.getElementById('root')!).render(<App />)

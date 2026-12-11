// Analytics is opt-in. Never include form values, URLs with queries, or contact details.
const id = import.meta.env?.VITE_GA_MEASUREMENT_ID || ''
const allowed = new Set(['home','rooms','room-detail','facilities','activities','contact','reviews','booking'])
let active = false
let current = null
let lastPage = null
const consentKey = 'dorata_analytics_consent'

export function classifyLink(href) {
  if (!href) return null
  if (/^tel:/i.test(href)) return 'click_phone'
  try {
    const u = new URL(href, 'https://doratahillkhaoyai.com')
    const host = u.hostname.toLowerCase()
    if (['line.me','lin.ee'].includes(host)) return 'click_line'
    if (['facebook.com','www.facebook.com','m.facebook.com','messenger.com','www.messenger.com','m.me'].includes(host)) return 'click_facebook'
    if (host === 'maps.app.goo.gl' || host === 'maps.google.com' || (host === 'www.google.com' && u.pathname.startsWith('/maps'))) return 'click_map'
  } catch {}
  return null
}

function send(event, params = {}) {
  if (!active || !current || !allowed.has(String(current.name))) return
  window.gtag('event', event, { ...params, page_location: location.origin + safePath(current), page_referrer: '', page_title: String(current.name) })
}
function safePath(route) {
  return route.name === 'room-detail' ? '/rooms/detail' : route.path
}
function page() {
  if (!active || !current || !allowed.has(String(current.name))) return
  const key = current.path
  if (key === lastPage) return
  lastPage = key
  send('page_view')
  if (current.name === 'room-detail') send('view_room')
}
function activate() {
  if (active || !current || !allowed.has(String(current.name)) || !/^G-[A-Z0-9]+$/.test(id) || !import.meta.env?.PROD) return
  window['ga-disable-' + id] = false
  if (!window.gtag) {
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { window.dataLayer.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: location.origin + '/', page_referrer: '', cookie_flags: 'SameSite=Lax;Secure' })
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id)
    document.head.appendChild(script)
  }
  active = true
  page()
}
export function analyticsConfigured() { return /^G-[A-Z0-9]+$/.test(id) && import.meta.env.PROD }
export function analyticsConsent() { try { return localStorage.getItem(consentKey) } catch { return null } }
export function setAnalyticsConsent(value) {
  try { localStorage.setItem(consentKey, value ? 'yes' : 'no') } catch {}
  if (value) activate()
  else {
    active = false
    lastPage = null
    window['ga-disable-' + id] = true
  }
}
export function installAnalytics(router) {
  router.afterEach((to, from, failure) => {
    if (failure) return
    current = to
    if (!allowed.has(String(to.name))) {
      lastPage = null
      active = false
      window['ga-disable-' + id] = true
      return
    }
    if (analyticsConsent() === 'yes') activate()
    page()
  })
  document.addEventListener('click', e => {
    const el = e.target instanceof Element ? e.target.closest('[data-analytics-event], a[href]') : null
    if (!el) return
    const explicit = el.dataset.analyticsEvent
    const event = ['click_booking','check_availability'].includes(explicit) ? explicit : classifyLink(el.getAttribute('href'))
    if (event) send(event)
  }, true)
  if (analyticsConsent() === 'yes') activate()
}

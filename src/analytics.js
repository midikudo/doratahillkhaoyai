// Analytics is opt-in. Never include form values, URLs with queries, or contact details.
const id = import.meta.env?.VITE_GA_MEASUREMENT_ID || ''
const allowed = new Set(['home','rooms','room-detail','facilities','activities','contact','reviews','booking'])
let active = false
let current = null
let lastPage = null
let entryReferrer = ''
let entryCampaign = {}
let previousLocation = ''
let pageReferrer = ''
const productionHosts = new Set(['doratahillkhaoyai.com', 'www.doratahillkhaoyai.com'])

// Only known source/medium labels; never forward raw query strings or referrer paths.
export function safeAcquisition(url, referrer) {
  const result = { referrer: '', campaign: {} }
  try {
    const landing = new URL(url)
    const sources = { google: 'google', facebook: 'facebook', fb: 'facebook', instagram: 'instagram', ig: 'instagram', line: 'line', bing: 'bing', tiktok: 'tiktok', youtube: 'youtube' }
    const media = new Set(['organic', 'social', 'referral', 'cpc', 'paid_social', 'email', 'messaging', 'display'])
    const source = landing.searchParams.get('utm_source')?.toLowerCase()
    const medium = landing.searchParams.get('utm_medium')?.toLowerCase()
    if (source && Object.hasOwn(sources, source)) result.campaign.campaign_source = sources[source]
    if (medium && media.has(medium) && result.campaign.campaign_source) result.campaign.campaign_medium = medium
    if (referrer) {
      const ref = new URL(referrer)
      if (['https:', 'http:'].includes(ref.protocol) && !productionHosts.has(ref.hostname)) result.referrer = ref.origin + '/'
    }
  } catch {}
  return result
}
const consentKey = 'dorata_analytics_consent'

export function classifyLink(href) {
  if (!href) return null
  if (/^tel:/i.test(href)) return 'click_phone'
  try {
    const u = new URL(href, 'https://doratahillkhaoyai.com')
    const host = u.hostname.toLowerCase()
    if (u.protocol === 'https:' && ['line.me','lin.ee','www.line.me'].includes(host)) return 'click_line'
    if (u.protocol === 'https:' && ['facebook.com','www.facebook.com','m.facebook.com','messenger.com','www.messenger.com','m.me'].includes(host)) return 'click_facebook'
    if (host === 'maps.app.goo.gl' || host === 'maps.google.com' || (host === 'www.google.com' && u.pathname.startsWith('/maps'))) return 'click_map'
  } catch {}
  return null
}

function send(event, params = {}) {
  if (!active || !current || !allowed.has(String(current.name))) return
  window.gtag('event', event, { ...params, page_location: location.origin + safePath(current), page_referrer: pageReferrer, page_title: String(current.name) })
}
function safePath(route) {
  return route.name === 'room-detail' ? '/rooms/detail' : route.path
}
function page() {
  if (!active || !current || !allowed.has(String(current.name))) return
  const key = current.path
  if (key === lastPage) return
  lastPage = key
  pageReferrer = previousLocation || entryReferrer
  send('page_view')
  if (current.name === 'room-detail') send('view_room')
  previousLocation = location.origin + safePath(current)
}
function activate() {
  if (active || !current || !allowed.has(String(current.name)) || !analyticsConfigured()) return
  window['ga-disable-' + id] = false
  if (!window.gtag) {
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { window.dataLayer.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: location.origin + safePath(current), page_referrer: entryReferrer, ...entryCampaign, cookie_flags: 'SameSite=Lax;Secure' })
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id)
    document.head.appendChild(script)
  }
  active = true
  page()
}
export function analyticsConfigured() { return /^G-[A-Z0-9]+$/.test(id) && !!import.meta.env?.PROD && typeof location !== 'undefined' && location.protocol === 'https:' && productionHosts.has(location.hostname) }
export function analyticsConsent() { try { return localStorage.getItem(consentKey) } catch { return null } }
export function setAnalyticsConsent(value) {
  try { localStorage.setItem(consentKey, value ? 'yes' : 'no') } catch {}
  if (value) activate()
  else {
    active = false
    lastPage = null
    previousLocation = ''
    pageReferrer = ''
    window['ga-disable-' + id] = true
  }
}
export function installAnalytics(router) {
  const acquisition = safeAcquisition(location.href, document.referrer)
  entryReferrer = acquisition.referrer
  entryCampaign = acquisition.campaign
  router.afterEach((to, from, failure) => {
    if (failure) return
    current = to
    if (!allowed.has(String(to.name))) {
      lastPage = null
      previousLocation = ''
      pageReferrer = ''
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

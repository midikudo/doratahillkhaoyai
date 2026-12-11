// Public page SEO configuration; keep the production origin under review before deployment.
export const origin = 'https://doratahillkhaoyai.com'
export const brand = 'Dorata Hill Khao Yai'
export const pages = {
  "home": [
    "พูลวิลล่าเขาใหญ่ สำหรับครอบครัวและกลุ่มเพื่อน",
    "Dorata Hill Khao Yai พูลวิลล่าสไตล์คาเฟ่ บรรยากาศส่วนตัวสำหรับครอบครัวและกลุ่มเพื่อน ดูข้อมูลที่พักและช่องทางติดต่อจอง"
  ],
  "rooms": [
    "บ้านพักเขาใหญ่ | ห้องพักและรายละเอียด",
    "ดูรูปภาพและรายละเอียดห้องพักของ Dorata Hill Khao Yai เพื่อวางแผนการพักผ่อนกับครอบครัวและกลุ่มเพื่อน"
  ],
  "facilities": [
    "พูลวิลล่าเขาใหญ่ พร้อมสิ่งอำนวยความสะดวก",
    "ชมสิ่งอำนวยความสะดวกของ Dorata Hill Khao Yai ทั้งสระว่ายน้ำ โต๊ะพูล คาราโอเกะ และครัวปิ้งย่าง"
  ],
  "activities": [
    "กิจกรรมและที่เที่ยวใกล้เคียงเขาใหญ่",
    "สำรวจกิจกรรมภายในบ้านพักและสถานที่เที่ยวใกล้ Dorata Hill Khao Yai เพื่อวางแผนทริปเขาใหญ่"
  ],
  "contact": [
    "ติดต่อจองพูลวิลล่าเขาใหญ่",
    "สอบถามวันว่างและรายละเอียดการจอง Dorata Hill Khao Yai ผ่านโทรศัพท์หรือ LINE พร้อมดูแผนที่เดินทาง"
  ]
}

function meta(attribute, key, value) {
  let el = document.head.querySelector('meta[' + attribute + '="' + key + '"]')
  if (value == null) { el?.remove(); return }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attribute, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

export const lodging = {
  '@context': 'https://schema.org',
  '@type': 'LodgingBusiness',
  '@id': origin + '/#lodging',
  name: brand,
  url: origin + '/',
  description: pages.home[1],
  telephone: '+66 61 919 9596',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '398 ตำบลโป่งตาลอง',
    addressLocality: 'ปากช่อง',
    addressRegion: 'นครราชสีมา',
    postalCode: '30130',
    addressCountry: 'TH'
  },
  hasMap: 'https://maps.app.goo.gl/rrjUfUcSoekKUMPHA'
}

function applyStructuredData(name) {
  let script = document.getElementById('dorata-structured-data')
  if (!['home', 'contact'].includes(name)) {
    script?.remove()
    return
  }
  if (!script) {
    script = document.createElement('script')
    script.id = 'dorata-structured-data'
    script.type = 'application/ld+json'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(lodging)
}

export function applySeo(to) {
  const name = String(to.name || '')
  const isAdmin = /^\/admin(?:\/|$)/i.test(to.path)
  const known = Object.prototype.hasOwnProperty.call(pages, name)
  const indexable = !isAdmin && (known || name === 'reviews' || name === 'room-detail')
  const [heading, description] = known ? pages[name] : [
    name === 'room-detail' ? 'รายละเอียดห้องพัก' : (to.meta?.title || 'ไม่พบหน้า'),
    name === 'reviews' ? 'อ่านรีวิวจากผู้เข้าพัก Dorata Hill Khao Yai' : null
  ]
  const title = heading + ' | ' + brand
  document.title = title
  meta('name', 'description', description)
  meta('name', 'robots', indexable ? 'index, follow' : 'noindex, follow')
  const path = to.path.replace(/\/+$/, '') || '/'
  const url = origin + path
  let canonical = document.head.querySelector('link[rel="canonical"]')
  if (indexable) {
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url
  } else canonical?.remove()
  meta('property', 'og:title', indexable ? title : null)
  meta('property', 'og:description', indexable ? description : null)
  meta('property', 'og:url', indexable ? url : null)
  meta('property', 'og:type', indexable ? 'website' : null)
  meta('property', 'og:site_name', indexable ? brand : null)
  applyStructuredData(indexable ? name : '')
}

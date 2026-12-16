import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createPinia, setActivePinia } from 'pinia'

const state = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: key => state.get(key) ?? null,
    setItem: (key, value) => state.set(key, String(value))
  }
})
const server = await createServer({
  mode: 'production',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null },
  appType: 'custom'
})
try {
  const { i18n } = await server.ssrLoadModule('/src/i18n.ts')
  const { useLangStore } = await server.ssrLoadModule('/src/store/lang.js')
  setActivePinia(createPinia())
  const lang = useLangStore()
  lang.init()
  assert.equal(i18n.global.locale.value, 'th')
  assert.equal(i18n.global.t('actions.book'), 'จอง')
  assert.equal(i18n.global.t('topbar.checkAvailability'), 'เช็ควันว่าง')
  lang.setLang('en')
  assert.equal(i18n.global.locale.value, 'en')
  assert.equal(state.get('site_lang'), 'en')
  assert.equal(i18n.global.t('actions.book'), 'Book')
  assert.equal(i18n.global.t('topbar.checkAvailability'), 'Check availability')
  lang.init()
  assert.equal(i18n.global.locale.value, 'en')
  lang.setLang('th')
  assert.equal(i18n.global.t('actions.book'), 'จอง')
  console.log('PASS: actual I18n module and language store switching Thai/English')
} finally {
  await server.close()
}


<template>
  <aside v-if="configured && !isAdmin" class="analytics-consent" :class="{ 'analytics-open': show }" aria-label="Analytics preferences">
    <div v-if="show" class="analytics-panel">
      <p>{{ english ? 'Allow audience measurement? Optional analytics cookies help us understand website usage. Booking and contact features work without them.' : 'อนุญาตคุกกี้วิเคราะห์การใช้งานหรือไม่? เราใช้สถิติเพื่อปรับปรุงเว็บไซต์ คุณสามารถใช้งานและติดต่อจองได้ตามปกติโดยไม่ต้องยินยอม' }}</p>
      <div class="analytics-actions">
        <button type="button" @click="choose(false)">{{ english ? 'Decline' : 'ไม่อนุญาต' }}</button>
        <button type="button" @click="choose(true)">{{ english ? 'Allow analytics' : 'อนุญาตสถิติ' }}</button>
      </div>
    </div>
    <button v-else type="button" class="analytics-settings" @click="show = true">{{ english ? 'Analytics preferences' : 'ตั้งค่าคุกกี้สถิติ' }}</button>
  </aside>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { analyticsConfigured, analyticsConsent, setAnalyticsConsent } from '../analytics.js'
const configured = analyticsConfigured()
const show = ref(analyticsConsent() === null)
const route = useRoute()
const { locale } = useI18n()
const english = computed(() => locale.value === 'en')
const isAdmin = computed(() => /^\/admin(?:\/|$)/i.test(route.path))
function choose(value) {
  setAnalyticsConsent(value)
  show.value = false
}
</script>
<style scoped>
.analytics-consent { padding: 12px; text-align: center; font-size: 14px; }
.analytics-open { position: fixed; bottom: 0; left: 0; right: 0; z-index: 1000; }
.analytics-panel { max-width: 760px; margin: auto; padding: 12px; border: 1px solid #ddd; border-radius: 8px; background: #fff; }
.analytics-actions { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
.analytics-consent button { padding: 8px 12px; border: 1px solid #647248; border-radius: 6px; background: white; color: #253013; cursor: pointer; }
</style>

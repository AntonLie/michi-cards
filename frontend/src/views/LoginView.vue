<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const email = ref('nadia@michicards.test')
const password = ref('')
const remember = ref(true)
const submitting = ref(false)
const errorMsg = ref('')

function submit() {
  errorMsg.value = ''
  if (!email.value.trim() || !password.value.trim()) {
    errorMsg.value = 'Enter an email and password to continue.'
    return
  }
  submitting.value = true
  setTimeout(() => {
    submitting.value = false
    auth.login()
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.push(redirect)
  }, 500)
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">
        <div class="brand-mark">MC</div>
        <div>
          <div class="brand-name">michicards</div>
          <div class="brand-sub eyebrow">TCG STORE / IMS</div>
        </div>
      </div>

      <h1 class="login-title">Sign in</h1>
      <p class="login-desc">Inventory management for the store counter and back office.</p>

      <form class="login-form" @submit.prevent="submit">
        <div class="field">
          <label>Email</label>
          <input v-model="email" class="text-input" type="email" autocomplete="username" placeholder="you@store.com" />
        </div>
        <div class="field">
          <label>Password</label>
          <input
            v-model="password"
            class="text-input"
            type="password"
            autocomplete="current-password"
            placeholder="Enter your password"
          />
        </div>

        <div class="login-row">
          <label class="check-field">
            <input v-model="remember" type="checkbox" />
            Remember me
          </label>
          <a href="#" class="forgot-link" @click.prevent>Forgot password?</a>
        </div>

        <p v-if="errorMsg" class="login-error">{{ errorMsg }}</p>

        <button class="btn btn-primary" type="submit" style="width: 100%; justify-content: center" :disabled="submitting">
          {{ submitting ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>

      <p class="login-footer mono">Frontend-only preview — any email/password signs you in.</p>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--paper);
}
.login-card {
  width: 100%;
  max-width: 380px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: var(--shadow);
  padding: 28px 26px 24px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 22px;
}
.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: linear-gradient(155deg, var(--brass) 0%, var(--brass-ink) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: 'Plex Mono', monospace;
  font-weight: 600;
  font-size: 15px;
  box-shadow: var(--shadow);
  flex-shrink: 0;
}
.brand-name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.brand-sub {
  margin-top: 1px;
}

.login-title {
  font-size: 20px;
  margin: 0;
}
.login-desc {
  color: var(--slate);
  font-size: 13px;
  margin-top: 6px;
  margin-bottom: 22px;
}

.login-form .field {
  margin-bottom: 14px;
}

.login-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.check-field {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  cursor: pointer;
  color: var(--slate);
}
.forgot-link {
  font-size: 12.5px;
  color: var(--brass-ink);
  text-decoration: none;
}
.forgot-link:hover {
  text-decoration: underline;
}

.login-error {
  color: var(--status-critical);
  font-size: 12.5px;
  margin: -6px 0 14px;
}

.login-footer {
  text-align: center;
  color: var(--slate-soft);
  font-size: 11px;
  margin-top: 20px;
}
</style>

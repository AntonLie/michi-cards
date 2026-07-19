<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import AppIcon from '@/components/icons/AppIcon.vue'
import { useAuthStore } from '@/stores/auth'

interface NavItem {
  to: string
  label: string
  icon: string
}
interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  { label: 'Overview', items: [{ to: '/', label: 'Dashboard', icon: 'grid' }] },
  {
    label: 'Catalog & stock',
    items: [
      { to: '/catalog', label: 'Catalog & Inventory', icon: 'layers' },
      { to: '/intake', label: 'Intake & Scan', icon: 'camera' },
    ],
  },
  {
    // Purchasing is hidden from navigation for now (route/page kept intact).
    label: 'Transactions',
    items: [{ to: '/sales', label: 'Sales', icon: 'cart' }],
  },
  {
    // Analytics is hidden from navigation for now (route/page kept intact).
    label: 'Insight',
    items: [{ to: '/sales/report', label: 'Sales report', icon: 'file-text' }],
  },
  { label: 'Settings', items: [{ to: '/master-data', label: 'Master data', icon: 'sliders' }] },
]

const sidebarOpen = ref(false)
const profileMenuOpen = ref(false)

const router = useRouter()
const auth = useAuthStore()
function logout() {
  profileMenuOpen.value = false
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="scrim" :class="{ 'is-open': sidebarOpen }" @click="sidebarOpen = false"></div>

  <div class="shell">
    <aside class="sidebar" :class="{ 'is-open': sidebarOpen }">
      <div class="brand">
        <div class="brand-mark">MC</div>
        <div>
          <div class="brand-name">michicards</div>
          <div class="brand-sub eyebrow">TCG STORE / IMS</div>
        </div>
      </div>

      <nav class="nav">
        <template v-for="group in navGroups" :key="group.label">
          <div class="nav-group-label">{{ group.label }}</div>
          <RouterLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="nav-item"
            active-class="is-active"
            :exact-active-class="item.to === '/' ? 'is-active' : undefined"
            @click="sidebarOpen = false"
          >
            <AppIcon :name="item.icon" />
            {{ item.label }}
          </RouterLink>
        </template>
      </nav>

      <div class="nav-footer mono">PRD-0002 · single location<br />Frontend-only preview — mock data</div>
    </aside>

    <div class="main">
      <header class="topbar">
        <button class="menu-btn" aria-label="Open menu" @click="sidebarOpen = true">
          <AppIcon name="menu" />
        </button>
        <div class="topbar-spacer"></div>
        <div class="who-wrap">
          <button
            class="topbar-actions who-btn"
            type="button"
            aria-haspopup="true"
            :aria-expanded="profileMenuOpen"
            @click="profileMenuOpen = !profileMenuOpen"
          >
            <div class="who">
              <span class="who-name">Nadia R.</span>
              <span class="who-role">Store Admin</span>
            </div>
            <div class="avatar mono">NR</div>
          </button>

          <template v-if="profileMenuOpen">
            <div class="menu-catcher" @click="profileMenuOpen = false"></div>
            <div class="profile-menu">
              <div class="profile-menu-head">
                <div class="avatar mono">NR</div>
                <div>
                  <div class="profile-menu-name">Nadia R.</div>
                  <div class="profile-menu-role">Store Admin</div>
                </div>
              </div>
              <button class="profile-menu-item" type="button" @click="logout">
                <AppIcon name="logout" :size="15" />
                Log out
              </button>
            </div>
          </template>
        </div>
      </header>

      <div class="view">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<style scoped>
.scrim {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 25;
}
.scrim.is-open {
  display: block;
}

.shell {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 244px;
  flex-shrink: 0;
  background: var(--surface);
  border-right: 1px solid var(--border);
  padding: 20px 14px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px;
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

.nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nav-group-label {
  padding: 12px 10px 4px;
  font-family: 'Plex Mono', monospace;
  font-size: 10.5px;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--slate-soft);
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 10px;
  border-radius: 8px;
  color: var(--slate);
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
}
.nav-item:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.nav-item.is-active {
  background: var(--brass-tint);
  color: var(--brass-ink);
  font-weight: 600;
}
.nav-item.is-active :deep(.icon) {
  stroke: var(--brass-ink);
}
.nav-footer {
  margin-top: auto;
  padding: 10px;
  border-top: 1px solid var(--border);
  font-size: 11.5px;
  color: var(--slate-soft);
}

.main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 28px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
  position: sticky;
  top: 0;
  z-index: 5;
}
.menu-btn {
  display: none;
  background: none;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 7px;
  color: var(--ink);
  flex-shrink: 0;
}
.topbar-spacer {
  flex: 1;
  min-width: 0;
}
.topbar-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.who-btn {
  background: none;
  border: 1px solid transparent;
  border-radius: 9px;
  padding: 4px 6px;
  cursor: pointer;
  font-family: inherit;
}
.who-btn:hover {
  background: var(--surface-2);
  border-color: var(--border);
}

.who-wrap {
  position: relative;
}
.menu-catcher {
  position: fixed;
  inset: 0;
  z-index: 40;
}
/* Pastel/white panel + explicit text colors — set directly (not inherited)
   since <button> text color inheritance isn't reliable in every browser. */
.profile-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 200px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  box-shadow: var(--shadow);
  z-index: 41;
  overflow: hidden;
}
.profile-menu-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: var(--brass-tint);
  border-bottom: 1px solid var(--border);
}
.profile-menu-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}
.profile-menu-role {
  font-size: 11px;
  color: var(--slate);
  margin-top: 1px;
}
.profile-menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 14px;
  background: none;
  border: none;
  color: var(--ink);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  text-align: left;
}
.profile-menu-item:hover {
  background: var(--brass-tint);
}
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--slate);
  color: var(--surface);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}
.who {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}
.who-name {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink);
}
.who-role {
  font-size: 11px;
  color: var(--slate);
}

.view {
  padding: 26px 28px 60px;
  min-width: 0;
}

@media (max-width: 860px) {
  .sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    width: 240px;
    z-index: 30;
    transform: translateX(-100%);
    transition: transform 0.22s ease;
    box-shadow: var(--shadow);
  }
  .sidebar.is-open {
    transform: translateX(0);
  }
  .menu-btn {
    display: inline-flex;
  }
}
@media (max-width: 620px) {
  .view {
    padding: 18px 14px 48px;
  }
  .topbar {
    padding: 12px 14px;
  }
  .who {
    display: none;
  }
}
</style>

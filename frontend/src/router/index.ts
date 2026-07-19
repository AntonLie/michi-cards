import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import AppShell from '../components/layout/AppShell.vue'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import CatalogView from '../views/CatalogView.vue'
import IntakeView from '../views/IntakeView.vue'
import PurchasingView from '../views/PurchasingView.vue'
import SalesView from '../views/SalesView.vue'
import SalesReportView from '../views/SalesReportView.vue'
import AnalyticsView from '../views/AnalyticsView.vue'
import MasterDataView from '../views/MasterDataView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: LoginView },
    {
      path: '/',
      component: AppShell,
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'dashboard', component: DashboardView },
        { path: 'catalog', name: 'catalog', component: CatalogView },
        // Catalog and Inventory were merged into one screen — keep the old URL alive.
        { path: 'inventory', redirect: '/catalog' },
        { path: 'intake', name: 'intake', component: IntakeView },
        { path: 'purchasing', name: 'purchasing', component: PurchasingView },
        { path: 'sales', name: 'sales', component: SalesView },
        { path: 'sales/report', name: 'sales-report', component: SalesReportView },
        { path: 'analytics', name: 'analytics', component: AnalyticsView },
        { path: 'master-data', name: 'master-data', component: MasterDataView },
      ],
    },
    {
      // Reference vertical slice (FSD-0001) — kept accessible as a scaffold example,
      // not part of the main app shell. See docs/03-Decisions/0001-go-vue-monorepo.md.
      path: '/example',
      name: 'example',
      component: () => import('../views/HomeView.vue'),
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.isAuthenticated) {
    return { path: '/' }
  }
  return true
})

export default router

import { route } from 'quasar/wrappers'
import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory,
} from 'vue-router'
import routes from './routes'
import { useAuthStore } from 'stores/auth'
import { useTenantStore } from 'stores/tenant'

export default route(function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(process.env.VUE_ROUTER_BASE),
  })

  // Navigation guard for authentication
  Router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore()
    const tenantStore = useTenantStore()
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

    // Wait for auth store to initialize
    if (!authStore.initialized) {
      await authStore.initialize()
    }

    if (requiresAuth && !authStore.isAuthenticated) {
      // Redirect to login with return URL
      next({
        name: 'login',
        query: { redirect: to.fullPath },
      })
    } else if (to.name === 'login' && authStore.isAuthenticated) {
      // Already logged in, redirect to dashboard
      next({ name: 'dashboard' })
    } else if (requiresAuth && authStore.isAuthenticated) {
      // Ensure tenants are loaded for authenticated users
      if (tenantStore.tenants.length === 0) {
        await tenantStore.fetchTenants()
      }
      next()
    } else {
      next()
    }
  })

  return Router
})

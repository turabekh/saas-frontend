const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'home',
        redirect: '/dashboard',
      },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('pages/dashboard/IndexPage.vue'),
      },
      {
        path: 'tenants',
        name: 'tenants',
        component: () => import('pages/tenant/TenantsPage.vue'),
      },
      {
        path: 'users',
        name: 'users',
        component: () => import('pages/users/UsersPage.vue'),
      },
      {
        path: 'roles',
        name: 'roles',
        component: () => import('pages/roles/RolesPage.vue'),
      },
      {
        path: '/tenant-settings',
        name: 'tenant-settings',
        component: () => import('pages/tenant/TenantSettingsPage.vue'),
      },
      {
        path: '/audit-logs',
        name: 'audit-logs',
        component: () => import('pages/audit/AuditLogsPage.vue'),
      },
      {
        path: '/permissions',
        name: 'permissions',
        component: () => import('pages/permissions/PermissionsPage.vue'),
      },
      {
        path: 'files',
        name: 'files',
        component: () => import('pages/files/FilesPage.vue'),
      },
      {
        path: 'invitations',
        name: 'invitations',
        component: () => import('pages/invitations/InvitationsPage.vue'),
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('pages/ProfilePage.vue'),
      },
      {
        path: '/notifications',
        name: 'notifications',
        component: () => import('pages/notifications/NotificationsPage.vue'),
      },
      {
        path: '/notification-settings',
        name: 'notification-settings',
        component: () => import('pages/notifications/NotificationSettingsPage.vue'),
      },
    ],
  },
  {
    path: '/auth',
    component: () => import('layouts/AuthLayout.vue'),
    children: [
      {
        path: 'login',
        name: 'login',
        component: () => import('pages/auth/LoginPage.vue'),
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('pages/auth/RegisterPage.vue'),
      },
      {
        path: 'forgot-password',
        name: 'forgot-password',
        component: () => import('pages/auth/ForgotPasswordPage.vue'),
      },
      {
        path: 'accept-invitation/:token',
        name: 'accept-invitation',
        component: () => import('pages/auth/AcceptInvitationPage.vue'),
      },
    ],
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
]

export default routes

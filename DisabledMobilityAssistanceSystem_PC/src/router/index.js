import { createRouter, createWebHashHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/users',
    name: 'UserManage',
    component: () => import('../views/UserManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/users/:id',
    name: 'UserDetail',
    component: () => import('../views/UserDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/volunteers',
    name: 'VolunteerManage',
    component: () => import('../views/VolunteerManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/volunteers/:id',
    name: 'VolunteerDetail',
    component: () => import('../views/VolunteerDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/facilities',
    name: 'FacilityManage',
    component: () => import('../views/FacilityManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/route-plan',
    name: 'RoutePlan',
    component: () => import('../views/RoutePlan.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/help-request',
    name: 'HelpRequest',
    component: () => import('../views/HelpRequest.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/work-order',
    name: 'WorkOrder',
    component: () => import('../views/WorkOrder.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/feedback',
    name: 'FeedbackManage',
    component: () => import('../views/FeedbackManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/announcement',
    name: 'Announcement',
    component: () => import('../views/Announcement.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/operation-log',
    name: 'OperationLog',
    component: () => import('../views/OperationLog.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/certification',
    name: 'Certification',
    component: () => import('../views/Certification.vue'),
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

// 路由守卫 - 检查登录状态
router.beforeEach((to, from, next) => {
  const adminInfo = localStorage.getItem('adminInfo');
  if (to.meta.requiresAuth && !adminInfo) {
    next('/login');
  } else {
    next();
  }
});

export default router;
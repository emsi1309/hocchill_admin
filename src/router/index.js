import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    component: () => import('@/components/Layout/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/users/UsersView.vue'),
      },
      {
        path: 'users/teachers',
        name: 'Teachers',
        component: () => import('@/views/users/TeachersView.vue'),
      },
      {
        path: 'users/students',
        name: 'Students',
        component: () => import('@/views/users/StudentsView.vue'),
      },
      {
        path: 'classrooms',
        name: 'Classrooms',
        component: () => import('@/views/classrooms/ClassroomsView.vue'),
      },
      {
        path: 'classrooms/:id',
        name: 'ClassroomDetail',
        component: () => import('@/views/classrooms/ClassroomDetailView.vue'),
      },
      {
        path: 'subjects',
        name: 'Subjects',
        component: () => import('@/views/subjects/SubjectsView.vue'),
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/settings/SettingsView.vue'),
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/ProfileView.vue'),
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const token = authStore.token || localStorage.getItem('hocchill_token')

  if (to.meta.requiresAuth === false) {
    if (token && to.path === '/login') {
      return next('/')
    }
    return next()
  }

  if (!token) {
    return next('/login')
  }

  next()
})

export default router

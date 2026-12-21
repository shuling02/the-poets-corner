
import { createRouter, createWebHistory } from 'vue-router';

import Home from '../views/Home.vue';
import Library from '../views/Library.vue';
import FamousPoets from '../views/FamousPoets.vue';
import Community from '../views/Community.vue';
import Register from '../views/Register.vue';
import Login from '../views/Login.vue';
import AdminDashboard from '../views/AdminDashboard.vue';


const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;
const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/library',
    name: 'Library',
    component: Library
  },
  {
    path: '/poets',
    name: 'FamousPoets',
    component: FamousPoets
  },
  {
    path: '/community',
    name: 'Community',
    component: Community
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: {
      requiresAdmin: true
    }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Protect administrator-only routes
router.beforeEach(async (to) => {
  if (to.meta.requiresAdmin) {
    try {
      const response = await fetch(
        `${API_URL}/auth/me`,
        {
          credentials: 'include'
        }
      );

      if (!response.ok) {
        return '/login';
      }

      const data = await response.json();
      const user = data.user;

      if (!user || user.role !== 'admin') {
        return '/';
      }
      
    } catch (error) {
      console.error('Authentication check failed:', error);
      return '/login';
    }
  }
});

export default router;


<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';


const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;
const router = useRouter();

const currentUser = ref(null);
const authLoading = ref(true);

const fetchCurrentUser = async () => {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      credentials: 'include'
    });

    if (response.ok) {
      const data = await response.json();
      currentUser.value = data.user;
    } else {
      currentUser.value = null;
    }
  } catch (error) {
    console.error('Error checking login status:', error);
    currentUser.value = null;
  } finally {
    authLoading.value = false;
  }
};

const logout = async () => {
  try {
    const response = await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error('Logout failed.');
    }

    currentUser.value = null;
    await router.push('/login');
  } catch (error) {
    console.error('Logout error:', error);
    alert('Unable to log out. Please try again.');
  }
};

// Refresh login status whenever authentication changes
onMounted(() => {
  fetchCurrentUser();
  window.addEventListener('auth-changed', fetchCurrentUser);
});

// Remove event listener when component is unmounted
onUnmounted(() => {
  window.removeEventListener('auth-changed', fetchCurrentUser);
});
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-light bg-white">
    <div class="container">

      <RouterLink class="navbar-brand" to="/">
        The Poet's Corner
      </RouterLink>

      <button
        class="navbar-toggler"
        type="button"
        data-toggle="collapse"
        data-target="#navbarMenu"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="navbarMenu">
        <ul class="navbar-nav ml-auto">

          <li class="nav-item">
            <RouterLink class="nav-link" to="/">Home</RouterLink>
          </li>

          <li class="nav-item">
            <RouterLink class="nav-link" to="/library">
              Poetry Library
            </RouterLink>
          </li>

          <li class="nav-item">
            <RouterLink class="nav-link" to="/poets">
              Famous Poets
            </RouterLink>
          </li>

          <li class="nav-item">
            <RouterLink class="nav-link" to="/community">
              Community
            </RouterLink>
          </li>

          <!-- Show Admin Dashboard link only to administrators -->
          <li
            class="nav-item"
            v-if="currentUser && currentUser.role === 'admin'"
          >
            <RouterLink class="nav-link" to="/admin">
              Admin Dashboard
            </RouterLink>
          </li>

          <template v-if="!authLoading">
            <template v-if="currentUser">
              <li class="nav-item">
                <span class="nav-link">
                  Hello, {{ currentUser.username }}!
                </span>
              </li>

              <li class="nav-item">
                <button
                  class="nav-link logout-button"
                  @click="logout"
                >
                  Logout
                </button>
              </li>
            </template>

            <template v-else>
              <li class="nav-item">
                <RouterLink class="nav-link" to="/login">
                  Login
                </RouterLink>
              </li>

              <li class="nav-item">
                <RouterLink class="nav-link" to="/register">
                  Sign Up
                </RouterLink>
              </li>
            </template>
          </template>

        </ul>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  padding: 20px 0;
}

.navbar-brand {
  font-weight: bold;
  font-size: 20px;
}

.nav-link {
  font-size: 14px;
  margin-left: 12px;
}

.logout-button {
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
}
</style>

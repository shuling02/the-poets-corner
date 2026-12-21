
<template>
  <div class="login-container">
    <div class="login-card">
      <h2>Welcome Back</h2>
      <p>Sign in to The Poet's Corner</p>

      <form @submit.prevent="login">

        <div class="form-group">
          <label>Email</label>
          <input
            v-model="email"
            type="email"
            class="form-control"
            placeholder="Enter your email"
            required
          />
        </div>

        <div class="form-group">
          <label>Password</label>
          <input
            v-model="password"
            type="password"
            class="form-control"
            placeholder="Enter your password"
            required
          />
        </div>

        <p v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </p>

        <p v-if="successMessage" class="success-message">
          {{ successMessage }}
        </p>

        <button
          type="submit"
          class="btn btn-primary btn-block"
          :disabled="loading"
        >
          {{ loading ? 'Signing In...' : 'Login' }}
        </button>

      </form>

      <p class="register-link">
        Don't have an account?
        <RouterLink to="/register">Sign up here</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';


const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;
const router = useRouter();

const email = ref('');
const password = ref('');

const errorMessage = ref('');
const successMessage = ref('');
const loading = ref(false);

const login = async () => {
  errorMessage.value = '';
  successMessage.value = '';
  loading.value = true;

  try {
    const response = await fetch(
      `${API_URL}/auth/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          email: email.value,
          password: password.value
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed.');
    }

    successMessage.value = 'Login successful!';

    // Notify Navbar that the user has logged in
    window.dispatchEvent(new Event('auth-changed'));

    setTimeout(() => {
    router.push('/community');
    }, 1000);
    
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  min-height: 80vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  background: #f8f6f2;
}

.login-card {
  width: 100%;
  max-width: 450px;
  padding: 35px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.login-card h2 {
  text-align: center;
  margin-bottom: 10px;
}

.login-card > p {
  text-align: center;
  color: #777;
  margin-bottom: 25px;
}

.form-group {
  margin-bottom: 18px;
}

.form-group label {
  display: block;
  margin-bottom: 7px;
  font-weight: 600;
}

.error-message {
  color: #dc3545;
}

.success-message {
  color: #198754;
}

.register-link {
  margin-top: 20px;
  text-align: center;
  font-size: 14px;
}
</style>
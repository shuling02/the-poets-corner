<script setup>
import { ref, onMounted } from 'vue';


const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;
const poems = ref([]);
const loading = ref(true);
const error = ref('');

const fetchPoems = async () => {
  try {
    const response = await fetch(`${API_URL}/poems`);

    if (!response.ok) {
      throw new Error('Failed to retrieve poems');
    }

    poems.value = await response.json();

  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchPoems();
});
</script>

<template>
  <section class="featured-section">
    <div class="container">

      <div class="text-center mb-5">
        <h2>Featured Poems</h2>
        <p>Discover beautiful poetry from different centuries.</p>
      </div>

      <div v-if="loading" class="text-center">
        Loading poems...
      </div>

      <div v-else-if="error" class="alert alert-danger">
        {{ error }}
      </div>

      <div v-else-if="poems.length === 0" class="text-center">
        No poems available yet.
      </div>

      <div v-else class="row">

        <div
          v-for="poem in poems"
          :key="poem._id"
          class="col-md-4 mb-4"
        >
          <div class="card poem-card h-100">

            <div class="card-body">

              <h5 class="card-title">
                {{ poem.title }}
              </h5>

              <p class="text-muted">
                By {{ poem.author?.name || 'Unknown Poet' }}
              </p>

              <p class="poem-century">
                {{ poem.century }}
              </p>

              <p class="poem-preview">
                {{ poem.content }}
              </p>

            </div>

          </div>
        </div>

      </div>

    </div>
  </section>
</template>

<style scoped>
.featured-section {
  padding: 60px 0;
}

.featured-section h2 {
  margin-bottom: 15px;
}

.poem-card {
  border: 1px solid #ddd;
  border-radius: 0;
  transition: box-shadow 0.3s ease;
}

.poem-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.poem-card .card-title {
  font-family: Georgia, serif;
  font-weight: bold;
}

.poem-century {
  font-size: 13px;
  color: #888;
}

.poem-preview {
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-line;
  max-height: 150px;
  overflow: hidden;
}
</style>

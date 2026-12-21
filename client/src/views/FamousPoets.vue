

<template>
  <div class="container py-5">
    <!-- Page Heading -->
    <div class="page-heading text-center mb-5">
      <h1>Famous Poets</h1>
      <p>Discover the lives and works of celebrated poets.</p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-secondary"></div>
      <p class="mt-3">Loading poets...</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="alert alert-danger">
      {{ error }}
    </div>

    <!-- Poet List -->
    <div v-else-if="poets.length" class="poet-list">
      <div
        v-for="poet in poets"
        :key="poet._id"
        class="poet-section row g-4"
      >
        <!-- Left: Poet Information -->
        <div class="col-md-5">
          <div class="poet-info">

            <div class="poet-heading">
              <div class="poet-avatar">
                <img
                  v-if="poet.image && !failedImages.includes(poet._id)"
                  :src="poet.image"
                  :alt="`${poet.name} portrait`"
                  @error="handleImageError(poet._id)"
                />

                <div v-else class="poet-initials">
                  {{ getInitials(poet.name) }}
                </div>
              </div>

              <div>
                <h2>{{ poet.name }}</h2>
                <p class="poet-dates">
                  {{ poet.birthYear }}–{{ poet.deathYear }}
                </p>
              </div>
            </div>

            <p class="nationality">
              {{ poet.nationality }}
            </p>

            <p class="biography">
              {{ poet.biography }}
            </p>
          </div>
        </div>

        <!-- Right: Famous Works -->
        <div class="col-md-7">
          <div class="works-container">
            <h3>Famous Works</h3>

            <div
              v-if="getPoems(poet._id).length"
              class="works-list"
            >
              <div
                v-for="poem in getPoems(poet._id)"
                :key="poem._id"
                class="work-item"
              >
                <h4>{{ poem.title }}</h4>
                <span class="work-century">
                  {{ poem.century }}
                </span>
              </div>
            </div>

            <p v-else class="text-muted">
              No famous works available yet.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-5">
      <p>No poets found.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const poets = ref([]);
const poems = ref([]);
const loading = ref(true);
const error = ref('');
const failedImages = ref([]);

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;

// Get poets and poems from the backend
const fetchData = async () => {
  loading.value = true;
  error.value = '';

  try {
    const [poetsResponse, poemsResponse] = await Promise.all([
      fetch(`${API_URL}/poets`),
      fetch(`${API_URL}/poems`)
    ]);

    if (!poetsResponse.ok || !poemsResponse.ok) {
      throw new Error('Failed to retrieve data from the server.');
    }

    poets.value = await poetsResponse.json();
    poems.value = await poemsResponse.json();

  } catch (err) {
    console.error('Error fetching poets:', err);
    error.value =
      'Unable to load poets. Please check your backend connection.';
  } finally {
    loading.value = false;
  }
};

// Get poems belonging to a particular poet
const getPoems = (poetId) => {
  return poems.value.filter(
    poem => String(poem.author?._id) === String(poetId)
  );
};

// Generate initials if no portrait is available
const getInitials = (name) => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('');
};

// Show initials if a portrait image fails to load
const handleImageError = (poetId) => {
  failedImages.value.push(poetId);
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.page-heading h1 {
  font-family: Georgia, serif;
  font-size: 42px;
  color: #333;
  margin-bottom: 15px;
}

.page-heading p {
  font-family: Georgia, serif;
  font-size: 18px;
  color: #777;
}

.poet-section {
  padding: 35px 20px;
  margin-bottom: 30px;
  border-bottom: 1px solid #e5e5e5;
}

.poet-info {
  padding: 10px;
}

.poet-heading {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 15px;
}

.poet-heading h2 {
  font-family: Georgia, serif;
  font-size: 26px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #333;
}

.poet-dates {
  color: #777;
  margin-bottom: 0;
  font-size: 15px;
}

.poet-avatar {
  width: 85px;
  height: 85px;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
}

.poet-initials {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #eee9e2;
  color: #655b50;
  font-family: Georgia, serif;
  font-size: 26px;
}

.poet-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.nationality {
  color: #888;
  font-size: 14px;
  margin-bottom: 15px;
}

.biography {
  font-family: Georgia, serif;
  font-size: 16px;
  line-height: 1.8;
  color: #555;
}

.works-container {
  padding: 10px 25px;
  border-left: 1px solid #e5e5e5;
  min-height: 150px;
}

.works-container h3 {
  font-family: Georgia, serif;
  font-size: 23px;
  font-weight: bold;
  margin-bottom: 22px;
  color: #333;
}

.work-item {
  padding: 12px 0;
  border-bottom: 1px solid #eee;
}

.work-item:last-child {
  border-bottom: none;
}

.work-item h4 {
  font-family: Georgia, serif;
  font-size: 18px;
  margin-bottom: 6px;
  color: #444;
}

.work-century {
  font-size: 13px;
  color: #888;
}

@media (max-width: 767px) {
  .poet-section {
    padding: 25px 10px;
  }

  .works-container {
    border-left: none;
    border-top: 1px solid #e5e5e5;
    padding: 25px 10px 10px;
  }

  .page-heading h1 {
    font-size: 34px;
  }
}
</style>



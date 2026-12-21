<script setup>
import { ref, onMounted } from 'vue';


const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;
const poems = ref([]);
const searchTitle = ref('');
const selectedCentury = ref('');
const loading = ref(false);
const error = ref('');
const expandedPoems = ref(new Set());

const togglePoem = (id) => {
  const updated = new Set(expandedPoems.value);

  if (updated.has(id)) {
    updated.delete(id);
  } else {
    updated.add(id);
  }

  expandedPoems.value = updated;
};

const fetchPoems = async () => {
  loading.value = true;
  error.value = '';

  try {
    const params = new URLSearchParams();

    if (searchTitle.value.trim()) {
      params.append('title', searchTitle.value.trim());
    }

    if (selectedCentury.value) {
      params.append('century', selectedCentury.value);
    }

    const response = await fetch(
      `${API_URL}/poems?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error('Unable to retrieve poems.');
    }

    poems.value = await response.json();

  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const clearFilters = () => {
  searchTitle.value = '';
  selectedCentury.value = '';
  fetchPoems();
};

onMounted(() => {
  fetchPoems();
});
</script>

<template>
  <main class="container library-page">

    <div class="library-heading text-center">
      <h1>Poetry Library</h1>

      <p>
        Explore timeless poetry and discover beautiful
        works from different centuries.
      </p>
    </div>

    <!-- Search and Filter -->
    <section class="search-section">

      <div class="row">

        <div class="col-md-6 mb-3">
          <label for="searchTitle">Search by title</label>

          <input
            id="searchTitle"
            v-model="searchTitle"
            type="text"
            class="form-control"
            placeholder="Enter a poem title..."
            @keyup.enter="fetchPoems"
          >
        </div>

        <div class="col-md-4 mb-3">
          <label for="century">Filter by century</label>

          <select
            id="century"
            v-model="selectedCentury"
            class="form-control"
          >
            <option value="">All Centuries</option>
            <option value="16th century">16th Century</option>
            <option value="17th century">17th Century</option>
            <option value="18th century">18th Century</option>
            <option value="19th century">19th Century</option>
            <option value="20th century">20th Century</option>
          </select>
        </div>

        <div class="col-md-2 mb-3 d-flex align-items-end">
          <button
            class="btn btn-dark btn-block"
            @click="fetchPoems"
          >
            Search
          </button>
        </div>

      </div>

      <button
        class="btn btn-link clear-button"
        @click="clearFilters"
      >
        Clear filters
      </button>

    </section>

    <!-- Loading -->
    <div v-if="loading" class="text-center my-5">
      Loading poems...
    </div>

    <!-- Error -->
    <div v-else-if="error" class="alert alert-danger">
      {{ error }}
    </div>

    <!-- Results -->
    <section v-else class="poem-results">

      <p class="results-count">
        {{ poems.length }} poem(s) found
      </p>

      <div v-if="poems.length === 0" class="text-center my-5">
        <h4>No poems found</h4>
        <p>Try another search or century.</p>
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

              <p
                class="poem-content"
                :class="{ expanded: expandedPoems.has(poem._id) }"
              >
                {{ poem.content }}
              </p>

              <button
                class="btn btn-link read-more"
                @click="togglePoem(poem._id)"
              >
                {{ expandedPoems.has(poem._id) ? 'Show Less' : 'Read More' }}
              </button>

            </div>

          </div>

        </div>

      </div>

    </section>

  </main>
</template>

<style scoped>
.library-page {
  padding-top: 60px;
  padding-bottom: 80px;
}

.library-heading {
  margin-bottom: 50px;
}

.library-heading h1 {
  font-size: 42px;
  margin-bottom: 15px;
}

.library-heading p {
  color: #777;
}

.search-section {
  background-color: #f8f8f8;
  padding: 25px;
  margin-bottom: 40px;
}

.search-section label {
  font-weight: bold;
  font-size: 14px;
}

.clear-button {
  padding-left: 0;
  color: #555;
}

.results-count {
  color: #777;
  margin-bottom: 25px;
}

.poem-card {
  border-radius: 0;
  border: 1px solid #ddd;
}

.poem-card .card-title {
  font-family: Georgia, serif;
  font-weight: bold;
}

.poem-century {
  color: #888;
  font-size: 13px;
}

.poem-content {
  white-space: pre-line;
  line-height: 1.8;
  max-height: 180px;
  overflow: hidden;
}

.poem-content.expanded {
  max-height: none;
  overflow: visible;
}

.read-more {
  padding: 0;
  color: #555;
  text-decoration: underline;
  font-size: 14px;
}

.read-more:hover {
  color: #000;
}
</style>


<template>
  <div class="container py-5 admin-dashboard">

    <!-- Dashboard Heading -->
    <div class="page-heading mb-4">
      <h1>Admin Dashboard</h1>
      <p>Manage the content of The Poet's Corner.</p>
    </div>

    <!-- Messages -->
    <div v-if="successMessage" class="alert alert-success">
      {{ successMessage }}
    </div>

    <div v-if="errorMessage" class="alert alert-danger">
      {{ errorMessage }}
    </div>

    <!-- ========================= -->
    <!-- POET MANAGEMENT -->
    <!-- ========================= -->

    <div class="row mb-5">

      <!-- Poet Form -->
      <div class="col-lg-5 mb-4">
        <div class="management-card">
          <h2>{{ editingPoet ? 'Edit Poet' : 'Add New Poet' }}</h2>

          <form @submit.prevent="savePoet">

            <div class="form-group">
              <label for="name">Poet Name</label>
              <input
                id="name"
                v-model="form.name"
                type="text"
                class="form-control"
                placeholder="Enter poet's name"
                required
              />
            </div>

            <div class="form-group">
              <label for="biography">Biography</label>
              <textarea
                id="biography"
                v-model="form.biography"
                class="form-control"
                rows="5"
                placeholder="Enter poet's biography"
                required
              ></textarea>
            </div>

            <div class="form-row">
              <div class="form-group col-md-6">
                <label for="birthYear">Birth Year</label>
                <input
                  id="birthYear"
                  v-model="form.birthYear"
                  type="number"
                  class="form-control"
                  placeholder="e.g. 1757"
                />
              </div>

              <div class="form-group col-md-6">
                <label for="deathYear">Death Year</label>
                <input
                  id="deathYear"
                  v-model="form.deathYear"
                  type="number"
                  class="form-control"
                  placeholder="e.g. 1827"
                />
              </div>
            </div>

            <div class="form-group">
              <label for="nationality">Nationality</label>
              <input
                id="nationality"
                v-model="form.nationality"
                type="text"
                class="form-control"
                placeholder="e.g. English"
              />
            </div>

            <div class="form-group">
              <label for="image">Image URL</label>
              <input
                id="image"
                v-model="form.image"
                type="url"
                class="form-control"
                placeholder="Enter image URL (optional)"
              />
            </div>

            <button
              type="submit"
              class="btn btn-primary mr-2"
              :disabled="saving"
            >
              {{ saving
                ? 'Saving...'
                : editingPoet
                  ? 'Update Poet'
                  : 'Add Poet'
              }}
            </button>

            <button
              v-if="editingPoet"
              type="button"
              class="btn btn-outline-secondary"
              @click="cancelEdit"
            >
              Cancel
            </button>

          </form>
        </div>
      </div>

      <!-- Existing Poets -->
      <div class="col-lg-7 mb-4">
        <div class="management-card">

          <div class="d-flex justify-content-between align-items-center mb-3">
            <h2>Existing Poets</h2>

            <button
              class="btn btn-outline-secondary btn-sm"
              @click="fetchPoets"
              :disabled="loading"
            >
              Refresh
            </button>
          </div>

          <div v-if="loading" class="text-center py-4">
            Loading poets...
          </div>

          <div v-else-if="poets.length === 0" class="text-muted">
            No poets found.
          </div>

          <div v-else class="poet-list">

            <div
              v-for="poet in poets"
              :key="poet._id"
              class="poet-item"
            >
              <div class="poet-information">
                <h3>{{ poet.name }}</h3>

                <p class="text-muted mb-1">
                  {{ poet.nationality || 'Nationality not provided' }}
                </p>

                <p class="biography-preview">
                  {{ poet.biography }}
                </p>
              </div>

              <div class="poet-actions">
                <button
                  class="btn btn-outline-primary btn-sm mb-2"
                  @click="editPoet(poet)"
                >
                  Edit
                </button>

                <button
                  class="btn btn-outline-danger btn-sm"
                  @click="deletePoet(poet)"
                >
                  Delete
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>

    <!-- ========================= -->
    <!-- POEM MANAGEMENT -->
    <!-- ========================= -->

    <div class="row mt-5">

      <div class="col-12">
        <div class="management-card">

          <h2 class="mb-4">Poem Management</h2>

          <div class="row">

            <!-- Poem Form -->
            <div class="col-lg-5 mb-4">

              <h3 class="section-subheading mb-3">
                {{ editingPoem ? 'Edit Poem' : 'Add New Poem' }}
              </h3>

              <form @submit.prevent="savePoem">

                <div class="form-group">
                  <label for="poemTitle">Poem Title</label>

                  <input
                    id="poemTitle"
                    v-model="poemForm.title"
                    type="text"
                    class="form-control"
                    placeholder="Enter poem title"
                    required
                  />
                </div>

                <div class="form-group">
                  <label for="poemAuthor">Poet</label>

                  <select
                    id="poemAuthor"
                    v-model="poemForm.author"
                    class="form-control"
                    required
                  >
                    <option value="" disabled>Select a poet</option>

                    <option
                      v-for="poet in poets"
                      :key="poet._id"
                      :value="poet._id"
                    >
                      {{ poet.name }}
                    </option>
                  </select>
                </div>

                <div class="form-group">
                  <label for="poemCentury">Century</label>

                  <select
                    id="poemCentury"
                    v-model="poemForm.century"
                    class="form-control"
                    required
                  >
                    <option value="" disabled>Select a century</option>
                    <option value="16th century">16th century</option>
                    <option value="17th century">17th century</option>
                    <option value="18th century">18th century</option>
                    <option value="19th century">19th century</option>
                    <option value="20th century">20th century</option>
                    <option value="21st century">21st century</option>
                  </select>
                </div>

                <div class="form-group">
                  <label for="poemContent">Poem Content</label>

                  <textarea
                    id="poemContent"
                    v-model="poemForm.content"
                    class="form-control"
                    rows="10"
                    placeholder="Enter the complete poem..."
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  class="btn btn-primary mr-2"
                  :disabled="savingPoem"
                >
                  {{ savingPoem
                    ? 'Saving...'
                    : editingPoem
                      ? 'Update Poem'
                      : 'Add Poem'
                  }}
                </button>

                <button
                  v-if="editingPoem"
                  type="button"
                  class="btn btn-outline-secondary"
                  @click="cancelPoemEdit"
                >
                  Cancel
                </button>

              </form>
            </div>

            <!-- Existing Poems -->
            <div class="col-lg-7">

              <div class="d-flex justify-content-between align-items-center mb-3">
                <h3 class="section-subheading">Existing Poems</h3>

                <button
                  class="btn btn-outline-secondary btn-sm"
                  @click="fetchPoems"
                  :disabled="loadingPoems"
                >
                  Refresh
                </button>
              </div>

              <div v-if="loadingPoems" class="text-center py-4">
                Loading poems...
              </div>

              <div v-else-if="poems.length === 0" class="text-muted">
                No poems found.
              </div>

              <div v-else class="poem-list">

                <div
                  v-for="poem in poems"
                  :key="poem._id"
                  class="poet-item"
                >
                  <div class="poet-information">

                    <h3>{{ poem.title }}</h3>

                    <p class="text-muted mb-1">
                      {{ poem.author?.name || 'Unknown poet' }}
                      · {{ poem.century }}
                    </p>

                    <p class="biography-preview">
                      {{ poem.content.substring(0, 150) }}
                      {{ poem.content.length > 150 ? '...' : '' }}
                    </p>

                  </div>

                  <div class="poet-actions">
                    <button
                      class="btn btn-outline-primary btn-sm mb-2"
                      @click="editPoem(poem)"
                    >
                      Edit
                    </button>

                    <button
                      class="btn btn-outline-danger btn-sm"
                      @click="deletePoem(poem)"
                    >
                      Delete
                    </button>
                  </div>

                </div>

              </div>
            </div>

          </div>
        </div>
      </div>

    </div>

    <!-- ========================= -->
    <!-- COMMENT MANAGEMENT -->
    <!-- ========================= -->

    <div class="row mt-5">
      <div class="col-12">
        <div class="management-card">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="mb-0">Comment Management</h2>

            <button
              type="button"
              class="btn btn-outline-secondary btn-sm"
              @click="fetchComments"
              :disabled="loadingComments"
            >
              Refresh
            </button>
          </div>

          <div v-if="loadingComments" class="text-center py-4">
            Loading comments...
          </div>

          <div v-else-if="comments.length === 0" class="text-muted">
            No comments found.
          </div>

          <div v-else class="comment-list">
            <div
              v-for="comment in comments"
              :key="comment._id"
              class="poet-item"
            >
              <div class="poet-information">
                <p class="mb-2">{{ comment.content }}</p>

                <p class="text-muted mb-0 comment-metadata">
                  By {{ comment.user?.username || 'Unknown user' }}
                  <span v-if="comment.poem">
                    · On: {{ comment.poem.title || 'Untitled poem' }}
                  </span>
                  · {{ formatCommentDate(comment.createdAt) }}
                </p>
              </div>

              <div class="poet-actions">
                <button
                  type="button"
                  class="btn btn-outline-danger btn-sm"
                  @click="deleteComment(comment)"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;

// =========================
// SHARED STATE
// =========================

const successMessage = ref('');
const errorMessage = ref('');

// =========================
// POET MANAGEMENT
// =========================

const poets = ref([]);
const loading = ref(false);
const saving = ref(false);
const editingPoet = ref(null);

const emptyForm = () => ({
  name: '',
  biography: '',
  birthYear: '',
  deathYear: '',
  nationality: '',
  image: ''
});

const form = reactive(emptyForm());

const cancelEdit = () => {
  editingPoet.value = null;
  Object.assign(form, emptyForm());
};

// Retrieve all poets
const fetchPoets = async () => {
  loading.value = true;

  try {
    const response = await fetch(`${API_URL}/poets`);

    if (!response.ok) {
      throw new Error('Failed to retrieve poets.');
    }

    poets.value = await response.json();

  } catch (error) {
    console.error(error);
    errorMessage.value = 'Unable to load poets.';
  } finally {
    loading.value = false;
  }
};

// Prepare poet form for editing
const editPoet = (poet) => {
  editingPoet.value = poet._id;

  Object.assign(form, {
    name: poet.name || '',
    biography: poet.biography || '',
    birthYear: poet.birthYear ?? '',
    deathYear: poet.deathYear ?? '',
    nationality: poet.nationality || '',
    image: poet.image || ''
  });

  successMessage.value = '';
  errorMessage.value = '';
};

// Add or update a poet
const savePoet = async () => {
  saving.value = true;
  successMessage.value = '';
  errorMessage.value = '';

  try {
    const isEditing = Boolean(editingPoet.value);

    const payload = {
      name: form.name.trim(),
      biography: form.biography.trim(),
      birthYear: form.birthYear === ''
        ? undefined
        : Number(form.birthYear),
      deathYear: form.deathYear === ''
        ? undefined
        : Number(form.deathYear),
      nationality: form.nationality.trim(),
      image: form.image.trim()
    };

    const url = isEditing
      ? `${API_URL}/poets/${editingPoet.value}`
      : `${API_URL}/poets`;

    const response = await fetch(url, {
      method: isEditing ? 'PUT' : 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to save poet.');
    }

    successMessage.value = isEditing
      ? 'Poet updated successfully!'
      : 'Poet added successfully!';

    cancelEdit();
    await fetchPoets();

  } catch (error) {
    console.error(error);
    errorMessage.value = error.message;
  } finally {
    saving.value = false;
  }
};

// Delete a poet
const deletePoet = async (poet) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${poet.name}?`
  );

  if (!confirmed) {
    return;
  }

  successMessage.value = '';
  errorMessage.value = '';

  try {
    const response = await fetch(
      `${API_URL}/poets/${poet._id}`,
      {
        method: 'DELETE',
        credentials: 'include'
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete poet.');
    }

    successMessage.value = data.message;
    await fetchPoets();

  } catch (error) {
    console.error(error);
    errorMessage.value = error.message;
  }
};

// =========================
// POEM MANAGEMENT
// =========================

const poems = ref([]);
const loadingPoems = ref(false);
const savingPoem = ref(false);
const editingPoem = ref(null);

const poemForm = reactive({
  title: '',
  content: '',
  author: '',
  century: ''
});

// Clear poem form
const cancelPoemEdit = () => {
  editingPoem.value = null;

  Object.assign(poemForm, {
    title: '',
    content: '',
    author: '',
    century: ''
  });
};

// Retrieve all poems
const fetchPoems = async () => {
  loadingPoems.value = true;

  try {
    const response = await fetch(`${API_URL}/poems`);

    if (!response.ok) {
      throw new Error('Failed to retrieve poems.');
    }

    poems.value = await response.json();

  } catch (error) {
    console.error(error);
    errorMessage.value = 'Unable to load poems.';
  } finally {
    loadingPoems.value = false;
  }
};

// Prepare poem form for editing
const editPoem = (poem) => {
  editingPoem.value = poem._id;

  Object.assign(poemForm, {
    title: poem.title || '',
    content: poem.content || '',
    author: poem.author?._id || '',
    century: poem.century || ''
  });

  successMessage.value = '';
  errorMessage.value = '';
};

// Add or update a poem
const savePoem = async () => {
  savingPoem.value = true;
  successMessage.value = '';
  errorMessage.value = '';

  try {
    const isEditing = Boolean(editingPoem.value);

    const url = isEditing
      ? `${API_URL}/poems/${editingPoem.value}`
      : `${API_URL}/poems`;

    const response = await fetch(url, {
      method: isEditing ? 'PUT' : 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: poemForm.title.trim(),
        content: poemForm.content,
        author: poemForm.author,
        century: poemForm.century
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to save poem.');
    }

    successMessage.value = isEditing
      ? 'Poem updated successfully!'
      : 'Poem added successfully!';

    cancelPoemEdit();
    await fetchPoems();

  } catch (error) {
    console.error(error);
    errorMessage.value = error.message;
  } finally {
    savingPoem.value = false;
  }
};

// Delete a poem (the backend blocks deletion if comments exist)
const deletePoem = async (poem) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${poem.title}"?`
  );

  if (!confirmed) {
    return;
  }

  successMessage.value = '';
  errorMessage.value = '';

  try {
    const response = await fetch(
      `${API_URL}/poems/${poem._id}`,
      {
        method: 'DELETE',
        credentials: 'include'
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete poem.');
    }

    successMessage.value = data.message || 'Poem deleted successfully!';
    await fetchPoems();

  } catch (error) {
    console.error(error);
    errorMessage.value = error.message;
  }
};

// =========================
// COMMENT MANAGEMENT
// =========================

const comments = ref([]);
const loadingComments = ref(false);

// Retrieve all comments
const fetchComments = async () => {
  loadingComments.value = true;

  try {
    const response = await fetch(`${API_URL}/comments`);

    if (!response.ok) {
      throw new Error('Failed to retrieve comments.');
    }

    comments.value = await response.json();

  } catch (error) {
    console.error(error);
    errorMessage.value = 'Unable to load comments.';
  } finally {
    loadingComments.value = false;
  }
};

// Format the comment creation date
const formatCommentDate = (date) => {
  if (!date) {
    return 'Date unavailable';
  }

  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? 'Date unavailable'
    : parsedDate.toLocaleString();
};

// Delete a comment (admin only)
const deleteComment = async (comment) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this comment? This action cannot be undone.'
  );

  if (!confirmed) {
    return;
  }

  successMessage.value = '';
  errorMessage.value = '';

  try {
    const response = await fetch(
      `${API_URL}/comments/${comment._id}`,
      {
        method: 'DELETE',
        credentials: 'include'
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete comment.');
    }

    successMessage.value = data.message || 'Comment deleted successfully!';
    await fetchComments();

  } catch (error) {
    console.error(error);
    errorMessage.value = error.message;
  }
};

// =========================
// INITIALIZE DASHBOARD
// =========================

onMounted(() => {
  fetchPoets();
  fetchPoems();
  fetchComments();
});
</script>

<style scoped>
.admin-dashboard {
  font-family: Georgia, serif;
  color: #38332e;
}

.page-heading h1 {
  font-size: 40px;
  margin-bottom: 10px;
}

.page-heading p {
  color: #777;
  font-size: 17px;
}

.management-card {
  background-color: #fff;
  border: 1px solid #e8e3dc;
  border-radius: 10px;
  padding: 25px;
  height: 100%;
}

.management-card h2 {
  font-size: 24px;
  margin-bottom: 22px;
}

.section-subheading {
  font-size: 21px;
}

.form-group label {
  font-weight: bold;
}

.form-control {
  font-family: Georgia, serif;
  padding: 10px 12px;
}

.btn-primary {
  background-color: #665447;
  border-color: #665447;
}

.btn-primary:hover {
  background-color: #4e4036;
  border-color: #4e4036;
}

.poet-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  padding: 18px 0;
  border-bottom: 1px solid #e8e3dc;
}

.poet-item:last-child {
  border-bottom: none;
}

.poet-information {
  min-width: 0;
}

.poet-item h3 {
  font-size: 19px;
  margin-bottom: 5px;
}

.biography-preview {
  color: #777;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 0;
  white-space: pre-line;
}

.poet-actions {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.comment-metadata {
  font-size: 13px;
}

@media (max-width: 767px) {
  .page-heading h1 {
    font-size: 32px;
  }

  .management-card {
    padding: 18px;
  }
}
</style>
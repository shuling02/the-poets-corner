<script setup>
import { ref, onMounted } from 'vue';


const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;
const comments = ref([]);
const loading = ref(true);
const error = ref('');
const submitting = ref(false);
const success = ref('');
const newComment = ref('');
const poems = ref([]);
const selectedPoemId = ref('');

const currentUser = ref(null);
const authLoading = ref(true);
const authError = ref('');

const fetchCurrentUser = async () => {
  try {
    const response = await fetch(
      `${API_URL}/auth/me`,
      {
        credentials: 'include'
      }
    );

    if (!response.ok) {
      currentUser.value = null;
      return;
    }

    const data = await response.json();
    currentUser.value = data.user;

  } catch (err) {
    authError.value = 'Unable to check login status.';
  } finally {
    authLoading.value = false;
  }
};

const fetchComments = async () => {
  try {
    const response = await fetch(`${API_URL}/comments`);

    if (!response.ok) {
      throw new Error('Failed to load comments.');
    }

    comments.value = await response.json();
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const fetchPoems = async () => {
  try {
    const response = await fetch(`${API_URL}/poems`);

    if (!response.ok) {
      throw new Error('Failed to load poems.');
    }

    poems.value = await response.json();
  } catch (err) {
    error.value = err.message;
  }
};

const submitComment = async () => {
  error.value = '';
  success.value = '';

  if (!newComment.value.trim()) {
    error.value = 'Please enter a comment before submitting.';
    return;
  }

  try {
    submitting.value = true;

    const response = await fetch(`${API_URL}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        content: newComment.value,
        poemId: selectedPoemId.value || undefined
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to submit comment.');
    }

    newComment.value = '';
    selectedPoemId.value = '';
    success.value = 'Your comment has been submitted successfully!';

    await fetchComments();

  } catch (err) {
    error.value = err.message;
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  fetchCurrentUser();
  fetchComments();
  fetchPoems();
});
</script>


<template>
  <div class="community-page">
    <section class="community-header">
      <h1>Poetry Community</h1>
      <p>
        Share your thoughts, connect with fellow poetry lovers,
        and discover different perspectives on poetry.
      </p>
    </section>


    
    <section class="comment-form-section">
        <h2>Share Your Thoughts</h2>

        <p v-if="authLoading">
            Checking login status...
        </p>

        <p v-else-if="authError" class="error-message">
            {{ authError }}
        </p>

        <div v-else-if="currentUser">
            <p>Welcome, {{ currentUser.username }}!</p>

            <form @submit.prevent="submitComment">

            <label for="poem-select">Select a poem (optional):</label>

            <select id="poem-select" v-model="selectedPoemId">
                <option value="">
                General discussion (no specific poem)
                </option>

                <option
                v-for="poem in poems"
                :key="poem._id"
                :value="poem._id"
                >
                {{ poem.title }} - {{ poem.author?.name || 'Unknown poet' }}
                </option>
            </select>

            <textarea
                v-model="newComment"
                placeholder="What are your thoughts on poetry?"
                rows="4"
                maxlength="1000"
            ></textarea>

            <div class="form-footer">
                <small>{{ newComment.length }}/1000 characters</small>

                <button type="submit" :disabled="submitting">
                {{ submitting ? 'Submitting...' : 'Post Comment' }}
                </button>
            </div>
            </form>

            <p v-if="success" class="success-message">
            {{ success }}
            </p>

            <p v-if="error" class="error-message">
            {{ error }}
            </p>
        </div>

        <div v-else>
            <p>Please log in to share your thoughts with the community.</p>
            <RouterLink to="/login">Login here</RouterLink>
            or
            <RouterLink to="/register">create an account</RouterLink>.
        </div>
    </section>



    <section class="community-content">
      <h2>Community Discussions</h2>

      <p v-if="loading">Loading comments...</p>

      <p v-else-if="error" class="error">
        {{ error }}
      </p>

      <p v-else-if="comments.length === 0">
        No comments yet. Be the first to share your thoughts!
      </p>

      <div v-else class="comment-list">
        <article
          v-for="comment in comments"
          :key="comment._id"
          class="comment-card"
        >
          <div class="comment-info">
            <strong>{{ comment.user?.username || 'Unknown user' }}</strong>

            <span>
              {{ new Date(comment.createdAt).toLocaleDateString() }}
            </span>
          </div>

          <p>{{ comment.content }}</p>

          <small v-if="comment.poem">
            Discussing: {{ comment.poem.title }}
          </small>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.community-page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 50px 25px;
}

.community-header {
  text-align: center;
  padding: 45px 20px;
  background-color: #f5f0e8;
  border-radius: 12px;
  margin-bottom: 40px;
}

.community-header h1 {
  font-size: 2.5rem;
  margin-bottom: 15px;
  color: #49372b;
}

.community-header p {
  color: #6b6259;
  max-width: 650px;
  margin: 0 auto;
  line-height: 1.7;
}

.community-content h2 {
  color: #49372b;
  margin-bottom: 25px;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.comment-card {
  background: #fff;
  border: 1px solid #e5ded4;
  border-radius: 10px;
  padding: 22px;
}

.comment-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  color: #49372b;
}

.comment-info span {
  color: #888;
  font-size: 0.85rem;
}

.comment-card p {
  color: #51483f;
  line-height: 1.7;
  margin-bottom: 8px;
  white-space: pre-wrap;
}

.comment-card small {
  color: #8a715d;
}

.error {
  color: #c0392b;
}


.comment-form-section {
  margin-bottom: 45px;
}

.comment-form-section h2 {
  color: #49372b;
  margin-bottom: 20px;
}

.comment-form-section textarea {
  width: 100%;
  padding: 15px;
  border: 1px solid #e5ded4;
  border-radius: 10px;
  resize: vertical;
  font-family: inherit;
  font-size: 1rem;
  line-height: 1.6;
}

.comment-form-section textarea:focus {
  outline: none;
  border-color: #9b8069;
}

.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.form-footer small {
  color: #888;
}

.form-footer button {
  background-color: #49372b;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 11px 24px;
  cursor: pointer;
  font-family: inherit;
}

.form-footer button:hover {
  background-color: #6b5140;
}

.form-footer button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.success-message {
  color: #347a49;
  margin-top: 15px;
}

.error-message {
  color: #c0392b;
  margin-top: 15px;
}

.comment-form-section label {
  display: block;
  margin-bottom: 10px;
  color: #49372b;
  font-weight: 600;
}

.comment-form-section select {
  width: 100%;
  padding: 12px;
  margin-bottom: 18px;
  border: 1px solid #e5ded4;
  border-radius: 8px;
  background-color: white;
  color: #49372b;
  font-family: inherit;
  font-size: 1rem;
}

.comment-form-section select:focus {
  outline: none;
  border-color: #9b8069;
}

</style>

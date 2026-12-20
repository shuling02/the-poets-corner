
<script setup>
import FeaturedPoems from '../components/FeaturedPoems.vue';

import bookImage from '../assets/book.png';
import natureImage from '../assets/nature.png';
</script>

<template>
  <main class="container">

    <section class="row align-items-center welcome-section">
      <div class="col-md-6">
        <h1>Welcome to The Poet's Corner</h1>

        <p>
          Discover timeless poetry from different centuries,
          explore the lives of famous poets, and find inspiration
          through the beauty of words.
        </p>
      </div>

      <div class="col-md-6">
        <img
            :src="natureImage"
            alt="Beautiful natural landscape"
            class="home-image"
        />
      </div>
    </section>

    <hr>

    <section class="row align-items-center quote-section">
      <div class="col-md-6 text-center">
        <blockquote>
          "Poetry is the spontaneous overflow of powerful feelings."
        </blockquote>

        <p class="quote-author">— William Wordsworth</p>
      </div>

      <div class="col-md-6">
        <img
            :src="bookImage"
            alt="An open book of poetry"
            class="home-image"
        />
      </div>
    </section>

    <hr>

    <FeaturedPoems />

  </main>

  <footer class="footer">
    <p>The Poet's Corner</p>
  </footer>
</template>

<style scoped>
.welcome-section {
  padding: 60px 30px;
}

.welcome-section h1 {
  margin-bottom: 20px;
}

.image-placeholder {
  background-color: #e5e5e5;
  height: 250px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #777;
}

.quote-section {
  padding: 60px 30px;
}

.quote-section blockquote {
  font-style: italic;
  font-size: 18px;
}

.quote-author {
  font-size: 13px;
  color: #777;
}

.quote-image {
  height: 180px;
}

.footer {
  border: 1px solid #999;
  margin: 40px auto;
  padding: 25px;
  text-align: center;
  max-width: 90%;
}

.home-image {
  width: 100%;
  height: 312px;
  object-fit: cover;
  display: block;
}

.welcome-section {
  padding: 60px 30px;
}

.quote-section {
  padding: 60px 30px;
}
</style>

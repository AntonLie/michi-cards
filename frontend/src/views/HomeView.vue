<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useCardsStore } from '@/stores/cards'

const store = useCardsStore()
const front = ref('')
const back = ref('')

onMounted(() => {
  store.fetchCards()
})

async function handleSubmit() {
  if (!front.value.trim() || !back.value.trim()) return
  await store.addCard(front.value.trim(), back.value.trim())
  front.value = ''
  back.value = ''
}
</script>

<template>
  <main class="cards">
    <form class="card-form" @submit.prevent="handleSubmit">
      <input v-model="front" placeholder="Front" required />
      <input v-model="back" placeholder="Back" required />
      <button type="submit">Add card</button>
    </form>

    <p v-if="store.loading">Loading cards…</p>
    <p v-else-if="store.error" class="error">{{ store.error }}</p>
    <p v-else-if="store.cards.length === 0">No cards yet. Add one above.</p>

    <ul v-else class="card-list">
      <li v-for="card in store.cards" :key="card.id" class="card">
        <div>
          <strong>{{ card.front }}</strong>
          <span> — {{ card.back }}</span>
        </div>
        <button type="button" @click="store.removeCard(card.id)">Delete</button>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.cards {
  max-width: 32rem;
  margin: 2rem auto;
  padding: 0 1rem;
}

.card-form {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.card-form input {
  flex: 1;
  padding: 0.5rem;
}

.card-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
}

.error {
  color: #e5484d;
}
</style>

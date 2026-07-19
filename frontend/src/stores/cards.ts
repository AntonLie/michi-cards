import { defineStore } from 'pinia'
import { ref } from 'vue'
import { createCard, deleteCard, listCards, type Card } from '@/lib/api'

export const useCardsStore = defineStore('cards', () => {
  const cards = ref<Card[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchCards() {
    loading.value = true
    error.value = null
    try {
      cards.value = await listCards()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load cards'
    } finally {
      loading.value = false
    }
  }

  async function addCard(front: string, back: string) {
    const card = await createCard(front, back)
    cards.value.unshift(card)
  }

  async function removeCard(id: number) {
    await deleteCard(id)
    cards.value = cards.value.filter((card) => card.id !== id)
  }

  return { cards, loading, error, fetchCards, addCard, removeCard }
})

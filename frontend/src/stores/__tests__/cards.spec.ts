import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCardsStore } from '../cards'

describe('cards store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('loads cards on fetchCards', async () => {
    const mockCards = [{ id: 1, front: 'Hello', back: 'World', created_at: '', updated_at: '' }]
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockCards,
      }),
    )

    const store = useCardsStore()
    await store.fetchCards()

    expect(store.cards).toEqual(mockCards)
    expect(store.loading).toBe(false)
    expect(store.error).toBeNull()
  })

  it('surfaces the API error message when a request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: 'boom' }),
      }),
    )

    const store = useCardsStore()
    await store.fetchCards()

    expect(store.error).toBe('boom')
    expect(store.cards).toEqual([])
  })

  it('prepends a newly created card', async () => {
    const created = { id: 2, front: 'Bonjour', back: 'Hello', created_at: '', updated_at: '' }
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => created,
      }),
    )

    const store = useCardsStore()
    await store.addCard('Bonjour', 'Hello')

    expect(store.cards[0]).toEqual(created)
  })
})

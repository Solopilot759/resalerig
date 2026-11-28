import { useMemo } from 'react'
import { CURRENCIES } from '../config/currencies'
import { ratesStore } from '../utils/stores'
import { useStore } from './useStore'

export function useRates() {
  const overrides = useStore(ratesStore)

  return useMemo(() => {
    const rates = Object.fromEntries(CURRENCIES.map((c) => [c.code, overrides[c.code] ?? c.ngn]))
    return {
      rates,
      overrides,
      convert: (amount, from, to) => (amount * rates[from]) / rates[to],
      setRate: (code, value) => ratesStore.set({ ...ratesStore.get(), [code]: value }, { keepOnFailure: true }),
      resetRate: (code) => {
        const next = { ...ratesStore.get() }
        delete next[code]
        ratesStore.set(next, { keepOnFailure: true })
      },
      resetAll: () => ratesStore.set({}, { keepOnFailure: true }),
    }
  }, [overrides])
}

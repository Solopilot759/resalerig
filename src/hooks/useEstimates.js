import { useCallback } from 'react'
import { estimatesStore } from '../utils/stores'
import { useStore } from './useStore'

export function useEstimates() {
  const estimates = useStore(estimatesStore)

  const save = useCallback((record) => {
    const current = estimatesStore.get()
    if (current.some((r) => r.id === record.id)) return true
    return estimatesStore.set([record, ...current])
  }, [])
  const remove = useCallback((id) => estimatesStore.set(estimatesStore.get().filter((r) => r.id !== id)), [])
  const clear = useCallback(() => estimatesStore.set([]), [])

  return { estimates, save, remove, clear, issue: estimatesStore.getIssue() }
}

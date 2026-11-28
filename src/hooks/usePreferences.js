import { preferencesStore } from '../utils/stores'
import { useStore } from './useStore'

export function usePreferences() {
  const preferences = useStore(preferencesStore)
  const update = (changes) => preferencesStore.set({ ...preferencesStore.get(), ...changes }, { keepOnFailure: true })
  return [preferences, update]
}

export type Language = 'en' | 'nb'

const languageKey = 'housemouse.language'

function readLanguage(): Language {
  try {
    if (globalThis.localStorage?.getItem(languageKey) === 'nb') return 'nb'
  } catch {
    // The game also runs when the browser blocks storage.
  }
  return 'en'
}

export const language = readLanguage()

export function tr(norwegian: string, english: string): string {
  return language === 'nb' ? norwegian : english
}

export function setLanguage(next: Language) {
  if (next === language) return
  try {
    localStorage.setItem(languageKey, next)
  } catch {
    // Keep the current game open if the setting cannot be saved.
    return
  }
  location.reload()
}

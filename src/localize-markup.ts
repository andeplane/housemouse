import './language-selector.css'
import { language, setLanguage } from './i18n.ts'

export function localizeMarkup() {
  document.documentElement.lang = language
  if (language === 'nb') {
    for (const node of document.querySelectorAll<HTMLElement>('[data-nb]')) {
      node.textContent = node.dataset.nb!
    }
    for (const attribute of ['aria-label', 'title']) {
      const translation = `data-nb-${attribute}`
      for (const node of document.querySelectorAll(`[${translation}]`)) {
        node.setAttribute(attribute, node.getAttribute(translation)!)
      }
    }
  }

  const selector = document.querySelector<HTMLSelectElement>('#game-language')!
  selector.value = language
  selector.addEventListener('change', () => {
    const next = selector.value
    if ((next === 'en' || next === 'nb') && next !== language) setLanguage(next)
  })
}

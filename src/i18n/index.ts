import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ptBR from './locales/pt-BR'
import en from './locales/en'
import type { Language } from '../types'

export const LANGUAGE_KEY = 'rota-viva:lang'
export const LANGUAGES: Language[] = ['pt-BR', 'en']

export function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY)
    if (saved === 'pt-BR' || saved === 'en') return saved
  } catch {
    // localStorage indisponível (modo privado): segue com o padrão
  }
  return 'pt-BR'
}

void i18n.use(initReactI18next).init({
  resources: { 'pt-BR': { translation: ptBR }, en: { translation: en } },
  lng: getInitialLanguage(),
  fallbackLng: 'pt-BR',
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
  try {
    localStorage.setItem(LANGUAGE_KEY, lng)
  } catch {
    // ignora falhas de persistência
  }
})

document.documentElement.lang = i18n.language

export default i18n

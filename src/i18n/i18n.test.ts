import { describe, expect, it } from 'vitest'
import i18n, { getInitialLanguage, LANGUAGE_KEY } from './index'
import ptBR from './locales/pt-BR'
import en from './locales/en'

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  )
}

describe('i18n', () => {
  it('pt-BR e en têm exatamente as mesmas chaves', () => {
    expect(keys(en).sort()).toEqual(keys(ptBR).sort())
  })

  it('usa pt-BR por padrão e respeita o idioma salvo', () => {
    localStorage.removeItem(LANGUAGE_KEY)
    expect(getInitialLanguage()).toBe('pt-BR')
    localStorage.setItem(LANGUAGE_KEY, 'en')
    expect(getInitialLanguage()).toBe('en')
    localStorage.setItem(LANGUAGE_KEY, 'fr')
    expect(getInitialLanguage()).toBe('pt-BR')
  })

  it('troca de idioma, atualiza <html lang> e persiste a escolha', async () => {
    await i18n.changeLanguage('en')
    expect(i18n.t('nav.trips')).toBe('Trips')
    expect(document.documentElement.lang).toBe('en')
    expect(localStorage.getItem(LANGUAGE_KEY)).toBe('en')
  })

  it('aplica plural', () => {
    expect(i18n.t('trips.days', { count: 1 })).toBe('1 dia')
    expect(i18n.t('trips.days', { count: 3 })).toBe('3 dias')
  })
})

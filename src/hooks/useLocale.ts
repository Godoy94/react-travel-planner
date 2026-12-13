import { useTranslation } from 'react-i18next'

/** Idioma ativo, usado para formatar datas e moedas com Intl. */
export function useLocale(): string {
  const { i18n } = useTranslation()
  return i18n.language === 'en' ? 'en-US' : 'pt-BR'
}

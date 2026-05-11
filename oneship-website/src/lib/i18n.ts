import zhMessages from '../messages/zh.json'
import enMessages from '../messages/en.json'

export const locales = ['zh', 'en'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'zh'

const messages: Record<Locale, Record<string, unknown>> = {
  zh: zhMessages,
  en: enMessages,
}

export function getMessages(locale: Locale) {
  return messages[locale] || messages[defaultLocale]
}

export function t(locale: Locale, key: string): string {
  const msgs = getMessages(locale)
  const value = key.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in acc) {
      return (acc as Record<string, unknown>)[part]
    }
    return undefined
  }, msgs)
  return typeof value === 'string' ? value : key
}

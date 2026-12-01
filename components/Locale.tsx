'use client'

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { DEFAULT_LOCALE, isLocale, translate, type Locale, type MessageKey } from '@/lib/i18n'

const STORAGE_KEY = 'playground.locale'
const EVENT = 'playground-locale-change'
const LocaleContext = createContext<Locale>(DEFAULT_LOCALE)
let sessionLocale: Locale | undefined

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    sessionLocale = undefined
    onChange()
  }

  window.addEventListener('storage', onStorage)
  window.addEventListener(EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(EVENT, onChange)
  }
}

function getLocale(): Locale {
  if (sessionLocale) return sessionLocale
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLocale(stored)) return stored
  } catch {
    // The setting still works for the current page if storage is unavailable.
  }
  return DEFAULT_LOCALE
}

function setLocale(locale: Locale) {
  sessionLocale = locale
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // Keep the in-memory selection.
  }
  window.dispatchEvent(new Event(EVENT))
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getLocale, () => DEFAULT_LOCALE)

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const locale = useContext(LocaleContext)
  return {
    locale,
    setLocale,
    t: (key: MessageKey, values?: Record<string, string | number>) => translate(locale, key, values),
  }
}

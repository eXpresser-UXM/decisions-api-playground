'use client'

import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { LANGUAGES, LANGUAGE_NAMES, isLocale } from '@/lib/i18n'
import { useLocale } from './Locale'

export function LanguageSelect({ id }: { id: string }) {
  const { locale, setLocale, t } = useLocale()
  return (
    <TextField
      id={id}
      select
      size="small"
      label={t('language')}
      value={locale}
      sx={{ minWidth: 130 }}
      onChange={(event) => { if (isLocale(event.target.value)) setLocale(event.target.value) }}
    >
      {LANGUAGES.map((language) => (
        <MenuItem key={language} value={language} lang={language}>{LANGUAGE_NAMES[language]}</MenuItem>
      ))}
    </TextField>
  )
}

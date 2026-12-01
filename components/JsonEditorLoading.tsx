'use client'

import Typography from '@mui/material/Typography'
import { useLocale } from './Locale'

export function JsonEditorLoading() {
  const { t } = useLocale()
  return <Typography color="text.secondary" sx={{ p: 2 }}>{t('editorLoading')}</Typography>
}

'use client'
import { useId, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import CloseIcon from '@mui/icons-material/Close'
import { LANGUAGES, LANGUAGE_NAMES, type Locale } from '@/lib/i18n'
import { SAMPLE_GROUPS, SAMPLE_PURPOSES, type SampleGroup, type SamplePurpose } from '@/lib/samples'
import { useLocale } from './Locale'

type Props = {
  /** サンプルを押したとき。State とそのグループの Questions を受け取る */
  onPick: (text: string, group: SampleGroup) => void
}

// サンプル一覧。ボタンを押すと右から Drawer で開く（画面全体は覆わない幅）。
// 同じ Questions を使うサンプルをグループにまとめる
export function SampleList({ onPick }: Props) {
  const { locale, t } = useLocale()
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [languageFilter, setLanguageFilter] = useState<Locale | 'all' | null>(null)
  const [purpose, setPurpose] = useState<SamplePurpose | 'all'>('all')
  const language = languageFilter ?? locale
  const groups = SAMPLE_GROUPS.filter((group) =>
    (language === 'all' || group.language === language) && (purpose === 'all' || group.purpose === purpose),
  )
  const sampleCount = groups.reduce((count, group) => count + group.samples.length, 0)

  return (
    <>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { xs: 'flex-start', sm: 'center' } }}>
        <Button variant="outlined" startIcon={<MenuBookIcon />} onClick={() => setOpen(true)}>
          {t('browseSamples')}
        </Button>
        <Typography variant="body2" color="text.secondary">
          {t('sampleHelp')}
        </Typography>
      </Stack>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { 'aria-labelledby': titleId, sx: { width: 'min(720px, 92vw)' } } }}
      >
        <Stack
          direction="row"
          sx={{ alignItems: 'center', px: 2.5, py: 1.5, borderBottom: 1, borderColor: 'divider' }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography id={titleId} variant="h6" component="h2">
              {t('samples')}
            </Typography>
          </Box>
          <IconButton aria-label={t('close')} onClick={() => setOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Stack>

        <Stack spacing={1.5} sx={{ px: 2.5, pt: 2, pb: 1, borderBottom: 1, borderColor: 'divider' }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              id={`${titleId}-language`}
              select
              fullWidth
              size="small"
              label={t('sampleLanguage')}
              value={language}
              onChange={(e) => setLanguageFilter(e.target.value as Locale | 'all')}
            >
              <MenuItem value="all">{t('languageAll')}</MenuItem>
              {LANGUAGES.map((option) => (
                <MenuItem key={option} value={option} lang={option}>{LANGUAGE_NAMES[option]}</MenuItem>
              ))}
            </TextField>
            <TextField
              id={`${titleId}-purpose`}
              select
              fullWidth
              size="small"
              label={t('purpose')}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as SamplePurpose | 'all')}
            >
              <MenuItem value="all">{t('purposeAll')}</MenuItem>
              {SAMPLE_PURPOSES.map((option) => (
                <MenuItem key={option} value={option}>{t(option)}</MenuItem>
              ))}
            </TextField>
          </Stack>
          <Typography variant="caption" color="text.secondary" role="status">
            {groups.length ? t('sampleCount', { groups: groups.length, count: sampleCount }) : t('noSamples')}
          </Typography>
        </Stack>

        <Stack spacing={1.5} sx={{ p: 2.5, overflowY: 'auto' }}>
          {groups.map((g) => (
            <Paper key={`${g.language}-${g.id}`} variant="outlined" sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle1" component="h3" lang={g.language} sx={{ fontWeight: 600 }}>
                {g.title}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 0.5, mb: 0.75, flexWrap: 'wrap' }} useFlexGap>
                <Chip size="small" label={LANGUAGE_NAMES[g.language]} lang={g.language} />
                <Chip size="small" label={t(g.purpose)} />
              </Stack>
              <Typography variant="caption" lang={g.language} color="text.secondary" component="div">
                {g.description}
              </Typography>
              {g.source && (
                <Typography variant="caption" component="div">
                  {t('source')}{' · '}
                  <Link href={g.source.url} target="_blank" rel="noopener noreferrer">
                    {g.source.label}
                  </Link>
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1, fontFamily: 'monospace' }}>
                {t('questions')}{' · '}{g.questions.map((q) => q.name).join(', ')}
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {g.samples.map((s) => (
                  <Chip
                    key={s.text}
                    label={s.label ?? s.text}
                    title={s.note}
                    lang={g.language}
                    variant="outlined"
                    onClick={() => {
                      onPick(s.text, g)
                      setOpen(false)
                    }}
                    // 長い文も折り返して全文を見せる
                    sx={{ height: 'auto', py: 0.5, '& .MuiChip-label': { whiteSpace: 'normal' } }}
                  />
                ))}
              </Stack>
            </Paper>
          ))}
        </Stack>
      </Drawer>
    </>
  )
}

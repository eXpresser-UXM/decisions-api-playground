'use client'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import type { EnvStatus } from '@/lib/apiClient'
import type { Keys } from '@/lib/types'
import { useLocale } from './Locale'

type Props = {
  keys: Keys
  /** サーバーの設定（環境変数にキーがあるか・エンドポイント）。キーの値はブラウザに来ない */
  envStatus: EnvStatus
  onChange: (keys: Keys) => void
  /** 「判定画面へ」を押したとき */
  onGoJudge: () => void
}

/** キー入力欄の下に出す、どのキーを使うかの説明 */
function keySource(typed: string, inEnv: boolean) {
  if (typed) return inEnv ? 'overrideKey' : 'typedKey'
  return inEnv ? 'envKey' : 'noKeySet'
}

// 画面で入力したキーは React の state（メモリ）にのみ保持する。localStorage・sessionStorage・Cookie には保存しない。
// 環境変数のキーはサーバー側だけで使い、値はブラウザに送らない。
export function Settings({ keys, envStatus, onChange, onGoJudge }: Props) {
  const { t } = useLocale()
  const apis = [
    {
      id: 'typesafe',
      title: t('jevTitle'),
      keyEnv: 'TYPESAFE_API_KEY',
      urlEnv: 'TYPESAFE_BASE_URL',
      inEnv: envStatus.typesafe,
    },
    {
      id: 'openai',
      title: t('decisionsTitle'),
      keyEnv: 'OPENAI_API_KEY',
      urlEnv: 'OPENAI_BASE_URL',
      inEnv: envStatus.openai,
    },
  ] as const

  return (
    <Stack spacing={3}>
      <Alert severity="warning">
        {t('keyWarning')}{' '}
        <strong>{t('revokeKey')}</strong>
      </Alert>

      {/* Jev と Decisions API の設定を左右に並べる（狭い画面では縦に並ぶ） */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
          gap: 3,
        }}
      >
        {apis.map((a) => (
          <Paper key={a.id} variant="outlined" sx={{ p: 2.5 }}>
            <Stack spacing={2.5}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {a.title}
              </Typography>
              <TextField
                label={t('apiKey')}
                type="password"
                autoComplete="off"
                value={keys[a.id]}
                onChange={(e) => onChange({ ...keys, [a.id]: e.target.value.trim() })}
                placeholder={a.inEnv ? t('envKeyPlaceholder', { name: a.keyEnv }) : undefined}
                helperText={t(keySource(keys[a.id], a.inEnv))}
                slotProps={{ htmlInput: { spellCheck: false }, inputLabel: a.inEnv ? { shrink: true } : undefined }}
              />
              {/* エンドポイントは環境変数でのみ設定する（画面で変えると、キーを別のサーバーへ送らせられるため） */}
              <TextField
                label={t('endpoint')}
                value={envStatus.baseUrls[a.id] || t('loading')}
                helperText={t('endpointHelp', { name: a.urlEnv })}
                slotProps={{ htmlInput: { readOnly: true, style: { fontFamily: 'monospace' } } }}
              />
            </Stack>
          </Paper>
        ))}
      </Box>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{ alignItems: { md: 'flex-end' } }}>
        <Alert severity="info" sx={{ flex: 1 }}>
          {t('keyStorage')}
        </Alert>
        <Button
          variant="contained"
          size="large"
          endIcon={<ArrowForwardIcon />}
          onClick={onGoJudge}
          sx={{ flexShrink: 0, alignSelf: { xs: 'flex-end', md: 'flex-end' } }}
        >
          {t('goJudge')}
        </Button>
      </Stack>
    </Stack>
  )
}

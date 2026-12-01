'use client'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import CloseIcon from '@mui/icons-material/Close'
import UploadIcon from '@mui/icons-material/Upload'
import DownloadIcon from '@mui/icons-material/Download'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import CheckIcon from '@mui/icons-material/Check'
import { JsonEditorLoading } from './JsonEditorLoading'
import { useLocale } from './Locale'

// モーダルを開いたときに初めて Monaco を読み込む
const JsonEditor = dynamic(() => import('./JsonEditor'), {
  ssr: false,
  loading: JsonEditorLoading,
})

type Props = {
  open: boolean
  title: string
  request: unknown
  /** 成功時はレスポンス本体、エラー時はステータスコードを含むエラー本体 */
  response: unknown
  onClose: () => void
}

const DATA_URL_KEEP = 80

/** 表示用：長い data URL（base64 画像）の途中を省略する。コピーには使わない */
function abbreviateDataUrls(value: unknown, omission: (count: number) => string): unknown {
  if (typeof value === 'string') {
    if (value.startsWith('data:') && value.length > DATA_URL_KEEP * 2) {
      return `${value.slice(0, DATA_URL_KEEP)}… (${omission(value.length - DATA_URL_KEEP * 2)}) …${value.slice(-DATA_URL_KEEP)}`
    }
    return value
  }
  if (Array.isArray(value)) return value.map((item) => abbreviateDataUrls(item, omission))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, abbreviateDataUrls(v, omission)]))
  }
  return value
}

const pretty = (value: unknown) => JSON.stringify(value, null, 2) ?? ''

type TabId = 'request' | 'response'

export function JsonModal({ open, title, request, response, onClose }: Props) {
  const { t } = useLocale()
  const [tab, setTab] = useState<TabId>('request')
  const [copied, setCopied] = useState<TabId | null>(null)

  const value = tab === 'request' ? request : response

  const copy = async () => {
    // コピーは省略なしの全文（ボディのみ。APIキー・認証ヘッダーは含まれない）
    await navigator.clipboard.writeText(pretty(value))
    setCopied(tab)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg" slotProps={{ paper: { sx: { height: '85vh' } } }}>
      <DialogTitle sx={{ pr: 6 }}>
        {title}
        <IconButton aria-label={t('close')} onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 0 }}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2 }}>
          <Tabs value={tab} onChange={(_, v: TabId) => setTab(v)}>
            <Tab value="request" label={t('request')} icon={<UploadIcon />} iconPosition="start" sx={{ minHeight: 48 }} />
            <Tab value="response" label={t('response')} icon={<DownloadIcon />} iconPosition="start" sx={{ minHeight: 48 }} />
          </Tabs>
          <Button
            variant="outlined"
            size="small"
            startIcon={copied === tab ? <CheckIcon /> : <ContentCopyIcon />}
            onClick={copy}
            disabled={value === undefined}
          >
            {copied === tab ? t('copied') : t('copy')}
          </Button>
        </Stack>
        <Typography variant="caption" color="text.secondary" sx={{ px: 2 }}>
          {t('jsonBodyOnly')}
        </Typography>
        <Box sx={{ flex: 1, minHeight: 0, borderTop: 1, borderColor: 'divider' }}>
          {value === undefined ? (
            <Typography color="text.secondary" sx={{ p: 2 }}>
              {t('noResponse')}
            </Typography>
          ) : (
            <JsonEditor key={tab} value={pretty(abbreviateDataUrls(value, (count) => t('omittedCharacters', { count })))} readOnly />
          )}
        </Box>
      </DialogContent>
    </Dialog>
  )
}

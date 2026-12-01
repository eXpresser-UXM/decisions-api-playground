'use client'
import { useCallback, useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate'
import CloseIcon from '@mui/icons-material/Close'
import { useLocale } from './Locale'

export type AttachedImage = { name: string; dataUrl: string; bytes: number; pastedFormat?: string }

type Props = {
  image: AttachedImage | null
  onChange: (image: AttachedImage | null) => void
}

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

// 画像サイズの目安。Vercel などのサーバーレス環境ではリクエスト本体に上限があり（Vercel Functions は 4.5MB）、
// base64 にすると約1.33倍になるため、元の画像で 3MB 前後を超えると送れないことがある
const RECOMMENDED_BYTES = 1024 * 1024
const UNSTABLE_BYTES = 3 * 1024 * 1024

function sizeLevel(bytes: number) {
  if (bytes > UNSTABLE_BYTES)
    return { color: 'error.main', message: 'imageTooLarge' as const }
  if (bytes > RECOMMENDED_BYTES)
    return { color: 'warning.main', message: 'imageLarge' as const }
  return { color: 'text.secondary', message: 'imageOnlyDecisions' as const }
}

const fmtBytes = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`)

// 画像の問い（例：商品写真の破損の確認）用。Decisions API には data URL（base64）で渡す
export function ImageAttach({ image, onChange }: Props) {
  const { t } = useLocale()
  const [error, setError] = useState<'invalidImage' | 'imageReadError' | null>(null)
  const size = image ? sizeLevel(image.bytes) : null

  const pick = useCallback(
    async (file: File | undefined, pastedFormat?: string) => {
      setError(null)
      if (!file) return
      if (!file.type.startsWith('image/')) {
        setError('invalidImage')
        return
      }
      try {
        onChange({ name: file.name, dataUrl: await readAsDataUrl(file), bytes: file.size, pastedFormat })
      } catch {
        setError('imageReadError')
      }
    },
    [onChange],
  )

  // コピペでの貼り付け（判定画面を表示している間、どこで Ctrl+V / ⌘V しても受け付ける）。
  // クリップボードに画像があるときだけ横取りし、文字の貼り付けはそのまま通す
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'))
      if (!file) return
      e.preventDefault()
      void pick(file, file.type.replace('image/', ''))
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [pick])

  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }} useFlexGap>
      <Button component="label" variant="outlined" startIcon={<AddPhotoAlternateIcon />}>
        {t('attachImage')}
        <input
          hidden
          type="file"
          accept="image/*"
          onChange={(e) => {
            void pick(e.target.files?.[0])
            // 同じファイルを選び直しても onChange が発火するようにする
            e.target.value = ''
          }}
        />
      </Button>
      {image && size ? (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Box
            component="img"
            src={image.dataUrl}
            alt={t('attachedImage')}
            sx={{ height: 56, maxWidth: 96, objectFit: 'cover', borderRadius: 1, border: 1, borderColor: 'divider' }}
          />
          <Box>
            <Typography variant="body2">{image.pastedFormat ? t('pastedImage', { format: image.pastedFormat }) : image.name}</Typography>
            <Typography variant="caption" component="div" sx={{ color: size.color }}>
              {fmtBytes(image.bytes)} · {t(size.message)}
            </Typography>
          </Box>
          <Button size="small" startIcon={<CloseIcon />} onClick={() => onChange(null)}>
            {t('removeImage')}
          </Button>
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {t('imageHelp')}{' '}
          {t('imageLimit')}
        </Typography>
      )}
      {error && (
        <Typography variant="body2" color="error">
          {t(error)}
        </Typography>
      )}
    </Stack>
  )
}

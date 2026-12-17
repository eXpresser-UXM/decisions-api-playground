'use client'

import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { isDeploymentName, isFoundryEndpoint, type ConnectionSettings, type EnvStatus } from '@/lib/connections'
import { isFoundryModel, PROVIDERS, type ModelInfo } from '@/lib/modelCatalog'
import type { ApiId } from '@/lib/types'
import { useLocale } from './Locale'

type Props = {
  models: ModelInfo[]
  settings: ConnectionSettings
  env: EnvStatus
  onChange: (settings: ConnectionSettings) => void
}

export function Settings({ models, settings, env, onChange }: Props) {
  const { t } = useLocale()
  const [editingKeys, setEditingKeys] = useState<Partial<Record<ApiId, boolean>>>({})
  const apis = [...new Set(models.map((model) => model.api))]
  const manualEndpoint = settings.foundryEndpoint.trim()

  return (
    <Stack spacing={2}>
      <Typography color="text.secondary">{t('cloudConfigHelp')}</Typography>
      <Alert severity="info">{t('keyWarning')} {t('revokeKey')}</Alert>
      {apis.map((api) => {
        const { service, keyEnv } = PROVIDERS[api]
        const useEnvKey = env.keys[api] && (api !== 'foundry' || !manualEndpoint)
        const key = settings.keys[api]
        const showKey = !useEnvKey || editingKeys[api] || key
        return (
          <Paper key={api} variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={2}>
              <Typography sx={{ fontWeight: 700 }}>{service}</Typography>
              {showKey ? (
                <TextField
                  label={t('apiKey') + ' · ' + service}
                  type="password"
                  autoComplete="off"
                  value={key}
                  onChange={(event) => onChange({ ...settings, keys: { ...settings.keys, [api]: event.target.value } })}
                  helperText={key.trim() ? t('configured') : useEnvKey ? t('envReady') : keyEnv}
                  slotProps={{ htmlInput: { spellCheck: false } }}
                />
              ) : (
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography variant="body2">{t('envReady')} · {keyEnv}</Typography>
                  <Button size="small" onClick={() => setEditingKeys({ ...editingKeys, [api]: true })}>{t('editKey')}</Button>
                </Stack>
              )}
              {api === 'foundry' && (
                <>
                  {env.baseUrls.foundry ? (
                    <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{t('endpoint')} · {env.baseUrls.foundry}</Typography>
                  ) : (
                    <TextField
                      label={t('endpoint')}
                      value={settings.foundryEndpoint}
                      onChange={(event) => onChange({ ...settings, foundryEndpoint: event.target.value })}
                      error={!!manualEndpoint && !isFoundryEndpoint(manualEndpoint)}
                      helperText={manualEndpoint && !isFoundryEndpoint(manualEndpoint) ? t('invalidEndpoint') : t('foundryEndpointHelp')}
                    />
                  )}
                  {models.map((model) => {
                    const id = model.id
                    if (!isFoundryModel(id)) return null
                    const value = settings.deployments[id] ?? ''
                    const invalid = !!value.trim() && !isDeploymentName(value.trim())
                    const label = t('foundryDeployment', { model: model.name })
                    return env.deployments[id] ? (
                      <Typography key={id} variant="body2">{label} · {t('envReady')}</Typography>
                    ) : (
                      <TextField
                        key={id}
                        label={label}
                        value={value}
                        onChange={(event) => onChange({ ...settings, deployments: { ...settings.deployments, [id]: event.target.value } })}
                        error={invalid}
                        helperText={invalid ? t('invalidDeployment') : !settings.keys.foundry.trim() ? t('manualDeploymentKey') : undefined}
                      />
                    )
                  })}
                </>
              )}
            </Stack>
          </Paper>
        )
      })}
    </Stack>
  )
}

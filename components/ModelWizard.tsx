'use client'

import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { connectionReady, type ConnectionSettings, type EnvStatus } from '@/lib/connections'
import {
  INPUT_KINDS, MAX_MODELS, MODEL_IDS, MODEL_PRESETS, PROVIDERS, type InputKind, type ModelId, type ModelInfo,
} from '@/lib/modelCatalog'
import { LanguageSelect } from './LanguageSelect'
import { useLocale } from './Locale'
import { Settings } from './Settings'

type Props = {
  catalog: Record<ModelId, ModelInfo>
  selection: ModelId[]
  settings: ConnectionSettings
  env: EnvStatus
  checking: boolean
  canCancel: boolean
  replayError: boolean
  onOpenReplay: () => void
  onClose: () => void
  onComplete: (selection: ModelId[], settings: ConnectionSettings) => void
}

const inputNames = { Text: 'textInput', Image: 'imageInput', Voice: 'voiceInput' } as const

function ModelRow({ model, selected, disabled, onToggle }: {
  model: ModelInfo; selected: boolean; disabled: boolean; onToggle: () => void
}) {
  const { locale, t } = useLocale()
  const date = (value: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
  const ended = model.retirementDate && model.retirementDate < new Date().toISOString().slice(0, 10)
  const lifecycle = model.retired ? 'retired' : ended ? 'elapsedRetirement' : model.retirementDate ? 'plannedRetirement' : undefined

  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderColor: selected ? 'primary.main' : 'divider' }}>
      <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <FormControlLabel
          sx={{ m: 0 }}
          control={<Checkbox checked={selected} disabled={disabled} onChange={onToggle} />}
          label={<Typography sx={{ fontWeight: 700 }}>{model.name}</Typography>}
        />
        <Typography variant="body2" color="text.secondary">{PROVIDERS[model.api].vendor}</Typography>
        {lifecycle && <Chip size="small" color={model.retired ? 'default' : 'warning'} label={t(lifecycle)} />}
        <Box sx={{ flex: '1 0 auto' }} />
        {model.inputs.map((input) => (
          <Chip
            key={input}
            size="small"
            variant={model.playableInputs.includes(input) ? 'filled' : 'outlined'}
            label={model.playableInputs.includes(input) ? input : input + ' · ' + t('apiOnly')}
            title={t(inputNames[input]) + ' · ' + t(model.playableInputs.includes(input) ? 'playable' : 'apiOnly')}
          />
        ))}
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ pl: { sm: 5.25 }, mt: 0.5 }}>
        {t('releaseDate')} {date(model.releaseDate)}{model.releaseStage && ' · ' + t(model.releaseStage)}
        {' · '}{t('retirementDate')} {model.retirementDate ? date(model.retirementDate) : t('noPublishedDate')}
        {' · '}{t('baseModel')} {model.baseModel ?? t('baseUnknown')}
      </Typography>
      <Box component="details" sx={{ pl: { sm: 5.25 }, mt: 0.75, fontSize: '0.875rem' }}>
        <Box component="summary" sx={{ cursor: 'pointer', color: 'primary.main' }}>{t('modelDetails')}</Box>
        <Typography variant="body2" sx={{ mt: 0.5 }}>{PROVIDERS[model.api].service} · <code>{model.id}</code></Typography>
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          {t('checkedAt')} {date(model.checkedAt)}
          {model.sources.map((source, index) => (
            <Link key={source} href={source} target="_blank" rel="noopener noreferrer" sx={{ ml: 1 }}>
              {t('docs')} {index + 1}
            </Link>
          ))}
        </Typography>
      </Box>
    </Paper>
  )
}

export function ModelWizard({ catalog, selection, settings, env, checking, canCancel, replayError, onOpenReplay, onClose, onComplete }: Props) {
  const { t } = useLocale()
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState(selection)
  const [connection, setConnection] = useState(settings)
  const [vendor, setVendor] = useState('')
  const [input, setInput] = useState<InputKind | ''>('')
  const [presetSkipped, setPresetSkipped] = useState(false)
  const selectedModels = selected.map((id) => catalog[id]).filter((model) => !model.retired)
  const valid = selectedModels.length > 0
  const ready = valid && selectedModels.every((model) => connectionReady(model, connection, env))
  const visible = MODEL_IDS.map((id) => catalog[id]).filter(
    (model) => (!vendor || model.api === vendor) && (!input || model.inputs.includes(input)),
  )

  return (
    <Dialog open fullWidth maxWidth="md" aria-labelledby="model-wizard-title" onClose={canCancel ? onClose : undefined}>
      <DialogTitle component="div">
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography id="model-wizard-title" component="h2" variant="h6" sx={{ fontWeight: 700 }}>{t('wizardTitle')}</Typography>
          <LanguageSelect id="wizard-display-language" />
        </Stack>
        <Stepper activeStep={step} sx={{ mt: 2 }}>
          <Step><StepLabel>{t('modelStep')}</StepLabel></Step>
          <Step><StepLabel>{t('connectionStep')}</StepLabel></Step>
        </Stepper>
      </DialogTitle>
      <DialogContent dividers>
        {replayError && <Alert severity="error" sx={{ mb: 2 }}>{t('invalidReplay')}</Alert>}
        {step === 0 ? (
          <Stack spacing={1.5}>
            <Typography color="text.secondary">{t('modelDescription')}</Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              {MODEL_PRESETS.map((preset) => (
                <Button key={preset.label} size="small" variant="outlined" onClick={() => {
                  const available = preset.models.filter((id) => !catalog[id].retired)
                  setPresetSkipped(available.length !== preset.models.length)
                  setSelected(available)
                  setVendor('')
                  setInput('')
                }}>{t(preset.label)}</Button>
              ))}
            </Stack>
            {presetSkipped && <Alert severity="info">{t('presetUnavailable')}</Alert>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField select size="small" label={t('vendor')} value={vendor} onChange={(e) => setVendor(e.target.value)} sx={{ minWidth: 180 }}>
                <MenuItem value="">{t('allVendors')}</MenuItem>
                {Object.entries(PROVIDERS).map(([id, provider]) => <MenuItem value={id} key={id}>{provider.vendor}</MenuItem>)}
              </TextField>
              <TextField select size="small" label={t('inputTypes')} value={input} onChange={(e) => setInput(e.target.value as InputKind | '')} sx={{ minWidth: 180 }}>
                <MenuItem value="">{t('allInputs')}</MenuItem>
                {INPUT_KINDS.map((kind) => <MenuItem key={kind} value={kind}>{t(inputNames[kind])}</MenuItem>)}
              </TextField>
            </Stack>
            {visible.map((model) => (
              <ModelRow
                key={model.id}
                model={model}
                selected={!model.retired && selected.includes(model.id)}
                disabled={model.retired === true || (!selected.includes(model.id) && selectedModels.length >= MAX_MODELS)}
                onToggle={() => setSelected((values) => values.includes(model.id) ? values.filter((id) => id !== model.id) : [...values, model.id])}
              />
            ))}
            {!visible.length && <Typography color="text.secondary">{t('selectModelsHelp')}</Typography>}
          </Stack>
        ) : <Settings models={selectedModels} settings={connection} env={env} onChange={setConnection} />}
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1.5, flexWrap: 'wrap' }}>
        {step === 0 && <Button onClick={onOpenReplay}>{t('loadReplay')}</Button>}
        {canCancel && <Button color="inherit" onClick={onClose}>{t('cancel')}</Button>}
        {step === 1 && <Button onClick={() => setStep(0)}>{t('previous')}</Button>}
        <Typography role="status" variant="body2" color="text.secondary" sx={{ flex: 1 }}>
          {t('selectedCount', { count: selectedModels.length, max: MAX_MODELS })}
        </Typography>
        <Button
          variant="contained"
          disabled={step === 0 ? !valid : checking || !ready}
          onClick={() => step === 0 ? setStep(1) : onComplete(selectedModels.map((model) => model.id), connection)}
        >
          {step === 0 ? t('next') : t('openPlayground')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

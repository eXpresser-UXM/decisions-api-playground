'use client'
import { useEffect, useRef, useState } from 'react'
import AppBar from '@mui/material/AppBar'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import SettingsIcon from '@mui/icons-material/Settings'
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { fetchEnvStatus, runAll } from '@/lib/apiClient'
import { readComparison, saveComparison, type SavedComparison } from '@/lib/comparisonReplay'
import { EMPTY_CONNECTIONS, EMPTY_ENV_STATUS, type ConnectionSettings } from '@/lib/connections'
import type { Locale } from '@/lib/i18n'
import { BUNDLED_MODELS, DEFAULT_MODELS, PROVIDERS, type ModelId } from '@/lib/modelCatalog'
import { differingQuestions, modelJob, modelQuestionLimit, modelReceivesImage, type RunInput } from '@/lib/modelJobs'
import { DEFAULT_QUESTIONS_BY_LOCALE } from '@/lib/questions'
import { projectChoiceBranches } from '@/lib/sampleChoiceBranches'
import type { SampleDefinition } from '@/lib/samples'
import type { ApiResult, Question } from '@/lib/types'
import { ComparisonScroller } from './ComparisonScroller'
import { ImageAttach, type AttachedImage } from './ImageAttach'
import { LanguageSelect } from './LanguageSelect'
import { useLocale } from './Locale'
import { ModelWizard } from './ModelWizard'
import { QuestionList } from './QuestionList'
import { ResultPanel } from './ResultPanel'
import { SampleList } from './SampleList'
import { SectionTitle } from './SectionTitle'
const DOCS_URL = 'https://github.com/eXpresser-UXM/decisions-api-playground/blob/main/docs'

type QuestionSet = { locale: Locale; questions: Question[] } & Pick<SampleDefinition, 'textOnly' | 'choiceBranches'>

type LiveRun = {
  modelIds: ModelId[]
  input: RunInput
  projection?: ReturnType<typeof projectChoiceBranches>
  recordedAt: string
  sameEvidence: boolean
}

const IDLE: ApiResult = { state: 'idle' }

export function Demo() {
  const { locale, t } = useLocale()
  const [wizardOpen, setWizardOpen] = useState(true)
  const [configured, setConfigured] = useState(false)
  const [selection, setSelection] = useState(DEFAULT_MODELS)
  const [settings, setSettings] = useState<ConnectionSettings>(EMPTY_CONNECTIONS)
  const [env, setEnv] = useState(EMPTY_ENV_STATUS)
  const [checking, setChecking] = useState(true)
  useEffect(() => {
    void fetchEnvStatus().then((status) => {
      setEnv(status)
      setChecking(false)
    })
  }, [])
  const catalog = { ...BUNDLED_MODELS, ...env.models }

  const [text, setText] = useState('')
  const [context, setContext] = useState('')
  const [image, setImage] = useState<AttachedImage | null>(null)
  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null)
  const [run, setRun] = useState<LiveRun>()
  const [results, setResults] = useState<Partial<Record<ModelId, ApiResult>>>({})
  const [running, setRunning] = useState(false)
  const busy = useRef(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const [replay, setReplay] = useState<SavedComparison>()
  const [replayError, setReplayError] = useState(false)

  const questionLocale = questionSet?.locale ?? locale
  const questions = questionSet?.questions ?? DEFAULT_QUESTIONS_BY_LOCALE[locale]
  const activeImage = questionSet?.textOnly ? null : image
  const askedQuestions = questions.filter((q) => !q.image || activeImage)
  const mixedImageInputs = !!activeImage && selection.some((id) => !modelReceivesImage(catalog[id], activeImage.dataUrl))
  const limitedBatch = selection.some((id) => askedQuestions.length > modelQuestionLimit(catalog[id]))
  const panelIds = replay?.modelIds ?? run?.modelIds ?? selection
  const panelQuestions = replay?.questions ?? (run?.projection?.questions ?? run?.input.questions ?? [])
  const panelResults = replay?.results ?? results
  const differing = (replay?.sameEvidence ?? run?.sameEvidence)
    ? differingQuestions(panelIds.map((id) => panelResults[id])) : undefined
  const successful: SavedComparison['results'] = Object.fromEntries(
    Object.entries(results).filter(([, result]) => result?.state === 'ok'),
  )

  const execute = async (snapshot: LiveRun, ids: ModelId[]) => {
    if (busy.current) return
    busy.current = true
    setRunning(true)
    try {
      const jobs = ids.map((id) => modelJob(
        catalog[id], snapshot.input, settings, env, snapshot.projection?.answers ?? ((answers) => answers),
      ))
      await runAll(jobs, (id, result) => setResults((before) => ({ ...before, [id]: result })))
    } finally {
      busy.current = false
      setRunning(false)
    }
  }

  const judge = () => {
    if (busy.current) return
    const snapshot: LiveRun = {
      modelIds: selection,
      input: {
        text: context.trim() ? '[Context]\n' + context + '\n\n[Input]\n' + text : text,
        questions: askedQuestions, imageUrl: activeImage?.dataUrl, locale: questionLocale,
      },
      projection: questionSet?.choiceBranches ? projectChoiceBranches(askedQuestions, questionSet.choiceBranches) : undefined,
      recordedAt: new Date().toISOString(),
      sameEvidence: !mixedImageInputs && !limitedBatch,
    }
    setReplay(undefined)
    setRun(snapshot)
    setResults({})
    void execute(snapshot, selection)
  }

  const completeSetup = (models: ModelId[], connections: ConnectionSettings) => {
    if (models.join() !== selection.join()) {
      setRun(undefined)
      setResults({})
    }
    setSelection(models)
    setSettings(connections)
    setConfigured(true)
    setReplayError(false)
    setWizardOpen(false)
  }

  const loadReplay = async (file?: File) => {
    if (!file) return
    try {
      setReplay(readComparison(await file.text()))
      setReplayError(false)
      setWizardOpen(false)
    } catch {
      setReplayError(true)
    }
  }
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar sx={{ gap: 2, py: { xs: 1, sm: 0.5 }, flexWrap: 'wrap' }}>
          <Typography variant="h6" component="h1" sx={{ fontWeight: 700 }}>
            Decisions API Playground
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Button
            variant="outlined"
            href={`${DOCS_URL}/${locale === 'en' ? 'usage.en.md' : 'usage.md'}`}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<HelpOutlineOutlinedIcon />}
            endIcon={<OpenInNewIcon fontSize="small" />}
          >
            {t('help')}
          </Button>
          <LanguageSelect id="display-language" />
          <Button variant="outlined" startIcon={<SettingsIcon />} onClick={() => setWizardOpen(true)} disabled={running}>
            {t('editConnections')}
          </Button>
        </Toolbar>
      </AppBar>

      {/* 右下の固定表記と重ならないよう下側を広めに取る */}
      <Container maxWidth="xl" sx={{ pt: 4, pb: 6 }}>
          <Stack spacing={3}>
            <SampleList
              onPick={(sample, group) => {
                setText(sample)
                setQuestionSet({
                  locale: group.language,
                  questions: group.questions,
                  textOnly: group.textOnly,
                  choiceBranches: group.choiceBranches,
                })
              }}
            />

            {/* 左：State（判定する文章＋画像）、右：Questions（問い） */}
            <Box
              sx={{
                display: 'grid',
                // minmax(0, 1fr)：1行で省略する長い文に列幅を押し広げられないようにする
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
                gap: 3,
                alignItems: 'stretch',
              }}
            >
              <Paper variant="outlined" sx={{ display: 'flex', flexDirection: 'column' }}>
                <SectionTitle>{t('state')}</SectionTitle>
                <Stack spacing={2} sx={{ p: 2, flex: 1 }}>
                  <TextField
                    multiline minRows={1} maxRows={4} size="small"
                    label={t('sharedContext')} value={context} onChange={(event) => setContext(event.target.value)}
                  />
                  <TextField
                    multiline
                    minRows={6}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t('statePlaceholder')}
                    slotProps={{ htmlInput: { 'aria-label': t('state') } }}
                    sx={{ flex: 1, '& .MuiInputBase-root': { height: '100%', alignItems: 'flex-start' } }}
                  />
                  {!questionSet?.textOnly && <ImageAttach image={image} onChange={setImage} />}
                </Stack>
              </Paper>
              <QuestionList
                questions={questions}
                onChange={(next) => {
                  // 編集後は、利用者が設定した問いを結果にもすべて表示する。
                  setQuestionSet({ locale: questionLocale, questions: next, textOnly: questionSet?.textOnly })
                }}
              />
            </Box>

            {mixedImageInputs && <Alert severity="info">{t('mixedImageInputs')}</Alert>}
            {limitedBatch && <Alert severity="info">{t('providerLimitNotice')}</Alert>}
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              {selection.map((id) => <Chip key={id} size="small" label={catalog[id].name} />)}
            </Stack>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'flex-end' }}>
              <Typography variant="body2" color="text.secondary">
                {!text.trim()
                  ? t('stateRequired')
                  : askedQuestions.length === 0
                  ? t('questionsRequired')
                  : t('runCount', { count: askedQuestions.length }) +
                    (questions.length > askedQuestions.length
                      ? ` · ${t('imageRunCount', { count: questions.length - askedQuestions.length })}`
                      : '')}
              </Typography>
              <Button
                variant="contained"
                size="large"
                onClick={judge}
                disabled={!configured || !!replay || running || !text.trim() || askedQuestions.length === 0}
                startIcon={<PlayArrowIcon />}
                sx={{ px: 5 }}
              >
                {t('run')}
              </Button>
            </Stack>

            <Divider />
            {!wizardOpen && replayError && <Alert severity="error">{t('invalidReplay')}</Alert>}
            {replay && (
              <Alert action={<Button color="inherit" onClick={() => {
                setReplay(undefined)
                if (!configured) setWizardOpen(true)
              }}>{t('resumeLive')}</Button>}>
                {t('replayBanner', { date: new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(replay.recordedAt)) })}
              </Alert>
            )}
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <Button onClick={() => fileInput.current?.click()} disabled={running}>{t('loadReplay')}</Button>
              {run && !replay && (
                <Button disabled={running || !Object.keys(successful).length} onClick={() => saveComparison({
                  version: 1, recordedAt: run.recordedAt, modelIds: run.modelIds, questions: panelQuestions,
                  results: successful, sameEvidence: run.sameEvidence,
                })}>{t('saveReplay')}</Button>
              )}
            </Stack>
            <ComparisonScroller count={panelIds.length}>
                {panelIds.map((id) => {
                  const model = catalog[id]
                  return (
                    <ResultPanel
                      key={(replay?.recordedAt ?? run?.recordedAt ?? '') + id}
                      title={model.name}
                      note={PROVIDERS[model.api].service}
                      pricing={model.pricing}
                      result={panelResults[id] ?? IDLE}
                      recorded={!!replay}
                      questions={panelQuestions}
                      differing={differing}
                      onRetry={!replay && !running && run ? () => { void execute(run, [id]) } : undefined}
                    />
                  )
                })}
            </ComparisonScroller>
          </Stack>
      </Container>

      <input
        hidden type="file" accept=".json,application/json" ref={fileInput}
        onChange={(event) => {
          void loadReplay(event.currentTarget.files?.[0])
          event.currentTarget.value = ''
        }}
      />
      {wizardOpen && (
        <ModelWizard
          catalog={catalog}
          selection={selection}
          settings={settings}
          env={env}
          checking={checking}
          canCancel={configured || !!replay}
          replayError={replayError}
          onOpenReplay={() => fileInput.current?.click()}
          onClose={() => setWizardOpen(false)}
          onComplete={completeSetup}
        />
      )}
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          position: 'fixed',
          right: 12,
          bottom: 8,
          px: 1,
          py: 0.25,
          borderRadius: 1,
          bgcolor: 'background.paper',
          opacity: 0.85,
          // 表記の上で下の画面を邪魔しないよう、クリックはリンクの部分だけ受け付ける
          pointerEvents: 'none',
        }}
      >
        {t('madeBy')}{' '}
        <Link
          href="https://uxm.jp"
          target="_blank"
          rel="noopener noreferrer"
          color="inherit"
          sx={{ pointerEvents: 'auto', fontWeight: 600 }}
        >
          Studio UXM
        </Link>{' '}
        · {t('disclaimer')} ·{' '}
        {/* このアプリと、使っているオープンソースのライセンス（ビルド時に scripts/generate-third-party-licenses.mjs で生成） */}
        <Link
          href="/third-party-licenses.txt"
          target="_blank"
          rel="noopener noreferrer"
          color="inherit"
          sx={{ pointerEvents: 'auto', fontWeight: 600 }}
        >
          {t('licenses')}
        </Link>
      </Typography>
    </Box>
  )
}


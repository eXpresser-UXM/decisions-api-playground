'use client'
import { useEffect, useState } from 'react'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import FactCheckIcon from '@mui/icons-material/FactCheck'
import SettingsIcon from '@mui/icons-material/Settings'
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { EMPTY_ENV_STATUS, fetchEnvStatus, runAll, type ApiJob, type EnvStatus } from '@/lib/apiClient'
import {
  buildDecisionsInput,
  buildDecisionsRequest,
  DECISIONS_PRICING,
  parseDecisionsResponse,
  parseDecisionsUsage,
  type DecisionsResponse,
} from '@/lib/decisions'
import {
  buildJevRequest,
  JEV_PRICING,
  parseJevResponse,
  parseJevUsage,
  type JevResponse,
} from '@/lib/jev'
import { LANGUAGES, LANGUAGE_NAMES, isLocale, type Locale } from '@/lib/i18n'
import { DEFAULT_QUESTIONS_BY_LOCALE } from '@/lib/questions'
import { projectChoiceBranches } from '@/lib/sampleChoiceBranches'
import type { SampleDefinition } from '@/lib/samples'
import type { Answer, ApiId, ApiResult, Keys, Question } from '@/lib/types'
import { ImageAttach, type AttachedImage } from './ImageAttach'
import { useLocale } from './Locale'
import { QuestionList } from './QuestionList'
import { ResultPanel } from './ResultPanel'
import { SampleList } from './SampleList'
import { SectionTitle } from './SectionTitle'
import { Settings } from './Settings'

const DOCS_URL = 'https://github.com/eXpresser-UXM/decisions-api-playground/blob/main/docs'

type Screen = 'judge' | 'settings'
type QuestionSet = { locale: Locale; questions: Question[] } & Pick<SampleDefinition, 'textOnly' | 'choiceBranches'>

const IDLE: Record<ApiId, ApiResult> = { jev: { state: 'idle' }, decisions: { state: 'idle' } }

export function Demo() {
  const { locale, setLocale, t } = useLocale()
  const [screen, setScreen] = useState<Screen>('settings')
  // APIキーはメモリ（state）にのみ保持する
  const [keys, setKeys] = useState<Keys>({ openai: '', typesafe: '' })
  // サーバーの設定（環境変数にキーがあるか・エンドポイント）。キーは画面で入力した値が優先
  const [envStatus, setEnvStatus] = useState<EnvStatus>(EMPTY_ENV_STATUS)
  useEffect(() => {
    void fetchEnvStatus().then((status) => {
      setEnvStatus(status)
      // 環境変数に両方のキーがあれば、設定しなくても判定できるので判定タブから始める
      if (status.openai && status.typesafe) setScreen((s) => (s === 'settings' ? 'judge' : s))
    })
  }, [])
  const [text, setText] = useState('')
  const [results, setResults] = useState<Record<ApiId, ApiResult>>(IDLE)
  const [running, setRunning] = useState(false)
  const [image, setImage] = useState<AttachedImage | null>(null)
  // Questions（画面で追加・編集・削除できる。メモリのみで、再読み込みで初期値に戻る）
  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null)
  const questionLocale = questionSet?.locale ?? locale
  const questions = questionSet?.questions ?? DEFAULT_QUESTIONS_BY_LOCALE[locale]
  // 直前に判定した問い。問いや画像を変えても表示中の結果（行数・問いの説明）がずれないよう判定時に決める
  const [judgedQuestions, setJudgedQuestions] = useState<Question[]>([])

  // 画像の問いは画像を添付したときだけ判定する
  const activeImage = questionSet?.textOnly ? null : image
  const askedQuestions = questions.filter((q) => !q.image || activeImage)

  const judge = async () => {
    const allQuestions = askedQuestions
    const projection = questionSet?.choiceBranches && projectChoiceBranches(allQuestions, questionSet.choiceBranches)
    // このアプリでは Jev にテキストのみ送るため、画像の問いを除く
    const jevQuestions = allQuestions.filter((q) => !q.image)
    const jev: ApiJob<JevResponse> = {
      id: 'jev',
      apiKey: keys.typesafe,
      hasEnvKey: envStatus.typesafe,
      request: buildJevRequest(jevQuestions, text),
      parse: (res) => {
        const answers = parseJevResponse(jevQuestions, res)
        // 結果欄の行を Decisions API とそろえるため、画像の問いも同じ位置に「画像非対応」として並べる
        const aligned = allQuestions.map(
          (q): Answer =>
            q.image
              ? { kind: 'unsupported', name: q.name, reason: 'noImage' }
              : answers.find((a) => a.name === q.name)!,
        )
        return projection ? projection.answers(aligned) : aligned
      },
      model: (res) => res.model,
      usage: parseJevUsage,
      skipReason: jevQuestions.length === 0 ? 'noJevQuestions' : undefined,
    }
    const decisions: ApiJob<DecisionsResponse> = {
      id: 'decisions',
      apiKey: keys.openai,
      hasEnvKey: envStatus.openai,
      request: buildDecisionsRequest(allQuestions, buildDecisionsInput(text, activeImage?.dataUrl), questionLocale),
      parse: (res) => {
        const answers = parseDecisionsResponse(allQuestions, res)
        return projection ? projection.answers(answers) : answers
      },
      model: (res) => res.model,
      usage: parseDecisionsUsage,
    }
    setRunning(true)
    setJudgedQuestions(projection?.questions ?? allQuestions)
    setResults(IDLE)
    await runAll([jev, decisions], (id, result) => setResults((prev) => ({ ...prev, [id]: result })))
    setRunning(false)
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar sx={{ gap: 2, py: { xs: 1, sm: 0.5 }, flexWrap: 'wrap' }}>
          <Typography variant="h6" component="h1" sx={{ fontWeight: 700 }}>
            Jev + OpenAI Decisions API Playground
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
          <TextField
            id="display-language"
            select
            size="small"
            label={t('language')}
            value={locale}
            sx={{ minWidth: 130 }}
            onChange={(e) => {
              if (isLocale(e.target.value)) setLocale(e.target.value)
            }}
          >
            {LANGUAGES.map((language) => (
              <MenuItem key={language} value={language} lang={language}>{LANGUAGE_NAMES[language]}</MenuItem>
            ))}
          </TextField>
          <Tabs value={screen} onChange={(_, v: Screen) => setScreen(v)}>
            <Tab value="judge" label={t('judgeTab')} icon={<FactCheckIcon />} iconPosition="start" />
            <Tab value="settings" label={t('settings')} icon={<SettingsIcon />} iconPosition="start" />
          </Tabs>
        </Toolbar>
      </AppBar>

      {/* 右下の固定表記と重ならないよう下側を広めに取る */}
      <Container maxWidth="xl" sx={{ pt: 4, pb: 6 }}>
        {screen === 'settings' ? (
          <Settings keys={keys} envStatus={envStatus} onChange={setKeys} onGoJudge={() => setScreen('judge')} />
        ) : (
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
                disabled={running || !text.trim() || askedQuestions.length === 0}
                startIcon={<PlayArrowIcon />}
                sx={{ px: 5 }}
              >
                {t('run')}
              </Button>
            </Stack>

            <Divider />

            {/* 2枚のカードが行を subgrid で共有し、ヘッダ・情報・各問いの高さを左右でそろえる */}
            <Box
              sx={{
                display: 'grid',
                // minmax(0, 1fr)：1行で省略する長い文に列幅を押し広げられないようにする
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
                columnGap: 3,
                rowGap: { xs: 3, md: 0 },
              }}
            >
              <ResultPanel
                title={t('jevTitle')}
                result={results.jev}
                questions={judgedQuestions}
                pricing={JEV_PRICING}
                note={
                  <>
                    {t('jevLanguage')}{' '}
                    <Link href="https://docs.typesafe.ai/models#language-support" target="_blank" rel="noopener noreferrer">
                      {t('docs')}
                    </Link>
                  </>
                }
              />
              <ResultPanel
                title={t('decisionsTitle')}
                result={results.decisions}
                questions={judgedQuestions}
                pricing={DECISIONS_PRICING}
              />
            </Box>
          </Stack>
        )}
      </Container>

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


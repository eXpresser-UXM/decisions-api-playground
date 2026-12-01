import { LANGUAGES, type Locale } from './i18n'
import { ENGLISH_SAMPLE_GROUPS } from './samplesEn'
import { JAPANESE_SAMPLE_GROUPS } from './samplesJa'
import type { ChoiceBranches } from './sampleChoiceBranches'
import type { Question } from './types'

export const SAMPLE_PURPOSES = ['routing', 'analysis', 'guardrails', 'automation', 'stress'] as const
export type SamplePurpose = (typeof SAMPLE_PURPOSES)[number]

export type SampleDefinition = {
  id: string
  purpose: SamplePurpose
  title: string
  description: string
  source?: { label: string; url: string }
  questions: Question[]
  textOnly?: true
  choiceBranches?: ChoiceBranches
  samples: { text: string; note: string; label?: string }[]
}

export type SampleGroup = SampleDefinition & { language: Locale }

const samplesByLanguage: Record<Locale, SampleDefinition[]> = {
  ja: JAPANESE_SAMPLE_GROUPS,
  en: ENGLISH_SAMPLE_GROUPS,
}

export const SAMPLE_GROUPS: SampleGroup[] = LANGUAGES.flatMap((language) =>
  samplesByLanguage[language].map((group) => ({ ...group, language })),
)

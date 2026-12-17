import type { ApiId, Pricing } from './types'
import { DECISIONS_PRICING } from './decisions'
import { JEV_PRICING } from './jev'

export type InputKind = 'Text' | 'Image' | 'Voice'
export const INPUT_KINDS: InputKind[] = ['Text', 'Image', 'Voice']

export const MODEL_IDS = [
  'jev-1.13.0', 'jev-1.14.0', 'jev-1.16.0', 'gpt-6-luna',
  'microsoft-decision-1', 'microsoft-decision-1.1', 'gemini-decision-1', 'gemini-decision-2',
] as const
export type ModelId = typeof MODEL_IDS[number]

export type ModelInfo = {
  id: ModelId
  name: string
  api: ApiId
  releaseDate: string
  releaseStage?: 'preview' | 'ga'
  baseModel?: string
  retirementDate?: string
  retired?: boolean
  checkedAt: string
  sources: string[]
  inputs: InputKind[]
  playableInputs: InputKind[]
  pricing?: Pricing
}

export const PROVIDERS: Record<ApiId, { vendor: string; service: string; keyEnv: string }> = {
  jev: { vendor: 'TypeSafe', service: 'TypeSafe API', keyEnv: 'TYPESAFE_API_KEY' },
  decisions: { vendor: 'OpenAI', service: 'OpenAI Decisions API', keyEnv: 'OPENAI_API_KEY' },
  foundry: { vendor: 'Microsoft', service: 'Microsoft Foundry', keyEnv: 'FOUNDRY_API_KEY' },
  gemini: { vendor: 'Google', service: 'Gemini Decisions API', keyEnv: 'GEMINI_API_KEY' },
}

export const FOUNDRY_DEPLOYMENT_ENVS = {
  'microsoft-decision-1': 'FOUNDRY_DECISION_1_DEPLOYMENT',
  'microsoft-decision-1.1': 'FOUNDRY_DECISION_1_1_DEPLOYMENT',
} as const
export type FoundryModelId = keyof typeof FOUNDRY_DEPLOYMENT_ENVS

const FOUNDRY_SCHEDULE = 'https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/model-retirement-schedule'
const GEMINI_DOC = 'https://aistudio.google.com/docs/decisions-api'
const CHECKED = '2026-12-17'

const jev = (id: ModelId, name: string, releaseDate: string, source: string): ModelInfo => ({
  id, name, releaseDate, api: 'jev', checkedAt: CHECKED,
  inputs: ['Text', 'Image'], playableInputs: ['Text'],
  pricing: JEV_PRICING, sources: [source, 'https://docs.typesafe.ai/models'],
})
const gemini = (id: ModelId, name: string, releaseDate: string): ModelInfo => ({
  id, name, releaseDate, api: 'gemini', checkedAt: CHECKED,
  inputs: ['Text', 'Image', 'Voice'], playableInputs: ['Text', 'Image'],
  pricing: { usdPerMillionInputTokens: 0.1, docUrl: `https://aistudio.google.com/docs/models/${id}#pricing` },
  sources: [`https://aistudio.google.com/docs/models/${id}`, GEMINI_DOC],
})

export const BUNDLED_MODELS: Record<ModelId, ModelInfo> = {
  'jev-1.13.0': jev('jev-1.13.0', 'Jev 1.13.0', '2026-09-15', 'https://typesafe.ai/blog/introducing-system-one-models-and-jev'),
  'jev-1.14.0': jev('jev-1.14.0', 'Jev 1.14.0', '2026-10-14', 'https://typesafe.ai/blog/jev-1-14'),
  'jev-1.16.0': jev('jev-1.16.0', 'Jev 1.16.0', '2026-12-16', 'https://typesafe.ai/blog/jev-1-16'),
  'gpt-6-luna': {
    id: 'gpt-6-luna', name: 'GPT-6 Luna', api: 'decisions', releaseDate: '2026-10-06',
    releaseStage: 'preview', checkedAt: CHECKED, inputs: ['Text', 'Image'], playableInputs: ['Text', 'Image'],
    pricing: DECISIONS_PRICING,
    sources: ['https://developers.openai.com/api/docs/changelog', 'https://developers.openai.com/api/docs/guides/decisions'],
  },
  'microsoft-decision-1': {
    id: 'microsoft-decision-1', name: 'Microsoft-Decision-1', api: 'foundry', releaseDate: '2026-10-09',
    releaseStage: 'preview', baseModel: 'Alibaba Qwen3.5-9B', retirementDate: '2027-02-04', checkedAt: CHECKED,
    inputs: ['Text'], playableInputs: ['Text'],
    pricing: { usdPerMillionInputTokens: 0.042, docUrl: 'https://commandline.microsoft.com/microsoft-decision-1-model-foundry/#pricing' },
    sources: ['https://commandline.microsoft.com/microsoft-decision-1-model-foundry/', FOUNDRY_SCHEDULE],
  },
  'microsoft-decision-1.1': {
    id: 'microsoft-decision-1.1', name: 'Microsoft-Decision-1.1', api: 'foundry', releaseDate: '2026-11-17',
    releaseStage: 'ga', baseModel: 'Google Gemma 4 26B A4B', checkedAt: CHECKED,
    inputs: ['Text', 'Image'], playableInputs: ['Text', 'Image'],
    pricing: { usdPerMillionInputTokens: 0.042, docUrl: 'https://commandline.microsoft.com/microsoft-decision-model-ga/#pricing' },
    sources: ['https://commandline.microsoft.com/microsoft-decision-model-ga/', FOUNDRY_SCHEDULE],
  },
  'gemini-decision-1': gemini('gemini-decision-1', 'Gemini Decision 1', '2026-11-11'),
  'gemini-decision-2': gemini('gemini-decision-2', 'Gemini Decision 2', '2026-12-15'),
}

export const MAX_MODELS = 4
export const DEFAULT_MODELS: ModelId[] = ['jev-1.14.0', 'gpt-6-luna']
export const MODEL_PRESETS: { label: 'presetCopilot' | 'presetVendors' | 'presetClassic'; models: ModelId[] }[] = [
  { label: 'presetCopilot', models: ['microsoft-decision-1', 'microsoft-decision-1.1', 'gemini-decision-2', 'gpt-6-luna'] },
  { label: 'presetVendors', models: ['microsoft-decision-1.1', 'gemini-decision-2', 'gpt-6-luna', 'jev-1.16.0'] },
  { label: 'presetClassic', models: DEFAULT_MODELS },
]

export function isModelId(value: unknown): value is ModelId {
  return typeof value === 'string' && Object.hasOwn(BUNDLED_MODELS, value)
}

export function isFoundryModel(id: ModelId): id is FoundryModelId {
  return Object.hasOwn(FOUNDRY_DEPLOYMENT_ENVS, id)
}

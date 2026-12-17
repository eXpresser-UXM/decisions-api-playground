import { isModelId, MAX_MODELS, type ModelId } from './modelCatalog'
import { parseQuestionsJson } from './questionValidation'
import type { Answer, ApiResult, Probability, Question } from './types'

type SuccessfulResult = Extract<ApiResult, { state: 'ok' }>

export type SavedComparison = {
  version: 1
  recordedAt: string
  modelIds: ModelId[]
  questions: Question[]
  results: Partial<Record<ModelId, SuccessfulResult>>
  sameEvidence: boolean
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined
}

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function probabilities(value: unknown): value is Probability[] {
  return Array.isArray(value) && value.length > 0 && value.every((entry) =>
    entry && typeof entry.key === 'string' && typeof entry.label === 'string' && finite(entry.probability)
    && entry.probability >= 0 && entry.probability <= 1,
  )
}

function validAnswer(value: unknown): value is Answer {
  const answer = record(value)
  if (!answer || typeof answer.name !== 'string') return false
  switch (answer.kind) {
    case 'choice': return typeof answer.choice === 'string' && finite(answer.confidence) && probabilities(answer.probabilities)
    case 'score': return finite(answer.score) && finite(answer.confidence) && probabilities(answer.probabilities)
    case 'predicate': return finite(answer.probability) && answer.probability >= 0 && answer.probability <= 1
    case 'unsupported': return ['noImage', 'unsupportedInput', 'providerLimit'].includes(String(answer.reason))
    case 'refusal':
    case 'unselected-branch': return true
    default: return false
  }
}

function validResult(value: unknown): value is SuccessfulResult {
  const result = record(value)
  const usage = record(result?.usage)
  return result?.state === 'ok' && typeof result.model === 'string' && finite(result.ms) && finite(result.roundTripMs)
    && Array.isArray(result.answers) && result.answers.every(validAnswer) && !!usage
    && (usage.input === undefined || finite(usage.input)) && (usage.output === undefined || finite(usage.output))
}

export function readComparison(text: string): SavedComparison {
  const file = record(JSON.parse(text))
  const ids = file?.modelIds
  const stored = record(file?.results)
  if (!file || file.version !== 1 || typeof file.recordedAt !== 'string' || !Number.isFinite(Date.parse(file.recordedAt))
    || !Array.isArray(ids) || !ids.every(isModelId) || !ids.length || ids.length > MAX_MODELS || new Set(ids).size !== ids.length
    || !Array.isArray(file.questions) || !stored || typeof file.sameEvidence !== 'boolean') throw new Error('Invalid comparison')
  if (!Object.keys(stored).length || Object.entries(stored).some(([id, value]) => !ids.includes(id as ModelId) || !validResult(value))) {
    throw new Error('Invalid comparison results')
  }
  // Result questions can include projected sample rows. The same validator used by the question editor checks their payload.
  const parsed = parseQuestionsJson(JSON.stringify(file.questions))
  if ('errors' in parsed) throw new Error('Invalid comparison questions')
  return {
    version: 1, modelIds: ids, questions: parsed.questions, recordedAt: file.recordedAt,
    results: stored as SavedComparison['results'], sameEvidence: file.sameEvidence,
  }
}

export function saveComparison(comparison: SavedComparison) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(comparison)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'decision-comparison-' + comparison.recordedAt.slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

import type { ApiJob } from './apiClient'
import { buildFoundryRequest, buildGeminiRequest, decodeImage, parseGeminiResponse, parseGeminiUsage, type GeminiResponse } from './cloudDecisions'
import {
  connectionReady, FOUNDRY_DEPLOYMENT_HEADER, FOUNDRY_ENDPOINT_HEADER, type ConnectionSettings, type EnvStatus,
} from './connections'
import { buildDecisionsInput, buildDecisionsRequest, parseDecisionsResponse, parseDecisionsUsage, type DecisionsResponse } from './decisions'
import type { Locale } from './i18n'
import { buildJevRequest, parseJevResponse, parseJevUsage, type JevResponse } from './jev'
import { isFoundryModel, type ModelInfo } from './modelCatalog'
import type { Answer, ApiResult, Question, TokenUsage } from './types'

export type RunInput = { text: string; questions: Question[]; imageUrl?: string; locale: Locale }

export function modelQuestionLimit(model: ModelInfo): number {
  return model.api === 'decisions' ? 400 : model.api === 'gemini' ? 1000 : Infinity
}

export function modelReceivesImage(model: ModelInfo, dataUrl?: string) {
  const image = decodeImage(dataUrl)
  if (!image || !model.playableInputs.includes('Image')) return false
  if (model.api === 'foundry') return ['image/png', 'image/jpeg'].includes(image.mime)
  if (model.api === 'gemini') return ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'].includes(image.mime)
  return true
}

export function modelJob(
  model: ModelInfo, input: RunInput, settings: ConnectionSettings, env: EnvStatus,
  projectAnswers: (answers: Answer[]) => Answer[],
): ApiJob {
  const { id, api } = model
  const hasImage = modelReceivesImage(model, input.imageUrl)
  const image = hasImage ? decodeImage(input.imageUrl) : undefined
  const limit = modelQuestionLimit(model)
  const usable = input.questions.filter((q) => !q.image || hasImage)
  const questions = usable.slice(0, limit)
  const sent = new Set(questions.map((q) => q.name))
  const headers: Record<string, string> = {}
  if (isFoundryModel(id)) {
    const endpoint = settings.foundryEndpoint.trim()
    const deployment = settings.deployments[id]?.trim()
    if (endpoint) headers[FOUNDRY_ENDPOINT_HEADER] = endpoint
    if (deployment) headers[FOUNDRY_DEPLOYMENT_HEADER] = deployment
  }

  function job<ResponseType extends { model?: string }>(
    request: unknown,
    parse: (questions: Question[], response: ResponseType) => Answer[],
    readUsage: (response: ResponseType) => TokenUsage,
  ): ApiJob {
    return {
      id, api, request, headers, apiKey: settings.keys[api].trim(),
      ready: connectionReady(model, settings, env),
      skip: questions.length === 0,
      decode(response) {
        const parsed = response as ResponseType
        const byQuestion = new Map(parse(questions, parsed).map((answer) => [answer.name, answer]))
        const answers = input.questions.map((q): Answer => {
          if (q.image && !hasImage) return { kind: 'unsupported', name: q.name, reason: model.playableInputs.includes('Image') ? 'unsupportedInput' : 'noImage' }
          if (!sent.has(q.name)) return { kind: 'unsupported', name: q.name, reason: 'providerLimit' }
          return byQuestion.get(q.name) ?? { kind: 'refusal', name: q.name }
        })
        return { answers: projectAnswers(answers), usage: readUsage(parsed), model: parsed.model || id }
      },
    }
  }

  if (isFoundryModel(id)) return job<JevResponse>(buildFoundryRequest(id, questions, input.text, image), parseJevResponse, parseJevUsage)
  if (api === 'gemini') return job<GeminiResponse>(buildGeminiRequest(id, questions, input.text, image), parseGeminiResponse, parseGeminiUsage)
  if (api === 'jev') return job<JevResponse>(buildJevRequest(questions, input.text, id), parseJevResponse, parseJevUsage)
  return job<DecisionsResponse>(
    buildDecisionsRequest(questions, buildDecisionsInput(input.text, hasImage ? input.imageUrl : undefined), input.locale),
    parseDecisionsResponse,
    parseDecisionsUsage,
  )
}

export function differingQuestions(results: (ApiResult | undefined)[]): Set<string> {
  const labels = new Map<string, Set<string>>()
  for (const result of results) {
    if (result?.state !== 'ok') continue
    for (const answer of result.answers) {
      const label = answer.kind === 'choice' ? answer.choice
        : answer.kind === 'predicate' ? String(answer.probability >= 0.5) : undefined
      if (label === undefined) continue
      const seen = labels.get(answer.name) ?? new Set<string>()
      seen.add(label)
      labels.set(answer.name, seen)
    }
  }
  return new Set(Array.from(labels).filter(([, options]) => options.size > 1).map(([question]) => question))
}

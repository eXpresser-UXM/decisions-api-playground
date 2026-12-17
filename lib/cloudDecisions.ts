import type { FoundryModelId, ModelId } from './modelCatalog'
import { buildJevRequest, parseJevResponse, type JevResponse } from './jev'
import type { Answer, Question, TokenUsage } from './types'

export type InlineImage = { mime: string; data: string }

export function decodeImage(url?: string): InlineImage | undefined {
  const parts = url?.match(/^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i)
  return parts ? { mime: parts[1], data: parts[2] } : undefined
}

export function buildFoundryRequest(id: FoundryModelId, questions: Question[], text: string, image?: InlineImage) {
  const request = buildJevRequest(questions, text, id)
  if (!image) return request
  const format = image.mime === 'image/jpeg' ? 'jpeg' : 'png'
  const name = 'playground-input.' + format
  return {
    ...request,
    state: text + '\nimage:' + name,
    assets: { [name]: { type: 'image', format, data_base64: image.data } },
  }
}

export function buildGeminiRequest(id: ModelId, questions: Question[], text: string, image?: InlineImage) {
  const jev = buildJevRequest(questions, text, id)
  return {
    model: id,
    input: image ? [{ type: 'text', text }, { type: 'image', data: image.data, mime_type: image.mime }] : text,
    questions: Object.fromEntries(questions.map((question, index) => {
      const q = jev.questions[question.name]
      if (q.type === 'choice') {
        return ['q' + index, { ...q, criteria: Object.fromEntries(
          Object.entries(q.criteria).map(([key, detail]) => [key, detail ?? '']),
        ) }]
      }
      if (q.type === 'noul' && q.criteria) {
        return ['q' + index, { ...q, criteria: { true_description: q.criteria.true, false_description: q.criteria.false } }]
      }
      return ['q' + index, q]
    })),
  }
}

export type GeminiResponse = Omit<JevResponse, 'model' | 'usage'> & {
  model?: string
  usage?: { total_input_tokens?: number; input_tokens_by_modality?: { modality: string; tokens: number }[]; total_output_tokens?: number }
}

export function parseGeminiResponse(questions: Question[], response: GeminiResponse): Answer[] {
  const answers = Object.fromEntries(questions.map((question, index) => [question.name, response.answers['q' + index]]))
  return parseJevResponse(questions, { model: response.model ?? '', answers })
}

export function parseGeminiUsage(response: GeminiResponse): TokenUsage {
  const usage = response.usage ?? {}
  const input = usage.total_input_tokens ?? usage.input_tokens_by_modality?.reduce((sum, part) => sum + part.tokens, 0)
  return { input, output: usage.total_output_tokens ?? 0 }
}

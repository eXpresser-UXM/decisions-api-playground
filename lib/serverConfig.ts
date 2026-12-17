// APIキーは Route Handler の中だけで解決する。
import {
  FOUNDRY_DEPLOYMENT_HEADER, FOUNDRY_ENDPOINT_HEADER, isDeploymentName, isFoundryEndpoint,
} from './connections'
import { BUNDLED_MODELS, FOUNDRY_DEPLOYMENT_ENVS, isModelId, type FoundryModelId, type ModelId, type ModelInfo } from './modelCatalog'
import { KEY_HEADER, type ApiId } from './types'

const ENV_NAMES: Record<ApiId, { key: string; baseUrl: string; defaultUrl: string }> = {
  decisions: { key: 'OPENAI_API_KEY', baseUrl: 'OPENAI_BASE_URL', defaultUrl: 'https://api.openai.com/v1' },
  jev: { key: 'TYPESAFE_API_KEY', baseUrl: 'TYPESAFE_BASE_URL', defaultUrl: 'https://api.typesafe.ai' },
  foundry: { key: 'FOUNDRY_API_KEY', baseUrl: 'FOUNDRY_ENDPOINT', defaultUrl: '' },
  gemini: { key: 'GEMINI_API_KEY', baseUrl: 'GEMINI_BASE_URL', defaultUrl: 'https://generativelanguage.googleapis.com/v1beta' },
}

const envValue = (name: string) => process.env[name]?.trim() || undefined

export function envKey(id: ApiId): string | undefined {
  return envValue(ENV_NAMES[id].key)
}

export function serverBaseUrl(id: ApiId): string {
  return (envValue(ENV_NAMES[id].baseUrl) ?? ENV_NAMES[id].defaultUrl).replace(/\/+$/, '')
}

export function foundryDeployment(id: FoundryModelId): string | undefined {
  return envValue(FOUNDRY_DEPLOYMENT_ENVS[id])
}

export type Target = { apiKey: string; baseURL: string }

export function resolveTarget(request: Request, id: ApiId, label: string): Target | { error: string } {
  const manualKey = request.headers.get(KEY_HEADER)?.trim()
  const apiKey = manualKey || envKey(id)
  if (!apiKey) return { error: label + ' API key is missing.' } as const
  const endpoint = id === 'foundry' ? request.headers.get(FOUNDRY_ENDPOINT_HEADER)?.trim() : undefined
  // A browser-supplied URL may only receive the key supplied by that browser.
  if (endpoint && (!manualKey || !isFoundryEndpoint(endpoint))) {
    return { error: 'Enter a valid Azure resource endpoint and its API key.' } as const
  }
  const baseURL = endpoint?.replace(/\/+$/, '') || serverBaseUrl(id)
  if (!baseURL) return { error: label + ' endpoint is missing.' } as const
  return { apiKey, baseURL }
}

export function resolveDeployment(request: Request, id: FoundryModelId): string | undefined {
  const manualKey = request.headers.get(KEY_HEADER)?.trim()
  const override = manualKey ? request.headers.get(FOUNDRY_DEPLOYMENT_HEADER)?.trim() : undefined
  const name = override || foundryDeployment(id)
  return name && isDeploymentName(name) ? name : undefined
}

function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
}

/** A server-managed lifecycle update augments the bundled catalog without changing model routing. */
export function runtimeModels(): Partial<Record<ModelId, ModelInfo>> {
  const value = envValue('MODEL_LIFECYCLE_JSON')
  if (!value) return {}
  let data: unknown
  try {
    data = JSON.parse(value)
  } catch {
    return {}
  }
  if (!data || typeof data !== 'object') return {}
  const overrides: Partial<Record<ModelId, ModelInfo>> = {}
  for (const [id, item] of Object.entries(data)) {
    if (!isModelId(id) || !item || typeof item !== 'object') continue
    const { checkedAt, retirementDate, retired } = item as Record<string, unknown>
    const model = BUNDLED_MODELS[id]
    if (!isDate(checkedAt) || checkedAt < model.checkedAt) continue
    overrides[id] = {
      ...model,
      checkedAt,
      retirementDate: retirementDate === null ? undefined : isDate(retirementDate) ? retirementDate : model.retirementDate,
      retired: typeof retired === 'boolean' ? retired : model.retired,
    }
  }
  return overrides
}

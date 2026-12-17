import { isFoundryModel, type FoundryModelId, type ModelId, type ModelInfo } from './modelCatalog'
import type { ApiId, Keys } from './types'

export type EnvStatus = {
  keys: Record<ApiId, boolean>
  baseUrls: Record<ApiId, string>
  deployments: Partial<Record<FoundryModelId, boolean>>
  models?: Partial<Record<ModelId, ModelInfo>>
}

export type ConnectionSettings = {
  keys: Keys
  foundryEndpoint: string
  deployments: Partial<Record<FoundryModelId, string>>
}

export const EMPTY_ENV_STATUS: EnvStatus = {
  keys: { jev: false, decisions: false, foundry: false, gemini: false },
  baseUrls: { jev: '', decisions: '', foundry: '', gemini: '' },
  deployments: {},
}

export const EMPTY_CONNECTIONS: ConnectionSettings = {
  keys: { jev: '', decisions: '', foundry: '', gemini: '' },
  foundryEndpoint: '',
  deployments: {},
}

export const FOUNDRY_ENDPOINT_HEADER = 'x-foundry-endpoint'
export const FOUNDRY_DEPLOYMENT_HEADER = 'x-foundry-deployment'

export function isFoundryEndpoint(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.port && !url.username && !url.password
      && url.pathname === '/' && !url.search && !url.hash
      && /^(?:[a-z0-9][a-z0-9-]*\.)+(services\.ai|cognitiveservices|openai)\.azure\.com$/.test(url.hostname)
  } catch {
    return false
  }
}

export function isDeploymentName(value: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,63}$/.test(value)
}

export function connectionReady(model: ModelInfo, settings: ConnectionSettings, env: EnvStatus): boolean {
  const key = settings.keys[model.api].trim()
  if (!key && !env.keys[model.api]) return false
  if (!isFoundryModel(model.id)) return true
  const endpoint = settings.foundryEndpoint.trim()
  const deployment = settings.deployments[model.id]?.trim()
  return Boolean(
    (endpoint ? key && isFoundryEndpoint(endpoint) : env.baseUrls.foundry)
    && (deployment ? key && isDeploymentName(deployment) : env.deployments[model.id]),
  )
}

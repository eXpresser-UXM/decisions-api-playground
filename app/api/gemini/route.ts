import { callDecisionApi, proxyError } from '@/lib/cloudProxy'
import { runtimeModels, resolveTarget } from '@/lib/serverConfig'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const model: unknown = body?.model
  if ((model !== 'gemini-decision-1' && model !== 'gemini-decision-2') || runtimeModels()[model]?.retired) {
    return proxyError(400, 'Select an available Gemini Decision model.', 'invalidModel')
  }
  const target = resolveTarget(request, 'gemini', 'Gemini')
  if ('error' in target) return proxyError(400, target.error, 'connectionIncomplete')
  return callDecisionApi(target.baseURL + '/decisions', { 'x-goog-api-key': target.apiKey }, body)
}

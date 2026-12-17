import { callDecisionApi, proxyError } from '@/lib/cloudProxy'
import { isFoundryModel, isModelId } from '@/lib/modelCatalog'
import { resolveDeployment, resolveTarget, runtimeModels } from '@/lib/serverConfig'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const selected: unknown = body?.model
  if (!isModelId(selected) || !isFoundryModel(selected) || runtimeModels()[selected]?.retired) {
    return proxyError(400, 'Select an available Microsoft Foundry decision model.', 'invalidModel')
  }
  const target = resolveTarget(request, 'foundry', 'Microsoft Foundry')
  if ('error' in target) return proxyError(400, target.error, 'connectionIncomplete')
  const model = resolveDeployment(request, selected)
  if (!model) return proxyError(400, 'Microsoft Foundry deployment name is missing or invalid.', 'connectionIncomplete')
  return callDecisionApi(target.baseURL + '/providers/microsoft/v1/systemone', { 'api-key': target.apiKey }, { ...body, model })
}

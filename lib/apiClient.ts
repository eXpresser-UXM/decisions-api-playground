import axios from 'axios'
import { EMPTY_ENV_STATUS, type EnvStatus } from './connections'
import type { ModelId } from './modelCatalog'
import { KEY_HEADER, type Answer, type ApiId, type ApiResult, type ProxyEnvelope, type TokenUsage } from './types'

export type ApiJob = {
  id: ModelId
  api: ApiId
  apiKey: string
  ready: boolean
  headers?: Record<string, string>
  request: unknown
  decode: (response: unknown) => { answers: Answer[]; model: string; usage: TokenUsage }
  skip?: boolean
}

async function runOne(job: ApiJob, onUpdate: (id: ModelId, result: ApiResult) => void) {
  if (!job.ready) {
    onUpdate(job.id, { state: 'no-key' })
    return
  }
  if (job.skip) {
    onUpdate(job.id, { state: 'unsupported', reason: 'noCompatibleQuestions' })
    return
  }
  onUpdate(job.id, { state: 'loading', request: job.request })
  const start = performance.now()
  let envelope: ProxyEnvelope | undefined
  try {
    const response = await axios.post<ProxyEnvelope>('/api/' + job.api, job.request, {
      headers: { ...job.headers, ...(job.apiKey && { [KEY_HEADER]: job.apiKey }) },
      validateStatus: () => true,
      timeout: 65_000,
    })
    envelope = response.data
    if (!envelope || typeof envelope !== 'object' || !('ok' in envelope)) {
      envelope = { ok: false, ms: null, error: {
        status: response.status, code: response.status === 413 ? 'requestTooLarge' : 'invalidProxyResponse',
        message: response.statusText, body: response.data,
      } }
    }
    const roundTripMs = performance.now() - start
    if (envelope.ok) {
      onUpdate(job.id, {
        ...job.decode(envelope.response), state: 'ok', request: job.request,
        response: envelope.response, ms: envelope.ms, roundTripMs,
      })
    } else {
      onUpdate(job.id, { state: 'error', request: job.request, ms: envelope.ms, roundTripMs, error: envelope.error })
    }
  } catch (error) {
    onUpdate(job.id, {
      state: 'error', request: job.request, ms: envelope?.ms ?? null, roundTripMs: performance.now() - start,
      error: {
        code: envelope?.ok ? 'invalidProviderResponse' : undefined,
        message: error instanceof Error ? error.message : String(error),
      },
    })
  }
}

export async function fetchEnvStatus(): Promise<EnvStatus> {
  try {
    const { data } = await axios.get<EnvStatus>('/api/env-status', { timeout: 10_000 })
    return {
      keys: { ...EMPTY_ENV_STATUS.keys, ...data.keys },
      baseUrls: { ...EMPTY_ENV_STATUS.baseUrls, ...data.baseUrls },
      deployments: data.deployments ?? {},
      models: data.models,
    }
  } catch {
    return EMPTY_ENV_STATUS
  }
}

export async function runAll(jobs: ApiJob[], onUpdate: (id: ModelId, result: ApiResult) => void) {
  await Promise.allSettled(jobs.map((job) => runOne(job, onUpdate)))
}

import type { ApiErrorInfo, ProxyEnvelope } from './types'

export function proxyError(status: number, message: string, code?: ApiErrorInfo['code']) {
  return Response.json({ ok: false, ms: null, error: { status, message, code } } satisfies ProxyEnvelope, { status })
}

export async function callDecisionApi(url: string, headers: Record<string, string>, body: object) {
  const start = performance.now()
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(60_000),
      cache: 'no-store',
    })
    const data = await response.json().catch(() => null)
    const ms = performance.now() - start
    if (!response.ok) {
      const message = data?.error?.message ?? data?.message
      return Response.json({
        ok: false, ms,
        error: { status: response.status, message: typeof message === 'string' ? message : response.statusText, body: data },
      } satisfies ProxyEnvelope)
    }
    if (!data?.answers || Array.isArray(data.answers) || typeof data.answers !== 'object') {
      return proxyError(502, 'Unexpected provider response.', 'invalidProviderResponse')
    }
    return Response.json({ ok: true, ms, response: data } satisfies ProxyEnvelope)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return Response.json({ ok: false, ms: performance.now() - start, error: { message } } satisfies ProxyEnvelope)
  }
}

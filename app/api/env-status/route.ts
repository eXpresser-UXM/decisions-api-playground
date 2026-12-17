import { connection } from 'next/server'
import type { EnvStatus } from '@/lib/connections'
import { envKey, foundryDeployment, runtimeModels, serverBaseUrl } from '@/lib/serverConfig'

export async function GET() {
  await connection()
  return Response.json({
    keys: { decisions: !!envKey('decisions'), jev: !!envKey('jev'), foundry: !!envKey('foundry'), gemini: !!envKey('gemini') },
    baseUrls: {
      decisions: serverBaseUrl('decisions'), jev: serverBaseUrl('jev'),
      foundry: serverBaseUrl('foundry'), gemini: serverBaseUrl('gemini'),
    },
    deployments: {
      'microsoft-decision-1': !!foundryDeployment('microsoft-decision-1'),
      'microsoft-decision-1.1': !!foundryDeployment('microsoft-decision-1.1'),
    },
    models: runtimeModels(),
  } satisfies EnvStatus, { headers: { 'Cache-Control': 'no-store' } })
}
